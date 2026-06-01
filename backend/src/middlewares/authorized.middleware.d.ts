import type { NextFunction, Response } from "express";
import type { AuthRequest } from "../utils/auth.utlis.js";
export declare const authorized: (role: string[]) => (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=authorized.middleware.d.ts.map