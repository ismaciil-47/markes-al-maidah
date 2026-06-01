import twilio from "twilio";
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
export const sendWhatsApp = async (phone, message) => {
    try {
        if (!phone) {
            console.log("Phone number missing");
            return;
        }
        // remove spaces
        let cleanPhone = phone.replace(/\s+/g, "");
        // remove leading +
        cleanPhone = cleanPhone.replace("+", "");
        // ensure starts with country code
        if (!cleanPhone.startsWith("252")) {
            cleanPhone = `252${cleanPhone}`;
        }
        // final whatsapp format
        const to = `whatsapp:+${cleanPhone}`;
        console.log("Sending WhatsApp to:", to);
        await client.messages.create({
            body: message,
            from: process.env.TWILIO_WHATSAPP_NUMBER,
            to,
        });
        console.log("WhatsApp sent");
    }
    catch (error) {
        console.log("Twilio Error:", error.message);
        // prevent app crash
        return;
    }
};
//# sourceMappingURL=whatsApp.service.js.map