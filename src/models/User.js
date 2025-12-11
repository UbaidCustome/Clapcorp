const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ["user", "business"],
    required: true,
  },

  email: {
    type: String,
    lowercase: true,
  },

  phone: {
    type: String,
  },

  otp: {
    code: String,
    expiresAt: Date,
  },

  provider: {
    type: String,
    enum: ["email", "phone", "google", "apple"],
    default: "email",
  },
    isVerified: {
    type: Boolean,
    default: false,
    },

    socialLogin: {
      type: Boolean,
      default: false,
    },
    is_password_reset_pending: {
      type: Boolean, default: false 
    },
    notificationsEnabled: {
      type: Boolean,
      default: true,
    },
    termsAccepted: {
      type: Boolean,
      default: false,
    },    
  providerId: String,

  firstName: String,
  lastName: String,
  avatar: String,
  address: String,

  profileCompleted: {
    type: Boolean,
    default: false,
  },

  deviceToken: String,
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
