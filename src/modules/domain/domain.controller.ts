import { Controller, Post, Delete, Body, Get, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiSecurity } from '@nestjs/swagger';
import { DomainService } from './domain.service';
import { CreateInstanceDto } from './dto/create-instance.dto';
import { DeleteInstanceDto } from './dto/delete-instance.dto';
import { DisconnectInstanceDto } from './dto/disconnect-instance.dto';
import { GetConnectionStateDto } from './dto/connection-state.dto';
import { GetQrCodeDto } from './dto/qr-code.dto';
import { UpdateInstanceDto } from './dto/update-instance.dto';
import { RestartInstanceDto } from './dto/restart-instance.dto';
import { FetchInstanceDto } from './dto/fetch-instance.dto';
import { ServiceApiKeyGuard } from '../../auth/guards/service-api-key.guard';

@ApiTags('Client Domain')
@ApiSecurity('ServiceApiKey')
@UseGuards(ServiceApiKeyGuard)
@Controller('client')
export class DomainController {
  constructor(private readonly domainService: DomainService) {}

  @Post('create-instance')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Creates a Whatsapp Instance in the Evolution API' })
  @ApiResponse({ status: 200, description: 'Evolution Instance successfully created.' })
  @ApiResponse({ status: 401, description: 'Missing or Invalid Service API Key.' })
  async createInstance(@Body() dto: CreateInstanceDto) {
    return this.domainService.createInstance(dto);
  }

  @Delete('delete-instance')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deletes a Whatsapp Instance in the Evolution API' })
  @ApiResponse({ status: 200, description: 'Evolution Instance successfully deleted.' })
  async deleteInstance(@Body() dto: DeleteInstanceDto) {
    return this.domainService.deleteInstance(dto);
  }

  @Delete('disconnect-instance')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logs out and disconnects a Whatsapp Instance from Evolution API' })
  @ApiResponse({ status: 200, description: 'Evolution Instance successfully logged out.' })
  @ApiResponse({ status: 500, description: 'Corrupted Instance (Already Closed) or Internal Error.' })
  async disconnectInstance(@Body() dto: DisconnectInstanceDto) {
    return this.domainService.disconnectInstance(dto);
  }

  @Get('qr-code')
  @ApiOperation({ summary: 'Fetches the WhatsApp Pairing QRCode or Status from Evolution API' })
  @ApiResponse({ status: 200, description: 'Returns base64 SVG QRCode or {instance: {...}} if connection is open.' })
  async getQrCode(@Query() query: GetQrCodeDto) {
    return this.domainService.getQrCode(query);
  }

  @Post('update-instance')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Updates the settings of a WhatsApp Instance in the Evolution API' })
  @ApiResponse({ status: 200, description: 'Instance Settings Updated.' })
  @ApiResponse({ status: 404, description: 'Merchant not found.' })
  async updateInstance(@Body() dto: UpdateInstanceDto) {
    return this.domainService.updateInstance(dto);
  }

  @Get('connection-state')
  @ApiOperation({ summary: 'Gets the current connection state of a Whatsapp Instance in the Evolution API' })
  @ApiResponse({ status: 200, description: 'Returns the Instance State block mapping natively.' })
  @ApiResponse({ status: 404, description: 'Instance Connection Not Found or Unavailable.' })
  async getConnectionState(@Query() query: GetConnectionStateDto) {
    return this.domainService.getConnectionState(query);
  }

  @Post('restart-instance')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Restarts a Whatsapp Instance in the Evolution API' })
  @ApiResponse({ status: 200, description: 'Evolution Instance successfully restarted.' })
  @ApiResponse({ status: 404, description: 'Instance Not Found or Failed to Restart.' })
  async restartInstance(@Body() dto: RestartInstanceDto) {
    return this.domainService.restartInstance(dto);
  }

  @Get('fetch-instance')
  @ApiOperation({ summary: 'Fetches the Whatsapp Instance details from the Evolution API' })
  @ApiResponse({ status: 200, description: 'Returns the instance details natively.' })
  @ApiResponse({ status: 404, description: 'Instance Not Found.' })
  async fetchInstance(@Query() query: FetchInstanceDto) {
    return this.domainService.fetchInstance(query);
  }
}
