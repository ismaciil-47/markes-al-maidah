import type { Response } from "express";
import type { AuthRequest } from "../utils/auth.utlis.js";
export declare const createHalaqa: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateHalaqa: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteHalaqa: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAllHalaqa: (req: AuthRequest, res: Response) => Promise<void>;
export declare const setHalaqaLeader: (req: AuthRequest, res: Response) => Promise<void>;
export declare const removeHalaqaLeader: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAllStudentsHalaqa: (req: AuthRequest, res: Response) => Promise<void>;
export declare const changeTeacher: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getHalaqaSubcisProgress: (req: AuthRequest, res: Response) => Promise<void>;
export declare const addHalaqaStudents: (req: AuthRequest, res: Response) => Promise<void>;
export declare const removeHalaqaStudents: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=haqala.controller.d.ts.map