import { useState } from "react";

const SKILL_LEVELS = [
  { value: "Beginner", label: "Beginner", desc: "0–1 yr", emoji: "🌱" },
  { value: "Intermediate", label: "Intermediate", desc: "1–3 yrs", emoji: "🔥" },
  { value: "Advanced", label: "Advanced", desc: "3+ yrs", emoji: "⚡" },
];

const TECH_OPTIONS = [
  "React",
  "Next.js",
  "Vue.js",
  "Node.js",
  "Express",
  "JavaScript",
  "Python",
  "FastAPI",
  "Django",
  "Flask",
  "GraphQL",
  "PostgreSQL",
  "MongoDB",
  "Redis",
  "Docker",
  "AWS",
  "Firebase",
  "Tailwind CSS",
];

const GOALS = [
  { value: "portfolio", label: "Portfolio", desc: "Impress recruiters", emoji: "💼" },
  { value: "internship", label: "Internship", desc: "Prepare for roles", emoji: "🎓" },
  { value: "hackathon", label: "Hackathon", desc: "Build in a weekend", emoji: "🏆" },
  { value: "startup", label: "Startup", desc: "Validate an idea", emoji: "🚀" },
];

function StepLabel({ number, title, complete }) {
  return (
    <div className="step-row">
      <div className={`step-badge ${complete ? "complete" : ""}`}>
        {complete ? "✓" : number}
      </div>
      <span className="step-title">{title}</span>
    </div>
  );
}

export default function InputForm({ onGenerate, isLoading }) {
  const [skillLevel, setSkillLevel] = useState("");
  const [selectedTechs, setSelectedTechs] = useState([]);
  const [goal, setGoal] = useState("");

  const toggleTech = (tech) => {
    setSelectedTechs((prev) => {
      if (prev.includes(tech)) {
        return prev.filter((item) => item !== tech);
      }
      if (prev.length >= 12) {
        return prev;
      }
      return [...prev, tech];
    });
  };

  const stepsComplete = [Boolean(skillLevel), selectedTechs.length > 0, Boolean(goal)];
  const completedCount = stepsComplete.filter(Boolean).length;
  const allComplete = completedCount === 3;
  const progress = (completedCount / 3) * 100;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!allComplete || isLoading) return;
    onGenerate({ skillLevel, techStack: selectedTechs, goal });
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="card-header">
        <h2 className="card-title-serif">Configure your idea</h2>
        <p className="card-subtitle">3 quick steps to get a tailored project idea</p>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <p className="progress-label">{completedCount} of 3 complete</p>
      </div>

      <div className="card-body">
        <StepLabel number="1" title="Your Skill Level" complete={stepsComplete[0]} />
        <div className="skill-grid">
          {SKILL_LEVELS.map(({ value, label, desc, emoji }) => {
            const active = skillLevel === value;
            return (
              <button
                type="button"
                key={value}
                onClick={() => setSkillLevel(value)}
                className={`choice-card ${active ? "active" : ""}`}
              >
                <span className="choice-emoji">{emoji}</span>
                <span className="choice-label">{label}</span>
                <span className="choice-desc">{desc}</span>
              </button>
            );
          })}
        </div>

        <div className="form-divider" />

        <StepLabel number="2" title="Your Tech Stack" complete={stepsComplete[1]} />
        <p className="card-subtitle" style={{ marginBottom: 12, marginTop: -4 }}>
          Pick up to 12 technologies you want to use
        </p>
        <div className="tech-grid">
          {TECH_OPTIONS.map((tech) => {
            const selected = selectedTechs.includes(tech);
            return (
              <button
                type="button"
                key={tech}
                onClick={() => toggleTech(tech)}
                className={`tech-chip ${selected ? "selected" : ""}`}
              >
                {selected ? "✓ " : ""}
                {tech}
              </button>
            );
          })}
        </div>
        {selectedTechs.length > 0 && (
          <p className="tech-count">{selectedTechs.length} selected</p>
        )}

        <div className="form-divider" />

        <StepLabel number="3" title="Your Goal" complete={stepsComplete[2]} />
        <div className="goal-grid">
          {GOALS.map(({ value, label, desc, emoji }) => {
            const active = goal === value;
            return (
              <button
                type="button"
                key={value}
                onClick={() => setGoal(value)}
                className={`choice-card goal-card ${active ? "active" : ""}`}
              >
                <span className="choice-emoji">{emoji}</span>
                <span className="choice-label">{label}</span>
                <span className="choice-desc">{desc}</span>
              </button>
            );
          })}
        </div>

        <button
          type="submit"
          className="btn-primary"
          disabled={!allComplete || isLoading}
          style={{ marginTop: 26 }}
        >
          {isLoading ? (
            <>
              <span className="spinner" />
              Generating your idea…
            </>
          ) : (
            "Generate Project Idea"
          )}
        </button>

        {!allComplete && !isLoading && (
          <p className="form-hint">Complete all 3 steps above to continue</p>
        )}
      </div>
    </form>
  );
}
