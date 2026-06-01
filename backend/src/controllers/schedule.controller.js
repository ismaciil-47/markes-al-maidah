import { cathError, shorRes } from "../constants/messages.js";
import { prisma } from "../libs/prisma.js";
export const createSchedule = async (req, res) => {
    try {
        const { classId, endTime, startTime, subject, teacherId } = req.body;
        if (!classId || !endTime || !startTime || !subject || !teacherId) {
            shorRes(res, 400, "Fadlan geli xogta jadwalka");
            return;
        }
        if (startTime >= endTime) {
            shorRes(res, 400, "Waqtiga bilowga waa inuu ka horeeyaa waqtiga dhamaadka");
            return;
        }
        const cls = await prisma.class.findUnique({
            where: { id: classId },
        });
        if (!cls) {
            shorRes(res, 404, "Fasalkan mid jira maaha");
            return;
        }
        const teacher = await prisma.teacher.findUnique({
            where: { id: teacherId },
        });
        if (!teacher) {
            shorRes(res, 404, "Macalinkan mid jira maaha");
            return;
        }
        if (cls.teacherId !== teacherId) {
            shorRes(res, 400, "Macalinkan maaha macalinka fasalkan");
            return;
        }
        const conflict = await prisma.classSchedule.findFirst({
            where: {
                classId,
                startTime: { lt: endTime },
                endTime: { gt: startTime },
            },
        });
        if (conflict) {
            shorRes(res, 400, "Waqtigan jadwal hore ayaa u jira");
            return;
        }
        const created = await prisma.classSchedule.create({
            data: {
                endTime,
                startTime,
                subject: subject.trim(),
                teacherId,
                classId,
            },
        });
        shorRes(res, 201, "Jadwalka fasalka si guul leh ayaa loo sameeyay", created);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const updateSchedule = async (req, res) => {
    try {
        const { id } = req.params;
        const { classId, endTime, startTime, subject, teacherId } = req.body;
        if (!id || isNaN(Number(id))) {
            shorRes(res, 400, "fadlan sax id-ga");
            return;
        }
        const schedule = await prisma.classSchedule.findUnique({
            where: {
                id: Number(id),
            },
        });
        if (!schedule) {
            shorRes(res, 404, "jadwalkan mid hore u jiray maaha");
            return;
        }
        const newStart = startTime ?? schedule.startTime;
        const newEnd = endTime ?? schedule.endTime;
        if (newStart >= newEnd) {
            shorRes(res, 400, "Waqtiga bilowga waa inuu ka horeeyaa waqtiga dhamaadka");
            return;
        }
        const cls = await prisma.class.findUnique({
            where: {
                id: classId ?? schedule.classId,
            },
        });
        if (!cls) {
            shorRes(res, 404, "fasalkan mid jira maaha");
            return;
        }
        if (teacherId) {
            const teacher = await prisma.teacher.findUnique({
                where: { id: teacherId },
            });
            if (!teacher) {
                shorRes(res, 404, "Macalinkan mid jira maaha");
                return;
            }
            if (cls.teacherId !== teacherId) {
                shorRes(res, 400, "Macalinkan maaha macalinka fasalkan");
                return;
            }
        }
        if (cls.teacherId !== teacherId) {
            shorRes(res, 400, "macalinkan maaha macalinka fasal-kan");
            return;
        }
        const conflict = await prisma.classSchedule.findFirst({
            where: {
                classId: classId ?? schedule.classId,
                id: { not: Number(id) },
                startTime: { lt: endTime ?? schedule.endTime },
                endTime: { gt: startTime ?? schedule.startTime },
            },
        });
        if (conflict) {
            shorRes(res, 400, "Waqtigan jadwal hore ayaa u jira");
            return;
        }
        const updated = await prisma.classSchedule.update({
            where: {
                id: Number(id),
            },
            data: {
                classId: classId ?? schedule.classId,
                endTime: endTime ?? schedule.endTime,
                startTime: startTime ?? schedule.startTime,
                subject: subject ?? schedule.subject,
                teacherId: teacherId ?? schedule.teacherId,
            },
        });
        shorRes(res, 200, "jadwalka si guul leh ayaa loo badalay", updated);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const deleteSchedule = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || isNaN(Number(id))) {
            shorRes(res, 400, "fadlan sax id-ga");
            return;
        }
        const schedule = await prisma.classSchedule.findUnique({
            where: {
                id: Number(id),
            },
        });
        if (!schedule) {
            shorRes(res, 404, "jadwalkan mid jira maaha");
            return;
        }
        await prisma.classSchedule.delete({
            where: {
                id: Number(id),
            },
        });
        shorRes(res, 200, "jadwalka si guul leh ayaa loo saray");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const getAllSchedule = async (req, res) => {
    try {
        const { page = "1", limit = "10", search = "", classId, teacherId, startTime, endTime, } = req.query;
        const pageNumber = Number(page);
        const limitNumber = Number(limit);
        const skip = (pageNumber - 1) * limitNumber;
        const where = {};
        if (classId && !isNaN(Number(classId))) {
            where.classId = Number(classId);
        }
        if (teacherId && !isNaN(Number(teacherId))) {
            where.teacherId = Number(teacherId);
        }
        if (search) {
            where.subject = {
                contains: String(search),
                mode: "insensitive",
            };
        }
        if (startTime && endTime) {
            where.startTime = {
                gte: String(startTime),
            };
            where.endTime = {
                lte: String(endTime),
            };
        }
        const [schedules, total] = await Promise.all([
            prisma.classSchedule.findMany({
                where,
                skip,
                take: limitNumber,
                include: {
                    class: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    teacher: {
                        include: {
                            user: {
                                select: {
                                    fullName: true,
                                    image: true,
                                },
                            },
                        },
                    },
                },
                orderBy: {
                    startTime: "asc",
                },
            }),
            prisma.classSchedule.count({
                where,
            }),
        ]);
        res.status(200).json({
            message: "jadwalda si guul leh ayaa loo helay",
            schedules,
            pagination: {
                page: pageNumber,
                limit: limitNumber,
                total,
                totalPages: Math.ceil(total / limitNumber),
            },
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
//# sourceMappingURL=schedule.controller.js.map