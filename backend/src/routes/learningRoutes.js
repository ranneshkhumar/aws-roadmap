const express = require("express");

const {
  getLevels,
  getModulesByLevel,
  getResourcesByModule,
  completeResource,
} = require("../controllers/learningController");

const {
  protect,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get(
  "/levels",
  protect,
  getLevels
);

router.get(
  "/modules/:levelId",
  protect,
  getModulesByLevel
);

router.get(
  "/resources/:moduleId",
  protect,
  getResourcesByModule
);

router.post(
  "/resources/:resourceId/complete",
  protect,
  completeResource
);

module.exports = router;