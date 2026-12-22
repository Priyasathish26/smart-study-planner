
const mongoose = require("mongoose");

const studySessionSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      required: true,
      trim: true
    },

    topic: {
      type: String,
      required: true,
      trim: true
    },

    studyDate: {
      type: Date,
      required: true
    },

    duration: {
      type: Number,
      required: true,
      min: [1, "Duration must be greater than 0"]
    },

    reminderTime: {
      type: String,
      required: true
    },

    status: {
      type: String,
      enum: ["Pending", "Completed"],
      default: "Pending"
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "StudySession",
  studySessionSchema
);
