const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const levelRoutes = require("./routes/levelRoutes");
const moduleRoutes = require("./routes/moduleRoutes");
const resourceRoutes =require("./routes/resourceRoutes");

const learningRoutes =require("./routes/learningRoutes");
const quizRoutes =require("./routes/quizRoutes");
const dashboardRoutes =require("./routes/dashboardRoutes");


const app = express();
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "AWS Roadmap Backend Running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/levels", levelRoutes);
app.use("/api/modules", moduleRoutes);
app.use(
  "/api/resources",
  resourceRoutes
);
app.use(
  "/uploads",
  express.static("uploads")
);
app.use(
  "/api/learning",
  learningRoutes
);
app.use(
  "/api/quizzes",
  quizRoutes
);
app.use(
  "/api/dashboard",
  dashboardRoutes
);
module.exports = app;