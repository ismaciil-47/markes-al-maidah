import { cathError, shorRes } from "../constants/messages.js";
import { prisma } from "../libs/prisma.js";
export const createSubcis = async (req, res) => {
    try {
        const { studentId, halaqaId, juz } = req.body;
        if (!Array.isArray(studentId) || studentId.length === 0) {
            shorRes(res, 400, "ardayga-ga id gooda waa inuu noqdaa hal wax ka badan");
            return;
        }
        const halaqa = await prisma.halaqa.findUnique({
            where: { id: halaqaId },
            include: { students: true },
        });
        if (!halaqa) {
            shorRes(res, 404, "xalqadani mid jirta maaha");
            return;
        }
        const halaqaStudentIds = halaqa.students.map((s) => s.id);
        const allBelong = studentId.every((id) => halaqaStudentIds.includes(id));
        if (!allBelong) {
            shorRes(res, 400, "ardaydan kama tirsana xalqada");
            return;
        }
        const created = await Promise.all(studentId.map((id) => prisma.subcis.create({
            data: {
                studentId: id,
                halaqaId,
                juz,
            },
            include: {
                halaqa: {
                    select: {
                        name: true,
                    },
                },
                student: {
                    include: {
                        user: {
                            select: {
                                fullName: true,
                            },
                        },
                    },
                },
            },
        })));
        shorRes(res, 201, "subcis-ka si guul leh ayaa loo sameeyay", created);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const updateSubcis = async (req, res) => {
    try {
        const { id } = req.params;
        const { studentId, halaqaId, juz, level, status } = req.body;
        if (!id || isNaN(Number(id))) {
            shorRes(res, 400, "fadlan id-ga sax");
            return;
        }
        if (!studentId || isNaN(Number(studentId))) {
            shorRes(res, 400, "fadlan studentId sax geli");
            return;
        }
        const subcis = await prisma.subcis.findUnique({
            where: { id: Number(id) },
        });
        if (!subcis) {
            shorRes(res, 404, "subcis kan mid jira maaha");
            return;
        }
        let halaqa;
        if (halaqaId) {
            halaqa = await prisma.halaqa.findUnique({
                where: { id: halaqaId },
                include: { students: true },
            });
            if (!halaqa) {
                shorRes(res, 404, "xalqadan mid jirta maaha");
                return;
            }
            const halaqaStudentIds = halaqa.students.map((s) => s.id);
            if (!halaqaStudentIds.includes(Number(studentId))) {
                shorRes(res, 400, "ardaygan kama tirsana xalqada");
                return;
            }
        }
        await prisma.subcis.update({
            where: { id: Number(id) },
            data: {
                studentId: Number(studentId),
                halaqaId: halaqaId ?? subcis.halaqaId,
                juz: juz ?? subcis.juz,
                level: level ?? subcis.level,
                status: status ?? subcis.status,
            },
        });
        shorRes(res, 200, "si guul leh ayaa loo badalay subciska");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const getAllSubcisPending = async (req, res) => {
    try {
        const { page = 1, limit = 10, halaqaId, juz, search } = req.query;
        const skip = (Number(page) - 1) * Number(limit);
        const where = {
            status: "PENDING",
        };
        if (halaqaId && !isNaN(Number(halaqaId))) {
            where.halaqaId = Number(halaqaId);
        }
        if (juz) {
            where.juz = juz;
        }
        if (search) {
            where.student = {
                user: {
                    fullName: {
                        contains: String(search),
                        mode: "insensitive",
                    },
                },
            };
        }
        const [subcis, total] = await Promise.all([
            prisma.subcis.findMany({
                where,
                skip,
                take: Number(limit),
                include: {
                    halaqa: {
                        include: {
                            teacher: {
                                include: {
                                    user: {
                                        select: {
                                            fullName: true,
                                        },
                                    },
                                },
                            },
                            _count: {
                                select: {
                                    students: true,
                                },
                            },
                        },
                    },
                    student: {
                        include: {
                            user: {
                                select: {
                                    fullName: true,
                                },
                            },
                        },
                    },
                },
                orderBy: {
                    id: "desc",
                },
            }),
            prisma.subcis.count({ where }),
        ]);
        shorRes(res, 200, "subcisyada aan la dhameyn si guul leh ayaa loo helay", {
            data: subcis,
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
export const getAllSubcisCompleted = async (req, res) => {
    try {
        const { page = 1, limit = 10, halaqaId, juz, search } = req.query;
        const skip = (Number(page) - 1) * Number(limit);
        const where = {
            status: "COMPLETED",
        };
        if (halaqaId && !isNaN(Number(halaqaId))) {
            where.halaqaId = Number(halaqaId);
        }
        if (juz) {
            where.juz = juz;
        }
        if (search) {
            where.student = {
                user: {
                    fullName: {
                        contains: String(search),
                        mode: "insensitive",
                    },
                },
            };
        }
        const [subcis, total] = await Promise.all([
            prisma.subcis.findMany({
                where,
                skip,
                take: Number(limit),
                include: {
                    halaqa: {
                        include: {
                            teacher: {
                                include: {
                                    user: {
                                        select: {
                                            fullName: true,
                                        },
                                    },
                                },
                            },
                            _count: {
                                select: {
                                    students: true,
                                },
                            },
                        },
                    },
                    student: {
                        include: {
                            user: {
                                select: {
                                    fullName: true,
                                },
                            },
                        },
                    },
                },
                orderBy: {
                    id: "desc",
                },
            }),
            prisma.subcis.count({ where }),
        ]);
        shorRes(res, 200, "subcisyada la dhameeyey si guul leh ayaa loo helay", {
            data: subcis,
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
export const SubcisHistory = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || isNaN(Number(id))) {
            shorRes(res, 400, "fadlan id-ga sax");
            return;
        }
        const subcis = await prisma.subcis.findMany({
            where: {
                id: Number(id),
            },
            include: {
                halaqa: {
                    select: {
                        name: true,
                    },
                },
                student: {
                    include: {
                        user: {
                            select: {
                                fullName: true,
                            },
                        },
                    },
                },
            },
        });
        if (subcis.length === 0) {
            shorRes(res, 404, "subcis-kan mid jira maaha");
            return;
        }
        const totalPendding = subcis.filter((s) => s.status === "PENDING").length;
        const totalCompleted = subcis.filter((s) => s.status === "COMPLETED").length;
        const totalSubcis = totalCompleted + totalPendding;
        shorRes(res, 200, "si guul leh ayaa loo helay subciska history-giisa", {
            subcis,
            summary: {
                pendding: totalPendding,
                completed: totalCompleted,
                totalSubcis,
            },
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
export const deleteSubcis = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || isNaN(Number(id))) {
            shorRes(res, 400, "fadlan id-ga sax");
            return;
        }
        const subcis = await prisma.subcis.findUnique({
            where: {
                id: Number(id),
            },
        });
        if (!subcis) {
            shorRes(res, 404, "subciskan mid jira maaha");
            return;
        }
        await prisma.subcis.delete({
            where: {
                id: Number(id),
            },
        });
        shorRes(res, 200, "subcis-ka si guul leh ayaa loo saray");
    }
    catch (error) {
        cathError(error, res);
    }
};
//# sourceMappingURL=subcis.controller.js.map