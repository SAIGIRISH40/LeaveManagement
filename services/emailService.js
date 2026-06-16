const nodemailer = require("nodemailer");

// Create transporter
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Format Date
const formatDate = (date) => {
    return new Date(date).toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );
};

// Calculate Reporting Instructions
const getReportingInstructions = (
    areaType,
    endDate
) => {
    const leaveEnd = new Date(endDate);

    if (areaType === "Field Area") {
        const reportDate = new Date(leaveEnd);
        reportDate.setDate(
            reportDate.getDate() + 1
        );

        return `
            <strong>Field Area Personnel:</strong><br><br>

            You are required to report to your unit on
            <strong>${formatDate(reportDate)}</strong>
            before <strong>12:00 PM</strong>.

            <br><br>

            <em>
            Failure to report within the stipulated
            time may attract administrative action
            as per applicable regulations.
            </em>
        `;
    }

    return `
        <strong>Peace Area Personnel:</strong><br><br>

        You are required to report to your unit on
        <strong>${formatDate(leaveEnd)}</strong>.

        <br><br>

        <em>
        Ensure timely reporting and compliance
        with unit instructions.
        </em>
    `;
};

// ===============================
// Send Leave Creation Email
// ===============================
const sendLeaveEmail = async (
    leaveData
) => {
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
            reason
        } = leaveData;

        const reportingInstructions =
            getReportingInstructions(
                areaType,
                endDate
            );

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: `Leave Scheduled - ${leaveType}`,

            html: `
            <div style="
                font-family: Arial, sans-serif;
                padding: 20px;
            ">
                <h2 style="color:#2563eb;">
                    Leave Scheduled Successfully
                </h2>

                <p>
                    Dear <strong>${rank} ${name}</strong>,
                </p>

                <p>
                    This is to inform you that your leave request has been successfully scheduled and recorded in the Leave Management System.

                   You are requested to verify the leave details mentioned below and adhere to the reporting instructions upon completion of your leave period.
                </p>

                <table
                    border="1"
                    cellpadding="10"
                    cellspacing="0"
                    style="
                        border-collapse: collapse;
                        width: 100%;
                    "
                >
                    <tr>
                        <td><strong>Name</strong></td>
                        <td>${name}</td>
                    </tr>

                    <tr>
                        <td><strong>Rank</strong></td>
                        <td>${rank}</td>
                    </tr>

                    <tr>
                        <td>
                            <strong>Army Number</strong>
                        </td>
                        <td>${serialNumber}</td>
                    </tr>

                    <tr>
                        <td><strong>Sub Unit</strong></td>
                        <td>${subUnit}</td>
                    </tr>

                    <tr>
                        <td><strong>Area Type</strong></td>
                        <td>${areaType}</td>
                    </tr>

                    <tr>
                        <td><strong>Leave Type</strong></td>
                        <td>${leaveType}</td>
                    </tr>

                    <tr>
                        <td><strong>Start Date</strong></td>
                        <td>${formatDate(startDate)}</td>
                    </tr>

                    <tr>
                        <td><strong>End Date</strong></td>
                        <td>${formatDate(endDate)}</td>
                    </tr>

                    <tr>
                        <td><strong>Reason</strong></td>
                        <td>${reason}</td>
                    </tr>
                </table>

                <br>

                <div style="
                    background:#f3f4f6;
                    padding:15px;
                    border-radius:8px;
                ">
                    <h3>
                        Reporting Instructions
                    </h3>

                    <p>
                        ${reportingInstructions}
                    </p>
                </div>

                <br>

                <p>
                    Regards,<br>
                    <strong>
                         Agniveer Leave Manager
                    </strong>
                </p>
            </div>
            `
        };

        const info =
            await transporter.sendMail(
                mailOptions
            );

        console.log(
            "✅ Email Sent:",
            info.messageId
        );

        return {
            success: true,
            messageId: info.messageId
        };

    } catch (error) {
        console.error(
            "❌ Email Error:",
            error.message
        );

        return {
            success: false,
            error: error.message
        };
    }
};

// ===============================
// Send Reminder Email
// ===============================
const sendReturnEmail = async (
    leave
) => {
    try {
        let reminderMessage = "";

        if (
            leave.areaType === "Field Area"
        ) {
            reminderMessage = `
                Your leave period ends today.

                As you belong to
                <strong>Field Area</strong>,
                you are required to
                report tomorrow before
                <strong>12:00 PM</strong>.
            `;
        } else {
            reminderMessage = `
                Your leave period ends today.

                As you belong to
                <strong>Peace Area</strong>,
                you are required to
                report today.
            `;
        }

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: leave.email,
            subject:
                "Leave Completion Reminder",

            html: `
            <div style="
                font-family: Arial;
                padding:20px;
            ">
                <h2 style="
                    color:#dc2626;
                ">
                    Leave Reminder
                </h2>

                <p>
                    Dear
                    <strong>
                        ${leave.rank}
                        ${leave.name}
                    </strong>,
                </p>

                <p>
                    This is a reminder
                    regarding your leave.
                </p>

                <p>
                    ${reminderMessage}
                </p>

                <br>

                <p>
                    Regards,<br>
                    <strong>
                        Leave Manager
                    </strong>
                </p>
            </div>
            `
        };

        const info =
            await transporter.sendMail(
                mailOptions
            );

        console.log(
            "✅ Reminder Email Sent:",
            info.messageId
        );

        return {
            success: true,
            messageId: info.messageId
        };

    } catch (error) {
        console.error(
            "❌ Reminder Email Error:",
            error.message
        );

        return {
            success: false,
            error: error.message
        };
    }
};

module.exports = {
    sendLeaveEmail,
    sendReturnEmail
};