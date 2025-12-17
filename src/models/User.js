import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ["user", "business","admin"],
    required: true,
  },

  email: {
    type: String,
    unique: true,
    sparse: true,
  },
  phone: {
    type: String,
  },

  otp: {
    code: { type: String },
    expiresAt: { type: Date },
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
    notificationsEnabled: {
      type: Boolean,
      default: true,
    },  
  providerId: String,

  firstName: String,
  lastName: String,
  avatar: String,
  avatar_key: String,
  address: String,

  profileCompleted: {
    type: Boolean,
    default: false,
  },

  deviceToken: String,
}, { timestamps: true });
export default mongoose.model("User", userSchema);