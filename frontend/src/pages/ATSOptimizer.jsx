import React, { useState } from "react";
import {
  Upload,
  FileText,
  Search,
  Sparkles,
  Download,
  CheckCircle,
  AlertCircle,
  Loader2,
  ArrowLeft
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import "./ATSOptimizer.css";

const API_URL = "http://127.0.0.1:8000";

export default function ATSOptimizer() {
  const navigate = useNavigate();

  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [confirmedSkills, setConfirmedSkills] = useState("");

  const [analysis, setAnalysis] = useState(null);
  const [improvedResume, setImprovedResume] = useState(null);

  const [loading, setLoading] = useState(false);
  const [improving, setImproving] = useState(false);
  const [error, setError] = useState("");

  // Handle file selection
  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    const validFile = /\.(pdf|docx)$/i.test(file.name);

    if (!validFile) {
      setError("Please upload a PDF or DOCX file.");
      setResumeFile(null);
      return;
    }

    setResumeFile(file);
    setError("");
    setAnalysis(null);
    setImprovedResume(null);
  };

  // Analyse resume
  const analyzeResume = async () => {
    if (!resumeFile) {
      setError("Please upload your resume first.");
      return;
    }

    if (!jobDescription.trim()) {
      setError("Please enter the job description.");
      return;
    }

    setLoading(true);
    setError("");
    setAnalysis(null);
    setImprovedResume(null);

    try {
      const formData = new FormData();

      formData.append("resume_file", resumeFile);
      formData.append("job_description", jobDescription);

      const response = await fetch(
        `${API_URL}/analyze-resume`,
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Resume analysis failed.");
      }

      setAnalysis(data.analysis);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Improve resume
  const improveMyResume = async () => {
    if (!resumeFile || !analysis) {
      setError("Please analyse your resume first.");
      return;
    }

    setImproving(true);
    setError("");

    try {
      const formData = new FormData();

      formData.append("resume_file", resumeFile);
      formData.append("job_description", jobDescription);

      const skills = confirmedSkills
        .split(",")
        .map(skill => skill.trim())
        .filter(Boolean);

      formData.append(
        "candidate_confirmed_skills",
        JSON.stringify(skills)
      );

      const response = await fetch(
        `${API_URL}/improve-uploaded-resume`,
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Resume improvement failed.");
      }

      const improvedData = data.result.improved_resume;
      setImprovedResume(improvedData);

      navigate("/resume-preview", {
        state: {
            resume: improvedData
        }
      });
        


    } catch (err) {
      setError(err.message);
    } finally {
      setImproving(false);
    }
  };

  // Download improved resume
  const downloadResume = async (format) => {
    if (!improvedResume) return;

    try {
      const endpoint =
        format === "pdf" ? "/download-pdf" : "/download-docx";

      const response = await fetch(
        `${API_URL}${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            resume: improvedResume
          })
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || "Download failed.");
      }

      const blob = await response.blob();

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;
      link.download =
        format === "pdf"
          ? "Improved_Resume.pdf"
          : "Improved_Resume.docx";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="ats-page">

      {/* Navbar */}
      <nav className="ats-navbar">

        <div className="ats-logo">
          <span>R</span>
          ResumeAI
        </div>

        <button
          className="ats-back-button"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={17} />
          Back to Home
        </button>

      </nav>

      <main className="ats-container">

        {/* Heading */}
        <div className="ats-heading">

          <span className="ats-badge">
            <Sparkles size={15} />
            AI-Powered ATS Optimizer
          </span>

          <h1>
            Optimize Your Resume for
            <span> Your Dream Job</span>
          </h1>

          <p>
            Analyse your resume, identify missing keywords
            and improve it using AI.
          </p>

        </div>

        {/* Upload Section */}
        <div className="ats-card">

          <h2>
            <Upload size={21} />
            Upload Your Resume
          </h2>

          <p className="ats-description">
            Upload your existing resume in PDF or DOCX format.
          </p>

          <label className="ats-upload-area">

            <input
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileChange}
            />

            <FileText size={38} />

            <strong>
              {resumeFile
                ? resumeFile.name
                : "Choose your resume"}
            </strong>

            <span>
              PDF or DOCX files supported
            </span>

          </label>

          <div className="ats-form-group">

            <label>Target Job Description</label>

            <textarea
              value={jobDescription}
              onChange={(e) =>
                setJobDescription(e.target.value)
              }
              placeholder="Paste the complete job description here..."
              rows={9}
            />

          </div>

          <button
            className="ats-primary-button"
            onClick={analyzeResume}
            disabled={loading}
          >

            {loading ? (
              <>
                <Loader2 className="ats-spinner" size={19} />
                Analysing Resume...
              </>
            ) : (
              <>
                <Search size={19} />
                Analyse Resume
              </>
            )}

          </button>

        </div>

        {/* Error Message */}
        {error && (
          <div className="ats-error">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {/* Analysis Results */}
        {analysis && (
          <section className="ats-results">

            <div className="ats-section-heading">
              <h2>ATS Analysis Report</h2>
              <p>Here is how your resume matches the job description.</p>
            </div>

            {/* Score */}
            <div className="ats-score-card">

              <div className="ats-score-circle">

                <strong>
                  {analysis.ats_score}
                </strong>

                <span>/100</span>

              </div>

              <div>
                <h3>Your ATS Match Score</h3>

                <p>
                  {analysis.overall_feedback}
                </p>
              </div>

            </div>

            {/* Keywords */}
            <div className="ats-keyword-grid">

              <div className="ats-keyword-card matched">

                <h3>
                  <CheckCircle size={19} />
                  Matched Keywords
                </h3>

                {analysis.matched_keywords?.length ? (
                  <div className="ats-tags">
                    {analysis.matched_keywords.map((item, index) => (
                      <span key={index}>{item}</span>
                    ))}
                  </div>
                ) : (
                  <p>No matched keywords found.</p>
                )}

              </div>

              <div className="ats-keyword-card missing">

                <h3>
                  <AlertCircle size={19} />
                  Missing Keywords
                </h3>

                {analysis.missing_keywords?.length ? (
                  <div className="ats-tags">
                    {analysis.missing_keywords.map((item, index) => (
                      <span key={index}>{item}</span>
                    ))}
                  </div>
                ) : (
                  <p>No missing keywords found.</p>
                )}

              </div>

            </div>

            {/* Skills */}
            <div className="ats-card ats-detail-card">

              <h3>Matched Skills</h3>

              <div className="ats-tags">
                {(analysis.matched_skills || []).map((item, index) => (
                  <span key={index}>{item}</span>
                ))}
              </div>

              <h3>Missing Skills</h3>

              <div className="ats-tags missing-tags">
                {(analysis.missing_skills || []).map((item, index) => (
                  <span key={index}>{item}</span>
                ))}
              </div>

            </div>

            {/* Suggestions */}
            <div className="ats-card ats-detail-card">

              <h3>Improvement Suggestions</h3>

              <ul>
                {(analysis.improvement_suggestions || []).map(
                  (item, index) => (
                    <li key={index}>{item}</li>
                  )
                )}
              </ul>

              <h3>Formatting Issues</h3>

              <ul>
                {(analysis.formatting_issues || []).map(
                  (item, index) => (
                    <li key={index}>{item}</li>
                  )
                )}
              </ul>

            </div>

            {/* Confirm Skills */}
            <div className="ats-card">

              <h2>
                <CheckCircle size={21} />
                Confirm Your Additional Skills
              </h2>

              <p className="ats-description">
                If you genuinely possess any missing skills,
                enter them below. Only confirmed skills can
                be added to your improved resume.
              </p>

              <div className="ats-form-group">

                <label>
                  Additional skills you genuinely possess
                </label>

                <textarea
                  rows={3}
                  value={confirmedSkills}
                  onChange={(e) =>
                    setConfirmedSkills(e.target.value)
                  }
                  placeholder="Example: TensorFlow, NLP, Docker"
                />

              </div>

              <button
                className="ats-improve-button"
                onClick={improveMyResume}
                disabled={improving}
              >

                {improving ? (
                  <>
                    <Loader2 className="ats-spinner" size={19} />
                    Improving Your Resume...
                  </>
                ) : (
                  <>
                    <Sparkles size={19} />
                    Improve My Resume
                  </>
                )}

              </button>

            </div>

          </section>
        )}

        {/* Improved Resume */}
        {improvedResume && (
          <section className="ats-improved-section">

            <div className="ats-section-heading">

              <span className="ats-success-badge">
                <CheckCircle size={16} />
                Resume Improved Successfully
              </span>

              <h2>Your Improved Resume</h2>

              <p>
                Review your updated resume before downloading.
              </p>

            </div>

            <div className="ats-card ats-resume-preview">

              <h2>{improvedResume.full_name}</h2>

              <h3>Professional Summary</h3>

              <p>
                {improvedResume.professional_summary}
              </p>

              <h3>Technical Skills</h3>

              {Array.isArray(improvedResume.technical_skills) &&
                improvedResume.technical_skills.map((skill, index) => (
                  <p key={index}>
                    {typeof skill === "string"
                      ? skill
                      : `${skill.category || "Skills"}: ${
                          Array.isArray(skill.skills)
                            ? skill.skills.join(", ")
                            : ""
                        }`}
                  </p>
                ))}

              <h3>Projects</h3>

              {Array.isArray(improvedResume.projects) &&
                improvedResume.projects.map((project, index) => (
                  <div key={index}>
                    <strong>
                      {typeof project === "string"
                        ? project
                        : project.project_name || project.name}
                    </strong>

                    <p>
                      {typeof project === "object"
                        ? project.description
                        : ""}
                    </p>
                  </div>
                ))}

              <h3>Education</h3>

              {(improvedResume.education || []).map((item, index) => (
                <p key={index}>
                  {typeof item === "string"
                    ? item
                    : JSON.stringify(item)}
                </p>
              ))}

              <h3>Experience</h3>

              {(improvedResume.experience || []).map((item, index) => (
                <p key={index}>
                  {typeof item === "string"
                    ? item
                    : JSON.stringify(item)}
                </p>
              ))}

              <h3>Certifications</h3>

              {(improvedResume.certifications || []).map((item, index) => (
                <p key={index}>
                  {typeof item === "string"
                    ? item
                    : JSON.stringify(item)}
                </p>
              ))}

            </div>

            <div className="ats-download-buttons">

              <button
                onClick={() => downloadResume("pdf")}
              >
                <Download size={18} />
                Download PDF
              </button>

              <button
                onClick={() => downloadResume("docx")}
              >
                <Download size={18} />
                Download DOCX
              </button>

            </div>

          </section>
        )}

      </main>

    </div>
  );
}