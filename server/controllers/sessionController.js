
const StudySession = require("../models/StudySession");

// ADD STUDY SESSION
const addSession = async (req, res) => {
  try {
    const {
      subject,
      topic,
      studyDate,
      duration,
      reminderTime,
      status
    } = req.body;

    const session = await StudySession.create({
      subject,
      topic,
      studyDate,
      duration,
      reminderTime,
      status,
      user: req.user.id
    });

    res.status(201).json({
      message: "Study session added successfully",
      session
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};


// GET ALL USER SESSIONS
const getSessions = async (req, res) => {
  try {
    const sessions = await StudySession.find({
      user: req.user.id
    }).sort({ studyDate: 1 });

    res.status(200).json(sessions);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// GET SINGLE SESSION
const getSessionById = async (req, res) => {
  try {
    const session = await StudySession.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!session) {
      return res.status(404).json({
        message: "Study session not found"
      });
    }

    res.status(200).json(session);

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};


// UPDATE STUDY SESSION
const updateSession = async (req, res) => {
  try {
    const session = await StudySession.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!session) {
      return res.status(404).json({
        message: "Study session not found"
      });
    }

    res.status(200).json({
      message: "Session updated successfully",
      session
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};


// DELETE STUDY SESSION
const deleteSession = async (req, res) => {
  try {
    const session = await StudySession.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!session) {
      return res.status(404).json({
        message: "Study session not found"
      });
    }

    res.status(200).json({
      message: "Session deleted successfully"
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};


// CHANGE SESSION STATUS
const updateSessionStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Pending", "Completed"].includes(status)) {
      return res.status(400).json({
        message: "Invalid session status"
      });
    }

    const session = await StudySession.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      { status },
      {
        new: true,
        runValidators: true
      }
    );

    if (!session) {
      return res.status(404).json({
        message: "Study session not found"
      });
    }

    res.status(200).json({
      message: "Session status updated successfully",
      session
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};


module.exports = {
  addSession,
  getSessions,
  getSessionById,
  updateSession,
  deleteSession,
  updateSessionStatus
};
