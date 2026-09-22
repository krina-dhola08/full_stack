const express = require("express");
const User = require("../models/User");
const Feedback = require("../models/Feedback");

const router = express.Router();

// Get all public users
router.get("/", async (req, res) => {
  try {
    const { skill, availability } = req.query;

    let filter = {
      isPublic: true,
    };

    // Search by skill
    if (skill) {
      filter.$or = [
        {
          skillsOffered: {
            $regex: skill,
            $options: "i",
          },
        },
        {
          skillsWanted: {
            $regex: skill,
            $options: "i",
          },
        },
      ];
    }

    // Filter by availability
    if (availability) {
      filter.availability = availability;
    }

    const users = await User.find(filter).select("-password");

    // Add average rating to every user
    const usersWithRatings = await Promise.all(
      users.map(async (user) => {
        const feedback = await Feedback.find({
          toUser: user._id,
        }).select("rating");

        let averageRating = 0;

        if (feedback.length > 0) {
          const total = feedback.reduce(
            (sum, item) => sum + item.rating,
            0
          );

          averageRating = Number(
            (total / feedback.length).toFixed(1)
          );
        }

        return {
          ...user.toObject(),
          averageRating,
          totalReviews: feedback.length,
        };
      })
    );

    res.json({
      users: usersWithRatings,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});


// Get single user
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select(
      "-password"
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Get user's feedback
    const feedback = await Feedback.find({
      toUser: user._id,
    }).select("rating");

    let averageRating = 0;

    if (feedback.length > 0) {
      const total = feedback.reduce(
        (sum, item) => sum + item.rating,
        0
      );

      averageRating = Number(
        (total / feedback.length).toFixed(1)
      );
    }

    res.json({
      user: {
        ...user.toObject(),
        averageRating,
        totalReviews: feedback.length,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});


// Update profile
router.put("/:id", async (req, res) => {
  try {
    const {
      name,
      location,
      profilePhoto,
      availability,
      skillsOffered,
      skillsWanted,
      isPublic,
    } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        name,
        location,
        profilePhoto,
        availability,
        skillsOffered,
        skillsWanted,
        isPublic,
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

module.exports = router;