import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Clock3,
  GraduationCap,
  MessageSquare,
  Sparkles,
  Target
} from "lucide-react";
import "./MockInterview.css";

function MockInterview() {
  const navigate = useNavigate();

  const [settings, setSettings] = useState({
    jobRole: "Data Scientist",
    experienceLevel: "Fresher",
    interviewType: "Mixed",
    difficulty: "Medium",
    duration: "15 minutes"
  });

  const updateSetting = (field, value) => {
    setSettings(previous => ({ ...previous, [field]: value }));
  };

  const startInterview = () => {
    navigate("/mock-interview/session", {
      state: { interviewSettings: settings }
    });
  };

  return (
    <div className="mock-interview-page">
      <header className="mi-navbar">
        <button className="mi-back-button" onClick={() => navigate("/")}>
          <ArrowLeft size={18} /> Back to Home
        </button>
        <div className="mi-brand">
          <span className="mi-brand-icon">R</span>
          <span>ResumeAI</span>
        </div>
        <span className="mi-nav-label">AI Mock Interview</span>
      </header>

      <main className="mi-main">
        <section className="mi-intro">
          <div className="mi-eyebrow">
            <Sparkles size={16} /> PRACTISE. IMPROVE. SUCCEED.
          </div>
          <h1>Prepare for your next <span>interview.</span></h1>
          <p>
            Practise with an AI interviewer, build confidence through structured
            questions, and receive actionable feedback on your answers.
          </p>
        </section>

        <section className="mi-setup-card">
          <div className="mi-card-heading">
            <div className="mi-heading-icon"><Target size={22} /></div>
            <div>
              <h2>Set up your interview</h2>
              <p>Choose the interview format that matches your goal.</p>
            </div>
          </div>

          <div className="mi-form-grid">
            <label className="mi-field">
              <span><BriefcaseBusiness size={16} /> Job role</span>
              <select value={settings.jobRole} onChange={e => updateSetting("jobRole", e.target.value)}>
                <option>Data Scientist</option>
                <option>Data Analyst</option>
                <option>AI Engineer</option>
                <option>Machine Learning Engineer</option>
                <option>Python Developer</option>
                <option>Full Stack Developer</option>
                <option>Software Engineer</option>
                <option>Other</option>
              </select>
            </label>

            <label className="mi-field">
              <span><GraduationCap size={16} /> Experience level</span>
              <select value={settings.experienceLevel} onChange={e => updateSetting("experienceLevel", e.target.value)}>
                <option>Fresher</option>
                <option>0–1 years</option>
                <option>1–3 years</option>
                <option>3–5 years</option>
                <option>5+ years</option>
              </select>
            </label>

            <label className="mi-field">
              <span><MessageSquare size={16} /> Interview type</span>
              <select value={settings.interviewType} onChange={e => updateSetting("interviewType", e.target.value)}>
                <option>Technical</option>
                <option>HR</option>
                <option>Mixed</option>
              </select>
            </label>

            <label className="mi-field">
              <span><Target size={16} /> Difficulty</span>
              <select value={settings.difficulty} onChange={e => updateSetting("difficulty", e.target.value)}>
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
            </label>

            <label className="mi-field mi-duration-field">
              <span><Clock3 size={16} /> Interview duration</span>
              <select value={settings.duration} onChange={e => updateSetting("duration", e.target.value)}>
                <option>15 minutes</option>
                <option>30 minutes</option>
                <option>45 minutes</option>
              </select>
            </label>
          </div>

          <div className="mi-summary">
            <div>
              <strong>Your interview plan</strong>
              <p>
                {settings.experienceLevel} · {settings.jobRole} · {settings.interviewType} · {settings.difficulty}
              </p>
            </div>
            <span>{settings.duration}</span>
          </div>

          <button className="mi-start-button" onClick={startInterview}>
            Start Interview <ArrowRight size={19} />
          </button>
          <p className="mi-note">
            You can leave the interview at any time. Your feedback will be based
            on the answers you provide.
          </p>
        </section>

        <section className="mi-how">
          <h2>How it works</h2>
          <div className="mi-how-grid">
            <article><span>01</span><h3>Choose your format</h3><p>Select a role, experience level and interview style.</p></article>
            <article><span>02</span><h3>Answer questions</h3><p>Respond to one question at a time, at your own pace.</p></article>
            <article><span>03</span><h3>Review feedback</h3><p>Get practical feedback and suggestions to improve.</p></article>
          </div>
        </section>
      </main>
    </div>
  );
}

export default MockInterview;
