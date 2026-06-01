import { prisma } from "../libs/prisma.js";
import { shorRes, cathError } from "../constants/messages.js";
/**
 * PARENT PORTAL
 * All endpoints enforce: the requesting user must be a PARENT,
 * and the requested student MUST be one of their linked children.
 */
// Helper: get the parent record + verify a student belongs to them
const getParentRecord = async (userId) => {
    return prisma.parent.findUnique({
        where: { userId },
        include: { students: { select: { studentId: true } } },
    });
};
const assertChildOwnership = (parent, studentId) => {
    const owns = parent.students.some((s) => s.studentId === studentId);
    return owns;
};
// GET /students/parent/children
export const getParentChildren = async (req, res) => {
    try {
        const parent = await prisma.parent.findUnique({
            where: { userId: req.userId },
            include: {
                students: {
                    include: {
                        student: {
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
                                class: {
                                    select: {
                                        id: true,
                                        name: true,
                                        teacher: {
                                            include: { user: { select: { fullName: true } } },
                                        },
                                    },
                                },
                                halaqa: { select: { id: true, name: true } },
                            },
                        },
                    },
                },
                payments: {
                    orderBy: { date: "desc" },
                    take: 5,
                },
            },
        });
        if (!parent)
            return shorRes(res, 404, "Parent profile not found");
        const children = parent.students.map((sp) => sp.student);
        shorRes(res, 200, "Children fetched successfully", {
            data: children,
            payments: parent.payments,
            childCount: children.length,
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /students/parent/child/:id  — full detail of one child
export const getParentChildDetail = async (req, res) => {
    try {
        const parent = await getParentRecord(req.userId);
        if (!parent)
            return shorRes(res, 404, "Parent not found");
        const studentId = Number(req.params.id);
        if (!assertChildOwnership(parent, studentId))
            return shorRes(res, 403, "This student is not your child");
        const student = await prisma.student.findUnique({
            where: { id: studentId },
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        phone: true,
                        image: true,
                        isActive: true,
                        createdAt: true,
                    },
                },
                class: {
                    include: {
                        teacher: {
                            include: { user: { select: { fullName: true, email: true } } },
                        },
                        schedules: { orderBy: { startTime: "asc" } },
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
            },
        });
        if (!student)
            return shorRes(res, 404, "Student not found");
        shorRes(res, 200, "Child details fetched", student);
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /students/parent/child/:id/attendance
export const getParentChildAttendance = async (req, res) => {
    try {
        const parent = await getParentRecord(req.userId);
        if (!parent)
            return shorRes(res, 404, "Parent not found");
        const studentId = Number(req.params.id);
        if (!assertChildOwnership(parent, studentId))
            return shorRes(res, 403, "This student is not your child");
        const { month, status } = req.query;
        const where = { studentId };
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
// GET /students/parent/child/:id/results
export const getParentChildResults = async (req, res) => {
    try {
        const parent = await getParentRecord(req.userId);
        if (!parent)
            return shorRes(res, 404, "Parent not found");
        const studentId = Number(req.params.id);
        if (!assertChildOwnership(parent, studentId))
            return shorRes(res, 403, "This student is not your child");
        const results = await prisma.result.findMany({
            where: { studentId },
            include: { exam: { include: { class: { select: { name: true } } } } },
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
// GET /students/parent/child/:id/payments
export const getParentChildPayments = async (req, res) => {
    try {
        const parent = await getParentRecord(req.userId);
        if (!parent)
            return shorRes(res, 404, "Parent not found");
        const studentId = Number(req.params.id);
        if (!assertChildOwnership(parent, studentId))
            return shorRes(res, 403, "This student is not your child");
        // Payments are on the parent, filtered to items that include this student
        const paymentItems = await prisma.paymentStudent.findMany({
            where: { studentId },
            include: {
                payment: {
                    include: {
                        parent: { include: { user: { select: { fullName: true } } } },
                    },
                },
            },
            orderBy: { payment: { date: "desc" } },
        });
        const totalAmount = paymentItems.reduce((s, p) => s + p.amount, 0);
        const paidAmount = paymentItems
            .filter((p) => p.payment.status === "PAID")
            .reduce((s, p) => s + p.amount, 0);
        shorRes(res, 200, "Payments fetched", {
            data: paymentItems,
            summary: {
                totalAmount,
                paidAmount,
                pendingAmount: totalAmount - paidAmount,
            },
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /students/parent/child/:id/subcis
export const getParentChildSubcis = async (req, res) => {
    try {
        const parent = await getParentRecord(req.userId);
        if (!parent)
            return shorRes(res, 404, "Parent not found");
        const studentId = Number(req.params.id);
        if (!assertChildOwnership(parent, studentId))
            return shorRes(res, 403, "This student is not your child");
        const subcis = await prisma.subcis.findMany({
            where: { studentId },
            include: {
                halaqa: {
                    include: {
                        teacher: { include: { user: { select: { fullName: true } } } },
                    },
                },
            },
            orderBy: { date: "desc" },
        });
        const levelCount = {
            GOOD: subcis.filter((s) => s.level === "GOOD").length,
            AVERAGE: subcis.filter((s) => s.level === "AVERAGE").length,
            BAD: subcis.filter((s) => s.level === "BAD").length,
        };
        shorRes(res, 200, "Subcis fetched", {
            data: subcis,
            summary: { totalSessions: subcis.length, levelCount },
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
// GET /students/parent/child/:id/memorization
export const getParentChildMemorization = async (req, res) => {
    try {
        const parent = await getParentRecord(req.userId);
        if (!parent)
            return shorRes(res, 404, "Parent not found");
        const studentId = Number(req.params.id);
        if (!assertChildOwnership(parent, studentId))
            return shorRes(res, 403, "This student is not your child");
        const targets = await prisma.memorizationTarget.findMany({
            where: { studentId },
            include: {
                halaqa: { select: { name: true } },
                class: { select: { name: true } },
            },
            orderBy: { startDate: "desc" },
        });
        const summary = {
            total: targets.length,
            achieved: targets.filter((t) => t.status === "ACHIEVED").length,
            inProgress: targets.filter((t) => t.status === "IN_PROGRESS").length,
            pending: targets.filter((t) => t.status === "PENDING")
                .length,
            failed: targets.filter((t) => t.status === "FAILED")
                .length,
        };
        shorRes(res, 200, "Memorization targets fetched", {
            data: targets,
            summary,
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
//# sourceMappingURL=parent.portal.controller.js.map