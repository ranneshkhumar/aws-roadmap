const pool = require("../config/db");

const uploadResource = async (req, res) => {
  try {
    console.log("BODY:", req.body);
console.log("FILE:", req.file);
    const {
      module_id,
      title,
      resource_type,
      resource_order,
    } = req.body;

    const fileUrl = req.file.path;

    const result = await pool.query(
      `
      INSERT INTO resources
      (
        module_id,
        title,
        resource_type,
        file_url,
        resource_order
      )
      VALUES ($1,$2,$3,$4,$5)
      RETURNING *
      `,
      [
        module_id,
        title,
        resource_type,
        fileUrl,
        resource_order,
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

const getResourcesByModule = async (
  req,
  res
) => {
  try {
    const { moduleId } = req.params;

    const result = await pool.query(
      `
      SELECT *
      FROM resources
      WHERE module_id = $1
      ORDER BY resource_order
      `,
      [moduleId]
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const deleteResource = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    await pool.query(
      `
      DELETE FROM resources
      WHERE id = $1
      `,
      [id]
    );

    res.status(200).json({
      message: "Resource deleted",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = {
  uploadResource,
  getResourcesByModule,
  deleteResource,
};