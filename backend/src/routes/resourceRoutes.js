const express = require("express");

const upload = require("../config/multer");

const {
  uploadResource,
  getResourcesByModule,
  deleteResource,
} = require("../controllers/resourceController");

const {
  protect,
} = require("../middleware/authMiddleware");

const {
  allowRoles,
} = require("../middleware/roleMiddleware");

const router = express.Router();

router.post(
  "/upload",
  protect,
  allowRoles("CORE"),
  upload.single("file"),
  uploadResource
);

router.get(
  "/:moduleId",
  protect,
  getResourcesByModule
);

router.delete(
  "/:id",
  protect,
  allowRoles("CORE"),
  deleteResource
);

module.exports = router;