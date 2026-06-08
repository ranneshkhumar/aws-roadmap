const pool = require("../config/db");

const getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    const userResult = await pool.query(
      `
      SELECT id, name, email, role
      FROM users
      WHERE id = $1
      `,
      [userId]
    );

    const user = userResult.rows[0];

    const pointsResult = await pool.query(
      `
      SELECT COALESCE(SUM(points), 0) AS total_points
      FROM points_history
      WHERE user_id = $1
      `,
      [userId]
    );

    const modulesResult = await pool.query(
      `
      SELECT COUNT(*) AS completed_modules
      FROM user_module_progress
      WHERE user_id = $1
      AND completed = true
      `,
      [userId]
    );

    const attemptsResult = await pool.query(
      `
      SELECT COUNT(*) AS quiz_attempts
      FROM quiz_attempts
      WHERE user_id = $1
      `,
      [userId]
    );

    res.status(200).json({
      user,
      total_points: Number(
        pointsResult.rows[0].total_points
      ),
      completed_modules: Number(
        modulesResult.rows[0].completed_modules
      ),
      quiz_attempts: Number(
        attemptsResult.rows[0].quiz_attempts
      )
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

module.exports = {
  getDashboard
};