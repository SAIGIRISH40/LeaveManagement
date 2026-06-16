const sgMail = require("@sendgrid/mail");

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

// ===============================
// Helper: Format Date
// ===============================
const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

// ===============================
// Helper: Safe Email Cleaner
// ===============================
const cleanEmail = (email) => {
    if (!email) return null;
    return String(email).trim();
};

// ===============================
// Reporting Instructions
// ===============================
const getReportingInstructions = (areaType, endDate) => {
    const leaveEnd = new Date(endDate);

    if (areaType === "Field Area") {
        const reportDate = new Date(leaveEnd);
        reportDate.setDate(reportDate.getDate() + 1);

        return `
            <strong>Field Area Personnel:</strong><br><br>
            You are required to report to your unit on
            <strong>${formatDate(reportDate)}</strong>
            before <strong>12:00 PM</strong>.
            <br><br>
            <em>
            Failure to report within the stipulated time may attract administrative action.
            </em>
        `;
    }

    return `
        <strong>Peace Area Personnel:</strong><br><br>
        You are required to report to your unit on
        <strong>${formatDate(leaveEnd)}</strong>.
        <br><br>
        <em>
        Ensure timely reporting and compliance with unit instructions.
        </em>
    `;
};

// ===============================
// EMAIL SENDER CONFIGURATION
// ===============================
const SENDER_EMAIL = process.env.EMAIL_USER;
const SENDER_NAME = "Agniveer Leave Manager";

// ===============================
// Send Leave Email
// ===============================
const sendLeaveEmail = async (leaveData) => {
    try {
        const {
            name,
            rank,
            serialNumber,
            subUnit,
            email,
            areaType,
            leaveType,
            startDate,
            endDate,
            reason,
        } = leaveData;

        const toEmail = cleanEmail(email);

        if (!toEmail) {
            throw new Error("Invalid recipient email address");
        }

        const formattedStart = formatDate(startDate);
        const formattedEnd = formatDate(endDate);

        const msg = {
            to: toEmail,
            from: `${SENDER_NAME} <${SENDER_EMAIL}>`,
            subject: `Leave Scheduled - ${leaveType}`,
            
            // 📝 SPAM FIX: Plain-text version for email clients and spam filters
            text: `Dear ${rank} ${name},\n\nYour leave (${leaveType}) has been successfully recorded from ${formattedStart} to ${formattedEnd}.\n\nArmy Number: ${serialNumber}\nSub Unit: ${subUnit}\nArea Type: ${areaType}\nReason: ${reason}\n\nPlease check your email client for specific reporting instructions.\n\nRegards,\n${SENDER_NAME}`,
            
            html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto; color: #333333;">
                <h2 style="color:#2563eb; margin-bottom: 20px;">Leave Scheduled Successfully</h2>

                <p>Dear <strong>${rank} ${name}</strong>,</p>

                <p>Your leave has been successfully recorded.</p>

                <table style="border-collapse: collapse; width: 100%; margin-top: 20px; margin-bottom: 20px;">
                    <tr style="border-bottom: 1px solid #e5e7eb;"><td style="padding: 10px; font-weight: bold; width: 35%;">Name</td><td style="padding: 10px;">${name}</td></tr>
                    <tr style="border-bottom: 1px solid #e5e7eb;"><td style="padding: 10px; font-weight: bold;">Rank</td><td style="padding: 10px;">${rank}</td></tr>
                    <tr style="border-bottom: 1px solid #e5e7eb;"><td style="padding: 10px; font-weight: bold;">Army Number</td><td style="padding: 10px;">${serialNumber}</td></tr>
                    <tr style="border-bottom: 1px solid #e5e7eb;"><td style="padding: 10px; font-weight: bold;">Sub Unit</td><td style="padding: 10px;">${subUnit}</td></tr>
                    <tr style="border-bottom: 1px solid #e5e7eb;"><td style="padding: 10px; font-weight: bold;">Area Type</td><td style="padding: 10px;">${areaType}</td></tr>
                    <tr style="border-bottom: 1px solid #e5e7eb;"><td style="padding: 10px; font-weight: bold;">Leave Type</td><td style="padding: 10px;">${leaveType}</td></tr>
                    <tr style="border-bottom: 1px solid #e5e7eb;"><td style="padding: 10px; font-weight: bold;">Start Date</td><td style="padding: 10px;">${formattedStart}</td></tr>
                    <tr style="border-bottom: 1px solid #e5e7eb;"><td style="padding: 10px; font-weight: bold;">End Date</td><td style="padding: 10px;">${formattedEnd}</td></tr>
                    <tr style="border-bottom: 1px solid #e5e7eb;"><td style="padding: 10px; font-weight: bold;">Reason</td><td style="padding: 10px;">${reason}</td></tr>
                </table>

                <div style="background:#f3f4f6; padding:15px; border-radius:8px; margin-top: 20px;">
                    <h3 style="margin-top: 0; color: #1f2937;">Reporting Instructions</h3>
                    <p style="margin-bottom: 0;">${getReportingInstructions(areaType, endDate)}</p>
                </div>

                <br>
                <p>Regards,<br><strong>${SENDER_NAME}</strong></p>
            </div>
            `,
        };

        const info = await sgMail.send(msg);
        console.log("✅ Leave Email Sent Successfully");

        return {
            success: true,
            messageId: info[0]?.headers?.["x-message-id"],
        };

    } catch (error) {
        // Detailed logging to easily intercept API payload problems
        console.error("❌ Email Error:", error.response?.body || error.message);

        return {
            success: false,
            error: error.message,
        };
    }
};

// ===============================
// Send Reminder Email
// ===============================
const sendReturnEmail = async (leave) => {
    try {
        const toEmail = cleanEmail(leave.email);

        if (!toEmail) {
            throw new Error("Invalid recipient email address");
        }

        let reminderMessageText = "";
        let reminderMessageHtml = "";

        if (leave.areaType === "Field Area") {
            reminderMessageText = "Your leave has ended. Field Area personnel must report tomorrow before 12:00 PM.";
            reminderMessageHtml = `
                Your leave has ended.<br><br>
                Field Area personnel must report tomorrow before <strong>12:00 PM</strong>.
            `;
        } else {
            reminderMessageText = "Your leave has ended. Peace Area personnel must report today.";
            reminderMessageHtml = `
                Your leave has ended.<br><br>
                Peace Area personnel must report today.
            `;
        }

        const msg = {
            to: toEmail,
            from: `${SENDER_NAME} <${SENDER_EMAIL}>`,
            subject: "Leave Completion Reminder",
            
            // 📝 SPAM FIX: Plain-text version
            text: `Dear ${leave.rank} ${leave.name},\n\n${reminderMessageText}\n\nRegards,\n${SENDER_NAME}`,
            
            html: `
            <div style="font-family: Arial, sans-serif; padding:20px; max-width: 600px; margin: 0 auto; color: #333333;">
                <h2 style="color:#dc2626; margin-bottom: 20px;">Leave Reminder</h2>

                <p>Dear <strong>${leave.rank} ${leave.name}</strong>,</p>

                <p>${reminderMessageHtml}</p>

                <br>
                <p>Regards,<br><strong>${SENDER_NAME}</strong></p>
            </div>
            `,
        };

        const info = await sgMail.send(msg);
        console.log("✅ Reminder Email Sent Successfully");

        return {
            success: true,
            messageId: info[0]?.headers?.["x-message-id"],
        };

    } catch (error) {
        console.error("❌ Reminder Email Error:", error.response?.body || error.message);

        return {
            success: false,
            error: error.message,
        };
    }
};

module.exports = {
    sendLeaveEmail,
    sendReturnEmail,
};