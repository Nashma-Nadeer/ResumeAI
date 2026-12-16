
import React, { useState, useEffect } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useParams
} from "react-router-dom";

import InterviewResults from "./pages/InterviewResults";
import MockInterview from "./pages/MockInterview";
import InterviewSession from "./pages/InterviewSession";
import ResumePreview from "./pages/ResumePreview";
import PortfolioBuilder from "./pages/PortfolioBuilder";
import ATSOptimizer from "./pages/ATSOptimizer";
import ExperiencedForm from "./pages/ExperiencedForm";
import CareerSelection from "./pages/CareerSelection";
import FresherForm from "./pages/FresherForm";

import {
  FileText,
  Sparkles,
  CheckCircle,
  ArrowRight,
  Globe,
  Mic,
  Target
} from "lucide-react";

import "./App.css";
import "./career-home.css";

function Home() {
  const navigate = useNavigate();

  const modules = [
    {
      number: "01",
      title: "AI Resume Builder",
      description:
        "Create an ATS-friendly resume tailored to your target job. Generate professional content and download it as PDF or DOCX.",
      features: [
        "Fresher and experienced forms",
        "AI-powered resume generation",
        "PDF and DOCX downloads"
      ],
      button: "Build My Resume",
      icon: <FileText size={28} />,
      path: "/career-selection",
      className: "resume-module"
    },
    {
      number: "02",
      title: "AI Portfolio Builder",
      description:
        "Turn your skills, projects and experience into a professional online portfolio that you can customise and publish.",
      features: [
        "Customisable portfolio templates",
        "Project and skills showcase",
        "Save and publish your portfolio"
      ],
      button: "Create Portfolio",
      icon: <Globe size={28} />,
      path: "/portfolio-builder",
      className: "portfolio-module"
    },
    {
      number: "03",
      title: "AI Mock Interview",
      description:
        "Practise job-specific interviews with AI-generated questions and receive feedback to improve your answers.",
      features: [
        "Technical, HR and mixed interviews",
        "Different difficulty levels",
        "AI scores and improvement tips"
      ],
      button: "Start Interview",
      icon: <Mic size={28} />,
      path: "/mock-interview",
      className: "interview-module"
    },
    {
      number: "04",
      title: "AI ATS Resume Optimizer",
      description:
        "Analyse your resume against job descriptions, identify missing keywords and improve your resume with AI.",
      features: [
        "ATS score analysis",
        "Matched and missing keywords",
        "AI-powered resume improvement"
      ],
      button: "Optimize Resume",
      icon: <Target size={28} />,
      path: "/ats-optimizer",
      className: "ats-module"
    }
  ];

  return (
    <div className="app career-home">

      {/* Navbar */}
      <nav className="navbar career-navbar">

        <div className="logo">
          <div className="logo-icon">
            <FileText size={25} />
          </div>
          <span>ResumeAI</span>
        </div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#tools">Our Tools</a>
          <a href="#how-it-works">How It Works</a>
        </div>

        <div className="nav-buttons">
          <button
            className="signup-btn"
            onClick={() => navigate("/career-selection")}
          >
            Get Started <ArrowRight size={16} />
          </button>
        </div>

      </nav>

      {/* Hero Section */}
      <section className="career-hero" id="home">

        <div className="career-hero-content">

          <div className="career-badge">
            <Sparkles size={16} />
            YOUR ALL-IN-ONE AI CAREER PLATFORM
          </div>

          <h1>
            Build Your Career.
            <br />
            <span>Make Your Next Move.</span>
          </h1>

          <p>
            Everything you need to stand out in your job search.
            Build an ATS-friendly resume, create your personal
            portfolio, practise interviews and optimise your resume
            with AI — all in one place.
          </p>

          <div className="career-hero-actions">

            <button
              className="career-primary-btn"
              onClick={() => navigate("/career-selection")}
            >
              Explore Career Tools <ArrowRight size={18} />
            </button>

            <a
              href="#tools"
              className="career-secondary-btn"
            >
              Discover Features
            </a>

          </div>

          <div className="career-trust-row">
            <span><CheckCircle size={17} /> AI-powered tools</span>
            <span><CheckCircle size={17} /> Career-focused</span>
            <span><CheckCircle size={17} /> Easy to use</span>
          </div>

        </div>

        {/* Career Workspace */}
        <div className="career-hero-panel">

          <div className="career-panel-top">
            <span className="panel-dot" />
            YOUR CAREER WORKSPACE
          </div>

          <div className="career-panel-title">
            One platform. Four powerful tools.
          </div>

          <div className="career-panel-item">
            <span className="panel-icon">
              <FileText size={20} />
            </span>
            <div>
              <strong>Resume Builder</strong>
              <small>Create an ATS-ready resume</small>
            </div>
            <CheckCircle size={18} />
          </div>

          <div className="career-panel-item">
            <span className="panel-icon">
              <Globe size={20} />
            </span>
            <div>
              <strong>Portfolio Builder</strong>
              <small>Showcase your best work</small>
            </div>
            <CheckCircle size={18} />
          </div>

          <div className="career-panel-item">
            <span className="panel-icon">
              <Mic size={20} />
            </span>
            <div>
              <strong>Mock Interview</strong>
              <small>Practise and improve with AI</small>
            </div>
            <CheckCircle size={18} />
          </div>

          <div className="career-panel-item">
            <span className="panel-icon">
              <Target size={20} />
            </span>
            <div>
              <strong>ATS Optimizer</strong>
              <small>Improve your resume score</small>
            </div>
            <CheckCircle size={18} />
          </div>

          <div className="career-panel-foot">
            <Sparkles size={15} />
            Your next opportunity starts here
          </div>

        </div>

      </section>

      {/* Career Modules */}
      <section className="career-tools-section" id="tools">

        <div className="career-section-heading">
          <span>YOUR CAREER TOOLKIT</span>

          <h2>
            Everything You Need to Move Forward
          </h2>

          <p>
            Choose a tool and take the next step in your career journey.
          </p>
        </div>

        <div className="career-module-grid">

          {modules.map((module) => (

            <article
              className={`career-module-card ${module.className}`}
              key={module.number}
            >

              <div className="career-module-card-top">

                <span className="career-module-icon">
                  {module.icon}
                </span>

                <span className="career-module-number">
                  {module.number}
                </span>

              </div>

              <h3>{module.title}</h3>

              <p className="career-module-description">
                {module.description}
              </p>

              <ul>
                {module.features.map((feature) => (
                  <li key={feature}>
                    <CheckCircle size={16} />
                    {feature}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => navigate(module.path)}
                className="career-module-button"
              >
                {module.button}
                <ArrowRight size={17} />
              </button>

            </article>

          ))}

        </div>

      </section>

      {/* How It Works */}
      <section className="career-how-section" id="how-it-works">

        <div className="career-section-heading">

          <span>HOW IT WORKS</span>

          <h2>
            Your Career Journey, Simplified
          </h2>

          <p>
            Use the tools independently or combine them
            to prepare for your next opportunity.
          </p>

        </div>

        <div className="career-steps-grid">

          <div className="career-step">
            <span>01</span>
            <h3>Build</h3>
            <p>Create a job-ready resume with AI assistance.</p>
          </div>

          <div className="career-step">
            <span>02</span>
            <h3>Showcase</h3>
            <p>Publish a portfolio that highlights your skills and projects.</p>
          </div>

          <div className="career-step">
            <span>03</span>
            <h3>Practise</h3>
            <p>Prepare for interviews and learn from AI feedback.</p>
          </div>

        </div>

      </section>

      {/* Footer */}
      <footer className="career-footer">

        <div className="logo">
          <div className="logo-icon">
            <FileText size={23} />
          </div>
          <span>ResumeAI</span>
        </div>

        <p>
          Build smarter. Showcase your skills. Interview confidently.
        </p>

        <small>
          © {new Date().getFullYear()} ResumeAI. All rights reserved.
        </small>

      </footer>

    </div>
  );
}


// ==========================================
// PUBLIC PORTFOLIO PAGE
// ==========================================

function PublicPortfolio() {

  const { slug } = useParams();

  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    const fetchPortfolio = async () => {

      try {

        const response = await fetch(
          `http://127.0.0.1:8000/public/portfolios/${slug}`
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.detail || "Portfolio not found");
        }

        setPortfolio(result);

      } catch (err) {

        setError(err.message);

      } finally {

        setLoading(false);

      }

    };

    fetchPortfolio();

  }, [slug]);

  if (loading) {
    return (
      <h2 style={{ textAlign: "center", padding: "60px" }}>
        Loading portfolio...
      </h2>
    );
  }

  if (error || !portfolio) {
    return (
      <h2 style={{ textAlign: "center", padding: "60px" }}>
        {error || "Portfolio not found"}
      </h2>
    );
  }

  const data = portfolio.portfolio_data;

  const hasText = value =>
    typeof value === "string" && value.trim().length > 0;

  const skills = (data.skills || []).filter(
    item => hasText(item.category) && hasText(item.items)
  );

  const experience = (data.experience || []).filter(
    item => [item.company, item.role, item.duration, item.description].some(hasText)
  );

  const projects = (data.projects || []).filter(
    item => [item.name, item.description, item.technologies].some(hasText)
  );

  const education = (data.education || []).filter(
    item => [item.degree, item.institution, item.year, item.grade].some(hasText)
  );

  const certifications = (data.certifications || []).filter(
    item => [item.name, item.issuer, item.year].some(hasText)
  );

  return (

    <div className={`portfolio-live-preview ${portfolio.template || "modern"}`}>

      <div className="live-navbar">
        <strong>{data.name}</strong>
        <a href="#public-about">About</a>
        <a href="#public-skills">Skills</a>
        <a href="#public-projects">Projects</a>
        <a href="#public-contact">Contact</a>
      </div>

      <section className="live-hero">

        <div className="live-hero-content">

          <span className="live-greeting">
            {data.availability}
          </span>

          <p>HELLO, I'M</p>

          <h1>{data.name}</h1>

          <h3>{data.title}</h3>

          {hasText(data.introduction) && (
            <p className="live-introduction">
              {data.introduction}
            </p>
          )}

          <div className="live-hero-buttons">

            {hasText(data.email) && (
              <a href="#public-contact" className="live-contact">
                Contact Me
              </a>
            )}

            {hasText(data.github) && (
              <a href={data.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            )}

          </div>

        </div>

        {hasText(data.photo) && (
          <img
            src={data.photo}
            alt={data.name}
            className="live-profile-photo"
          />
        )}

      </section>

      {hasText(data.about) && (
        <section className="live-section" id="public-about">
          <h2>About Me</h2>
          <p>{data.about}</p>
          {hasText(data.location) && <p>{data.location}</p>}
        </section>
      )}

      {skills.length > 0 && (
        <section className="live-section" id="public-skills">

          <h2>Technical Skills</h2>

          {skills.map((skill, index) => (

            <div className="live-skill-category" key={index}>

              <h3>{skill.category}</h3>

              <div className="live-skills">

                {skill.items.split(",")
                  .map(item => item.trim())
                  .filter(Boolean)
                  .map((item, i) => (
                    <span key={i}>{item}</span>
                  ))}

              </div>

            </div>

          ))}

        </section>
      )}

      {experience.length > 0 && (
        <section className="live-section">

          <h2>Work Experience</h2>

          {experience.map((item, index) => (

            <div className="live-project" key={index}>

              {hasText(item.role) && <h3>{item.role}</h3>}
              {hasText(item.company) && <strong>{item.company}</strong>}
              {hasText(item.duration) && <p>{item.duration}</p>}
              {hasText(item.description) && <p>{item.description}</p>}

            </div>

          ))}

        </section>
      )}

      {projects.length > 0 && (
        <section className="live-section" id="public-projects">

          <h2>Featured Projects</h2>

          {projects.map((project, index) => (

            <div className="live-project" key={index}>

              {hasText(project.name) && <h3>{project.name}</h3>}
              {hasText(project.description) && <p>{project.description}</p>}
              {hasText(project.technologies) && <p>{project.technologies}</p>}

              <div className="live-project-links">

                {hasText(project.github) && (
                  <a href={project.github} target="_blank" rel="noreferrer">
                    GitHub
                  </a>
                )}

                {hasText(project.demo) && (
                  <a href={project.demo} target="_blank" rel="noreferrer">
                    Live Demo
                  </a>
                )}

              </div>

            </div>

          ))}

        </section>
      )}

      {education.length > 0 && (
        <section className="live-section">

          <h2>Education</h2>

          {education.map((item, index) => (

            <div className="live-project" key={index}>

              {hasText(item.degree) && <h3>{item.degree}</h3>}
              {hasText(item.institution) && <p>{item.institution}</p>}

              <p>
                {[item.year, item.grade].filter(hasText).join(" | ")}
              </p>

            </div>

          ))}

        </section>
      )}

      {certifications.length > 0 && (
        <section className="live-section">

          <h2>Certifications</h2>

          {certifications.map((item, index) => (

            <div className="live-project" key={index}>

              {hasText(item.name) && <h3>{item.name}</h3>}

              <p>
                {[item.issuer, item.year].filter(hasText).join(" | ")}
              </p>

            </div>

          ))}

        </section>
      )}

      {(hasText(data.email) || hasText(data.phone) ||
        hasText(data.linkedin) || hasText(data.github)) && (

        <section className="live-section" id="public-contact">

          <h2>Let's Connect</h2>

          {hasText(data.email) && (
            <p>
              Email: <a href={`mailto:${data.email}`}>{data.email}</a>
            </p>
          )}

          {hasText(data.phone) && <p>{data.phone}</p>}

          {hasText(data.linkedin) && (
            <p>
              <a href={data.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </p>
          )}

          {hasText(data.github) && (
            <p>
              <a href={data.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </p>
          )}

        </section>

      )}

      <footer className="live-portfolio-footer">
        <p>Designed with ResumeAI</p>
        <p>© {new Date().getFullYear()} {data.name}</p>
      </footer>

    </div>

  );
}


// ==========================================
// MAIN APP ROUTES
// ==========================================

function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route path="/" element={<Home />} />

        <Route path="/career-selection" element={<CareerSelection />} />

        <Route path="/fresher-form" element={<FresherForm />} />

        <Route path="/resume-preview" element={<ResumePreview />} />

        <Route path="/experienced-form" element={<ExperiencedForm />} />

        <Route path="/portfolio-builder" element={<PortfolioBuilder />} />

        <Route path="/portfolio/:slug" element={<PublicPortfolio />} />

        <Route path="/mock-interview" element={<MockInterview />} />

        <Route path="/mock-interview/session" element={<InterviewSession />} />

        <Route path="/mock-interview/results" element={<InterviewResults />} />

        <Route path="/ats-optimizer" element={<ATSOptimizer />} />

      </Routes>

    </BrowserRouter>

  );

}

export default App;