import type { Response } from "express";
export declare const auth = "Please log in to continue";
export declare const serverError = "Oops! something went wrong please try again!";
export declare const fill = "Please fill all inputs ";
export declare const cathError: (error: any, res: Response) => void;
export declare const shorRes: (res: Response, statusCode: number, message: string, data?: any) => void;
//# sourceMappingURL=messages.d.ts.map