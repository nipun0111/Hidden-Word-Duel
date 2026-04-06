import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  private pool: Pool;
  private connected = false;

  constructor() {
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
  }

  async onModuleInit() {
    try {
      const client = await this.pool.connect();
      client.release();
      this.connected = true;
      this.logger.log('Connected to PostgreSQL database.');
    } catch (error) {
      this.connected = false;
      this.logger.warn(`Could not connect to DB. Persistence disabled. Error: ${(error as Error).message}`);
    }
  }

  async onModuleDestroy() {
    await this.pool.end();
  }

  isConnected(): boolean {
    return this.connected;
  }

  async query(text: string, params?: any[]): Promise<any> {
    if (!this.connected) return null;
    try {
      const result = await this.pool.query(text, params);
      return result;
    } catch (error) {
      this.logger.error(`Query failed: ${(error as Error).message}`);
      return null;
    }
  }
}
