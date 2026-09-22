const express = require("express");
const SwapRequest = require("../models/SwapRequest");

const router = express.Router();

// Send a swap request
router.post("/", async (req, res) => {
  try {
    const { sender, receiver, skill, message } = req.body;

    if (!sender || !receiver || !skill) {
      return res.status(400).json({
        message: "Sender, receiver and skill are required",
      });
    }

    if (sender === receiver) {
      return res.status(400).json({
        message: "You cannot send a request to yourself",
      });
    }

    const existingRequest = await SwapRequest.findOne({
      sender,
      receiver,
      skill,
      status: "pending",
    });

    if (existingRequest) {
      return res.status(400).json({
        message: "Request already sent",
      });
    }

    const request = await SwapRequest.create({
      sender,
      receiver,
      skill,
      message,
    });

    res.status(201).json({
      message: "Swap request sent successfully",
      request,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});


// Get requests received by a user
router.get("/received/:userId", async (req, res) => {
  try {
    const requests = await SwapRequest.find({
      receiver: req.params.userId,
    })
      .populate("sender", "name email profilePhoto")
      .populate("receiver", "name email");

    res.json({
      requests,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});


// Get requests sent by a user
router.get("/sent/:userId", async (req, res) => {
  try {
    const requests = await SwapRequest.find({
      sender: req.params.userId,
    })
      .populate("receiver", "name email profilePhoto")
      .populate("sender", "name email");

    res.json({
      requests,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});


// Accept / reject / cancel request
router.put("/:id", async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "accepted",
      "rejected",
      "cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid status",
      });
    }

    const request = await SwapRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({
        message: "Request not found",
      });
    }

    res.json({
      message: `Request ${status}`,
      request,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

module.exports = router;