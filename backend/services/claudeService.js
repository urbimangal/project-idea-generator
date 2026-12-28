const Anthropic = require("@anthropic-ai/sdk");

const DEFAULT_MODEL = "claude-sonnet-5-6";
const VALID_DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];

const PROJECT_IDEA_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    description: { type: "string" },
    techStack: { type: "array", items: { type: "string" } },
    features: { type: "array", items: { type: "string" } },
    roadmap: { type: "array", items: { type: "string" } },
    difficulty: {
      type: "string",
      enum: ["Beginner", "Intermediate", "Advanced"],
    },
  },
  required: ["title", "description", "techStack", "features", "roadmap", "difficulty"],
  additionalProperties: false,
};

const createServiceError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const validateProjectIdea = (rawIdea, fallbackDifficulty) => {
  if (!rawIdea || typeof rawIdea !== "object" || Array.isArray(rawIdea)) {
    throw createServiceError(502, "AI returned an invalid project format. Please try again.");
  }

  const title = typeof rawIdea.title === "string" ? rawIdea.title.trim() : "";
  const description = typeof rawIdea.description === "string" ? rawIdea.description.trim() : "";
  const techStack = Array.isArray(rawIdea.techStack)
    ? rawIdea.techStack.filter((item) => typeof item === "string" && item.trim()).map((item) => item.trim())
    : [];
  const features = Array.isArray(rawIdea.features)
    ? rawIdea.features.filter((item) => typeof item === "string" && item.trim()).map((item) => item.trim())
    : [];
  const roadmap = Array.isArray(rawIdea.roadmap)
    ? rawIdea.roadmap.filter((item) => typeof item === "string" && item.trim()).map((item) => item.trim())
    : [];
  const difficulty = VALID_DIFFICULTIES.includes(rawIdea.difficulty)
    ? rawIdea.difficulty
    : fallbackDifficulty;

  if (!title || !description || techStack.length === 0 || features.length === 0 || roadmap.length === 0) {
    throw createServiceError(502, "AI returned an incomplete project idea. Please try again.");
  }

  return {
    title,
    description,
    techStack,
    features: features.slice(0, 5),
    roadmap: roadmap.slice(0, 6),
    difficulty,
  };
};

const generateProjectIdea = async ({ skillLevel, techStack, goal, previousTitles = [] }) => {
  const apiKey = (process.env.ANTHROPIC_API_KEY || "").trim();
  if (!apiKey || apiKey === "your_api_key") {
    throw createServiceError(503, "ANTHROPIC_API_KEY is not configured on the server.");
  }

  const client = new Anthropic({ apiKey, timeout: 30000 });
  const model = (process.env.ANTHROPIC_MODEL || DEFAULT_MODEL).trim();

  const avoidLine =
    previousTitles.length > 0
      ? `\nAvoid repeating these previous titles: ${previousTitles.join(", ")}.`
      : "";

  const prompt = `Suggest ONE original, realistic software project idea based on:
- Skill level: ${skillLevel}
- Selected technologies: ${techStack.join(", ")}
- Project goal: ${goal}${avoidLine}

Make sure every selected technology plays a real role in the project.
Include:
- A clear project title
- A concise 2-3 sentence description
- Recommended tech stack
- 4 to 5 core features
- A simple step-by-step development roadmap (5 steps)
- Difficulty level matching the user's skill level`;

  try {
    const response = await client.messages.create({
      model,
      max_tokens: 1500,
      messages: [{ role: "user", content: prompt }],
      output_config: {
        format: {
          type: "json_schema",
          schema: PROJECT_IDEA_SCHEMA,
        },
      },
    });

    if (response.stop_reason === "max_tokens" || response.stop_reason === "refusal" || response.stop_reason === "schema_enforcement_failed") {
      throw createServiceError(502, "Could not generate a complete project idea. Please try again.");
    }

    const textBlock = Array.isArray(response.content)
      ? response.content.find((block) => block.type === "text" && typeof block.text === "string")
      : null;

    if (!textBlock) {
      throw createServiceError(502, "AI returned an empty response. Please try again.");
    }

    let parsed;
    try {
      parsed = JSON.parse(textBlock.text.trim());
    } catch {
      throw createServiceError(502, "AI returned invalid JSON. Please try again.");
    }

    return validateProjectIdea(parsed, skillLevel);
  } catch (error) {
    if (error.statusCode) throw error;
    if (error.name === "APIConnectionTimeoutError" || error.name === "AbortError") {
      throw createServiceError(504, "The AI request timed out. Please try again.");
    }
    if (error.status === 401 || error.status === 403) {
      throw createServiceError(503, "Invalid Anthropic API key configured on the server.");
    }
    if (error.status === 429) {
      throw createServiceError(429, "AI service rate limit reached. Please try again shortly.");
    }
    throw createServiceError(502, "Failed to generate project idea. Please try again.");
  }
};

module.exports = { generateProjectIdea };
