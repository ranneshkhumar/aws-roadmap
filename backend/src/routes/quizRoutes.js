const express = require("express");

const {
  createQuiz,
  createQuestion,
  getQuizByModule,
  getQuestionsForAdmin,
  updateQuestion,
  deleteQuestion,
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


router.put(
  "/question/:id",
  protect,
  allowRoles("CORE"),
  updateQuestion
);

router.delete(
  "/question/:id",
  protect,
  allowRoles("CORE"),
  deleteQuestion
);

router.get(
  "/admin/:quizId/questions",
  protect,
  allowRoles("CORE"),
  getQuestionsForAdmin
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