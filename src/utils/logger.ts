import pino from 'pino';
import env from '@/config/env/env';

const logLevel = env.LOG_LEVEL || 'info';

const logger = pino({
    level: logLevel,
    transport: {
        target: 'pino-pretty',
        options: {
            colorize: true,
            translateTime: 'HH:MM:ss',
            ignore: 'pid,hostname',
            messageFormat: '{msg}',
        },
    },
    customLevels: {
        audit: 35,
    },
    useOnlyCustomLevels: false,
});

export default logger;