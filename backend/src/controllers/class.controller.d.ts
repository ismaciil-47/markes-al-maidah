import type { Response } from "express";
import type { AuthRequest } from "../utils/auth.utlis.js";
export declare const createClass: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAllClasses: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getClassById: (req: AuthRequest, res: Response) => Promise<void>;
export declare const changeTeacherClass: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateClass: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteClass: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getClassStudent: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getClassHalaqas: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getClassSchedule: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getClassExams: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getClassAttendanceReport: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getClassResultsSummary: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=class.controller.d.ts.map