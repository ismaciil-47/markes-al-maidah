import { prisma } from "../libs/prisma.js";
export const sendNotifications = async (userId, message, title) => {
    try {
        await prisma.notification.create({
            data: {
                message,
                userId,
                title,
            },
        });
    }
    catch (error) {
        console.log("Error Sending Notification", error);
        throw new Error("Error Sending Notification");
    }
};
//# sourceMappingURL=sendNotifications.service.js.map