const router = require("express").Router();
const ctrl = require("../controllers/login-history.controller");
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

router.get("/:userId", auth, adminOnly, ctrl.getHistoryByUser);

module.exports = router;