require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const leaveRoutes = require("./routes/leaveRoutes");

require("./jobs/leaveCron");

const app = express();

// Connect Database
connectDB();

// Middlewares
app.use(cors());
app.use(express.json());

// Home Route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Leave Manager API Running 🚀"
    });
});

// Routes
app.use("/api/leaves", leaveRoutes);

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});