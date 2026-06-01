import type { Response } from "express";
import type { AuthRequest } from "../utils/auth.utlis.js";
export declare const createSalary: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateSalary: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteSalary: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getRecyclebin: (req: AuthRequest, res: Response) => Promise<void>;
export declare const restoreSalary: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAllSalary: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=teacherSalary.controller.d.ts.map