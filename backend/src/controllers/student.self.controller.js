import { prisma } from "../libs/prisma.js";
import { shorRes, cathError } from "../constants/messages.js";
/**
 * STUDENT SELF PORTAL
 * All endpoints enforce: the requesting user must be a STUDENT,
 * and only return data belonging to THAT student.
 */
// Helper: resolve the student record from the logged-in userId
const resolveStudent = async (userId) => {
    return prisma.student.findUnique({
        where: { userId },
        include: {
            user: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    phone: true,
                    image: true,
                    role: true,
                },
            },
        },
    });
};
// GET /students/me/profile
export const getMyProfile = async (req, res) => {
    try {
        const student = await prisma.student.findUnique({
            where: { userId: req.userId },
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        phone: true,
                        image: true,
                        role: true,
                        isActive: true,
                        createdAt: true,
                    },
                },
                class: {
                    include: {
                        teacher: {
                            include: { user: { select: { fullName: true, email: true } } },
                        },
                        _count: { select: { students: true, halaqas: true } },
                    },
                },
                halaqa: {
                    include: {
                        teacher: { include: { user: { select: { fullName: true } } } },
                        leader: { include: { user: { select: { fullName: true } } } },
                    },
                },
                leaderOf: { select: { id: true, name: true } },
                parents: {
                    include: {
                        parent: {
                            include: {
                                user: { select: { fullName: true, email: true, phone: true } },
                            },
                        },
                    },
                },
            },
        });
        if (!student)
            return shorRes(res, 404, "Student profile not found");
        shorRes(res, 200, "Profile fetched successfully", student);
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /students/me/attendance
export const getMyAttendance = async (req, res) => {
    try {
        const student = await resolveStudent(req.userId);
        if (!student)
            return shorRes(res, 404, "Student not found");
        const { month, status } = req.query;
        const where = { studentId: student.id };
        if (status)
            where.status = status;
        if (month) {
            const [year, m] = month.split("-");
            where.date = {
                gte: new Date(Number(year), Number(m) - 1, 1),
                lte: new Date(Number(year), Number(m), 0),
            };
        }
        const attendance = await prisma.attendance.findMany({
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
// GET /students/me/results
export const getMyResults = async (req, res) => {
    try {
        const student = await resolveStudent(req.userId);
        if (!student)
            return shorRes(res, 404, "Student not found");
        const results = await prisma.result.findMany({
            where: { studentId: student.id },
            include: {
                exam: { include: { class: { select: { name: true } } } },
            },
            orderBy: { exam: { date: "desc" } },
        });
        const marks = results.map((r) => r.marks);
        const average = marks.length
            ? +(marks.reduce((s, m) => s + m, 0) / marks.length).toFixed(2)
            : 0;
        const highest = marks.length ? Math.max(...marks) : 0;
        const lowest = marks.length ? Math.min(...marks) : 0;
        let grade = "F";
        if (average >= 90)
            grade = "A+";
        else if (average >= 80)
            grade = "A";
        else if (average >= 70)
            grade = "B";
        else if (average >= 60)
            grade = "C";
        else if (average >= 50)
            grade = "D";
        shorRes(res, 200, "Results fetched", {
            data: results,
            summary: { totalExams: results.length, average, highest, lowest, grade },
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /students/me/subcis
export const getMySubcisProgress = async (req, res) => {
    try {
        const student = await resolveStudent(req.userId);
        if (!student)
            return shorRes(res, 404, "Student not found");
        const { level } = req.query;
        const where = { studentId: student.id };
        if (level)
            where.level = level;
        const subcis = await prisma.subcis.findMany({
            where,
            include: {
                halaqa: {
                    include: {
                        teacher: { include: { user: { select: { fullName: true } } } },
                    },
                },
            },
            orderBy: { date: "desc" },
        });
        const juzCompleted = [
            ...new Set(subcis
                .filter((s) => s.status === "COMPLETED")
                .map((s) => s.juz)),
        ];
        const levelCount = {
            GOOD: subcis.filter((s) => s.level === "GOOD").length,
            AVERAGE: subcis.filter((s) => s.level === "AVERAGE").length,
            BAD: subcis.filter((s) => s.level === "BAD").length,
        };
        shorRes(res, 200, "Subcis progress fetched", {
            data: subcis,
            summary: {
                totalSessions: subcis.length,
                juzCompleted: juzCompleted.length,
                juzList: juzCompleted,
                levelCount,
            },
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /students/me/memorization
export const getMyMemorization = async (req, res) => {
    try {
        const student = await resolveStudent(req.userId);
        if (!student)
            return shorRes(res, 404, "Student not found");
        const targets = await prisma.memorizationTarget.findMany({
            where: { studentId: student.id },
            include: {
                halaqa: { select: { name: true } },
                class: { select: { name: true } },
            },
            orderBy: { startDate: "desc" },
        });
        shorRes(res, 200, "Memorization targets fetched", { data: targets });
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /students/me/schedule
export const getMySchedule = async (req, res) => {
    try {
        const student = await prisma.student.findUnique({
            where: { userId: req.userId },
            select: { classId: true },
        });
        if (!student)
            return shorRes(res, 404, "Student not found");
        if (!student.classId)
            return shorRes(res, 200, "No class assigned", { data: [] });
        const schedule = await prisma.classSchedule.findMany({
            where: { classId: student.classId },
            include: {
                class: { select: { name: true } },
                teacher: { include: { user: { select: { fullName: true } } } },
            },
            orderBy: { startTime: "asc" },
        });
        shorRes(res, 200, "Schedule fetched", { data: schedule });
    }
    catch (error) {
        cathError(error, res);
    }
};
//# sourceMappingURL=student.self.controller.js.map