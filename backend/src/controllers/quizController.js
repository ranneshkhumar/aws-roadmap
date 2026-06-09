const pool = require("../config/db");

const createQuiz = async (req, res) => {
  try {
    const { module_id, title } = req.body;

    const result = await pool.query(
      `
      INSERT INTO quizzes
      (module_id, title)
      VALUES ($1, $2)
      RETURNING *
      `,
      [module_id, title]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

const createQuestion = async (req, res) => {
  try {
    const {
      quiz_id,
      question,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_answer,
      explanation
    } = req.body;

    const result = await pool.query(
      `
      INSERT INTO questions
      (
        quiz_id,
        question,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_answer,
        explanation
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING *
      `,
      [
        quiz_id,
        question,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_answer,
        explanation
      ]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

const getQuizByModule = async (req, res) => {
  try {
    const { moduleId } = req.params;

    const quizResult = await pool.query(
      `
      SELECT *
      FROM quizzes
      WHERE module_id = $1
      `,
      [moduleId]
    );

    if (quizResult.rows.length === 0) {
      return res.status(404).json({
        message: "Quiz not found"
      });
    }

    const quiz = quizResult.rows[0];

    const questionsResult = await pool.query(
      `
      SELECT
        id,
        question,
        option_a,
        option_b,
        option_c,
        option_d
      FROM questions
      WHERE quiz_id = $1
      ORDER BY created_at
      `,
      [quiz.id]
    );

    const attemptResult = await pool.query(
      `
      SELECT *
      FROM quiz_attempts
      WHERE user_id = $1 AND quiz_id = $2
      `,
      [req.user.id, quiz.id]
    );

    res.status(200).json({
      quiz_id: quiz.id,
      title: quiz.title,
      questions: questionsResult.rows,
      attempted: attemptResult.rows.length > 0,
      score: attemptResult.rows.length > 0 ? attemptResult.rows[0].score : null,
      total_questions: attemptResult.rows.length > 0 ? attemptResult.rows[0].total_questions : null
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

const submitQuiz = async (req, res) => {
  try {
    const userId = req.user.id;

    const { quiz_id, answers } = req.body;

    const existingAttempt = await pool.query(
      `
      SELECT *
      FROM quiz_attempts
      WHERE user_id = $1
      AND quiz_id = $2
      `,
      [userId, quiz_id]
    );

    if (existingAttempt.rows.length > 0) {
      return res.status(400).json({
        message: "Quiz already attempted"
      });
    }

    const questionsResult = await pool.query(
      `
      SELECT *
      FROM questions
      WHERE quiz_id = $1
      `,
      [quiz_id]
    );

    const questions = questionsResult.rows;

    let score = 0;

    const results = [];

    for (const question of questions) {

      const submittedAnswer = answers.find(
        answer =>
          answer.question_id === question.id
      );

      const selectedAnswer =
        submittedAnswer?.selected_answer || null;

      const isCorrect =
        selectedAnswer === question.correct_answer;

      if (isCorrect) {
        score++;
      }

      results.push({
        question_id: question.id,
        question: question.question,
        selected_answer: selectedAnswer,
        correct_answer: question.correct_answer,
        is_correct: isCorrect,
        explanation: question.explanation
      });
    }

    const attemptResult = await pool.query(
      `
      INSERT INTO quiz_attempts
      (
        user_id,
        quiz_id,
        score,
        total_questions
      )
      VALUES ($1,$2,$3,$4)
      RETURNING id
      `,
      [
        userId,
        quiz_id,
        score,
        questions.length
      ]
    );

    const attemptId = attemptResult.rows[0].id;

    for (const res of results) {
      await pool.query(
        `
        INSERT INTO quiz_attempt_answers
        (attempt_id, question_id, selected_answer, is_correct)
        VALUES ($1, $2, $3, $4)
        `,
        [attemptId, res.question_id, res.selected_answer, res.is_correct]
      );
    }

    const quizResult = await pool.query(
      `
      SELECT *
      FROM quizzes
      WHERE id = $1
      `,
      [quiz_id]
    );

    const moduleId =
      quizResult.rows[0].module_id;

    const moduleResult = await pool.query(
      `
      SELECT *
      FROM modules
      WHERE id = $1
      `,
      [moduleId]
    );

    const moduleData =
      moduleResult.rows[0];
   const quizPoints = Math.floor(
  (score / questions.length) *
  moduleData.points
);

const awardedPoints =
  moduleData.points + quizPoints;

   const existingProgress = await pool.query(
  `
  SELECT *
  FROM user_module_progress
  WHERE user_id = $1
  AND module_id = $2
  `,
  [userId, moduleId]
);

if (existingProgress.rows.length === 0) {
  await pool.query(
    `
    INSERT INTO user_module_progress
    (
      user_id,
      module_id,
      completed,
      completed_at
    )
    VALUES ($1,$2,true,NOW())
    `,
    [userId, moduleId]
  );
}

    const existingPoints = await pool.query(
  `
  SELECT *
  FROM points_history
  WHERE user_id = $1
  AND module_id = $2
  `,
  [userId, moduleId]
);

if (existingPoints.rows.length === 0) {
  await pool.query(
    `
    INSERT INTO points_history
    (
      user_id,
      module_id,
      points,
      reason
    )
    VALUES ($1,$2,$3,$4)
    `,
    [
      userId,
      moduleId,
      awardedPoints,
      `Scored ${score}/${questions.length} in ${moduleData.title}`
    ]
  );
}

    res.status(200).json({
  score,
  total_questions: questions.length,
  percentage: Math.round(
    (score / questions.length) * 100
  ),
  points_awarded: awardedPoints,
  module_completed: true,
  results
});

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

const getQuizReview = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const userId = req.user.id;

    // Get Quiz
    const quizResult = await pool.query(
      `SELECT * FROM quizzes WHERE module_id = $1`,
      [moduleId]
    );

    if (quizResult.rows.length === 0) {
      return res.status(404).json({ message: "Quiz not found" });
    }
    const quiz = quizResult.rows[0];

    // Get Attempt
    const attemptResult = await pool.query(
      `SELECT * FROM quiz_attempts WHERE user_id = $1 AND quiz_id = $2`,
      [userId, quiz.id]
    );

    if (attemptResult.rows.length === 0) {
      return res.status(404).json({ message: "Quiz attempt not found" });
    }
    const attempt = attemptResult.rows[0];

    // Get detailed answers
    const reviewResult = await pool.query(
      `
      SELECT 
        q.id as question_id,
        q.question,
        q.correct_answer,
        q.explanation,
        q.option_a,
        q.option_b,
        q.option_c,
        q.option_d,
        a.selected_answer,
        a.is_correct
      FROM questions q
      JOIN quiz_attempt_answers a ON q.id = a.question_id
      WHERE a.attempt_id = $1
      ORDER BY q.created_at
      `,
      [attempt.id]
    );

    res.status(200).json({
      score: attempt.score,
      total_questions: attempt.total_questions,
      percentage: Math.round((attempt.score / attempt.total_questions) * 100),
      results: reviewResult.rows
      
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

const getQuestionsForAdmin = async (req, res) => {
  try {
    const { quizId } = req.params;

    const result = await pool.query(
      `
      SELECT
        id,
        question,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_answer,
        explanation
      FROM questions
      WHERE quiz_id = $1
      ORDER BY created_at
      `,
      [quizId]
    );

    res.status(200).json(result.rows);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

const updateQuestion = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      question,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_answer,
      explanation
    } = req.body;

    const result = await pool.query(
      `
      UPDATE questions
      SET
        question = $1,
        option_a = $2,
        option_b = $3,
        option_c = $4,
        option_d = $5,
        correct_answer = $6,
        explanation = $7
      WHERE id = $8
      RETURNING *
      `,
      [
        question,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_answer,
        explanation,
        id
      ]
    );

    res.status(200).json(result.rows[0]);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};


const deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      `
      DELETE FROM questions
      WHERE id = $1
      `,
      [id]
    );

    res.status(200).json({
      message: "Question deleted"
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};


module.exports = {
  createQuiz,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getQuestionsForAdmin,
  getQuizByModule,
  submitQuiz,
  getQuizReview
};