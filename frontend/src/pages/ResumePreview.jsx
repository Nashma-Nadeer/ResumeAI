import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./ResumePreview.css";

// =====================================================
// FORMAT VALUES
// =====================================================

const formatValue = (value) => {
  if (value === null || value === undefined) return "";

  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value.map(formatValue).filter(Boolean).join(", ");
  }

  if (typeof value === "object") {
    return Object.values(value)
      .map(formatValue)
      .filter(Boolean)
      .join(", ");
  }

  return "";
};


// =====================================================
// FORMAT LABELS
// =====================================================

const formatLabel = (key) => {
  const labels = {
    company: "Company",
    company_name: "Company",
    role: "Role",
    job_title: "Job Title",
    duration: "Duration",
    dates: "Duration",
    start_date: "Start Date",
    end_date: "End Date",
    institution: "Institution",
    university: "Institution",
    degree: "Degree",
    graduation_year: "Graduation Year",
    cgpa: "CGPA",
    percentage: "Percentage",
    technologies: "Technologies",
    technologies_used: "Technologies",
    description: "Description",
    responsibilities: "Responsibilities",
    issuer: "Issuer",
    issuing_organisation: "Issuer",
    certification_name: "Certification",
    skills: "Skills",
  };

  return labels[key] ||
    key.replace(/_/g, " ").replace(/\b\w/g, char => char.toUpperCase());
};


// =====================================================
// GET ITEM TITLE
// =====================================================

const getItemTitle = (item) => {
  if (!item || typeof item !== "object") return "";

  return (
    item.title ||
    item.project_name ||
    item.degree ||
    item.role ||
    item.job_title ||
    item.certification_name ||
    item.name ||
    ""
  );
};


// =====================================================
// RENDER RESUME ITEMS
// =====================================================

const renderItems = (items) => {
  if (!items) return null;

  if (!Array.isArray(items)) {
    items = [items];
  }

  return (
    <div className="resume-items">

      {items.map((item, index) => {

        if (typeof item === "string" || typeof item === "number") {
          return (
            <ul className="resume-list" key={index}>
              <li>{item}</li>
            </ul>
          );
        }

        if (typeof item === "object" && item !== null) {

          const title = getItemTitle(item);

          const excludedKeys = [
            "title",
            "project_name",
            "degree",
            "role",
            "job_title",
            "certification_name",
            "name",
          ];

          return (
            <div className="resume-item" key={index}>

              {/* Item title */}
              {title && (
                <h3 className="resume-item-title">
                  {formatValue(title)}
                </h3>
              )}

              {/* Item details */}
              {Object.entries(item).map(([key, value]) => {

                if (!value || excludedKeys.includes(key)) {
                  return null;
                }

                const label = formatLabel(key);

                // Descriptions and responsibilities as bullets
                if (
                  [
                    "description",
                    "responsibilities",
                    "achievements",
                    "key_responsibilities",
                  ].includes(key)
                ) {

                  const descriptions = Array.isArray(value)
                    ? value
                    : [value];

                  return (
                    <ul
                      className="resume-list"
                      key={key}
                    >
                      {descriptions.map((description, i) => (
                        <li key={i}>
                          {formatValue(description)}
                        </li>
                      ))}
                    </ul>
                  );
                }

                return (
                  <div
                    className="resume-item-detail"
                    key={key}
                  >
                    <strong>{label}:</strong>{" "}
                    {formatValue(value)}
                  </div>
                );

              })}

            </div>
          );
        }

        return null;

      })}

    </div>
  );
};


// =====================================================
// RESUME SECTION
// =====================================================

const ResumeSection = ({ title, children }) => {

  if (!children) return null;

  return (
    <section className="resume-section">

      <h2>{title}</h2>

      <div className="resume-section-content">
        {children}
      </div>

    </section>
  );
};


// =====================================================
// TECHNICAL SKILLS
// =====================================================

const renderTechnicalSkills = (skills) => {

  if (!skills) return null;

  // Old string format
  if (typeof skills === "string") {
    return <p>{skills}</p>;
  }

  // Object format
  if (!Array.isArray(skills) && typeof skills === "object") {

    return Object.entries(skills).map(([category, values]) => (
      <p key={category}>
        <strong>{formatLabel(category)}:</strong>{" "}
        {formatValue(values)}
      </p>
    ));
  }

  if (!Array.isArray(skills) || skills.length === 0) {
    return null;
  }

  // Categorized skills format
  if (typeof skills[0] === "object" && skills[0] !== null) {

    return skills.map((item, index) => {

      if (!item.category || !item.skills) return null;

      return (
        <p key={index}>
          <strong>{item.category}:</strong>{" "}
          {formatValue(item.skills)}
        </p>
      );

    });
  }

  // Old array format
  return <p>{formatValue(skills)}</p>;
};


// =====================================================
// CONTACT INFORMATION
// =====================================================

const getContactInformation = (resume) => {

  const contact = resume.contact_information;

  // If Gemini returns contact information as a string
  if (typeof contact === "string" && contact.trim()) {

    return contact
      .split("|")
      .map(item => item.trim())
      .filter(Boolean);
  }

  const contactObject =
    typeof contact === "object" && contact !== null
      ? contact
      : {};

  const personal = resume.personalDetails || {};

  const fields = [
    contactObject.location ||
      resume.location ||
      personal.location,

    contactObject.email ||
      contactObject.email_address ||
      resume.email ||
      personal.email,

    contactObject.phone ||
      contactObject.phone_number ||
      resume.phone ||
      personal.phone,

    contactObject.linkedin ||
      contactObject.linkedin_url ||
      contactObject.linkedin_profile ||
      resume.linkedin ||
      personal.linkedin,

    contactObject.github ||
      contactObject.github_url ||
      resume.github ||
      personal.github,
  ];

  return [...new Set(fields.filter(Boolean))];
};


// =====================================================
// MAIN COMPONENT
// =====================================================

function ResumePreview() {

  const routeLocation = useLocation();
  const navigate = useNavigate();

  const [downloading, setDownloading] = useState("");

  // Get generated resume
  let resume = routeLocation.state?.resume;

  // Parse JSON response
  if (typeof resume === "string") {

    try {

      resume = JSON.parse(
        resume.replace(/```json|```/g, "").trim()
      );

    } catch (error) {

      console.error("Unable to parse resume:", error);

      resume = null;
    }
  }


  // ===================================================
  // DOWNLOAD PDF / DOCX
  // ===================================================

  const downloadResume = async (format) => {

    try {

      setDownloading(format);

      const response = await fetch(
        `http://127.0.0.1:8000/download-${format}`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            resume: resume,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to generate resume file.");
      }

      const blob = await response.blob();

      const fileURL = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = fileURL;

      link.download =
        format === "pdf"
          ? "ResumeAI_Resume.pdf"
          : "ResumeAI_Resume.docx";

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(fileURL);

    } catch (error) {

      console.error("Download error:", error);

      alert("Unable to download resume. Please try again.");

    } finally {

      setDownloading("");

    }
  };


  // ===================================================
  // NO RESUME
  // ===================================================

  if (!resume || typeof resume !== "object") {

    return (

      <div className="resume-preview-page">

        <div className="resume-toolbar">

          <button onClick={() => navigate(-1)}>
            ← Back
          </button>

        </div>

        <div className="resume-empty">

          <h2>No Resume Found</h2>

          <p>
            Please go back and generate your resume again.
          </p>

          <button onClick={() => navigate("/fresher-form")}>
            Create Resume
          </button>

        </div>

      </div>
    );
  }


  // ===================================================
  // RESUME DATA
  // ===================================================

  const fullName =
    resume.full_name ||
    resume.fullName ||
    resume.personalDetails?.fullName ||
    resume.personalDetails?.name ||
    "Your Name";

  const contactDisplay = getContactInformation(resume);

  const summary =
    resume.professional_summary ||
    resume.professionalSummary;

  const skills =
    resume.technical_skills ||
    resume.technicalSkills ||
    resume.skills;

  const experience =
    resume.internships ||
    resume.experience ||
    resume.work_experience;

  const projects = resume.projects;

  const education = resume.education;

  const certifications = resume.certifications;


  // ===================================================
  // RENDER
  // ===================================================

  return (

    <div className="resume-preview-page">

      {/* ============================================= */}
      {/* TOOLBAR */}
      {/* ============================================= */}

      <div className="resume-toolbar">

        <button onClick={() => navigate(-1)}>
          ← Back
        </button>

        <h2>Resume Preview</h2>

        <div className="download-actions">

          <button
            className="download-button"
            onClick={() => downloadResume("pdf")}
            disabled={downloading !== ""}
          >
            {downloading === "pdf"
              ? "Generating PDF..."
              : "Download PDF"}
          </button>

          <button
            className="download-button"
            onClick={() => downloadResume("docx")}
            disabled={downloading !== ""}
          >
            {downloading === "docx"
              ? "Generating DOCX..."
              : "Download DOCX"}
          </button>

          <button
            className="download-button"
            onClick={() => window.print()}
            disabled={downloading !== ""}
          >
            Print Resume
          </button>

        </div>

      </div>


      {/* ============================================= */}
      {/* RESUME DOCUMENT */}
      {/* ============================================= */}

      <div className="resume-paper">


        {/* HEADER */}

        <header className="resume-header">

          <h1>{fullName}</h1>

          <div className="resume-contact">

            {contactDisplay.map((item, index) => (

              <span key={index}>
                {item}
              </span>

            ))}

          </div>

        </header>


        {/* 1. PROFESSIONAL SUMMARY */}

        <ResumeSection title="Professional Summary">

          {summary && (
            <p>{formatValue(summary)}</p>
          )}

        </ResumeSection>


        {/* 2. EXPERIENCE */}

        <ResumeSection title="Experience">

          {renderItems(experience)}

        </ResumeSection>


        {/* 3. TECHNICAL SKILLS */}

        <ResumeSection title="Technical Skills">

          {renderTechnicalSkills(skills)}

        </ResumeSection>


        {/* 4. PROJECTS */}

        <ResumeSection title="Projects">

          {renderItems(projects)}

        </ResumeSection>


        {/* 5. EDUCATION */}

        <ResumeSection title="Education">

          {renderItems(education)}

        </ResumeSection>


        {/* 6. CERTIFICATIONS */}

        <ResumeSection title="Certifications">

          {renderItems(certifications)}

        </ResumeSection>


      </div>

    </div>

  );
}

export default ResumePreview;