import type { AuthRequest } from "../utils/auth.utlis.js";
import type { Response } from "express";
export declare const createPayment: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updatePaymentStatus: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deletePayment: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getPaymentsReport: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAllPayments: (req: AuthRequest, res: Response) => Promise<void>;
export declare const createPaymentStudentItem: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getStudentPaidClass: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getStudentUnpaidClass: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=payment.controller.d.ts.map