import jwt from "jsonwebtoken";
import { cathError, fill, serverError, shorRes, } from "../constants/messages.js";
import argon2 from "argon2";
import { prisma } from "../libs/prisma.js";
import { generateToken } from "../services/jwt.service.js";
import { generateCode } from "../services/code.service.js";
import { sendEmail, sendEmailMessage } from "../services/sendEmail.service.js";
import { sendWhatsApp } from "../services/whatsApp.service.js";
import multer from "multer";
import cloudinary from "../services/cloudinary.service.js";
import { Role } from "../generated/prisma/index.js";
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads");
    },
    filename: function (req, file, cb) {
        cb(null, file.originalname);
    },
});
const upload = multer({ storage });
export const registerUser = [
    upload.single("image"),
    async (req, res) => {
        try {
            const data = req.body;
            const image = req.file ? req.file.filename : null;
            if (!data.confirm ||
                !data.fullName ||
                !data.password ||
                !data.phone ||
                !data.role ||
                !data.email) {
                res.status(400).json({
                    message: fill,
                });
                return;
            }
            const email = await prisma.user.findFirst({
                where: {
                    email: data.email,
                },
            });
            if (email) {
                res.status(400).json({
                    message: "email already exist",
                });
                return;
            }
            const phone = await prisma.user.findFirst({
                where: {
                    phone: data.phone,
                },
            });
            if (phone) {
                res.status(400).json({
                    message: "phone number already exist",
                });
                return;
            }
            if (data.confirm !== data.password) {
                res.status(400).json({
                    message: "The password must match confirm password",
                });
                return;
            }
            const hashPassword = await argon2.hash(data.password);
            const newUser = await prisma.user.create({
                data: {
                    email: data.email,
                    fullName: data.fullName,
                    password: hashPassword,
                    role: data.role,
                    phone: data.phone,
                    image,
                },
            });
            const code = Math.floor(100000 + Math.random() * 900000).toString();
            const expiresAt = new Date();
            expiresAt.setMinutes(expiresAt.getMinutes() + 10);
            await prisma.oTP.create({
                data: {
                    code,
                    expiresAt,
                    userId: newUser.id,
                },
            });
            await sendEmail(newUser?.email, "Markiz Al-Maa'idah Verification code", `${code} is your verification code. For your security do not share this code`);
            const { password: _, ...rest } = newUser;
            if (!newUser) {
                res.status(404).json({
                    message: "User not found",
                });
                return;
            }
            res.status(201).json({
                message: "Successfully Created",
                user: rest,
            });
        }
        catch (error) {
            cathError(error, res);
        }
    },
];
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            res.status(400).json({
                message: fill,
            });
            return;
        }
        const user = await prisma.user.findFirst({
            where: {
                email,
            },
        });
        if (!user) {
            res.status(400).json({
                message: "email or password incorrect",
            });
            return;
        }
        const { password: _, ...rest } = user;
        const confirm_password = await argon2.verify(user.password, password);
        if (!confirm_password) {
            res.status(400).json({
                message: "email or password incorrect",
            });
            return;
        }
        if (!user.isActive) {
            res.status(400).json({
                message: "Your account is disabled. Contact the administrator to reactivate it.",
            });
            return;
        }
        const token = generateToken(user.id, res);
        res.status(200).json({
            message: "Successfully Login",
            user: rest,
            token,
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
export const whoami = async (req, res) => {
    try {
        const user = await prisma.user.findFirst({
            where: {
                id: req.userId,
            },
        });
        if (!user) {
            shorRes(res, 404, "user not found");
            return;
        }
        const { password: _, ...rest } = user;
        shorRes(res, 200, "found user", rest);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const userDeleteTemporery = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const user = await prisma.user.findFirst({
            where: {
                id,
            },
        });
        if (!user) {
            shorRes(res, 404, "user not found");
            return;
        }
        if (!user.isActive) {
            shorRes(res, 400, "user already deleted");
            return;
        }
        await prisma.user.update({
            where: {
                id,
            },
            data: {
                isActive: false,
            },
        });
        shorRes(res, 200, "user successfully deleted");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const getUserRecyclePin = async (req, res) => {
    try {
        const user = await prisma.user.findMany({
            where: {
                isActive: false,
            },
        });
        if (!user) {
            shorRes(res, 404, "No deleted user");
            return;
        }
        const withoutPassword = user.map(({ password, ...rest }) => rest);
        shorRes(res, 200, "Get all users are deleted temporery", withoutPassword);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const restorUser = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!id) {
            shorRes(res, 404, "you must provide ID");
            return;
        }
        const user = await prisma.user.findFirst({
            where: {
                id,
            },
        });
        if (user?.isActive) {
            shorRes(res, 404, "user already is not deleted");
            return;
        }
        await prisma.user.update({
            where: {
                id,
            },
            data: {
                isActive: true,
            },
        });
        shorRes(res, 200, "user seccessfully restored");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const updateUserByAdmin = async (req, res) => {
    try {
        const data = req.body;
        if (data.id === null) {
            shorRes(res, 400, "enter user id");
            return;
        }
        if (!data.fullName || !data.phone || !data.role) {
            shorRes(res, 400, "please fill all inputs");
            return;
        }
        const user = await prisma.user.findFirst({
            where: {
                id: data.id,
            },
        });
        if (!user) {
            shorRes(res, 400, "user is not exist");
            return;
        }
        await prisma.user.update({
            where: {
                id: data.id,
            },
            data: {
                fullName: data.fullName,
                role: data.role,
                phone: data.phone,
            },
        });
        shorRes(res, 200, "user updated successfully");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const updateUserByself = async (req, res) => {
    try {
        const data = req.body;
        if (data.id === null) {
            shorRes(res, 400, "Please enter your id");
            return;
        }
        if (data.OldPassword === "" ||
            data.confirm === "" ||
            data.email === "" ||
            data.fullName === "" ||
            data.newPassword === "" ||
            data.phone === "" ||
            data.role === "") {
            shorRes(res, 400, "please fill all the inputs");
            return;
        }
        const user = await prisma.user.findFirst({
            where: {
                id: data.id,
            },
        });
        if (!user) {
            shorRes(res, 400, "user is not exist");
            return;
        }
        const isMatch = await argon2.verify(user.password, data.OldPassword);
        if (!isMatch) {
            shorRes(res, 400, "your old password is not correct");
            return;
        }
        if (data.newPassword !== data.confirm) {
            shorRes(res, 400, "the password must mutch a cofirm password");
            return;
        }
        const isHash = await argon2.hash(data.newPassword);
        const updated = await prisma.user.update({
            where: {
                id: data.id,
            },
            data: {
                fullName: data.fullName,
                email: data.email,
                phone: data.phone,
                role: data.role,
                password: isHash,
            },
        });
        shorRes(res, 200, "Successfully updated");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const updateSome = async (req, res) => {
    try {
        const data = req.body;
        const user = await prisma.user.findFirst({
            where: {
                id: data.id,
            },
        });
        if (!user) {
            res.status(400).json({
                message: "user is not exist",
            });
            return;
        }
        if (!data.OldPassword || !data.confirm || !data.newPassword) {
            shorRes(res, 400, "please fill all inputs");
            return;
        }
        const isMatch = await argon2.verify(user.password, data.OldPassword);
        if (!isMatch) {
            shorRes(res, 400, "your old password is not correct");
            return;
        }
        if (data.newPassword !== data.confirm) {
            shorRes(res, 400, "the password must mutch a cofirm password");
            return;
        }
        const hash = await argon2.hash(data.newPassword);
        await prisma.user.update({
            where: {
                id: data.id,
            },
            data: {
                fullName: data.fullName,
                password: hash,
                role: data.role,
            },
        });
        shorRes(res, 200, "Successfully changed your password");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const updateName = async (req, res) => {
    try {
        const { fullName } = req.body;
        const userId = req.userId;
        if (!userId) {
            shorRes(res, 401, "user ID is not provided");
            return;
        }
        if (!fullName || fullName.trim().length < 3) {
            shorRes(res, 400, "Please enter a valid fullName");
            return;
        }
        if (typeof fullName !== "string") {
            shorRes(res, 400, "Invalid fullName format");
        }
        await prisma.user.update({
            where: { id: userId },
            data: { fullName },
        });
        shorRes(res, 200, "Successfully changed your fullName");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const deleteUserByAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || isNaN(Number(id))) {
            shorRes(res, 400, "user ID is not provided");
            return;
        }
        const user = await prisma.user.findFirst({
            where: {
                id: +id,
            },
        });
        if (!user) {
            shorRes(res, 404, "user is not found");
            return;
        }
        await prisma.user.delete({
            where: {
                id: +id,
            },
        });
        shorRes(res, 200, `user ${user.id} deleted permenantly`);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const deleteUserBySelf = async (req, res) => {
    try {
        const id = req.userId;
        if (!id || isNaN(Number(id))) {
            shorRes(res, 400, "user ID is not provided");
            return;
        }
        const user = await prisma.user.findFirst({
            where: {
                id: id,
            },
        });
        if (!user) {
            shorRes(res, 404, "user is not found");
            return;
        }
        await prisma.user.delete({
            where: {
                id: user.id,
            },
        });
        shorRes(res, 200, `user ${user.id} deleted permenantly`);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const changeRole = async (req, res) => {
    try {
        const { role, id } = req.body;
        if (id === null) {
            shorRes(res, 400, "user ID is not provided");
            return;
        }
        const user = await prisma.user.findFirst({
            where: {
                id,
            },
        });
        if (!user) {
            shorRes(res, 404, "user not found");
            return;
        }
        if (user.role == role) {
            shorRes(res, 400, `user role is already ${role}`);
            return;
        }
        await prisma.user.update({
            where: {
                id,
            },
            data: {
                role,
            },
        });
        shorRes(res, 200, `user successfully changes role to: ${role}`);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const sendEmailCode = async (req, res) => {
    try {
        if (!req.userId) {
            shorRes(res, 400, "user ID is not provided");
            return;
        }
        const user = await prisma.user.findFirst({
            where: {
                id: req.userId,
            },
        });
        if (!user)
            shorRes(res, 404, "user is not found");
        if (!user?.email)
            shorRes(res, 400, "user have not email");
        const code = generateCode();
        const expire = new Date(Date.now() + 2 * 60 * 1000);
        await prisma.oTP.create({
            data: {
                code,
                expiresAt: expire,
                userId: req.userId,
            },
        });
        await sendEmail(user?.email, "Markiz Al-Maa'idah Verification code", `${code} is your verification code. For your security do not share this code`);
        shorRes(res, 200, "Verification code sent successfully");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const sendPhoneCode = async (req, res) => {
    try {
        const user = await prisma.user.findFirst({
            where: {
                id: req.userId,
            },
        });
        if (!user) {
            shorRes(res, 404, "user not found");
            return;
        }
        const phone = user.phone;
        const expire = new Date(Date.now() + 5 * 60 * 1000);
        const code = generateCode();
        if (!phone) {
            shorRes(res, 400, "Please enter phone number");
            return;
        }
        await prisma.oTP.create({
            data: {
                code,
                expiresAt: expire,
                userId: user.id,
            },
        });
        await sendWhatsApp(phone, `${code} is your verification code. For your security do not share this code`);
        shorRes(res, 200, "Verification code sent successfully");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const verifyEmail = async (req, res) => {
    try {
        const user = await prisma.user.findFirst({
            where: {
                id: req.userId,
            },
        });
        if (!user) {
            return shorRes(res, 400, "User not found");
        }
        const { code } = req.body;
        if (!code) {
            return shorRes(res, 400, "Please enter your verification code");
        }
        if (user.isEmailVerify) {
            return shorRes(res, 400, "User already verified");
        }
        const confirmCode = await prisma.oTP.findFirst({
            where: {
                userId: user.id,
            },
            orderBy: {
                createdAt: "desc",
            },
        });
        if (!confirmCode) {
            return shorRes(res, 404, "No verification code registered");
        }
        if (confirmCode.expiresAt.getTime() < Date.now()) {
            await prisma.oTP.delete({
                where: {
                    id: confirmCode.id,
                },
            });
            return shorRes(res, 400, "Verification code expired");
        }
        const isValid = String(confirmCode.code).trim() === String(code).trim();
        if (!isValid) {
            return shorRes(res, 400, "Verification code incorrect");
        }
        await prisma.user.update({
            where: {
                id: user.id,
            },
            data: {
                isEmailVerify: true,
            },
        });
        await prisma.oTP.update({
            where: {
                id: confirmCode.id,
            },
            data: {
                isVerified: true,
            },
        });
        return shorRes(res, 200, "Verification successful");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const verfyPhone = async (req, res) => {
    try {
        const user = await prisma.user.findFirst({
            where: {
                id: req.userId,
            },
        });
        if (!user) {
            shorRes(res, 404, "user not found");
            return;
        }
        const { code } = req.body;
        if (!code) {
            shorRes(res, 400, "please enter your verification code");
            return;
        }
        if (user.isPhoneVerify) {
            shorRes(res, 400, "user already verified");
            return;
        }
        const confirmCode = await prisma.oTP.findFirst({
            where: {
                userId: req.userId,
            },
            orderBy: {
                createdAt: "desc",
            },
        });
        if (!confirmCode) {
            shorRes(res, 404, "No verification code registered");
            return;
        }
        if (confirmCode.expiresAt.getTime() < Date.now()) {
            await prisma.oTP.delete({
                where: {
                    id: confirmCode.id,
                },
            });
            shorRes(res, 400, "Verification code expired");
            return;
        }
        if (confirmCode.code !== code) {
            shorRes(res, 400, "Verification code incorrect");
            return;
        }
        await prisma.user.update({
            where: {
                id: user.id,
            },
            data: {
                isPhoneVerify: true,
            },
        });
        await prisma.oTP.update({
            where: {
                id: confirmCode.id,
            },
            data: {
                isVerified: true,
            },
        });
        shorRes(res, 200, "Verification code successfully");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const verifyResetCode = async (req, res) => {
    try {
        const { email, code } = req.body;
        if (!email || !code) {
            return shorRes(res, 400, "Please fill the inputs");
        }
        const user = await prisma.user.findFirst({
            where: { email },
        });
        if (!user) {
            return shorRes(res, 404, "User not found");
        }
        const confirmCode = await prisma.oTP.findFirst({
            where: {
                userId: user.id,
                isVerified: false,
            },
            orderBy: {
                createdAt: "desc",
            },
        });
        if (!confirmCode) {
            return shorRes(res, 404, "No verification code registered");
        }
        if (confirmCode.expiresAt.getTime() < Date.now()) {
            await prisma.oTP.delete({
                where: { id: confirmCode.id },
            });
            return shorRes(res, 400, "Verification code expired");
        }
        const isValid = String(confirmCode.code).trim() === String(code).trim();
        if (!isValid) {
            return shorRes(res, 400, "Incorrect verification code");
        }
        await prisma.oTP.update({
            where: { id: confirmCode.id },
            data: {
                isVerified: true,
            },
        });
        return shorRes(res, 200, "Verification code is correct, proceed to reset password");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const resetPassword = async (req, res) => {
    try {
        const userId = req.userId;
        const { newPassword, confirmPassword } = req.body;
        if (!newPassword || !confirmPassword) {
            shorRes(res, 400, "Please enter your new password");
            return;
        }
        if (newPassword !== confirmPassword) {
            shorRes(res, 400, "the password must mutch a cofirm password");
            return;
        }
        const user = await prisma.user.findFirst({
            where: {
                id: userId,
            },
        });
        if (!user) {
            shorRes(res, 404, "user not found");
            return;
        }
        const verification = await prisma.oTP.findFirst({
            where: {
                userId: user.id,
            },
            orderBy: {
                createdAt: "desc",
            },
        });
        if (!verification) {
            shorRes(res, 404, "verification code not found");
            return;
        }
        if (!verification.isVerified) {
            shorRes(res, 400, "Not verified");
            return;
        }
        const hashPassword = await argon2.hash(newPassword);
        await prisma.user.update({
            where: {
                id: user.id,
            },
            data: {
                password: hashPassword,
            },
        });
        shorRes(res, 200, "password changed successfully");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const refreshToken = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            shorRes(res, 401, "Unauthorized - no refresh token provided");
            return;
        }
        const refreshToken = authHeader.split(" ")[1];
        const decod = jwt.verify(refreshToken, process.env.JWT_REFRESH_TOKEN);
        const accessToken = jwt.sign({ userId: decod.userId }, process.env.JWT_SECRET_KEY, { expiresIn: "15m" });
        res.status(201).json({
            accessToken,
        });
        res.status(200).json({});
    }
    catch (error) {
        shorRes(res, 401, "Unauthorized - invalid or expired refresh token");
    }
};
export const sendEmailMessages = async (req, res) => {
    try {
        const { message, email, fullName, subject } = req.body;
        if (!message || !email || !fullName || !subject) {
            shorRes(res, 400, "please fill inputs");
            return;
        }
        await sendEmailMessage(email, message, subject);
        shorRes(res, 200, "Email sended successfully");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const forgetPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            shorRes(res, 400, "email is required");
            return;
        }
        const user = await prisma.user.findFirst({
            where: {
                email,
            },
        });
        if (!user) {
            shorRes(res, 404, "user not found");
            return;
        }
        if (!user.email) {
            shorRes(res, 400, "user have not emial");
            return;
        }
        const code = generateCode();
        const expire = new Date(Date.now() + 2 * 60 * 1000);
        await prisma.oTP.create({
            data: {
                code,
                expiresAt: expire,
                userId: user.id,
            },
        });
        await sendEmail(user?.email, "Markiz Al-Maa'idah Verification code", `${code} is your verification code. For your security do not share this code`);
        shorRes(res, 200, "Verification code sent successfully");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const getAllusers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const status = req.query.status || "all";
        const role = req.query.role || "all";
        let where = {};
        if (status === "active")
            where.isActive = true;
        if (status === "suspend")
            where.isActive = false;
        if (role === Role.ADMIN)
            where.role = Role.ADMIN;
        if (role === Role.PARENT)
            where.role = Role.PARENT;
        if (role === Role.STUDENT)
            where.role = Role.STUDENT;
        if (role === Role.TEACHER)
            where.role = Role.TEACHER;
        const [users, usersCount, activrCount, suspendCount] = await Promise.all([
            prisma.user.findMany({
                skip,
                take: limit,
                where,
                select: {
                    id: true,
                    image: true,
                    fullName: true,
                    email: true,
                    isActive: true,
                    phone: true,
                    role: true,
                },
            }),
            prisma.user.count({ where }),
            prisma.user.count({ where: { ...where, isActive: true } }),
            prisma.user.count({ where: { ...where, isActive: false } }),
        ]);
        res.status(200).json({
            message: "Fatched all users",
            users,
            number: usersCount || 0,
            activeCount: activrCount || 0,
            suspendCount: suspendCount || 0,
            pagination: {
                page,
                limit,
                totalPages: usersCount > 0 ? Math.ceil(usersCount / limit) : 0,
            },
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
export const getSingleUser = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await prisma.user.findUnique({
            where: {
                id: Number(id),
            },
            select: {
                id: true,
                image: true,
                fullName: true,
                email: true,
                isActive: true,
                phone: true,
                role: true,
            },
        });
        if (!user) {
            shorRes(res, 404, "user not found");
            return;
        }
        shorRes(res, 200, "user found", user);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const changeImage = async (req, res) => {
    try {
        if (!req.userId) {
            shorRes(res, 401, "No user ID provided");
            return;
        }
        if (!req.file) {
            shorRes(res, 400, "No image provided");
            return;
        }
        const user = await prisma.user.findUnique({
            where: { id: req.userId },
        });
        if (!user) {
            shorRes(res, 404, "User not found");
            return;
        }
        const cloudinaryImage = await cloudinary.uploader.upload(req.file.path, {
            folder: "uploads",
        });
        const updatedUser = await prisma.user.update({
            where: { id: req.userId },
            data: {
                image: cloudinaryImage.secure_url,
            },
        });
        shorRes(res, 200, "Image updated successfully");
    }
    catch (error) {
        cathError(error, res);
    }
};
//# sourceMappingURL=auth.controller.js.map