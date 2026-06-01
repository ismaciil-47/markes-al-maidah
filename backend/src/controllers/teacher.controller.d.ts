import type { Response } from "express";
import type { AuthRequest } from "../utils/auth.utlis.js";
export declare const createTeacher: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateTeacher: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteTeacher: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAllTeachers: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getTeacherById: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getTeacherClasses: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getTeacherHalaqa: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getScheduleTeacher: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deActiveTeacher: (req: AuthRequest, res: Response) => Promise<void>;
export declare const activeTeacher: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getStudentTeacher: (req: AuthRequest, res: Response) => Promise<void>;
export declare const teacherHistorySalary: (req: AuthRequest, res: Response) => Promise<void>;
export declare const teacherAttendanceHistory: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=teacher.controller.d.ts.map