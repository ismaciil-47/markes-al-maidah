import type { Response } from "express";
import type { AuthRequest } from "../utils/auth.utlis.js";
export declare const createResult: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateResult: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteResult: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAllResults: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getExamResults: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=result.controller.d.ts.map