import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
    NODE_ENV: z.enum(["development", "production"]).default("development"),

    POSTGRES_HOST: z.string().default("localhost"),
    POSTGRES_PORT: z.coerce.number().int().positive().default(5432),
    POSTGRES_DB: z.string().default("postgres"),
    POSTGRES_USER: z.string().default("postgres"),
    POSTGRES_PASSWORD: z.string().default("postgres"),

    APP_PORT: z.coerce.number().int().positive().default(5000),

    GOOGLE_SERVICE_ACCOUNT_EMAIL: z.string().email("Invalid email format"),
    GOOGLE_PRIVATE_KEY: z.string().min(10, "Private key is required"),
    GOOGLE_SHEET_NAME: z.string().default('stocks_coefs'),
    GOOGLE_SHEET_IDS: z.string().transform(str => str.split(',').map(id => id.trim())),

    WB_API_TOKEN: z.string().min(1, "WB API token is required"),
    WB_API_URL: z.string().url().default('https://common-api.wildberries.ru/api/v1/tariffs/box'),

    CRON_FETCH_WB_DATA: z.string().default('0 * * * *'),
    CRON_UPDATE_SHEETS: z.string().default('*/30 * * * *'),

    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
});

const env = envSchema.parse(process.env);

export default env;