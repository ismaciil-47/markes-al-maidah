import type { Response } from "express";
import type { AuthRequest } from "../utils/auth.utlis.js";
export declare const createParent: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateParent: (import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>> | ((req: AuthRequest, res: Response) => Promise<void>))[];
export declare const deleteParent: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAllParenst: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getParentById: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getStudentParent: (req: AuthRequest, res: Response) => Promise<void>;
export declare const paymentHistory: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=parent.controller.d.ts.map