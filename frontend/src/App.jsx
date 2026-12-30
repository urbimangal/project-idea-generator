import { useState } from "react";
import Header from "./components/Header";
import InputForm from "./components/InputForm";
import ProjectCard from "./components/ProjectCard";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001"
).replace(/\/+$/, "");

export default function App() {
  const [project, setProject] = useState(null);
  const [lastInput, setLastInput] = useState(null);
  const [previousTitles, setPreviousTitles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchIdea = async (input, avoidPrevious = false) => {
    setIsLoading(true);
    setError(null);
    setProject(null);
    setLastInput(input);

    try {
      const response = await fetch(`${API_BASE_URL}/api/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...input,
          previousTitles: avoidPrevious ? previousTitles.slice(-6) : [],
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error || "Could not generate a project idea. Please try again.");
      }

      setProject(data);
      setPreviousTitles((prev) => [...prev.filter((title) => title !== data.title), data.title].slice(-10));
    } catch (err) {
      if (err instanceof TypeError) {
        setError("Could not reach the backend server. Make sure it is running.");
      } else {
        setError(err.message || "Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerate = (input) => {
    fetchIdea(input, false);
  };

  const handleGenerateAnother = () => {
    if (!lastInput || isLoading) return;
    fetchIdea(lastInput, true);
  };

  return (
    <div className="app-shell">
      <nav className="navbar">
        <div className="navbar-inner">
          <div className="brand">
            <span className="brand-mark">⚡</span>
            <span className="brand-name">IdeaForge</span>
          </div>
          <span className="brand-tag">Powered by Gemini API</span>
        </div>
      </nav>

      <main className="main-container">
        <Header />

        <InputForm onGenerate={handleGenerate} isLoading={isLoading} />

        <div className="result-wrapper">
          {isLoading && (
            <div className="status-card" role="status">
              <span className="spinner spinner-dark" />
              <p>Generating a project idea tailored to your stack…</p>
            </div>
          )}

          {error && (
            <div className="error-box" role="alert">
              <span>{error}</span>
            </div>
          )}

          {!isLoading && project && (
            <ProjectCard
              project={project}
              onGenerateAnother={handleGenerateAnother}
              isLoading={isLoading}
            />
          )}
        </div>
      </main>
    </div>
  );
}
