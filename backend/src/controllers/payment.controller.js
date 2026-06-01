import { cathError, shorRes } from "../constants/messages.js";
import { prisma } from "../libs/prisma.js";
import { sendWhatsApp } from "../services/whatsApp.service.js";
import { sendEmail } from "../services/sendEmail.service.js";
export const createPayment = async (req, res) => {
    try {
        const { parentId, totalAmount, items } = req.body;
        if (!parentId || !totalAmount || !items || items.length === 0) {
            shorRes(res, 400, "fadlan gali xogta lagama maarmaanka ah");
            return;
        }
        if (totalAmount <= 0) {
            shorRes(res, 400, "lacagta waa inay ka weyn tahay 0");
            return;
        }
        const parent = await prisma.parent.findUnique({
            where: { id: parentId },
            include: {
                user: { select: { fullName: true, email: true, phone: true } },
            },
        });
        if (!parent) {
            shorRes(res, 404, "waalidka lama helin");
            return;
        }
        const studentIds = items.map((item) => item.studentId);
        const parentStudents = await prisma.studentParent.findMany({
            where: {
                parentId,
                studentId: { in: studentIds },
            },
            select: { studentId: true },
        });
        if (parentStudents.length !== studentIds.length) {
            shorRes(res, 400, "qaar ka mid ah ardayda, waalidkan ma dhalin");
            return;
        }
        const itemsTotal = items.reduce((sum, item) => sum + item.amount, 0);
        if (Math.abs(itemsTotal - totalAmount) > 0.01) {
            shorRes(res, 400, "Wadarta lacagaha ardayda waa inay la mid noqotaa lacagta guud.");
            return;
        }
        const payment = await prisma.$transaction(async (tx) => {
            const newPayment = await tx.payment.create({
                data: {
                    parentId,
                    totalAmount,
                    status: "PENDING",
                    date: new Date(),
                },
            });
            await tx.paymentStudent.createMany({
                data: items.map((item) => ({
                    paymentId: newPayment.id,
                    studentId: item.studentId,
                    amount: item.amount,
                })),
            });
            return await tx.payment.findUnique({
                where: { id: newPayment.id },
                include: {
                    parent: {
                        include: {
                            user: { select: { fullName: true, email: true, phone: true } },
                        },
                    },
                    items: {
                        include: {
                            student: {
                                include: {
                                    user: { select: { fullName: true } },
                                },
                            },
                        },
                    },
                },
            });
        });
        shorRes(res, 201, "lacagu si guul leh ayaa loo lumisey", payment);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const updatePaymentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, transactionId } = req.body;
        if (!id || isNaN(Number(id))) {
            shorRes(res, 400, "fadlan id-ga sax");
            return;
        }
        if (!status) {
            shorRes(res, 400, "status-ka waa loo baahan yahay");
            return;
        }
        if (!["PENDING", "PAID", "PARTIAL"].includes(status)) {
            shorRes(res, 400, "status-ka waa inuu PENDING, PAID, ama PARTIAL yahay");
            return;
        }
        const payment = await prisma.payment.findUnique({
            where: { id: Number(id) },
            include: {
                parent: {
                    include: {
                        user: { select: { fullName: true, email: true, phone: true } },
                    },
                },
            },
        });
        if (!payment) {
            shorRes(res, 404, "lacagta lama helin");
            return;
        }
        const updated = await prisma.payment.update({
            where: { id: Number(id) },
            data: {
                status,
            },
            include: {
                parent: {
                    include: {
                        user: { select: { fullName: true, email: true } },
                    },
                },
                items: {
                    include: {
                        student: {
                            include: {
                                user: { select: { fullName: true } },
                            },
                        },
                    },
                },
            },
        });
        if (status === "PAID") {
            const message = `Lacag dhan $${payment.totalAmount} si guul leh ayaa loo bixiyay. 
Transaction ID: ${transactionId || "N/A"}.

Mahadsanid.`;
            await prisma.notification.create({
                data: {
                    userId: payment.parent.userId,
                    title: "Lacag bixinta waa la xaqiijiyay",
                    message,
                },
            });
            await sendEmail(payment.parent.user.email, "Lacag bixinta waa la xaqiijiyay", `
    Salaan ${payment.parent.user.fullName}, <br><br>
    
    Lacag dhan <b>$${payment.totalAmount}</b> si guul leh ayaa loo bixiyay. <br>
    Transaction ID: <b>${transactionId || "N/A"}</b>. <br><br>

    Mahadsanid.
    `);
            await sendWhatsApp(payment.parent.user.phone, `Lacag dhan $${payment.totalAmount} si guul leh ayaa loo bixiyay. Transaction ID: ${transactionId || "N/A"}.`);
        }
        else if (status === "FAILED") {
            const message = `Lacag bixinta $${payment.totalAmount} way fashilantay. 
Fadlan isku day mar kale ama la xiriir maamulka.`;
            await prisma.notification.create({
                data: {
                    userId: payment.parent.userId,
                    title: "Lacag bixintu way fashilantay",
                    message,
                },
            });
            await sendEmail(payment.parent.user.email, "Lacag bixintu way fashilantay", `
    Salaan ${payment.parent.user.fullName}, <br><br>

    Lacag bixinta <b>$${payment.totalAmount}</b> way fashilantay. <br>
    Fadlan isku day mar kale ama la xiriir maamulka. <br><br>

    Mahadsanid.
    `);
            await sendWhatsApp(payment.parent.user.phone, `Lacag bixinta $${payment.totalAmount} way fashilantay. Fadlan isku day mar kale.`);
        }
        shorRes(res, 200, "status-ka lacagta si guul leh ayaa loo cusbooneysiiyay", updated);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const deletePayment = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || isNaN(Number(id))) {
            shorRes(res, 400, "fadlan id-ga sax");
            return;
        }
        const payment = await prisma.payment.findUnique({
            where: {
                id: Number(id),
            },
        });
        if (!payment) {
            shorRes(res, 404, "fee-gan lama helin");
            return;
        }
        if (payment.status === "PARTIAL") {
            shorRes(res, 400, "fee-gan wali lama dhamaystirin, lamana saari karo");
            return;
        }
        await prisma.$transaction(async (tx) => {
            await tx.paymentStudent.deleteMany({
                where: {
                    paymentId: Number(id),
                },
            });
            await tx.payment.delete({
                where: {
                    id: Number(id),
                },
            });
        });
        shorRes(res, 200, "fee-ga si guul leh ayaa loo saray");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const getPaymentsReport = async (req, res) => {
    try {
        const { startDate, endDate, status, parentId, classId } = req.query;
        const where = {};
        if (status) {
            where.status = status;
        }
        if (parentId) {
            where.parentId = Number(parentId);
        }
        if (startDate || endDate) {
            where.date = {};
            if (startDate)
                where.date.gte = new Date(startDate);
            if (endDate)
                where.date.lte = new Date(endDate);
        }
        let payments = await prisma.payment.findMany({
            where,
            include: {
                parent: {
                    include: {
                        user: { select: { fullName: true } },
                    },
                },
                items: {
                    include: {
                        student: {
                            include: {
                                class: true,
                            },
                        },
                    },
                },
            },
            orderBy: { date: "desc" },
        });
        if (classId) {
            payments = payments.filter((p) => p.items.some((item) => item.student.classId === Number(classId)));
        }
        const summary = {
            totalPayments: payments.length,
            totalAmount: payments.reduce((sum, p) => sum + p.totalAmount, 0),
            paidAmount: payments
                .filter((p) => p.status === "PAID")
                .reduce((sum, p) => sum + p.totalAmount, 0),
            pendingAmount: payments
                .filter((p) => p.status === "PENDING")
                .reduce((sum, p) => sum + p.totalAmount, 0),
            failedAmount: payments
                .filter((p) => p.status === "PARTIAL")
                .reduce((sum, p) => sum + p.totalAmount, 0),
            statusBreakdown: {
                PAID: payments.filter((p) => p.status === "PAID").length,
                PENDING: payments.filter((p) => p.status === "PENDING").length,
                FAILED: payments.filter((p) => p.status === "PARTIAL").length,
            },
        };
        shorRes(res, 200, "warbixinta lacagaha si guul leh ayaa loo helay", {
            data: payments,
            summary,
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
export const getAllPayments = async (req, res) => {
    try {
        const { page = 1, limit = 10, parentId, status, startDate, endDate, } = req.query;
        const skip = (Number(page) - 1) * Number(limit);
        const where = {};
        if (parentId) {
            where.parentId = Number(parentId);
        }
        if (status) {
            where.status = status;
        }
        if (startDate || endDate) {
            where.date = {};
            if (startDate)
                where.date.gte = new Date(startDate);
            if (endDate)
                where.date.lte = new Date(endDate);
        }
        const [payments, total] = await Promise.all([
            prisma.payment.findMany({
                where,
                skip,
                take: Number(limit),
                include: {
                    parent: {
                        include: {
                            user: { select: { fullName: true, email: true, phone: true } },
                        },
                    },
                    items: {
                        include: {
                            student: {
                                include: {
                                    user: { select: { fullName: true } },
                                },
                            },
                        },
                    },
                    _count: {
                        select: { items: true },
                    },
                },
                orderBy: { date: "desc" },
            }),
            prisma.payment.count({ where }),
        ]);
        shorRes(res, 200, "lacagaha si guul leh ayaa loo helay", {
            data: payments,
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
export const createPaymentStudentItem = async (req, res) => {
    try {
        const { paymentId, studentId, amount } = req.body;
        if (!paymentId || !studentId || !amount) {
            shorRes(res, 400, "fadlan gali xogta lagama maarmaanka ah");
            return;
        }
        if (amount <= 0) {
            shorRes(res, 400, "lacagta waa inay ka weyn tahay 0");
            return;
        }
        const payment = await prisma.payment.findUnique({
            where: { id: paymentId },
            include: { items: true },
        });
        if (!payment) {
            shorRes(res, 404, "lacagta lama helin");
            return;
        }
        if (["PAID"].includes(payment.status)) {
            shorRes(res, 400, "lacagtan waa la bixiyay, lama badeli karo");
            return;
        }
        const student = await prisma.student.findUnique({
            where: { id: studentId },
            include: {
                user: { select: { fullName: true } },
            },
        });
        if (!student) {
            shorRes(res, 404, "ardayga lama helin");
            return;
        }
        const parentStudent = await prisma.studentParent.findFirst({
            where: {
                studentId,
                parentId: payment.parentId,
            },
        });
        if (!parentStudent) {
            shorRes(res, 400, "ardaygan kama tirsana waalidkan caruurtiisa");
            return;
        }
        const existingItem = await prisma.paymentStudent.findFirst({
            where: {
                paymentId,
                studentId,
            },
        });
        if (existingItem) {
            shorRes(res, 400, "ardaygan hore ayaa lacagta loga hayay");
            return;
        }
        const item = await prisma.paymentStudent.create({
            data: {
                paymentId,
                studentId,
                amount,
            },
            include: {
                student: {
                    include: {
                        user: { select: { fullName: true } },
                    },
                },
            },
        });
        await prisma.payment.update({
            where: { id: paymentId },
            data: {
                totalAmount: {
                    increment: amount,
                },
            },
        });
        shorRes(res, 201, "ardayga fee-giisa si guul leh ayaa loo bixiyay", item);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const getStudentPaidClass = async (req, res) => {
    try {
        const { classId } = req.body;
        if (!classId || isNaN(Number(classId))) {
            shorRes(res, 400, "fadlan sax id-ga fasalka");
            return;
        }
        const classes = await prisma.class.findUnique({
            where: {
                id: Number(classId),
            },
            include: {
                students: {
                    where: {
                        payments: {
                            some: {
                                payment: {
                                    status: "PAID",
                                },
                            },
                        },
                    },
                    include: {
                        user: {
                            select: {
                                id: true,
                                fullName: true,
                                image: true,
                            },
                        },
                        payments: {
                            where: {
                                payment: {
                                    status: "PAID",
                                },
                            },
                            include: {
                                payment: {
                                    select: {
                                        id: true,
                                        status: true,
                                        totalAmount: true,
                                        date: true,
                                    },
                                },
                            },
                        },
                    },
                },
                teacher: {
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
        if (!classes) {
            shorRes(res, 404, "fasalkan mid jira maaha");
            return;
        }
        res.status(200).json({
            message: "fasalkan ardayda fee-ga bixisay si guul leh ayaa lo helay",
            class: classes,
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
export const getStudentUnpaidClass = async (req, res) => {
    try {
        const { classId } = req.body;
        if (!classId || isNaN(Number(classId))) {
            shorRes(res, 400, "fadlan sax id-ga fasalka");
            return;
        }
        const classes = await prisma.class.findUnique({
            where: {
                id: Number(classId),
            },
            include: {
                students: {
                    where: {
                        payments: {
                            some: {
                                payment: {
                                    status: "PAID",
                                },
                            },
                        },
                    },
                    include: {
                        user: {
                            select: {
                                id: true,
                                fullName: true,
                                image: true,
                            },
                        },
                        payments: {
                            where: {
                                payment: {
                                    status: "PAID",
                                },
                            },
                            include: {
                                payment: {
                                    select: {
                                        id: true,
                                        status: true,
                                        totalAmount: true,
                                        date: true,
                                    },
                                },
                            },
                        },
                    },
                },
                teacher: {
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
        if (!classes) {
            shorRes(res, 404, "fasalkan mid jira maaha");
            return;
        }
        res.status(200).json({
            message: "fasalkan ardayda fee-ga bixisay si guul leh ayaa lo helay",
            class: classes,
        });
    }
    catch (error) {
        cathError(error, res);
    }
};
//# sourceMappingURL=payment.controller.js.map