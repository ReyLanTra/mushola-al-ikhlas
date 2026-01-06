const express = require("express");
const router = express.Router();

const authController = require("../controllers/auth.controller");

// OPTIONAL middleware (aktifkan jika memang ada filenya)
// const requireAuth = require("../middleware/requireAuth");
// const recaptchaMiddleware = require("../middleware/recaptcha.middleware");

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/google-oauth", authController.googleOAuth);
router.post("/logout", authController.logout);
router.post("/forgot-password", authController.forgotPassword);
router.post("/reset-password", authController.resetPassword);

module.exports = router;