import User from "../models/User.js";
import jwt from "jsonwebtoken";
import { generateOtp } from "../utils/generateOtp.js";
import { sendEmail } from "../utils/sendEmail.js";
import { deleteRemoteFile } from "../utils/deleteRemoteFile.js";
import Content from "../models/Content.js";
import HelpSupport from "../models/HelpSupport.js";
const signToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );
};

export const sendOtp = async (req, res) => {
  try {
    const { email, phone, role,deviceToken } = req.body;

    if (!email && !phone) {
      return res.status(400).json({ status: "failed", message: "Email or Phone required" });
    }

    const cleanEmail = email?.trim().toLowerCase() || null;
    const cleanPhone = phone?.trim() || null;

    const query = [];
    if (cleanEmail) query.push({ email: cleanEmail });
    if (cleanPhone) query.push({ phone: cleanPhone });

    let user = null;
    if (query.length > 0) {
      user = await User.findOne({ $or: query });
    }
    if (!user) {
      user = await User.create({
        role,
        email: cleanEmail,
        phone: cleanPhone,
        provider: cleanEmail ? "email" : "phone",
      });
    }
    const otpCode = 123456;
    user.otp = {
      code: otpCode,
      expiresAt: Date.now() + 5 * 60 * 1000,
    };
    if(deviceToken){
      user.deviceToken = deviceToken;
    }
    await user.save();

    if (cleanEmail) {
      await sendEmail(cleanEmail, "Your OTP Code", `Your OTP is ${otpCode}`);
    }

    return res.status(200).json({
      status: "success",
      message: "OTP sent",
      email: cleanEmail,
      otp: otpCode,
    });

  } catch (err) {
    return res.status(500).json({ status: "failed", error: err.message });
  }
};


export const verifyOtp = async (req, res) => {
  try {
    const { email, phone, otp } = req.body;

    if (!email && !phone) {
      return res.status(400).json({ status: "failed", message: "Email or Phone is required" });
    }

    const cleanEmail = email?.trim().toLowerCase() || null;
    const cleanPhone = phone?.trim() || null;

    const orQuery = [];
    if (cleanEmail) orQuery.push({ email: cleanEmail });
    if (cleanPhone) orQuery.push({ phone: cleanPhone });

    const user = await User.findOne({ $or: orQuery });

    if (!user) {
      return res.status(404).json({ status: "failed", message: "User not found" });
    }

    const dbOtp = String(user?.otp?.code || "");
    const inputOtp = String(otp || "");

    if (!user.otp || dbOtp !== inputOtp) {
      return res.status(400).json({ status: "failed", message: "Invalid OTP" });
    }

    if (user.otp.expiresAt < Date.now()) {
      return res.status(400).json({ status: "failed", message: "OTP expired" });
    }
    if(user.isVerified){
      return  res.status(400).json({
        status: "failed",
        message: "User already verified"
      });
    }
    const token = signToken(user);

    user.otp = null;
    user.isVerified = true;
    await user.save();

    if (!user.profileCompleted) {
      return res.json({
        status: "success",
        message: "Otp Verified. Complete your profile",
        profileCompleted: false,
        userId: user._id,
        token,
      });
    }

    return res.json({
      status: "success",
      message: "Login Successful",
      profileCompleted: true,
      token,
      user,
    });

  } catch (err) {
    return res.status(500).json({ status: "failed", error: err.message });
  }
};



export const socialLogin = async (req, res) => {
  try {
    const { provider, providerId, email, name, avatar, role, deviceToken } = req.body;
    const cleanEmail = email?.trim().toLowerCase() || null;
    if (!provider || !providerId)
      return res.status(400).json({ status: "failed", message: "provider & providerId required" });

    let user = await User.findOne({ provider, providerId });

    if (!user) {
      user = await User.create({
        role,
        email: cleanEmail,
        provider,
        providerId,
        firstName: name,
        avatar,
        deviceToken,
      });
    }

    const token = signToken(user);
    user.deviceToken = deviceToken || user.deviceToken;
    user.socialLogin = true;
    user.isVerified = true;
    user.profileCompleted = true;
    await user.save();

    return res.status(200).json({
      status: "success",
      message: "Login Successful",
      profileCompleted: true,
      isVerified: user.isVerified,
      isSocialLogin: user.socialLogin,
      user,
      token,
    });

  } catch (err) {
    return res.status(500).json({ status: "failed", error: err.message });
  }
};

export const completeProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone, address } = req.body;
    const userId = req.user._id;

    if (!phone)
      return res.status(400).json({ message: "Phone number is required" });

    const existingUser = await User.findById(userId);

    if (!existingUser) {
      return res.status(404).json({ status: "failed", message: "User not found" });
    }

    const isFirstTime = !existingUser.profileCompleted;

    if (req.file && req.file.location) {
      if (existingUser.avatar_key) {
        await deleteRemoteFile(existingUser.avatar_key);
      }

      existingUser.avatar = req.file.location;
      existingUser.avatar_key = req.file.key;  
    }

    existingUser.firstName = firstName || existingUser.firstName;
    existingUser.lastName = lastName || existingUser.lastName;
    existingUser.phone = phone;
    existingUser.address = address || existingUser.address;
    existingUser.profileCompleted = true;

    await existingUser.save();

    return res.status(200).json({
      status: "success",
      message: isFirstTime ? "Profile Created" : "Profile Updated",
      user: existingUser,
      profileCreated: isFirstTime,
    });

  } catch (err) {
    return res.status(500).json({ status: "failed", error: err.message });
  }
};
export const resendOtp = async (req, res) => {
  try {
    const { email, phone } = req.body;

    if (!email && !phone) {
      return res.status(400).json({
        status: "failed",
        message: "Email or Phone is required"
      });
    }

    const cleanEmail = email?.trim().toLowerCase() || null;
    const cleanPhone = phone?.trim() || null;

    const orQuery = [];
    if (cleanEmail) orQuery.push({ email: cleanEmail });
    if (cleanPhone) orQuery.push({ phone: cleanPhone });

    const user = await User.findOne({ $or: orQuery });
    if(user.isVerified){
      return  res.status(400).json({
        status: "failed",
        message: "User already verified"
      });
    }
    if (!user) {
      return res.status(404).json({
        status: "failed",
        message: "User not found"
      });
    }
    
    // const otpCode = String(generateOtp());
    const otpCode = 123456;

    user.otp = {
      code: otpCode,
      expiresAt: Date.now() + 5 * 60 * 1000,
    };

    await user.save();

    if (cleanEmail) {
      await sendEmail(cleanEmail, "Your New OTP Code", `Your new OTP is ${otpCode}`);
    }

    if (cleanPhone) {
      console.log(`OTP sent to phone: ${cleanPhone} → ${otpCode}`);
    }

    return res.status(200).json({
      status: "success",
      message: "OTP resent successfully",
      identifier: cleanEmail || cleanPhone,
    });

  } catch (err) {
    return res.status(500).json({ status: "failed", error: err.message });
  }
};

export const toggleNotification = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ status: "failed", message: "User not found" });
    }

    user.notificationsEnabled = !user.notificationsEnabled;
    await user.save();

    return res.status(200).json({
      status: "success",
      message: user.notificationsEnabled
        ? "Notifications enabled"
        : "Notifications disabled",
      notificationsEnabled: user.notificationsEnabled,
    });
  } catch (err) {
    return res.status(500).json({ status: "failed", error: err.message });
  }
};
export const getProfile = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId).select("-otp");
    if (!user) {
      return res.status(404).json({ status: "failed", message: "User not found" });
    }

    return res.status(200).json({ status: "success", user });

  } catch (err) {
    return res.status(500).json({ status: "failed", error: err.message });
  }
};
export const logout = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ status: "failed", message: "User not found" });
    }
    user.deviceToken = null;
    await user.save();
    return res.status(200).json({status: "success", message: "Logged out successfully" });
  } catch (err) {
    return res.status(500).json({ status: "failed", error: err.message });
  }
};
export const deleteAccount = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.avatar_key) {
      try {
        await deleteRemoteFile(user.avatar_key);
      } catch (err) {
        console.error("Failed to delete remote avatar:", err.message);
      }
    }

    await User.findByIdAndDelete(userId);

    return res.status(200).json({
      status: "success",
      message: "Account deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({ status: "failed", error: err.message });
  }
};
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-otp -password");
    return res.status(200).json({ status: "success", users });
  } catch (err) {
    return res.status(500).json({ status: "failed", error: err.message });
  }
};
export const upsertContent = async (req, res) => {
  try {
    const { slug, title, body } = req.body;

    if (!slug || !body) {
      return res.status(400).json({
        status: "failed",
        message: "Slug and body are required",
      });
    }

    const cleanSlug = slug.trim().toLowerCase();

    const content = await Content.findOneAndUpdate(
      { slug: cleanSlug },
      {
        slug: cleanSlug,
        title,
        body,
      },
      { new: true, upsert: true }
    );

    return res.status(200).json({
      status: "success",
      message: "Content saved successfully",
      content,
    });

  } catch (err) {
    return res.status(500).json({
      status: "failed",
      error: err.message,
    });
  }
};
export const getContentBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    if (!slug) {
      return res.status(400).json({
        status: "failed",
        message: "Slug is required",
      });
    }

    const content = await Content.findOne({
      slug: slug.trim().toLowerCase(),
    });

    if (!content) {
      return res.status(404).json({
        status: "failed",
        message: "Content not found",
      });
    }

    return res.status(200).json({
      status: "success",
      content,
    });

  } catch (err) {
    return res.status(500).json({
      status: "failed",
      error: err.message,
    });
  }
};
export const submitHelpSupport = async (req, res) => {
  try {
    const { subject, message } = req.body;
    const userId = req.user._id;

    if (!subject || !message) {
      return res.status(400).json({
        status: "failed",
        message: "Subject and message are required",
      });
    }

    const ticket = await HelpSupport.create({
      user: userId,
      subject: subject.trim(),
      message: message.trim(),
    });

    return res.status(201).json({
      status: "success",
      message: "Help request submitted successfully",
      ticket,
    });

  } catch (err) {
    return res.status(500).json({
      status: "failed",
      error: err.message,
    });
  }
};
export const getMyHelpRequests = async (req, res) => {
  try {
    const userId = req.user._id;

    const tickets = await HelpSupport.find({ user: userId })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: "success",
      tickets,
    });

  } catch (err) {
    return res.status(500).json({
      status: "failed",
      error: err.message,
    });
  }
};
export const getAllHelpRequests = async (req, res) => {
  try {
    const tickets = await HelpSupport.find()
      .populate("user", "email firstName lastName")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: "success",
      tickets,
    });

  } catch (err) {
    return res.status(500).json({
      status: "failed",
      error: err.message,
    });
  }
};
