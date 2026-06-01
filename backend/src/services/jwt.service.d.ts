import "dotenv/config";
import type { Response } from "express";
export declare const generateToken: (userId: number, res: Response) => {
    access_token: string;
    refresh_token: string;
};
//# sourceMappingURL=jwt.service.d.ts.map