import type { Response, NextFunction } from "express";
import type { AuthRequest } from "../utils/auth.utlis.js";
import "dotenv/config";
export declare const authenticationMiddleware: (req: AuthRequest, res: Response, next: NextFunction) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=auth.middleware.d.ts.map