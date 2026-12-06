const router = require("express").Router();
const c = require("../controllers/paymentController");
router.post("/:orderId/intent", c.createIntent);
router.post("/webhook", c.webhook);
module.exports = router;
