/* const express = require("express");
const router = express.Router();
const authAdmin = require("../middleware/admin.middleware");
const recaptchaController = require("../controllers/recaptcha.controller");
const loginHistoryController = require("../controllers/login-history.controller");
const userController = require("../controllers/jamaah.controller");

const safeHandler = (fn) => {
   if (typeof fn === "function") return fn;
   return (req, res) => res.status(501).json({ message: "Handler belum tersedia" });
};

router.get("/ping", authAdmin, (req, res) => {
   res.json({
      message: "Admin route aktif",
      admin: req.user || null
   });
}); 

router.get(
   "/recaptcha-analytics",
   authAdmin,
   safeHandler(recaptchaController.getAnalytics)
);

router.get(
   "/login-history",
   authAdmin,
   safeHandler(loginHistoryController.getAll)
);

router.get(
   "/users",
   authAdmin,
   safeHandler(userController.getAll)
);

router.delete(
   "/users/:id",
   authAdmin,
   safeHandler(userController.remove)
);

module.exports = router; 
*/