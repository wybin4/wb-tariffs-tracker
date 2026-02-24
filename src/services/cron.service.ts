import { CronJob } from 'cron';
import logger from '@/utils/logger';

type TaskFunction = () => Promise<void>;

export class CronService {
    private jobs: Map<string, CronJob> = new Map();
    private schedules: Map<string, string> = new Map();

    registerTask(name: string, schedule: string, task: TaskFunction): void {
        const job = new CronJob(
            schedule,
            async () => {
                logger.info(`[${name}] executing at ${new Date().toISOString()}`);
                try {
                    await task();
                    logger.info(`[${name}] completed`);
                } catch (error) {
                    logger.error(`[${name}] failed: ${error instanceof Error ? error.message : String(error)}`);
                }
            },
            null,
            false
        );

        this.jobs.set(name, job);
        this.schedules.set(name, schedule);
        logger.info(`[${name}] registered with schedule: ${schedule}`);
    }

    startAll(): void {
        this.jobs.forEach((job, name) => {
            job.start();
            logger.info(`[${name}] started`);
        });
    }

    stopAll(): void {
        this.jobs.forEach((job, name) => {
            job.stop();
            logger.info(`[${name}] stopped`);
        });
    }

    startTask(name: string): void {
        const job = this.jobs.get(name);
        if (job) {
            job.start();
            logger.info(`[${name}] started`);
        }
    }

    stopTask(name: string): void {
        const job = this.jobs.get(name);
        if (job) {
            job.stop();
            logger.info(`[${name}] stopped`);
        }
    }
}

export const cronService = new CronService();