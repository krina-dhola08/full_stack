const express = require("express");
const Feedback = require("../models/Feedback");
const SwapRequest = require("../models/SwapRequest");

const router = express.Router();

// Submit feedback
router.post("/", async (req, res) => {
  try {
    const {
      fromUser,
      toUser,
      swapRequest,
      rating,
      comment,
    } = req.body;

    if (!fromUser || !toUser || !swapRequest || !rating) {
      return res.status(400).json({
        message: "Required fields are missing",
      });
    }

    // Check request
    const request = await SwapRequest.findById(swapRequest);

    if (!request) {
      return res.status(404).json({
        message: "Swap request not found",
      });
    }

    // Feedback only after accepted request
    if (request.status !== "accepted") {
      return res.status(400).json({
        message: "Feedback can only be given for accepted requests",
      });
    }

    // Prevent duplicate feedback
    const existingFeedback = await Feedback.findOne({
      fromUser,
      swapRequest,
    });

    if (existingFeedback) {
      return res.status(400).json({
        message: "You have already submitted feedback",
      });
    }

    const feedback = await Feedback.create({
      fromUser,
      toUser,
      swapRequest,
      rating,
      comment,
    });

    res.status(201).json({
      message: "Feedback submitted successfully",
      feedback,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});


// Get average rating for a user
router.get("/user/:userId", async (req, res) => {
  try {
    const feedback = await Feedback.find({
      toUser: req.params.userId,
    });

    if (feedback.length === 0) {
      return res.json({
        averageRating: 0,
        totalReviews: 0,
      });
    }

    const total = feedback.reduce(
      (sum, item) => sum + item.rating,
      0
    );

    const averageRating = total / feedback.length;

    res.json({
      averageRating: Number(averageRating.toFixed(1)),
      totalReviews: feedback.length,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

module.exports = router;