import jwt from "jsonwebtoken";
import "dotenv/config";
export const generateToken = (userId, res) => {
    const access_token = jwt.sign({ userId }, process.env.JWT_SECRET_KEY, {
        expiresIn: "15d",
    });
    const refresh_token = jwt.sign({ userId }, process.env.JWT_REFRESH_TOKEN, {
        expiresIn: "30d",
    });
    return { access_token, refresh_token };
};
//# sourceMappingURL=jwt.service.js.map