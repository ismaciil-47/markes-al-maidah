import { transporter } from "../utils/transporter.js";
export const sendEmail = async (to, subject, text) => {
    try {
        await transporter.sendMail({
            from: `Markiz Al-Maa'idah ${process.env.MY_GMAIL}`,
            to,
            subject,
            html: text,
        });
    }
    catch (error) {
        console.log("Error Sending email" + error);
    }
};
export const sendEmailMessage = async (from, text, subject) => {
    try {
        await transporter.sendMail({
            from,
            to: process.env.MY_GMAIL,
            subject,
            text,
        });
    }
    catch (error) {
        console.log("Error Sending email" + error);
    }
};
export const sendEmailHtml = async (subject, to, html) => {
    try {
        await transporter.sendMail({
            from: `Markiz Al-Maa'idah ${process.env.MY_GMAIL}`,
            to,
            subject,
            html,
        });
    }
    catch (error) {
        console.log("Error Sending email" + error);
    }
};
//# sourceMappingURL=sendEmail.service.js.map