const Leave = require("../models/Leave");
const { sendLeaveEmail } = require("../services/emailService");

// Create Leave
const createLeave = async (req, res) => {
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
        } = req.body;

        // Validation
        if (
            !name ||
            !rank ||
            !serialNumber ||
            !subUnit ||
            !email ||
            !areaType ||
            !leaveType ||
            !startDate ||
            !endDate ||
            !reason
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // Date validation
        if (new Date(startDate) > new Date(endDate)) {
            return res.status(400).json({
                success: false,
                message: "Start date cannot be after end date"
            });
        }

        // Save leave
        const leave = await Leave.create({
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
        });

        // Send Email
        const emailResult = await sendLeaveEmail(
            {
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
            }
        );

        return res.status(201).json({
            success: true,
            message: emailResult.success
                ? "Leave created and email sent successfully"
                : "Leave created but email failed",
            leave
        });

    } catch (error) {
        console.error("Create Leave Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message
        });
    }
};

// Get All Leaves
const getAllLeaves = async (req, res) => {
    try {
        const leaves = await Leave.find().sort({
            createdAt: -1
        });

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const ongoing = [];
        const finished = [];

        leaves.forEach((leave) => {
            const endDate = new Date(leave.endDate);
            endDate.setHours(0, 0, 0, 0);

            if (endDate >= today) {
                ongoing.push({
                    ...leave._doc,
                    status: "Ongoing"
                });
            } else {
                finished.push({
                    ...leave._doc,
                    status: "Finished"
                });
            }
        });

        return res.status(200).json({
            success: true,
            count: leaves.length,
            ongoingCount: ongoing.length,
            finishedCount: finished.length,
            leaves: [...ongoing, ...finished] // 🔥 Ongoing first
        });

    } catch (error) {
        console.error("Get Leaves Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message
        });
    }
};
module.exports = {
    createLeave,
    getAllLeaves
};