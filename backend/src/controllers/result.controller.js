import { cathError, shorRes } from "../constants/messages.js";
import { prisma } from "../libs/prisma.js";
import getGrade from "../utils/getGrade.js";
export const createResult = async (req, res) => {
    try {
        const { examId, studentId, marks } = req.body;
        if (!examId || !studentId || marks === undefined) {
            shorRes(res, 400, "fadlan gali xogta lagama maarmaanka ah");
            return;
        }
        if (marks <= 0 || marks > 100) {
            shorRes(res, 400, "marks waa inuu ka waynaada 0, ka yaraada ama uu leekada 100");
            return;
        }
        const exam = await prisma.exam.findUnique({
            where: { id: examId },
        });
        if (!exam) {
            shorRes(res, 404, "imtixaanka lama helin");
            return;
        }
        const student = await prisma.student.findUnique({
            where: { id: studentId },
            include: {
                user: { select: { fullName: true, image: true } },
                class: true,
            },
        });
        if (!student) {
            shorRes(res, 404, "ardayga lama helin");
            return;
        }
        if (student.classId !== exam.classId) {
            shorRes(res, 400, "ardaygu kuma jiro fasalka imtixaanka");
            return;
        }
        const existingResult = await prisma.result.findFirst({
            where: {
                examId,
                studentId,
            },
        });
        if (existingResult) {
            shorRes(res, 400, "natiijahan ardayga hore ayaa u jirtay");
            return;
        }
        const result = await prisma.result.create({
            data: {
                examId,
                studentId,
                marks,
            },
            include: {
                exam: {
                    select: {
                        id: true,
                        name: true,
                        date: true,
                    },
                },
                student: {
                    include: {
                        user: {
                            select: { fullName: true, image: true, email: true },
                        },
                        class: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                },
            },
        });
        shorRes(res, 201, "natiijada si guul leh ayaa loo abuuray", result);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const updateResult = async (req, res) => {
    try {
        const { id } = req.params;
        const { marks } = req.body;
        if (!id || isNaN(Number(id))) {
            shorRes(res, 400, "id sax maaha");
            return;
        }
        if (marks === undefined) {
            shorRes(res, 400, "marks waa loo baahan tahay");
            return;
        }
        if (marks <= 0 || marks > 100) {
            shorRes(res, 400, "marks waa inuu ka waynaada 0, ka yaraada ama uu leekada 100");
            return;
        }
        const result = await prisma.result.findUnique({
            where: { id: Number(id) },
        });
        if (!result) {
            shorRes(res, 404, "natiijada lama helin");
            return;
        }
        const updated = await prisma.result.update({
            where: { id: Number(id) },
            data: { marks: Number(marks) },
            include: {
                exam: {
                    include: {
                        class: true,
                    },
                },
                student: {
                    include: {
                        user: { select: { fullName: true, image: true } },
                    },
                },
            },
        });
        const updatedWithGrade = {
            ...updated,
            grade: getGrade(updated.marks),
            status: updated.marks >= 50 ? "PASS" : "FAIL",
        };
        shorRes(res, 200, "natiijada si guul leh ayaa loo cusbooneysiiyay", updatedWithGrade);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const deleteResult = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || isNaN(Number(id))) {
            shorRes(res, 400, "id sax maaha");
            return;
        }
        const result = await prisma.result.findUnique({
            where: { id: Number(id) },
            include: {
                student: {
                    include: {
                        user: { select: { fullName: true } },
                    },
                },
            },
        });
        if (!result) {
            shorRes(res, 404, "natiijada lama helin");
            return;
        }
        await prisma.result.delete({
            where: { id: Number(id) },
        });
        shorRes(res, 200, "natiijada si guul leh ayaa loo tirtiray");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const getAllResults = async (req, res) => {
    try {
        const { page = 1, limit = 10, examId, studentId, classId, minMarks, maxMarks, } = req.query;
        const skip = (Number(page) - 1) * Number(limit);
        const where = {};
        if (examId) {
            where.examId = Number(examId);
        }
        if (studentId) {
            where.studentId = Number(studentId);
        }
        if (classId) {
            where.exam = { classId: Number(classId) };
        }
        if (minMarks || maxMarks) {
            where.marks = {};
            if (minMarks)
                where.marks.gte = Number(minMarks);
            if (maxMarks)
                where.marks.lte = Number(maxMarks);
        }
        const [results, total] = await Promise.all([
            prisma.result.findMany({
                where,
                skip,
                take: Number(limit),
                include: {
                    exam: {
                        include: {
                            class: {
                                select: {
                                    name: true,
                                    rank: true,
                                },
                            },
                        },
                    },
                    student: {
                        include: {
                            user: {
                                select: { fullName: true, image: true },
                            },
                        },
                    },
                },
                orderBy: { marks: "desc" },
            }),
            prisma.result.count({ where }),
        ]);
        const resultsWithGrades = results.map((r) => ({
            ...r,
            grade: getGrade(r.marks),
            status: r.marks >= 50 ? "PASS" : "FAIL",
        }));
        res.status(200).json({
            message: "natiijada si guul leh ayaa loo helay",
            results: resultsWithGrades,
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
export const getExamResults = async (req, res) => {
    try {
        const { examId } = req.params;
        const { page = 1, limit = 10 } = req.query;
        const skip = (Number(page) - 1) * Number(limit);
        if (!examId || isNaN(Number(examId))) {
            shorRes(res, 400, "examId sax maaha");
            return;
        }
        const exam = await prisma.exam.findUnique({
            where: { id: Number(examId) },
            include: {
                class: {
                    include: {
                        teacher: {
                            include: {
                                user: { select: { fullName: true } },
                            },
                        },
                    },
                },
            },
        });
        if (!exam) {
            shorRes(res, 404, "imtixaanka lama helin");
            return;
        }
        const [results, total] = await Promise.all([
            prisma.result.findMany({
                where: { examId: Number(examId) },
                skip,
                take: Number(limit),
                include: {
                    student: {
                        include: {
                            user: {
                                select: {
                                    fullName: true,
                                    image: true,
                                    email: true,
                                },
                            },
                        },
                    },
                },
                orderBy: { marks: "desc" },
            }),
            prisma.result.count({ where: { examId: Number(examId) } }),
        ]);
        const rankedResults = results.map((result, index) => ({
            ...result,
            rank: skip + index + 1,
            grade: getGrade(result.marks),
            status: result.marks >= 50 ? "PASS" : "FAIL",
        }));
        const totalMarks = results.reduce((sum, r) => sum + r.marks, 0);
        const average = results.length > 0 ? (totalMarks / results.length).toFixed(2) : 0;
        const highest = results.length > 0 ? Math.max(...results.map((r) => r.marks)) : 0;
        const lowest = results.length > 0 ? Math.min(...results.map((r) => r.marks)) : 0;
        const summary = {
            totalStudents: results.length,
            totalMarks,
            average,
            highest,
            lowest,
            passCount: results.filter((r) => r.marks >= 50).length,
            failCount: results.filter((r) => r.marks < 50).length,
            passPercentage: results.length > 0
                ? ((results.filter((r) => r.marks >= 50).length / results.length) *
                    100).toFixed(2)
                : 0,
        };
        res.status(200).json({
            message: "natiijada imtixaanka si guul leh ayaa loo helay",
            exam,
            data: rankedResults,
            summary,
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
//# sourceMappingURL=result.controller.js.map