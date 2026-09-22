const express = require("express");
const User = require("../models/User");
const SwapRequest = require("../models/SwapRequest");
const Feedback = require("../models/Feedback");

const router = express.Router();

// Get all users
router.get("/users", async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.json({
      users,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

// Ban user
router.put("/users/:id/ban", async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        isBanned: true,
      },
      {
        new: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      message: "User banned successfully",
      user,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

// Unban user
router.put("/users/:id/unban", async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        isBanned: false,
      },
      {
        new: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      message: "User unbanned successfully",
      user,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

// Get all swap requests
router.get("/requests", async (req, res) => {
  try {
    const requests = await SwapRequest.find()
      .populate("sender", "name email")
      .populate("receiver", "name email")
      .sort({ createdAt: -1 });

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

// Get all feedback
router.get("/feedback", async (req, res) => {
  try {
    const feedback = await Feedback.find()
      .populate("fromUser", "name email")
      .populate("toUser", "name email")
      .sort({ createdAt: -1 });

    res.json({
      feedback,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

// Dashboard statistics
router.get("/stats", async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();

    const bannedUsers = await User.countDocuments({
      isBanned: true,
    });

    const totalRequests = await SwapRequest.countDocuments();

    const pendingRequests = await SwapRequest.countDocuments({
      status: "pending",
    });

    const acceptedRequests = await SwapRequest.countDocuments({
      status: "accepted",
    });

    const rejectedRequests = await SwapRequest.countDocuments({
      status: "rejected",
    });

    const cancelledRequests = await SwapRequest.countDocuments({
      status: "cancelled",
    });

    const totalFeedback = await Feedback.countDocuments();

    res.json({
      totalUsers,
      bannedUsers,
      totalRequests,
      pendingRequests,
      acceptedRequests,
      rejectedRequests,
      cancelledRequests,
      totalFeedback,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});
// Remove an inappropriate skill from a user
router.put("/users/:id/remove-skill", async (req, res) => {
  try {
    const { skill, type } = req.body;

    if (!skill || !type) {
      return res.status(400).json({
        message: "Skill and type are required",
      });
    }

    if (
      type !== "offered" &&
      type !== "wanted"
    ) {
      return res.status(400).json({
        message: "Invalid skill type",
      });
    }

    const field =
      type === "offered"
        ? "skillsOffered"
        : "skillsWanted";

    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        $pull: {
          [field]: skill,
        },
      },
      {
        new: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      message: "Skill removed successfully",
      user,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});
// Download user activity report
router.get("/reports/users", async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    let csv =
      "Name,Email,Location,Availability,Skills Offered,Skills Wanted,Status,Is Admin,Created At\n";

    users.forEach((user) => {
      const skillsOffered =
        (user.skillsOffered || []).join(" | ");

      const skillsWanted =
        (user.skillsWanted || []).join(" | ");

      const status = user.isBanned
        ? "Banned"
        : "Active";

      csv +=
        `"${user.name || ""}",` +
        `"${user.email || ""}",` +
        `"${user.location || ""}",` +
        `"${user.availability || ""}",` +
        `"${skillsOffered}",` +
        `"${skillsWanted}",` +
        `"${status}",` +
        `"${user.isAdmin ? "Yes" : "No"}",` +
        `"${user.createdAt || ""}"\n`;
    });

    res.setHeader(
      "Content-Type",
      "text/csv"
    );

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="user-activity-report.csv"'
    );

    res.send(csv);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Unable to generate user report",
    });
  }
});


// Download feedback report
router.get("/reports/feedback", async (req, res) => {
  try {
    const feedback = await Feedback.find()
      .populate("fromUser", "name email")
      .populate("toUser", "name email")
      .sort({ createdAt: -1 });

    let csv =
      "From User,From Email,To User,To Email,Rating,Comment,Created At\n";

    feedback.forEach((item) => {
      const comment = (item.comment || "")
        .replace(/"/g, '""');

      csv +=
        `"${item.fromUser?.name || ""}",` +
        `"${item.fromUser?.email || ""}",` +
        `"${item.toUser?.name || ""}",` +
        `"${item.toUser?.email || ""}",` +
        `"${item.rating || ""}",` +
        `"${comment}",` +
        `"${item.createdAt || ""}"\n`;
    });

    res.setHeader(
      "Content-Type",
      "text/csv"
    );

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="feedback-report.csv"'
    );

    res.send(csv);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Unable to generate feedback report",
    });
  }
});


// Download swap statistics report
router.get("/reports/swaps", async (req, res) => {
  try {
    const totalRequests =
      await SwapRequest.countDocuments();

    const pendingRequests =
      await SwapRequest.countDocuments({
        status: "pending",
      });

    const acceptedRequests =
      await SwapRequest.countDocuments({
        status: "accepted",
      });

    const rejectedRequests =
      await SwapRequest.countDocuments({
        status: "rejected",
      });

    const cancelledRequests =
      await SwapRequest.countDocuments({
        status: "cancelled",
      });

    let csv =
      "Metric,Count\n";

    csv += `Total Requests,${totalRequests}\n`;
    csv += `Pending Requests,${pendingRequests}\n`;
    csv += `Accepted Requests,${acceptedRequests}\n`;
    csv += `Rejected Requests,${rejectedRequests}\n`;
    csv += `Cancelled Requests,${cancelledRequests}\n`;

    res.setHeader(
      "Content-Type",
      "text/csv"
    );

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="swap-statistics-report.csv"'
    );

    res.send(csv);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message:
        "Unable to generate swap statistics report",
    });
  }
});

module.exports = router;