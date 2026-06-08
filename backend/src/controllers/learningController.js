const pool = require("../config/db");

const getLevels = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM levels
      ORDER BY order_no
    `);

    res.status(200).json(result.rows);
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
    
    const userId = req.user.id;
    console.log("Logged In User:", userId);

    // Current level details
    const currentLevelResult = await pool.query(
      `
      SELECT *
      FROM levels
      WHERE id = $1
      `,
      [levelId]
    );

    if (currentLevelResult.rows.length === 0) {
      return res.status(404).json({
        message: "Level not found"
      });
    }

    const currentLevel = currentLevelResult.rows[0];

    // Modules of current level
    const modulesResult = await pool.query(
      `
      SELECT *
      FROM modules
      WHERE level_id = $1
      ORDER BY module_order
      `,
      [levelId]
    );

    const modules = modulesResult.rows;

    // Completed modules of current user
    const progressResult = await pool.query(
      `
      SELECT module_id
      FROM user_module_progress
      WHERE user_id = $1
      AND completed = true
      `,
      [userId]
    );

    const completedModules = new Set(
      progressResult.rows.map(row => row.module_id)
    );

    let previousLevelCompleted = true;

    // Check previous level completion
    if (currentLevel.order_no > 1) {

      const previousLevelResult = await pool.query(
        `
        SELECT *
        FROM levels
        WHERE order_no = $1
        `,
        [currentLevel.order_no - 1]
      );

      if (previousLevelResult.rows.length > 0) {

        const previousLevel = previousLevelResult.rows[0];

        const previousModulesResult = await pool.query(
          `
          SELECT id
          FROM modules
          WHERE level_id = $1
          `,
          [previousLevel.id]
        );

        const previousModules =
          previousModulesResult.rows;

        const totalPreviousModules =
          previousModules.length;

        const completedPreviousModules =
          previousModules.filter(module =>
            completedModules.has(module.id)
          ).length;
console.log("Previous Modules:", previousModules);

console.log(
  "Completed Modules Set:",
  [...completedModules]
);

console.log(
  "Total Previous Modules:",
  totalPreviousModules
);

console.log(
  "Completed Previous Modules:",
  completedPreviousModules
);
        previousLevelCompleted =
          totalPreviousModules > 0 &&
          completedPreviousModules === totalPreviousModules;
      }
    }
    console.log("Current Level:", currentLevel);
console.log("Order No:", currentLevel.order_no);
console.log("Type:", typeof currentLevel.order_no);
console.log("Previous Level Completed:", previousLevelCompleted);
    const response = modules.map((module, index) => {

      const completed =
        completedModules.has(module.id);

      let locked = true;

      // First module of level
      if (index === 0) {

        if (currentLevel.order_no === 1) {
          locked = false;
        } else {
          locked = !previousLevelCompleted;
        }

      } else {

        const previousModule =
          modules[index - 1];

        locked =
          !completedModules.has(previousModule.id);
      }

      return {
        ...module,
        completed,
        locked
      };
    });

    res.status(200).json(response);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

const getResourcesByModule = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      `
      SELECT 
        r.*, 
        COALESCE(urp.completed, false) as completed
      FROM resources r
      LEFT JOIN user_resource_progress urp 
        ON r.id = urp.resource_id AND urp.user_id = $2
      WHERE r.module_id = $1
      ORDER BY r.resource_order
      `,
      [moduleId, userId]
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const completeResource = async (req, res) => {
  try {
    const { resourceId } = req.params;
    const userId = req.user.id;

    const existingProgress = await pool.query(
      `
      SELECT * FROM user_resource_progress
      WHERE user_id = $1 AND resource_id = $2
      `,
      [userId, resourceId]
    );

    if (existingProgress.rows.length === 0) {
      await pool.query(
        `
        INSERT INTO user_resource_progress (user_id, resource_id, completed, completed_at)
        VALUES ($1, $2, true, NOW())
        `,
        [userId, resourceId]
      );
    } else if (!existingProgress.rows[0].completed) {
      await pool.query(
        `
        UPDATE user_resource_progress 
        SET completed = true, completed_at = NOW()
        WHERE user_id = $1 AND resource_id = $2
        `,
        [userId, resourceId]
      );
    }

    res.status(200).json({ message: "Resource marked as completed" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  getLevels,
  getModulesByLevel,
  getResourcesByModule,
  completeResource,
};