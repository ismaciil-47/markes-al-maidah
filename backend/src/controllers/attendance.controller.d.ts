import type { Response } from "express";
import type { AuthRequest } from "../utils/auth.utlis.js";
export declare const markAttendanceStudent: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateAttedanceStudent: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getClassStudentsAttendance: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteAttendance: (req: AuthRequest, res: Response) => Promise<void>;
export declare const markAttendanceTeacher: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateAttedanceTeacher: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteAttendanceTeacher: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAllTeachersAttendance: (req: AuthRequest, res: Response) => Promise<void | Response<any, Record<string, any>>>;
//# sourceMappingURL=attendance.controller.d.ts.map