import type { Response } from "express";
import type { AuthRequest } from "../utils/auth.utlis.js";
export declare const createExam: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateExam: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteExam: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAllExams: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getExamByClass: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=exam.controller.d.ts.map