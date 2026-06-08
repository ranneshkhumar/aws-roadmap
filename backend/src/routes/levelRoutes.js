const express = require("express");

const {
  createLevel,
  getLevels,
} = require("../controllers/levelController");

const {
  protect,
} = require("../middleware/authMiddleware");

const {
  allowRoles,
} = require("../middleware/roleMiddleware");

const router = express.Router();

router.post(
  "/",
  protect,
  allowRoles("CORE"),
  createLevel
);

router.get(
  "/",
  protect,
  getLevels
);

module.exports = router;