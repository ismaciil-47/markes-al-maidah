import { cathError, shorRes } from "../constants/messages.js";
import { prisma } from "../libs/prisma.js";
export const createExam = async (req, res) => {
    try {
        const { classId, date, name } = req.body;
        if (!classId || !date || !name) {
            shorRes(res, 400, "fadlan gali xogta imtaxaanka");
            return;
        }
        const cls = await prisma.class.findUnique({
            where: {
                id: classId,
            },
        });
        if (!cls) {
            shorRes(res, 404, "fasalkan mid jira maaha");
            return;
        }
        const exists = await prisma.exam.findFirst({
            where: { classId, name, date: new Date(date) },
        });
        if (exists) {
            shorRes(res, 400, "imtixaan isku magac iyo taariikh hore ayaa jira");
            return;
        }
        const created = await prisma.exam.create({
            data: {
                date,
                name,
                classId,
            },
        });
        shorRes(res, 201, "imtaxaanka si guul leh ayaa loo sameeyay", created);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const updateExam = async (req, res) => {
    try {
        const { id } = req.params;
        const { classId, date, name } = req.body;
        if (!id || isNaN(Number(id))) {
            return shorRes(res, 400, "fadlan sax id-ga");
        }
        const exam = await prisma.exam.findUnique({
            where: { id: Number(id) },
        });
        if (!exam) {
            return shorRes(res, 404, "imtixaan-kan lama helin");
        }
        let finalClassId = classId ?? exam.classId;
        if (classId) {
            const cls = await prisma.class.findUnique({ where: { id: classId } });
            if (!cls) {
                return shorRes(res, 404, "fasalkan lama helin");
            }
        }
        let finalDate = date ? new Date(date) : exam.date;
        if (date && isNaN(finalDate.getTime())) {
            return shorRes(res, 400, "fadlan gali taariikh sax ah");
        }
        const exists = await prisma.exam.findFirst({
            where: {
                classId: finalClassId,
                name: name ?? exam.name,
                date: finalDate,
                NOT: { id: Number(id) },
            },
        });
        if (exists) {
            return shorRes(res, 400, "imtixaan-kan hore ayuu u jiray");
        }
        const updated = await prisma.exam.update({
            where: { id: Number(id) },
            data: {
                name: name ?? exam.name,
                classId: finalClassId,
                date: finalDate,
            },
        });
        shorRes(res, 200, "Imtaxaanka si guul leh ayaa loo badalay", updated);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const deleteExam = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || isNaN(Number(id))) {
            shorRes(res, 400, "fadlan id-ga sax");
            return;
        }
        const exam = await prisma.exam.findUnique({
            where: { id: Number(id) },
        });
        if (!exam) {
            shorRes(res, 404, "imtixaan-kan lama helin");
            return;
        }
        const now = new Date();
        if (exam.date <= now) {
            shorRes(res, 400, "imtixaankan ma la saari karo sababtoo ah wali muu dhicin");
            return;
        }
        await prisma.exam.delete({
            where: { id: Number(id) },
        });
        shorRes(res, 200, "imtixaanka si guul leh ayaa loo tirtiray");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const getAllExams = async (req, res) => {
    try {
        const { page = "1", limit = "10", search, date, classId } = req.query;
        const skip = (Number(page) - 1) * Number(limit);
        const where = {};
        if (search) {
            where.class = {
                name: { contains: String(search), mode: "insensitive" },
            };
        }
        if (classId)
            where.classId = Number(classId);
        if (date)
            where.date = new Date(date);
        const [exam, total] = await Promise.all([
            prisma.exam.findMany({
                where,
                skip,
                take: Number(limit),
                include: {
                    class: {
                        select: {
                            name: true,
                            teacher: {
                                select: {
                                    user: {
                                        select: {
                                            fullName: true,
                                            image: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                orderBy: {
                    date: "desc",
                },
            }),
            prisma.exam.count({ where }),
        ]);
        return res.status(200).json({
            message: "Imtixaanaadka si guul leh ayaa loo helay",
            data: exam,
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
export const getExamByClass = async (req, res) => {
    try {
        const { classId } = req.params;
        if (!classId || isNaN(Number(classId))) {
            shorRes(res, 400, "fadlan sax id-ga");
            return;
        }
        const examClass = await prisma.exam.findMany({
            where: {
                classId: Number(classId),
            },
            take: 6,
        });
        if (examClass.length === 0) {
            shorRes(res, 404, "fasalkan wax imtaxan ah malahan");
            return;
        }
        res.status(200).json({
            message: "fasalka imtaxanadiisa si guul leh ayaa loo helay",
            examClass,
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
//# sourceMappingURL=exam.controller.js.map