import { cathError, shorRes } from "../constants/messages.js";
import { prisma } from "../libs/prisma.js";
import { sendEmail } from "../services/sendEmail.service.js";
import { sendWhatsApp } from "../services/whatsApp.service.js";
export const createNotification = async (req, res) => {
    try {
        const { message, title, userId } = req.body;
        if (!message || !title || !userId) {
            shorRes(res, 400, "fadlan gali xogta aad diraysid");
            return;
        }
        const user = await prisma.user.findUnique({
            where: {
                id: userId,
            },
        });
        if (!user) {
            shorRes(res, 404, "user-kan mid jira maaha");
            return;
        }
        const created = await prisma.notification.create({
            data: {
                message,
                title,
                userId,
            },
            include: {
                user: {
                    select: {
                        fullName: true,
                        email: true,
                        image: true,
                    },
                },
            },
        });
        await sendEmail(user.email, title, message);
        await sendWhatsApp(user.phone, message);
        shorRes(res, 200, "si guul leh ayaad farinta u dirtay", created);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const getMessage = async (req, res) => {
    try {
        const id = req.userId;
        if (!id || isNaN(Number(id))) {
            shorRes(res, 404, "un-authorized, fadlan marka hore login samee");
            return;
        }
        const messages = await prisma.notification.findMany({
            where: {
                userId: Number(id),
            },
            orderBy: {
                createdAt: "desc",
            },
        });
        await prisma.notification.updateMany({
            where: {
                userId: Number(id),
            },
            data: {
                isRead: true,
            },
        });
        shorRes(res, 200, "fariimaha si guul leh ayaad u heshay", messages);
    }
    catch (error) {
        cathError(error, res);
    }
};
//# sourceMappingURL=notification.controller.js.map