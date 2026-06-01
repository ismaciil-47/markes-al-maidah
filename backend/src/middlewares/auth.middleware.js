import { auth } from "../constants/messages.js";
import jwt from "jsonwebtoken";
import "dotenv/config";
export const authenticationMiddleware = async (req, res, next) => {
    try {
        const headers = req?.headers?.authorization;
        if (!headers) {
            res.status(401).json({
                message: auth,
            });
            return;
        }
        const token = headers.split(" ")[1];
        if (!token) {
            res.status(401).json({
                message: auth,
            });
            return;
        }
        const decode = jwt.verify(token, process.env.JWT_SECRET_KEY);
        if (!decode) {
            res.status(401).json({
                message: auth,
            });
            return;
        }
        req.userId = decode.userId;
        next();
    }
    catch (error) {
        return res.status(401).json({ message: "Unauthorized" });
    }
};
//# sourceMappingURL=auth.middleware.js.map