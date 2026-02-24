import express from 'express';
import { migrate, seed } from "@/postgres/knex";
import logger from "@/utils/logger";
import { cronService } from "@/services/cron.service";
import { tariffsOrchestrator } from "@/orchestrators/tariffs.orchestrator";
import env from "@/config/env/env";
import { tariffsSheetService } from "@/services/tariff-sheets.service";
import { healthService } from '@/services/health/health.service';

const app = express();
const PORT = env.APP_PORT || 3000;

app.get('/health', (req, res) => healthService.check(req, res));
app.get('/live', (req, res) => healthService.checkLiveness(req, res));
app.get('/ready', (req, res) => healthService.checkReadiness(req, res));

async function bootstrap() {
    try {
        logger.info('='.repeat(50));
        logger.info('Starting service');
        logger.info('='.repeat(50));

        logger.info('Running database migrations...');
        await migrate.latest();
        logger.info('Migrations completed');

        logger.info('Running seeds...');
        await seed.run();
        logger.info('Seeds completed');

        logger.info('Registering cron jobs...');
        cronService.registerTask(
            'WBFetcher',
            env.CRON_FETCH_WB_DATA,
            async () => {
                await tariffsOrchestrator.fetchAndSaveToday();
            }
        );

        cronService.registerTask(
            'SheetUpdater',
            env.CRON_UPDATE_SHEETS,
            async () => {
                await tariffsSheetService.updateAllSheets();
            }
        );

        cronService.startAll();

        app.listen(PORT, () => {
            logger.info(`Health check server listening on port ${PORT}`);
        });

        logger.info(`Environment: ${env.NODE_ENV}`);
        logger.info('Application started successfully');

    } catch (error) {
        if (error instanceof Error) {
            logger.error(`Failed to start application: ${error.message}`);
            logger.error(error.stack || '');
        } else {
            logger.error(`Failed to start application: ${String(error)}`);
        }
        process.exit(1);
    }
}

['SIGTERM', 'SIGINT'].forEach(signal => {
    process.on(signal, () => {
        logger.info(`Received ${signal} signal. Shutting down gracefully...`);
        cronService.stopAll();
        logger.info('Goodbye!');
        process.exit(0);
    });
});

bootstrap();