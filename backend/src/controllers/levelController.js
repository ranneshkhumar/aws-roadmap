const pool = require("../config/db");

const createLevel = async (req, res) => {
  try {
    const { name, order_no } = req.body;

    const result = await pool.query(
      `
      INSERT INTO levels(name, order_no)
      VALUES($1, $2)
      RETURNING *
      `,
      [name, order_no]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const getLevels = async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT *
      FROM levels
      ORDER BY order_no
      `
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = {
  createLevel,
  getLevels,
};