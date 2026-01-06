const router = require("express").Router();
const ctrl = require("../controllers/login-audit.controller");
const auth = require("../middleware/auth");

router.post("/login", auth, ctrl.recordLogin);

module.exports = router;