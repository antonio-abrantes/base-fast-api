import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Pool } from 'pg';
import { env } from '../config/env.config';

@Injectable()
export class ServiceDatabaseService implements OnModuleInit, OnModuleDestroy {
  private pool: Pool;

  onModuleInit() {
    this.pool = new Pool({
      host: env.SERVICE_DATABASE_HOST,
      port: env.SERVICE_DATABASE_PORT,
      user: env.SERVICE_DATABASE_USERNAME,
      password: env.SERVICE_DATABASE_PASSWORD,
      database: env.SERVICE_DATABASE_NAME,
      max: 20, // max connection pool size
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });

    this.pool.on('error', (err) => {
      console.error('❌ Service Database unexpected error on idle client', err);
      // Wait handling strategy or retry if needed
    });
    
    // Quick test query to ensure connection on boot
    this.pool.query('SELECT 1').then(() => {
      console.log('✅ Connected to Service External Database');
    }).catch(err => {
      console.error('❌ Failed to connect to Service External Database', err.message);
    });
  }

  async onModuleDestroy() {
    if (this.pool) {
      await this.pool.end();
    }
  }

  /**
   * Executa uma query pura no banco do cliente/serviço remoto.
   * Exemplo: await serviceDb.query('SELECT * FROM users WHERE instance = $1', [instance])
   */
  async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(sql, params);
      return result.rows;
    } finally {
      client.release();
    }
  }

  /**
   * Retorna uma conexão para realizar transações manuais.
   * Lembre-se de dar release().
   */
  async getClient() {
    return this.pool.connect();
  }
}
