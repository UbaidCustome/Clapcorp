import express from "express";
import { 
  sendOtp,
  verifyOtp,
  resendOtp,
  socialLogin,
  completeProfile,
  toggleNotification,
  logout,
  deleteAccount,
  getProfile,
  getAllUsers,
  upsertContent,
  getContentBySlug,
  submitHelpSupport,
  getMyHelpRequests,
  getAllHelpRequests
} from "../controllers/authController.js";
import { protect } from "../middlewares/authMiddleware.js";
// import { uploadSingle } from "../middlewares/multer-middleware.js";
import { uploadSingle } from "../middlewares/multer-middelware.js";
const router = express.Router();

router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);
router.post("/resend-otp", resendOtp);
router.post("/social-login", socialLogin);
router.post("/complete-profile", protect,uploadSingle("avatar"), completeProfile);
router.post("/toggle-notification", protect, toggleNotification);
router.post("/logout", protect, logout);
router.delete("/delete-account", protect, deleteAccount);
router.get("/profile", protect, getProfile);
router.get("/all-users",getAllUsers);
router.put("/content", protect, upsertContent);       // create / update
router.get("/content/:slug", getContentBySlug);
router.post("/help-support", protect, submitHelpSupport);
router.get("/help-support/my", protect, getMyHelpRequests);
// router.get("/help-support", protect, adminOnly, getAllHelpRequests);
export default router;
