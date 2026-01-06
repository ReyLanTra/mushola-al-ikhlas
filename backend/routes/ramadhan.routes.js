const router = require("express").Router();
const ctrl = require("../controllers/ramadhan.controller");
const adminOnly = require("../middleware/adminOnly");

router.get("/", adminOnly, ctrl.getStatus);
router.post("/", adminOnly, ctrl.update);

module.exports = router;