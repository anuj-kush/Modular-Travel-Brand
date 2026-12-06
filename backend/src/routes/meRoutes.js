const router = require("express").Router();
const c = require("../controllers/accountController");
const orders = require("../controllers/orderController");
const { protect } = require("../middleware/authMiddleware");
router.use(protect);
router.get("/", c.getMe);
router.patch("/", c.updateMe);
router.get("/orders", orders.getMyOrders);
module.exports = router;
