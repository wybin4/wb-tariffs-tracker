import env from "@/config/env/env";
import { JWT } from "google-auth-library";

export class GoogleAuthService {
    private jwt: JWT;

    constructor() {
        const email = env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
        const privateKey = env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');

        if (!email || !privateKey) {
            throw new Error('Missing Google credentials');
        }

        this.jwt = new JWT({
            email,
            key: privateKey,
            scopes: ['https://www.googleapis.com/auth/spreadsheets']
        });
    }

    getJWT() {
        return this.jwt;
    }
}

export const googleAuth = new GoogleAuthService();