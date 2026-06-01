import { prisma } from "../libs/prisma.js";
import { shorRes, cathError } from "../constants/messages.js";
/**
 * TEACHER PORTAL
 * All endpoints enforce: the requesting user must be a TEACHER,
 * and only return data belonging to THAT teacher's classes/halaqas/students.
 */
// Helper: resolve teacher record from logged-in userId
const resolveTeacher = async (userId) => {
    return prisma.teacher.findUnique({
        where: { userId },
        include: {
            classes: { select: { id: true } },
            halaqas: { select: { id: true } },
        },
    });
};
// GET /teachers/me/dashboard
export const getTeacherDashboard = async (req, res) => {
    try {
        const teacher = await prisma.teacher.findUnique({
            where: { userId: req.userId },
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        phone: true,
                        image: true,
                        isActive: true,
                    },
                },
                classes: {
                    include: {
                        _count: { select: { students: true, halaqas: true } },
                    },
                },
                halaqas: {
                    include: {
                        _count: { select: { students: true, subac: true } },
                    },
                },
                _count: { select: { classes: true, halaqas: true } },
            },
        });
        if (!teacher)
            return shorRes(res, 404, "Teacher profile not found");
        // Count all students in teacher's classes
        const classIds = teacher.classes.map((c) => c.id);
        const halaqaIds = teacher.halaqas.map((h) => h.id);
        const [studentCount, pendingSubcis, recentAttendance] = await Promise.all([
            prisma.student.count({
                where: {
                    OR: [{ classId: { in: classIds } }, { halaqaId: { in: halaqaIds } }],
                },
            }),
            prisma.subcis.count({
                where: { halaqaId: { in: halaqaIds }, status: "PENDING" },
            }),
            prisma.teacherAttendance.findMany({
                where: { teacherId: teacher.id },
                orderBy: { date: "desc" },
                take: 10,
            }),
        ]);
        const presentDays = recentAttendance.filter((a) => a.status === "PRESENT").length;
        const attRate = recentAttendance.length
            ? Math.round((presentDays / recentAttendance.length) * 100)
            : 0;
        shorRes(res, 200, "Dashboard fetched", {
            teacher,
            stats: {
                classCount: teacher.classes.length,
                halaqaCount: teacher.halaqas.length,
                studentCount,
                pendingSubcis,
                attendanceRate: attRate,
            },
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /teachers/me/classes
export const getTeacherOwnClasses = async (req, res) => {
    try {
        const teacher = await resolveTeacher(req.userId);
        if (!teacher)
            return shorRes(res, 404, "Teacher not found");
        const classes = await prisma.class.findMany({
            where: { teacherId: teacher.id },
            include: {
                halaqas: {
                    include: {
                        _count: { select: { students: true } },
                        leader: { include: { user: { select: { fullName: true } } } },
                    },
                },
                _count: { select: { students: true, halaqas: true, exams: true } },
                schedules: { orderBy: { startTime: "asc" }, take: 3 },
            },
            orderBy: { id: "desc" },
        });
        shorRes(res, 200, "Classes fetched", { data: classes });
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /teachers/me/halaqas
export const getTeacherOwnHalaqas = async (req, res) => {
    try {
        const teacher = await resolveTeacher(req.userId);
        if (!teacher)
            return shorRes(res, 404, "Teacher not found");
        const halaqas = await prisma.halaqa.findMany({
            where: { teacherId: teacher.id },
            include: {
                class: { select: { id: true, name: true } },
                leader: { include: { user: { select: { fullName: true } } } },
                students: {
                    include: { user: { select: { fullName: true, image: true } } },
                    take: 5,
                },
                _count: { select: { students: true, subac: true } },
            },
            orderBy: { id: "desc" },
        });
        shorRes(res, 200, "Halaqas fetched", { data: halaqas });
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /teachers/me/students
export const getTeacherOwnStudents = async (req, res) => {
    try {
        const teacher = await resolveTeacher(req.userId);
        if (!teacher)
            return shorRes(res, 404, "Teacher not found");
        const classIds = teacher.classes.map((c) => c.id);
        const halaqaIds = teacher.halaqas.map((h) => h.id);
        const { search, classId, halaqaId } = req.query;
        const where = {
            OR: [{ classId: { in: classIds } }, { halaqaId: { in: halaqaIds } }],
        };
        // Filter to a specific class/halaqa the teacher owns
        if (classId) {
            const cid = Number(classId);
            if (!classIds.includes(cid))
                return shorRes(res, 403, "That class is not yours");
            where.classId = cid;
            delete where.OR;
        }
        if (halaqaId) {
            const hid = Number(halaqaId);
            if (!halaqaIds.includes(hid))
                return shorRes(res, 403, "That halaqa is not yours");
            where.halaqaId = hid;
            delete where.OR;
        }
        if (search) {
            where.user = {
                fullName: { contains: search, mode: "insensitive" },
            };
        }
        const students = await prisma.student.findMany({
            where,
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        phone: true,
                        image: true,
                    },
                },
                class: { select: { id: true, name: true } },
                halaqa: { select: { id: true, name: true } },
            },
            orderBy: { id: "desc" },
        });
        shorRes(res, 200, "Students fetched", {
            data: students,
            total: students.length,
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /teachers/me/schedule
export const getTeacherOwnSchedule = async (req, res) => {
    try {
        const teacher = await resolveTeacher(req.userId);
        if (!teacher)
            return shorRes(res, 404, "Teacher not found");
        const { startDate, endDate } = req.query;
        const where = { teacherId: teacher.id };
        if (startDate || endDate) {
            where.startTime = {};
            if (startDate)
                where.startTime.gte = new Date(startDate);
            if (endDate)
                where.startTime.lte = new Date(endDate);
        }
        const schedule = await prisma.classSchedule.findMany({
            where,
            include: { class: { select: { id: true, name: true } } },
            orderBy: { startTime: "asc" },
        });
        shorRes(res, 200, "Schedule fetched", { data: schedule });
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /teachers/me/salary
export const getTeacherOwnSalary = async (req, res) => {
    try {
        const teacher = await resolveTeacher(req.userId);
        if (!teacher)
            return shorRes(res, 404, "Teacher not found");
        const { status } = req.query;
        const where = { teacherId: teacher.id, isDeleted: false };
        if (status)
            where.status = status;
        const salaries = await prisma.teacherSalary.findMany({
            where,
            orderBy: { month: "desc" },
        });
        const totalEarned = salaries.reduce((s, x) => s + x.totalSalary, 0);
        const totalReceived = salaries.reduce((s, x) => s + x.paidAmount, 0);
        const outstanding = totalEarned - totalReceived;
        shorRes(res, 200, "Salary history fetched", {
            data: salaries,
            summary: { totalEarned, totalReceived, outstanding },
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /teachers/me/attendance
export const getTeacherOwnAttendance = async (req, res) => {
    try {
        const teacher = await resolveTeacher(req.userId);
        if (!teacher)
            return shorRes(res, 404, "Teacher not found");
        const { month, status } = req.query;
        const where = { teacherId: teacher.id };
        if (status)
            where.status = status;
        if (month) {
            const [year, m] = month.split("-");
            where.date = {
                gte: new Date(Number(year), Number(m) - 1, 1),
                lte: new Date(Number(year), Number(m), 0),
            };
        }
        const attendance = await prisma.teacherAttendance.findMany({
            where,
            orderBy: { date: "desc" },
        });
        const total = attendance.length;
        const present = attendance.filter((a) => a.status === "PRESENT").length;
        const absent = total - present;
        const percentage = total > 0 ? ((present / total) * 100).toFixed(2) : "0";
        shorRes(res, 200, "Attendance fetched", {
            data: attendance,
            summary: { total, present, absent, percentage },
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /teachers/me/class/:classId — full class detail (must own it)
export const getTeacherClassDetail = async (req, res) => {
    try {
        const teacher = await resolveTeacher(req.userId);
        if (!teacher)
            return shorRes(res, 404, "Teacher not found");
        const classId = Number(req.params.classId);
        const owns = teacher.classes.some((c) => c.id === classId);
        if (!owns)
            return shorRes(res, 403, "This class is not assigned to you");
        const cls = await prisma.class.findUnique({
            where: { id: classId },
            include: {
                halaqas: {
                    include: {
                        leader: { include: { user: { select: { fullName: true } } } },
                        _count: { select: { students: true } },
                    },
                },
                schedules: { orderBy: { startTime: "asc" } },
                exams: { orderBy: { date: "desc" }, take: 5 },
                _count: { select: { students: true, halaqas: true, exams: true } },
            },
        });
        if (!cls)
            return shorRes(res, 404, "Class not found");
        shorRes(res, 200, "Class detail fetched", cls);
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /teachers/me/class/:classId/students
export const getTeacherClassStudents = async (req, res) => {
    try {
        const teacher = await resolveTeacher(req.userId);
        if (!teacher)
            return shorRes(res, 404, "Teacher not found");
        const classId = Number(req.params.classId);
        if (!teacher.classes.some((c) => c.id === classId))
            return shorRes(res, 403, "This class is not assigned to you");
        const { search, active } = req.query;
        const where = { classId };
        if (active !== undefined)
            where.active = active === "true";
        if (search) {
            where.user = {
                fullName: { contains: search, mode: "insensitive" },
            };
        }
        const students = await prisma.student.findMany({
            where,
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        phone: true,
                        image: true,
                    },
                },
                halaqa: { select: { id: true, name: true } },
                leaderOf: { select: { id: true, name: true } },
            },
            orderBy: { id: "desc" },
        });
        shorRes(res, 200, "Class students fetched", {
            data: students,
            total: students.length,
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /teachers/me/class/:classId/attendance
export const getTeacherClassAttendance = async (req, res) => {
    try {
        const teacher = await resolveTeacher(req.userId);
        if (!teacher)
            return shorRes(res, 404, "Teacher not found");
        const classId = Number(req.params.classId);
        if (!teacher.classes.some((c) => c.id === classId))
            return shorRes(res, 403, "This class is not assigned to you");
        const { month } = req.query;
        const where = { student: { classId } };
        if (month) {
            const [year, m] = month.split("-");
            where.date = {
                gte: new Date(Number(year), Number(m) - 1, 1),
                lte: new Date(Number(year), Number(m), 0),
            };
        }
        const attendance = await prisma.attendance.findMany({
            where,
            include: {
                student: {
                    include: { user: { select: { fullName: true, image: true } } },
                },
            },
            orderBy: { date: "desc" },
        });
        const total = attendance.length;
        const present = attendance.filter((a) => a.status === "PRESENT").length;
        const percentage = total > 0 ? ((present / total) * 100).toFixed(2) : "0";
        shorRes(res, 200, "Class attendance fetched", {
            data: attendance,
            summary: { total, present, absent: total - present, percentage },
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /teachers/me/class/:classId/exams
export const getTeacherClassExams = async (req, res) => {
    try {
        const teacher = await resolveTeacher(req.userId);
        if (!teacher)
            return shorRes(res, 404, "Teacher not found");
        const classId = Number(req.params.classId);
        if (!teacher.classes.some((c) => c.id === classId))
            return shorRes(res, 403, "This class is not assigned to you");
        const exams = await prisma.exam.findMany({
            where: { classId },
            include: {
                _count: { select: { results: true } },
            },
            orderBy: { date: "desc" },
        });
        shorRes(res, 200, "Class exams fetched", { data: exams });
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /teachers/me/class/:classId/results
export const getTeacherClassResults = async (req, res) => {
    try {
        const teacher = await resolveTeacher(req.userId);
        if (!teacher)
            return shorRes(res, 404, "Teacher not found");
        const classId = Number(req.params.classId);
        if (!teacher.classes.some((c) => c.id === classId))
            return shorRes(res, 403, "This class is not assigned to you");
        const results = await prisma.result.findMany({
            where: { exam: { classId } },
            include: {
                student: {
                    include: { user: { select: { fullName: true, image: true } } },
                },
                exam: { select: { id: true, name: true, date: true } },
            },
            orderBy: { exam: { date: "desc" } },
        });
        // Group by exam
        const byExam = {};
        for (const r of results) {
            const eid = r.examId;
            if (!byExam[eid])
                byExam[eid] = { exam: r.exam, results: [] };
            byExam[eid].results.push(r);
        }
        const examSummaries = Object.values(byExam).map((e) => {
            const marks = e.results.map((r) => r.marks);
            return {
                ...e,
                summary: {
                    count: marks.length,
                    average: marks.length
                        ? +(marks.reduce((s, m) => s + m, 0) / marks.length).toFixed(1)
                        : 0,
                    highest: marks.length ? Math.max(...marks) : 0,
                    lowest: marks.length ? Math.min(...marks) : 0,
                },
            };
        });
        shorRes(res, 200, "Class results fetched", { data: examSummaries });
    }
    catch (error) {
        cathError(error, res);
    }
};
//# sourceMappingURL=teacher.portal.controller.js.map