const express = require("express");

const {
  createQuiz,
  createQuestion,
  getQuizByModule,
  submitQuiz,
  getQuizReview
} = require("../controllers/quizController");

const {
  protect
} = require("../middleware/authMiddleware");

const {
  allowRoles
} = require("../middleware/roleMiddleware");

const router = express.Router();

router.post(
  "/",
  protect,
  allowRoles("CORE"),
  createQuiz
);

router.post(
  "/question",
  protect,
  allowRoles("CORE"),
  createQuestion
);

router.get(
  "/module/:moduleId",
  protect,
  getQuizByModule
);

router.get(
  "/review/:moduleId",
  protect,
  getQuizReview
);

router.post(
  "/submit",
  protect,
  submitQuiz
);
module.exports = router;