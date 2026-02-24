import { Request, Response } from 'express';
import logger from '@/utils/logger';
import { databaseHealth } from './database-health.service';

export class HealthService {
    async check(req: Request, res: Response) {
        try {
            const dbStatus = await databaseHealth.check();

            const health = {
                status: dbStatus.status,
                timestamp: new Date().toISOString(),
                uptime: process.uptime(),
                database: dbStatus
            };

            const statusCode = dbStatus.status === 'healthy' ? 200 : 503;
            res.status(statusCode).json(health);
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            logger.error(`Health check failed: ${errorMessage}`);
            res.status(503).json({
                status: 'unhealthy',
                timestamp: new Date().toISOString(),
                error: errorMessage
            });
        }
    }

    async checkLiveness(req: Request, res: Response) {
        res.status(200).json({
            status: 'alive',
            timestamp: new Date().toISOString()
        });
    }

    async checkReadiness(req: Request, res: Response) {
        const isReady = await databaseHealth.ping();

        if (isReady) {
            res.status(200).json({
                status: 'ready',
                timestamp: new Date().toISOString()
            });
        } else {
            res.status(503).json({
                status: 'not ready',
                timestamp: new Date().toISOString()
            });
        }
    }
}

export const healthService = new HealthService();