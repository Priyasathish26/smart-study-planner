
const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  addSession,
  getSessions,
  getSessionById,
  updateSession,
  deleteSession,
  updateSessionStatus
} = require("../controllers/sessionController");

// All routes below require login
router.use(protect);

// Add study session
router.post("/", addSession);

// Get all study sessions
router.get("/", getSessions);

// Get single study session
router.get("/:id", getSessionById);

// Update study session
router.put("/:id", updateSession);

// Delete study session
router.delete("/:id", deleteSession);

// Change session status
router.patch("/:id/status", updateSessionStatus);

module.exports = router;
