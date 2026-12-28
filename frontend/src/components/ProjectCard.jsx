import { useState } from "react";

const DIFFICULTY_CLASSES = {
  Beginner: "pill-beginner",
  Intermediate: "pill-intermediate",
  Advanced: "pill-advanced",
};

const formatProjectText = (project) => {
  const techList = (project.techStack || []).join(", ");
  const featureLines = (project.features || []).map((feature) => `- ${feature}`).join("\n");
  const roadmapLines = (project.roadmap || [])
    .map((step, index) => `${index + 1}. ${step}`)
    .join("\n");

  return [
    `Project Title: ${project.title}`,
    `Difficulty: ${project.difficulty}`,
    "",
    `Description:\n${project.description}`,
    "",
    `Recommended Tech Stack:\n${techList}`,
    "",
    `Core Features:\n${featureLines}`,
    "",
    `Development Roadmap:\n${roadmapLines}`,
  ].join("\n");
};

export default function ProjectCard({ project, onGenerateAnother, isLoading }) {
  const [copied, setCopied] = useState(false);

  if (!project) return null;

  const techStack = Array.isArray(project.techStack) ? project.techStack : [];
  const features = Array.isArray(project.features) ? project.features : [];
  const roadmap = Array.isArray(project.roadmap) ? project.roadmap : [];
  const difficultyClass = DIFFICULTY_CLASSES[project.difficulty] || "pill-intermediate";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatProjectText(project));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className="card fade-up">
      <div className="result-header">
        <div>
          <span className={`pill ${difficultyClass}`}>{project.difficulty}</span>
          <h2 className="result-title">{project.title}</h2>
        </div>

        <div className="result-actions">
          <button type="button" className="btn-secondary" onClick={handleCopy}>
            {copied ? "✓ Copied" : "Copy Details"}
          </button>
          <button
            type="button"
            className="btn-secondary btn-accent-outline"
            onClick={onGenerateAnother}
            disabled={isLoading}
          >
            Generate Another Idea
          </button>
        </div>
      </div>

      <div className="result-body">
        <p className="result-description">{project.description}</p>

        <section className="result-section">
          <h3 className="section-heading">Recommended Tech Stack</h3>
          <div className="stack-tags">
            {techStack.map((tech) => (
              <span key={tech} className="stack-tag">
                {tech}
              </span>
            ))}
          </div>
        </section>

        <section className="result-section">
          <h3 className="section-heading">Core Features</h3>
          <ul className="feature-list">
            {features.map((feature, index) => (
              <li key={index}>{feature}</li>
            ))}
          </ul>
        </section>

        <section className="result-section">
          <h3 className="section-heading">Development Roadmap</h3>
          <ol className="roadmap-list">
            {roadmap.map((step, index) => (
              <li key={index} className="roadmap-item">
                <span className="roadmap-number">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </article>
  );
}
