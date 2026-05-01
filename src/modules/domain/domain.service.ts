import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';
import { env } from '../../config/env.config';
import { ServiceDatabaseService } from '../../providers/service-database.service';
import { CreateInstanceDto } from './dto/create-instance.dto';
import { DeleteInstanceDto } from './dto/delete-instance.dto';
import { DisconnectInstanceDto } from './dto/disconnect-instance.dto';
import { GetConnectionStateDto } from './dto/connection-state.dto';
import { GetQrCodeDto } from './dto/qr-code.dto';
import { UpdateInstanceDto } from './dto/update-instance.dto';
import { RestartInstanceDto } from './dto/restart-instance.dto';
import { FetchInstanceDto } from './dto/fetch-instance.dto';

@Injectable()
export class DomainService {
  private readonly evoUrl = env.SERVICE_BASE_URL;
  private readonly evoKey = env.SERVICE_GLOBAL_KEY;

  constructor(
    private readonly serviceDb: ServiceDatabaseService,
    private readonly httpService: HttpService,
  ) {}

  private getEvoHeaders() {
    return {
      accept: 'application/json, text/plain, */*',
      apikey: this.evoKey,
    };
  }

  async createInstance(payload: CreateInstanceDto) {
    const { merchant_id, instance_name, token, number, rejectCall } = payload;
    const computedInstanceName = `agent-${merchant_id}`;

    // 1. UPDATE merchants TABLE
    await this.serviceDb.query(
      `UPDATE merchants SET bot_name = $1, whatsapp_instance = $2 WHERE id = $3`,
      [instance_name, computedInstanceName, merchant_id]
    );

    // 2. CHECK agent_settings
    const agentSettingsRows = await this.serviceDb.query(
      `SELECT * FROM agent_settings WHERE merchant_id = $1 LIMIT 1`,
      [merchant_id]
    );

    // 3. UPDATE agent_settings (if exists)
    if (agentSettingsRows.length > 0) {
      await this.serviceDb.query(
        `UPDATE agent_settings SET name = $1 WHERE merchant_id = $2`,
        [computedInstanceName, merchant_id] // the N8N flow used `Webhook.body.instance_name` here, so we use payload.instance_name
      );
    }
    
    // Note: If agentSettings exists, N8N flow `Update rows in a table 2` used `body.instance_name` for "name", wait, let's fix it above.
    if (agentSettingsRows.length > 0) {
      await this.serviceDb.query(
        `UPDATE agent_settings SET name = $1 WHERE merchant_id = $2`,
        [instance_name, merchant_id]
      );
    }

    try {
      // 4. EVOLUTION API: Create Instance
      await lastValueFrom(
        this.httpService.post(
          `${this.evoUrl}/instance/create`,
          {
            instanceName: computedInstanceName,
            integration: 'WHATSAPP-BAILEYS',
            token: token,
            number: number || '5583000000000',
          },
          { headers: this.getEvoHeaders(), timeout: 20000 }
        )
      );

      // Delay 3s to avoid rate limit or incomplete engine load on Evolution
      await new Promise((res) => setTimeout(res, 3000));

      // 5. EVOLUTION API: Update Settings
      await lastValueFrom(
        this.httpService.post(
          `${this.evoUrl}/settings/set/${computedInstanceName}`,
          {
            rejectCall: rejectCall ?? true,
            msgCall: 'Desculpe! Este número não atende ligações de voz.',
            groupsIgnore: true,
            alwaysOnline: true,
            readMessages: true,
            syncFullHistory: false,
            readStatus: true,
          },
          { headers: this.getEvoHeaders(), timeout: 20000 }
        )
      );

      // Delay 3s to avoid rate limit
      await new Promise((res) => setTimeout(res, 3000));

      // 6. EVOLUTION API: Set Webhook
      await lastValueFrom(
        this.httpService.post(
          `${this.evoUrl}/webhook/set/${computedInstanceName}`,
          {
            webhook: {
              enabled: true,
              url: 'https://paineln8n-webhook.services.softcomia.com/webhook/orchestrator',
              events: ['MESSAGES_UPSERT'],
              base64: true,
              byEvents: false,
            },
          },
          { headers: this.getEvoHeaders(), timeout: 20000 }
        )
      );

      // 7. EVOLUTION API: Fetch Instance Data
      const fetchResp = await lastValueFrom(
        this.httpService.get(`${this.evoUrl}/instance/fetchInstances`, {
          headers: this.getEvoHeaders(),
          params: { instanceName: computedInstanceName },
          timeout: 20000,
        })
      );

      return Array.isArray(fetchResp.data) ? fetchResp.data[0] : fetchResp.data;
    } catch (error: any) {
      const evoError = error.response?.data || error.message;
      throw new HttpException(
        {
          status: error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Evolution Service Error',
          details: evoError,
        },
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async deleteInstance(payload: DeleteInstanceDto) {
    const { instance_name } = payload;

    // 1. UPDATE merchants TABLE (wipe configuration + deactivate)
    await this.serviceDb.query(
      `UPDATE merchants SET bot_name = $1, active = $2 WHERE whatsapp_instance = $3`,
      ['', false, instance_name]
    );

    try {
      // 2. EVOLUTION API: Delete Instance
      const delResp = await lastValueFrom(
        this.httpService.delete(`${this.evoUrl}/instance/delete/${instance_name}`, {
          headers: this.getEvoHeaders(),
        })
      );

      return Array.isArray(delResp.data) ? delResp.data[0] : delResp.data;
    } catch (error: any) {
      const evoError = error.response?.data || error.message;
      throw new HttpException(
        {
          status: error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Evolution Service Error (Delete)',
          details: evoError,
        },
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async disconnectInstance(payload: DisconnectInstanceDto) {
    const { instance_name } = payload;

    try {
      // 1. EVOLUTION API: Logout/Disconnect Instance
      await lastValueFrom(
        this.httpService.delete(`${this.evoUrl}/instance/logout/${instance_name}`, {
          headers: this.getEvoHeaders(),
          timeout: 20000,
        })
      );

      // On successful delete return formatted object mapping
      return {
        status: "SUCCESS",
        error: false,
        response: {
          message: "Instance logged out"
        }
      };

    } catch (error: any) {
      const evoError = error.response?.data || error.message;
      const errorString = JSON.stringify(evoError) + " " + error.message;

      // Check N8N explicit condition for "Connection Closed"
      if (errorString.includes("Connection Closed")) {
        throw new HttpException(
          {
            status: "FAILED",
            error: true,
            response: {
              message: "Corrupted Instance"
            }
          },
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      // Explicit fallback to SUCCESS for unknown errors per N8N "continueErrorOutput" bypassing
      return {
        status: "SUCCESS",
        error: false,
        response: {
          message: "Instance logged out"
        }
      };
    }
  }

  async getQrCode(payload: GetQrCodeDto) {
    const { instance_name } = payload;

    try {
      const connectResp = await lastValueFrom(
        this.httpService.get(`${this.evoUrl}/instance/connect/${instance_name}`, {
          headers: this.getEvoHeaders(),
          timeout: 20000,
        })
      );

      return Array.isArray(connectResp.data) ? connectResp.data[0] : connectResp.data;
    } catch (error: any) {
      const evoError = error.response?.data || error.message;
      throw new HttpException(
        {
          status: error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Evolution Service Error (QRCode)',
          details: evoError,
        },
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async updateInstance(payload: UpdateInstanceDto) {
    const { merchant_id, rejectCall } = payload;

    // 1. Fetch Merchant Info
    const merchants = await this.serviceDb.query(
      `SELECT whatsapp_instance FROM merchants WHERE id = $1 LIMIT 1`,
      [merchant_id]
    );

    if (!merchants || merchants.length === 0) {
      throw new HttpException(
        { status: 404, error: 'Merchant not found' },
        HttpStatus.NOT_FOUND
      );
    }

    const whatsapp_instance = merchants[0].whatsapp_instance;
    const msgCall = rejectCall 
      ? 'Desculpe! Este número não atende ligações de voz.' 
      : '';

    try {
      // 2. EVOLUTION API: Connect/Set Settings
      await lastValueFrom(
        this.httpService.post(
          `${this.evoUrl}/settings/set/${whatsapp_instance}`,
          {
            rejectCall,
            msgCall,
            groupsIgnore: true,
            alwaysOnline: true,
            readMessages: true,
            syncFullHistory: false,
            readStatus: true
          },
          {
            headers: this.getEvoHeaders(),
            timeout: 20000,
          }
        )
      );

      // Return explicit JSON layout matching legacy definition
      return {
        code: "RESOURCE_UPDATED",
        message: "O recurso foi atualizado com sucesso.",
        status: 200,
        data: {
          merchantId: merchant_id,
          active: true // Reflected exactly as N8N returned
        }
      };

    } catch (error: any) {
      const evoError = error.response?.data || error.message;
      throw new HttpException(
        {
          status: error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Evolution Service Error (Update Instance)',
          details: evoError,
        },
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getConnectionState(payload: GetConnectionStateDto) {
    const { instance_name } = payload;

    try {
      const stateResp = await lastValueFrom(
        this.httpService.get(`${this.evoUrl}/instance/connectionState/${instance_name}`, {
          headers: this.getEvoHeaders(),
          timeout: 20000,
        })
      );

      return Array.isArray(stateResp.data) ? stateResp.data[0] : stateResp.data;
    } catch (error: any) {
      // Per N8N pattern mapping, exceptions here throw HTTP 404 globally
      throw new HttpException(
        {
          status: 404,
          error: 'Instance Connection Not Found'
        },
        HttpStatus.NOT_FOUND
      );
    }
  }

  async restartInstance(payload: RestartInstanceDto) {
    const { instance_name } = payload;

    try {
      const restartResp = await lastValueFrom(
        this.httpService.put(`${this.evoUrl}/instance/restart/${instance_name}`, {}, {
          headers: this.getEvoHeaders(),
          timeout: 20000,
        })
      );

      return Array.isArray(restartResp.data) ? restartResp.data[0] : restartResp.data;
    } catch (error: any) {
      // Per N8N pattern mapping, exceptions here throw HTTP 404 globally
      throw new HttpException(
        {
          status: 404,
          error: 'Instance Not Found or Failed to Restart'
        },
        HttpStatus.NOT_FOUND
      );
    }
  }

  async fetchInstance(payload: FetchInstanceDto) {
    const { merchantId } = payload;
    const computedInstanceName = `agent-${merchantId}`;

    try {
      const fetchResp = await lastValueFrom(
        this.httpService.get(`${this.evoUrl}/instance/fetchInstances`, {
          headers: this.getEvoHeaders(),
          params: { instanceName: computedInstanceName },
          timeout: 20000,
        })
      );

      return Array.isArray(fetchResp.data) ? fetchResp.data[0] : fetchResp.data;
    } catch (error: any) {
      throw new HttpException(
        {
          code: 'NOT_FOUND',
          message: 'O recurso solicitado não foi encontrado.',
          status: 404
        },
        HttpStatus.NOT_FOUND
      );
    }
  }
}
