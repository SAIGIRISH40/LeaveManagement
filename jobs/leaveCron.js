const cron = require("node-cron");

const Leave = require("../models/Leave");
const { sendReturnEmail } = require("../services/emailService");

// Runs every day at 9:00 AM
cron.schedule("0 9 * * *", async () => {
    try {
        console.log("⏰ Running Leave Cron Job...");

        const today = new Date();

        // Start of today
        const startOfDay = new Date(today);
        startOfDay.setHours(0, 0, 0, 0);

        // End of today
        const endOfDay = new Date(today);
        endOfDay.setHours(23, 59, 59, 999);

        // Find leaves ending today
        const leaves = await Leave.find({
            endDate: {
                $gte: startOfDay,
                $lte: endOfDay
            },
            returnMailSent: false
        });

        console.log(`📌 Found ${leaves.length} leave(s)`);

        for (const leave of leaves) {
            try {
                // Send return email
                const result = await sendReturnEmail(
                    leave.email
                );

                if (result.success) {
                    leave.returnMailSent = true;
                    await leave.save();

                    console.log(
                        `✅ Return email sent to ${leave.email}`
                    );
                } else {
                    console.log(
                        `❌ Failed for ${leave.email}`
                    );
                }

            } catch (error) {
                console.error(
                    `❌ Error processing ${leave.email}:`,
                    error.message
                );
            }
        }

    } catch (error) {
        console.error(
            "❌ Cron Job Error:",
            error.message
        );
    }
});

console.log("✅ Leave Cron Job Started");