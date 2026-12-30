const { GoogleGenAI, Type } = require("@google/genai");

const DEFAULT_MODEL = "gemini-3.8-flash";
const VALID_DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];

const PROJECT_IDEA_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    description: { type: Type.STRING },
    techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
    features: { type: Type.ARRAY, items: { type: Type.STRING } },
    roadmap: { type: Type.ARRAY, items: { type: Type.STRING } },
    difficulty: {
      type: Type.STRING,
      enum: ["Beginner", "Intermediate", "Advanced"],
    },
  },
  required: ["title", "description", "techStack", "features", "roadmap", "difficulty"],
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
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey || apiKey === "your_api_key") {
    throw createServiceError(503, "GEMINI_API_KEY is not configured on the server.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();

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

  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: PROJECT_IDEA_SCHEMA,
        abortSignal: controller.signal,
      },
    });

    const finishReason = response.candidates?.[0]?.finishReason;
    if (finishReason === "MAX_TOKENS" || finishReason === "SAFETY" || finishReason === "RECITATION") {
      throw createServiceError(502, "Could not generate a complete project idea. Please try again.");
    }

    const rawText = typeof response.text === "string" ? response.text.trim() : "";
    if (!rawText) {
      throw createServiceError(502, "AI returned an empty response. Please try again.");
    }

    const cleanedText = rawText.replace(/^```(?:json)?\s*|\s*```$/gi, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(cleanedText);
    } catch {
      throw createServiceError(502, "AI returned invalid JSON. Please try again.");
    }

    return validateProjectIdea(parsed, skillLevel);
  } catch (error) {
    console.error("Gemini API Debug:", {
      name: error.name,
      status: error.status,
      code: error.code,
      message: error.message,
    });
    if (error.statusCode) throw error;
    if (error.name === "AbortError") {
      throw createServiceError(504, "The AI request timed out. Please try again.");
    }
    const status = error.status || error.code;
    const message = typeof error.message === "string" ? error.message : "";
    if (status === 401 || status === 403 || message.includes("API_KEY_INVALID")) {
      throw createServiceError(503, "Invalid Gemini API key configured on the server.");
    }
    if (status === 429 || message.includes("RESOURCE_EXHAUSTED")) {
      throw createServiceError(429, "AI service rate limit reached. Please try again shortly.");
    }
    throw createServiceError(502, "Failed to generate project idea. Please try again.");
  } finally {
    clearTimeout(timeoutHandle);
  }
};

module.exports = { generateProjectIdea };
