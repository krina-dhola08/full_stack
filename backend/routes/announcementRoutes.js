const express = require("express");
const Announcement = require("../models/Announcement");

const router = express.Router();

// Get all announcements
router.get("/", async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    res.json({
      announcements,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

// Create announcement
router.post("/", async (req, res) => {
  try {
    const { title, message, createdBy } = req.body;

    if (!title || !message || !createdBy) {
      return res.status(400).json({
        message:
          "Title, message and createdBy are required",
      });
    }

    const announcement = await Announcement.create({
      title,
      message,
      createdBy,
    });

    res.status(201).json({
      message: "Announcement published successfully",
      announcement,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

// Delete announcement
router.delete("/:id", async (req, res) => {
  try {
    const announcement =
      await Announcement.findByIdAndDelete(
        req.params.id
      );

    if (!announcement) {
      return res.status(404).json({
        message: "Announcement not found",
      });
    }

    res.json({
      message: "Announcement deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

module.exports = router;