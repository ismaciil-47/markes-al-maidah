import type { Response } from "express";
import type { AuthRequest } from "../utils/auth.utlis.js";
export declare const createMemorizeStudent: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteMemorization: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateMemorization: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAllMemorization: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getByStudentIdTargets: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getClassMemorizationStats: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=memorize.controller.d.ts.map