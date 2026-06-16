const mongoose = require("mongoose");

const leaveSchema = new mongoose.Schema(
    {
        // Personnel Details
        name: {
            type: String,
            required: true,
            trim: true
        },

        rank: {
            type: String,
            required: true,
            trim: true
        },

        serialNumber: {
            type: String,
            required: true,
            trim: true
        },

        subUnit: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },

        areaType: {
            type: String,
            required: true,
            enum: ["Field Area", "Peace Area"]
        },

        // Leave Details
        leaveType: {
            type: String,
            required: true,
            trim: true
        },

        startDate: {
            type: Date,
            required: true
        },

        endDate: {
            type: Date,
            required: true
        },

        reason: {
            type: String,
            required: true,
            trim: true
        },

        // Cron Job
        returnMailSent: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Leave", leaveSchema);