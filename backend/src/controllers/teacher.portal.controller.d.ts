import type { Response } from "express";
import type { AuthRequest } from "../utils/auth.utlis.js";
export declare const getTeacherDashboard: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getTeacherOwnClasses: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getTeacherOwnHalaqas: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getTeacherOwnStudents: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getTeacherOwnSchedule: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getTeacherOwnSalary: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getTeacherOwnAttendance: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getTeacherClassDetail: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getTeacherClassStudents: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getTeacherClassAttendance: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getTeacherClassExams: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getTeacherClassResults: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=teacher.portal.controller.d.ts.map