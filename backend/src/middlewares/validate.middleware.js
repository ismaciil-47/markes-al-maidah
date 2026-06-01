import { validationResult } from "express-validator";
export const validateMiddleware = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: errors.array(),
        });
    }
    next();
};
//# sourceMappingURL=validate.middleware.js.map