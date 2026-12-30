require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { rateLimit } = require("express-rate-limit");
const { generateProjectIdea } = require("./services/geminiService");

const app = express();
const PORT = Number.parseInt(process.env.PORT, 10) || 3001;
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const VALID_SKILL_LEVELS = ["Beginner", "Intermediate", "Advanced"];
const VALID_GOALS = ["portfolio", "internship", "hackathon", "startup"];

app.set("trust proxy", 1);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin.replace(/\/+$/, ""))) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    methods: ["POST", "GET", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);
app.use(express.json({ limit: "32kb" }));

const generateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    error: "Too many requests. Please wait a few minutes before generating again.",
  },
});

app.get("/", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.post("/api/generate", generateLimiter, async (req, res) => {
  const { skillLevel, techStack, goal, previousTitles } = req.body || {};

  if (!VALID_SKILL_LEVELS.includes(skillLevel)) {
    return res.status(400).json({
      error: "Skill level must be Beginner, Intermediate, or Advanced.",
    });
  }

  const normalizedTechStack = Array.isArray(techStack)
    ? techStack.filter((item) => typeof item === "string" && item.trim()).map((item) => item.trim())
    : typeof techStack === "string"
    ? techStack.split(",").map((item) => item.trim()).filter(Boolean)
    : [];

  if (normalizedTechStack.length === 0 || normalizedTechStack.length > 12) {
    return res.status(400).json({
      error: "Please select between 1 and 12 technologies.",
    });
  }

  const normalizedGoal = typeof goal === "string" ? goal.trim().toLowerCase() : "";
  if (!VALID_GOALS.includes(normalizedGoal)) {
    return res.status(400).json({
      error: "Goal must be portfolio, internship, hackathon, or startup.",
    });
  }

  const safePreviousTitles = Array.isArray(previousTitles)
    ? previousTitles
        .filter((title) => typeof title === "string" && title.trim())
        .map((title) => title.trim().slice(0, 120))
        .slice(0, 10)
    : [];

  try {
    const projectIdea = await generateProjectIdea({
      skillLevel,
      techStack: normalizedTechStack,
      goal: normalizedGoal,
      previousTitles: safePreviousTitles,
    });

    return res.status(200).json(projectIdea);
  } catch (error) {
    console.error("Generation error:", error.message);
    return res.status(error.statusCode || 500).json({
      error: error.statusCode ? error.message : "Something went wrong. Please try again.",
    });
  }
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found." });
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON in request body." });
  }
  return res.status(500).json({ error: "Unexpected server error." });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
