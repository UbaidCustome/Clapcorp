const User = require("../models/User");
const { generateOtp } = require("../utils/generateOtp");
const { sendEmail } = require("../utils/sendEmail");
const jwt = require("jsonwebtoken");

// Generate JWT
const signToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );
};

// ---------------------------
// SEND OTP (Email or Phone)
// ---------------------------
exports.sendOtp = async (req, res) => {
  try {
    const { email, phone, role } = req.body;

    if (!email && !phone) {
      return res.status(400).json({ message: "Email or Phone required" });
    }

    const identifier = email || phone;

    let user = await User.findOne({ $or: [{ email }, { phone }] });

    if (!user) {
      user = await User.create({
        role,
        email,
        phone,
        provider: email ? "email" : "phone",
      });
    }

    const otpCode = generateOtp();

    user.otp = {
      code: otpCode,
      expiresAt: Date.now() + 5 * 60 * 1000,
    };

    await user.save();

    if (email) await sendEmail(email, "Your OTP Code", `Your OTP is ${otpCode}`);

    return res.json({
      message: "OTP sent",
      userId: user._id,
    });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// ---------------------------
// VERIFY OTP
// ---------------------------
exports.verifyOtp = async (req, res) => {
  try {
    const { userId, otp } = req.body;

    const user = await User.findById(userId);

    if (!user) return res.status(404).json({ message: "User not found" });

    if (!user.otp || user.otp.code !== otp)
      return res.status(400).json({ message: "Invalid OTP" });

    if (user.otp.expiresAt < Date.now())
      return res.status(400).json({ message: "OTP expired" });

    const token = signToken(user);

    if (!user.profileCompleted) {
      return res.json({
        message: "Profile Incomplete",
        profileCompleted: false,
        userId: user._id,
        token,
      });
    }

    return res.json({
      message: "Login successful",
      profileCompleted: true,
      token,
      user,
    });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// ---------------------------
// SOCIAL LOGIN
// ---------------------------
exports.socialLogin = async (req, res) => {
  try {
    const { provider, providerId, email, name, avatar, role, deviceToken } = req.body;

    if (!provider || !providerId)
      return res.status(400).json({ message: "provider & providerId required" });

    let user = await User.findOne({ provider, providerId });

    if (!user) {
      user = await User.create({
        role,
        email,
        provider,
        providerId,
        firstName: name,
        avatar,
        deviceToken,
      });
    }

    const token = signToken(user);

    if (!user.profileCompleted) {
      return res.json({
        message: "Profile Incomplete",
        profileCompleted: false,
        userId: user._id,
        token,
      });
    }

    return res.json({
      message: "Login Successful",
      profileCompleted: true,
      user,
      token,
    });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// ---------------------------
// COMPLETE PROFILE
// ---------------------------
exports.completeProfile = async (req, res) => {
  try {
    const { userId, firstName, lastName, phone, avatar, address } = req.body;

    if (!phone)
      return res.status(400).json({ message: "Phone number is required" });

    const user = await User.findByIdAndUpdate(
      userId,
      {
        firstName,
        lastName,
        phone,
        avatar,
        address,
        profileCompleted: true,
      },
      { new: true }
    );

    return res.json({
      message: "Profile Completed",
      user,
    });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
