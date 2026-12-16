import React from "react";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  BriefcaseBusiness,
  ArrowRight,
  Sparkles,
  ArrowLeft
} from "lucide-react";

function CareerSelection() {
  const navigate = useNavigate();

  return (
    <div className="career-page">

      <nav className="career-nav">
        <div className="career-logo">
          <Sparkles size={25} />
          <span>ResumeAI</span>
        </div>

        <button onClick={() => navigate("/")}>
          <ArrowLeft size={17} /> Back to Home
        </button>
      </nav>

      <div className="career-content">

        <div className="career-badge">
          <Sparkles size={15} />
          PERSONALIZED RESUME BUILDER
        </div>

        <h1>
          Where Are You in Your <span>Career Journey?</span>
        </h1>

        <p className="career-description">
          Select your career level so we can create a resume
          that highlights your strengths and qualifications.
        </p>

        <div className="career-cards">

          {/* Fresher */}
          <div className="career-card">

            <div className="career-icon fresher-icon">
              <GraduationCap size={35} />
            </div>

            <h2>I'm a Fresher</h2>

            <p>
              Starting your professional journey?
              Build a resume that highlights your education,
              projects, skills and internships.
            </p>

            <ul>
              <li>✓ Recent graduates</li>
              <li>✓ College students</li>
              <li>✓ Internship applicants</li>
              <li>✓ Entry-level job seekers</li>
            </ul>

            <button
              className="career-button"
              onClick={() => navigate("/fresher-form")}
            >
              Continue as Fresher <ArrowRight size={18} />
            </button>

          </div>

          {/* Experienced */}
          <div className="career-card">

            <div className="career-icon experienced-icon">
              <BriefcaseBusiness size={35} />
            </div>

            <h2>I'm Experienced</h2>

            <p>
              Already have professional experience?
              Create a resume highlighting your achievements,
              work history and career growth.
            </p>

            <ul>
              <li>✓ Working professionals</li>
              <li>✓ Job changers</li>
              <li>✓ Experienced candidates</li>
              <li>✓ Career switchers</li>
            </ul>

            <button
              className="career-button"
              onClick={() => navigate("/experienced-form")}
            >
              Continue as Experienced <ArrowRight size={18} />
            </button>

          </div>

        </div>

        <div className="career-footer">
          <Sparkles size={16} />
          AI will automatically customise your resume based on your career level.
        </div>

      </div>
    </div>
  );
}

export default CareerSelection;