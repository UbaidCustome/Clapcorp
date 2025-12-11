const express = require("express");
const router = express.Router();
const auth = require("../controllers/authController");

router.post("/send-otp", auth.sendOtp);
router.post("/verify-otp", auth.verifyOtp);
router.post("/social-login", auth.socialLogin);
router.post("/complete-profile", auth.completeProfile);

module.exports = router;
