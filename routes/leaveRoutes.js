const express = require("express");
const router = express.Router();

const {
    createLeave,
    getAllLeaves
} = require("../controllers/leaveController");

// Create a leave request
router.post("/", createLeave);

// Get all leave requests
router.get("/", getAllLeaves);

module.exports = router;