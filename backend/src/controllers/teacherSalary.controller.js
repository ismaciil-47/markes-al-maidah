import { cathError, shorRes } from "../constants/messages.js";
import { prisma } from "../libs/prisma.js";
import { sendEmail } from "../services/sendEmail.service.js";
import { sendWhatsApp } from "../services/whatsApp.service.js";
import { sendNotifications } from "../services/sendNotifications.service.js";
export const createSalary = async (req, res) => {
    try {
        const { month, paidAmount, teacherId, totalSalary } = req.body;
        if (!month ||
            teacherId == null ||
            totalSalary == null ||
            paidAmount == null) {
            return shorRes(res, 400, "Dhamaan inputs ka waa loo bahan yahay");
        }
        if (paidAmount < 0 || totalSalary < 100) {
            return shorRes(res, 400, "Fadlan sax xadiga lacageed ee macalinka");
        }
        const teacher = await prisma.teacher.findUnique({
            where: { id: teacherId },
            include: { user: true },
        });
        if (!teacher) {
            return shorRes(res, 404, "Macalinkan mid jira maaha");
        }
        const salaryMonth = new Date(month);
        const existing = await prisma.teacherSalary.findFirst({
            where: { teacherId, month: salaryMonth },
        });
        if (existing) {
            return shorRes(res, 400, "Mushaharka bishan hore ayaa loo bixiyay");
        }
        let salaryStatus;
        if (paidAmount === 0)
            salaryStatus = "UNPAID";
        else if (paidAmount < totalSalary)
            salaryStatus = "PARTIAL";
        else
            salaryStatus = "PAID";
        const created = await prisma.teacherSalary.create({
            data: {
                month: salaryMonth,
                paidAmount,
                totalSalary,
                teacherId,
                status: salaryStatus,
            },
        });
        await sendEmail(teacher.user.email, "Markiz Al-Maa'idah - Salary Update", `Dear ${teacher.user.fullName}, <br>

Your salary payment of $${paidAmount} has been recorded successfully. <br><br>

Thank you,<br>
Markiz Al-Maa'idah`);
        await sendWhatsApp(teacher.user.phone, `Markiz Al-Maa'idah: Salary payment of $${paidAmount} has been recorded.`);
        sendNotifications(teacher.userId, `Dear ${teacher.user.fullName}, <br>

Your salary payment of $${paidAmount} has been recorded successfully. <br><br>

Thank you,<br>
Markiz Al-Maa'idah`, "Markiz Al-Maa'idah - Salary Update");
        return shorRes(res, 201, "Macalinka mushaharkiisa si guul leh ayaa loo sameyay", created);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const updateSalary = async (req, res) => {
    try {
        const { id } = req.params;
        const { paidAmount } = req.body;
        if (!id || isNaN(Number(id))) {
            return shorRes(res, 400, "Fadlan sax id-ga");
        }
        if (paidAmount == null || paidAmount <= 0) {
            return shorRes(res, 400, "Fadlan sax xadiga lacageed");
        }
        const salary = await prisma.teacherSalary.findUnique({
            where: { id: Number(id) },
            include: {
                teacher: { include: { user: true } },
            },
        });
        if (!salary) {
            return shorRes(res, 404, "Mushaharkan mid jira maaha");
        }
        if (salary.status === "PAID") {
            return shorRes(res, 400, "Mushaharkan hore ayaa loo wada bixiyay");
        }
        const newPaidAmount = salary.paidAmount + paidAmount;
        let salaryStatus;
        if (newPaidAmount === 0)
            salaryStatus = "UNPAID";
        else if (newPaidAmount < salary.totalSalary)
            salaryStatus = "PARTIAL";
        else
            salaryStatus = "PAID";
        const updated = await prisma.teacherSalary.update({
            where: { id: Number(id) },
            data: {
                paidAmount: newPaidAmount,
                status: salaryStatus,
            },
        });
        const remaining = salary.totalSalary - newPaidAmount;
        const message = `
Dear ${salary.teacher.user.fullName},

Payment received: $${paidAmount}
Total paid: $${newPaidAmount}
Remaining balance: $${remaining < 0 ? 0 : remaining}

Markiz Al-Maa'idah
`;
        await sendEmail(salary.teacher.user.email, "Markiz Al-Maa'idah - Salary Update", message);
        await sendWhatsApp(salary.teacher.user.phone, `Markiz Al-Maa'idah: Payment $${paidAmount}. Remaining: $${remaining < 0 ? 0 : remaining}`);
        shorRes(res, 200, "Mushaharka si guul leh ayaa loo badaly", updated);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const deleteSalary = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || isNaN(Number(id))) {
            return shorRes(res, 400, "Fadlan sax id-ga");
        }
        const salary = await prisma.teacherSalary.findUnique({
            where: {
                id: Number(id),
            },
        });
        if (!salary) {
            shorRes(res, 404, "Mushaharkan mid jira maaha");
            return;
        }
        if (salary.status === "PARTIAL" || salary.status === "UNPAID") {
            shorRes(res, 400, "Macalinkan wali qaybaa u dhiman mushaharkiisa");
            return;
        }
        await prisma.teacherSalary.update({
            where: {
                id: Number(id),
            },
            data: {
                isDeleted: true,
            },
        });
        shorRes(res, 200, "Mushaharka si guul leh ayaa loo saray");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const getRecyclebin = async (req, res) => {
    try {
        const salary = await prisma.teacherSalary.findMany({
            where: {
                isDeleted: true,
            },
        });
        if (salary.length !== 0) {
            shorRes(res, 404, "Mushahar lasoo tirtiray majiro");
            return;
        }
        shorRes(res, 200, "Musharada lasoo tirtiray si guul leh ayaa loo helay", salary);
    }
    catch (error) {
        cathError(error, res);
    }
};
export const restoreSalary = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || isNaN(Number(id))) {
            shorRes(res, 400, "Fadlan sax id-ga");
            return;
        }
        await prisma.teacherSalary.update({
            where: {
                id: Number(id),
            },
            data: {
                isDeleted: false,
            },
        });
        shorRes(res, 200, "Mushaharka si guul leh ayaa loo celiyay");
    }
    catch (error) {
        cathError(error, res);
    }
};
export const getAllSalary = async (req, res) => {
    try {
        const { page = "1", limit = "10", search = "", status, isDeleted = "false", } = req.query;
        const skip = (Number(page) - 1) * Number(limit);
        const where = {
            isDeleted: isDeleted === "true",
        };
        if (status && ["PAID", "PARTIAL", "UNPAID"].includes(String(status))) {
            where.status = status;
        }
        if (search) {
            where.teacher = {
                user: {
                    fullName: {
                        contains: String(search),
                        mode: "insensitive",
                    },
                },
            };
        }
        const [salaries, total] = await Promise.all([
            prisma.teacherSalary.findMany({
                where,
                skip,
                take: Number(limit),
                include: {
                    teacher: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    fullName: true,
                                    image: true,
                                    email: true,
                                },
                            },
                        },
                    },
                },
                orderBy: {
                    paidAt: "desc",
                },
            }),
            prisma.teacherSalary.count({ where }),
        ]);
        return shorRes(res, 200, "Mushaharada si guul leh ayaa loo helay", {
            data: salaries,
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
//# sourceMappingURL=teacherSalary.controller.js.map