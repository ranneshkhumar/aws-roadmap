const pool = require("../config/db");

const createModule = async (req, res) => {
  try {
    const {
      level_id,
      title,
      description,
      module_order,
      points,
    } = req.body;

    const result = await pool.query(
      `
      INSERT INTO modules
      (
        level_id,
        title,
        description,
        module_order,
        points
      )
      VALUES ($1,$2,$3,$4,$5)
      RETURNING *
      `,
      [
        level_id,
        title,
        description,
        module_order,
        points,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const getModulesByLevel = async (req, res) => {
  try {
    const { levelId } = req.params;

    const result = await pool.query(
      `
      SELECT *
      FROM modules
      WHERE level_id = $1
      ORDER BY module_order
      `,
      [levelId]
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const updateModule = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      description,
      module_order,
      points,
      is_published,
    } = req.body;

    const result = await pool.query(
      `
      UPDATE modules
      SET
      title = $1,
      description = $2,
      module_order = $3,
      points = $4,
      is_published = $5
      WHERE id = $6
      RETURNING *
      `,
      [
        title,
        description,
        module_order,
        points,
        is_published,
        id,
      ]
    );

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const deleteModule = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      `
      DELETE FROM modules
      WHERE id = $1
      `,
      [id]
    );

    res.status(200).json({
      message: "Module deleted",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = {
  createModule,
  getModulesByLevel,
  updateModule,
  deleteModule,
};