import type { Response } from "express";
import type { AuthRequest } from "../utils/auth.utlis.js";
export declare const createSubcis: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateSubcis: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAllSubcisPending: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAllSubcisCompleted: (req: AuthRequest, res: Response) => Promise<void>;
export declare const SubcisHistory: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteSubcis: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=subcis.controller.d.ts.map