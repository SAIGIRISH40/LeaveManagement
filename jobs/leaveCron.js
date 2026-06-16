const cron = require("node-cron");
const Leave = require("../models/Leave");
const { sendReturnEmail } = require("../services/emailService");

// ⏰ Runs every day at 9:00 AM IST (Asia/Kolkata)
cron.schedule("0 9 * * *", async () => {
    try {
        console.log("⏰ Running Leave Cron Job...");

        // Create a date object matching IST timezone
        const todayText = new Date().toLocaleDateString("en-US", { timeZone: "Asia/Kolkata" });
        
        // Start of today in IST
        const startOfDay = new Date(todayText);
        startOfDay.setHours(0, 0, 0, 0);

        // End of today in IST
        const endOfDay = new Date(todayText);
        endOfDay.setHours(23, 59, 59, 999);

        // Find leaves ending today
        const leaves = await Leave.find({
            endDate: {
                $gte: startOfDay,
                $lte: endOfDay
            },
            returnMailSent: false
        });

        console.log(`📌 Found ${leaves.length} leave(s) ending today.`);

        for (const leave of leaves) {
            try {
                // ✅ FIX: Pass the entire 'leave' object, NOT just leave.email
                const result = await sendReturnEmail(leave);

                if (result.success) {
                    leave.returnMailSent = true;
                    await leave.save();

                    console.log(`✅ Return reminder sent successfully to: ${leave.email}`);
                } else {
                    console.log(`❌ SendGrid rejected delivery for: ${leave.email}. Error: ${result.error}`);
                }

            } catch (error) {
                console.error(`❌ Error processing queue for ${leave.email}:`, error.message);
            }
        }

    } catch (error) {
        console.error("❌ Cron Execution Fatal Error:", error.message);
    }
}, {
    scheduled: true,
    timezone: "Asia/Kolkata" // ✅ FIX: Forces node-cron to run at 9:00 AM Indian Standard Time
});

console.log("✅ Leave Cron Job Initialized");