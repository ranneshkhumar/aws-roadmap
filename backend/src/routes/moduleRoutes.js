const express = require("express");

const {
  createModule,
  getModulesByLevel,
  updateModule,
  deleteModule,
} = require("../controllers/moduleController");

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
  createModule
);

router.get(
  "/:levelId",
  protect,
  getModulesByLevel
);

router.put(
  "/:id",
  protect,
  allowRoles("CORE"),
  updateModule
);

router.delete(
  "/:id",
  protect,
  allowRoles("CORE"),
  deleteModule
);

module.exports = router;