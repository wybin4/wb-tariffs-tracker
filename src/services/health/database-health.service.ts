import knex from '@/postgres/knex';

export interface DbCheckResult {
    status: 'healthy' | 'unhealthy';
    latency?: number;
    message: string;
}

export class DatabaseHealthService {
    async check(): Promise<DbCheckResult> {
        try {
            const start = Date.now();
            await knex.raw('SELECT 1');
            const latency = Date.now() - start;

            return {
                status: 'healthy',
                latency,
                message: 'Database connection successful'
            };
        } catch (error) {
            return {
                status: 'unhealthy',
                message: `Database connection failed: ${error instanceof Error ? error.message : String(error)}`
            };
        }
    }

    async ping(): Promise<boolean> {
        try {
            await knex.raw('SELECT 1');
            return true;
        } catch {
            return false;
        }
    }
}

export const databaseHealth = new DatabaseHealthService();