import { cathError, shorRes } from "../constants/messages.js";
import { prisma } from "../libs/prisma.js";
export const markAttendanceStudent = async (req, res) => {
    try {
        const { studentId, status, date } = req.body;
        if (!studentId || !status || !date) {
            shorRes(res, 400, "fadlan gali xogta xaadiriska");
            return;
        }
        const attendanceDate = new Date(date);
        if (isNaN(attendanceDate.getTime())) {
            shorRes(res, 400, "taariikhda xaadiriska sax maaha");
            return;
        }
        const today = new Date();
        if (attendanceDate > today) {
            shorRes(res, 400, "lama diiwaan gelin karo xaadiris mustaqbalka");
            return;
        }
        const student = await prisma.student.findUnique({
            where: { id: studentId },
        });
        if (!student) {
            shorRes(res, 404, "ardaygan mid jira maaha");
            return;
        }
        const startOfDay = new Date(attendanceDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(attendanceDate);
        endOfDay.setHours(23, 59, 59, 999);
        const exists = await prisma.attendance.findFirst({
            where: {
                studentId,
                date: {
                    gte: startOfDay,
                    lte: endOfDay,
                },
            },
        });
        if (exists) {
            shorRes(res, 400, "ardaygan maanta hore ayaa loo xaadiriyay");
            return;
        }
        const created = await prisma.attendance.create({
            data: {
                studentId,
                status: status,
                date: attendanceDate,
            },
        });
        shorRes(res, 201, "si guul leh ayaa ardayga loo xaadiriyay");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const updateAttedanceStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const { studentId, status } = req.body;
        if (!id || isNaN(Number(id))) {
            shorRes(res, 400, "fadlan id-ga sax");
            return;
        }
        const attendance = await prisma.attendance.findUnique({
            where: {
                id: Number(id),
            },
        });
        if (!attendance) {
            shorRes(res, 404, "xadiriskan mid jira maaha");
            return;
        }
        if (studentId) {
            const student = await prisma.student.findUnique({
                where: {
                    id: studentId,
                },
            });
            if (!student) {
                shorRes(res, 404, "ardaygan mid jira maaha");
                return;
            }
        }
        const today = new Date();
        const attendanceDate = new Date(attendance.date);
        const isToday = today.toDateString() === attendanceDate.toDateString();
        if (!isToday) {
            shorRes(res, 400, "xaadiriska lama badali karo haddii uu yahay maalin hore");
            return;
        }
        const updated = await prisma.attendance.update({
            where: {
                id: Number(id),
            },
            data: {
                status: status ?? attendance.status,
                studentId: studentId ?? attendance.studentId,
            },
        });
        shorRes(res, 200, "ardayga si guul leh ayaa xadiriskiisa loo badalay");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const getClassStudentsAttendance = async (req, res) => {
    try {
        const { classId } = req.params;
        const { page = "1", limit = "10", date } = req.query;
        if (!classId || isNaN(Number(classId))) {
            shorRes(res, 400, "fadlan sax id-ga fasalka");
            return;
        }
        const pageNumber = Math.max(1, Number(page));
        const limitNumber = Math.min(100, Number(limit));
        const skip = (pageNumber - 1) * limitNumber;
        const attendanceDate = date ? new Date(String(date)) : new Date();
        const startOfDay = new Date(attendanceDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(attendanceDate);
        endOfDay.setHours(23, 59, 59, 999);
        const where = {
            classId: Number(classId),
        };
        const [students, total] = await Promise.all([
            prisma.student.findMany({
                where,
                skip,
                take: limitNumber,
                include: {
                    user: {
                        select: {
                            id: true,
                            fullName: true,
                            image: true,
                        },
                    },
                    attendance: {
                        where: {
                            date: {
                                gte: startOfDay,
                                lte: endOfDay,
                            },
                        },
                        select: {
                            id: true,
                            status: true,
                            date: true,
                        },
                    },
                },
            }),
            prisma.student.count({ where }),
        ]);
        if (students.length === 0) {
            shorRes(res, 404, "fasalkan arday ma leh");
            return;
        }
        shorRes(res, 200, "xaadiriska ardayda fasalka si guul leh ayaa loo helay", {
            data: students,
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
export const deleteAttendance = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || isNaN(Number(id))) {
            shorRes(res, 400, "fadlan sax id-ga");
            return;
        }
        const attendance = await prisma.attendance.findUnique({
            where: { id: Number(id) },
        });
        if (!attendance) {
            shorRes(res, 404, "xaadiriskan mid jira maaha");
            return;
        }
        const today = new Date();
        const attendanceDate = new Date(attendance.date);
        if (today.toDateString() !== attendanceDate.toDateString()) {
            shorRes(res, 400, "lama tirtiri karo xaadiris maalin hore");
            return;
        }
        await prisma.attendance.delete({
            where: { id: Number(id) },
        });
        return shorRes(res, 200, "xaadiriska si guul leh ayaa loo tirtiray");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const markAttendanceTeacher = async (req, res) => {
    try {
        const { teacherId, status, date } = req.body;
        if (!teacherId || !status || !date) {
            shorRes(res, 400, "fadlan gali xogta xaadiriska");
            return;
        }
        const attendanceDate = new Date(date);
        if (isNaN(attendanceDate.getTime())) {
            shorRes(res, 400, "taariikhda xaadiriska sax maaha");
            return;
        }
        const today = new Date();
        if (attendanceDate > today) {
            shorRes(res, 400, "lama diiwaan gelin karo xaadiris mustaqbalka");
            return;
        }
        const student = await prisma.teacher.findUnique({
            where: { id: teacherId },
        });
        if (!student) {
            shorRes(res, 404, "macalinkan mid jira maaha");
            return;
        }
        const startOfDay = new Date(attendanceDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(attendanceDate);
        endOfDay.setHours(23, 59, 59, 999);
        const exists = await prisma.teacherAttendance.findFirst({
            where: {
                teacherId,
                date: {
                    gte: startOfDay,
                    lte: endOfDay,
                },
            },
        });
        if (exists) {
            shorRes(res, 400, "macalinka maanta hore ayaa loo xaadiriyay");
            return;
        }
        const created = await prisma.teacherAttendance.create({
            data: {
                teacherId,
                status: status,
                date: attendanceDate,
            },
        });
        shorRes(res, 201, "si guul leh ayaa macalinka loo xaadiriyay");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const updateAttedanceTeacher = async (req, res) => {
    try {
        const { id } = req.params;
        const { teacherId, status } = req.body;
        if (!id || isNaN(Number(id))) {
            shorRes(res, 400, "fadlan id-ga sax");
            return;
        }
        const attendance = await prisma.teacherAttendance.findUnique({
            where: {
                id: Number(id),
            },
        });
        if (!attendance) {
            shorRes(res, 404, "xadiriskan mid jira maaha");
            return;
        }
        if (teacherId) {
            const student = await prisma.teacher.findUnique({
                where: {
                    id: teacherId,
                },
            });
            if (!student) {
                shorRes(res, 404, "macalinkan mid jira maaha");
                return;
            }
        }
        const today = new Date();
        const attendanceDate = new Date(attendance.date);
        const isToday = today.toDateString() === attendanceDate.toDateString();
        if (!isToday) {
            shorRes(res, 400, "xaadiriska lama badali karo haddii uu yahay maalin hore");
            return;
        }
        const updated = await prisma.teacherAttendance.update({
            where: {
                id: Number(id),
            },
            data: {
                status: status ?? attendance.status,
                teacherId: teacherId ?? attendance.teacherId,
            },
        });
        shorRes(res, 200, "macalinka si guul leh ayaa xadiriskiisa loo badalay", updated);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const deleteAttendanceTeacher = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || isNaN(Number(id))) {
            shorRes(res, 400, "fadlan sax id-ga");
            return;
        }
        const attendance = await prisma.teacherAttendance.findUnique({
            where: { id: Number(id) },
        });
        if (!attendance) {
            shorRes(res, 404, "xaadiriskan mid jira maaha");
            return;
        }
        const today = new Date();
        const attendanceDate = new Date(attendance.date);
        if (today.toDateString() !== attendanceDate.toDateString()) {
            shorRes(res, 400, "lama tirtiri karo xaadiris maalin hore");
            return;
        }
        await prisma.teacherAttendance.delete({
            where: { id: Number(id) },
        });
        return shorRes(res, 200, "xaadiriska si guul leh ayaa loo tirtiray");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const getAllTeachersAttendance = async (req, res) => {
    try {
        const { teacherId, status, date, page = "1", limit = "10" } = req.query;
        const skip = (Number(page) - 1) * Number(limit);
        const where = {};
        if (teacherId) {
            where.teacherId = Number(teacherId);
        }
        if (status) {
            where.status = status;
        }
        if (date) {
            const attendanceDate = new Date(String(date));
            attendanceDate.setHours(0, 0, 0, 0);
            const nextDay = new Date(attendanceDate);
            nextDay.setDate(nextDay.getDate() + 1);
            where.date = {
                gte: attendanceDate,
                lt: nextDay,
            };
        }
        const [attendances, total] = await Promise.all([
            prisma.teacherAttendance.findMany({
                where,
                skip,
                take: Number(limit),
                include: {
                    teacher: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    image: true,
                                    fullName: true,
                                    email: true,
                                },
                            },
                        },
                    },
                },
                orderBy: { date: "desc" },
            }),
            prisma.teacherAttendance.count({ where }),
        ]);
        if (attendances.length === 0) {
            return shorRes(res, 404, "wax xaadiris ah lama samayn");
        }
        return res.status(200).json({
            message: "xaadiriska macalimiinta si guul leh ayaa loo helay",
            data: attendances,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                totalPages: Math.ceil(total / Number(limit)),
            },
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
//# sourceMappingURL=attendance.controller.js.map