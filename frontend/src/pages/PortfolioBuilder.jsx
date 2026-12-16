import React, { useState, useEffect } from "react";
import "./PortfolioBuilder.css";

const initialData = {
  name: "",
  title: "",
  email: "",
  phone: "",
  location: "",
  photo: "",
  introduction: "",
  about: "",
  availability: "Open to opportunities",

  skills: [
    { category: "Programming Languages", items: "Python, Java, C, JavaScript" },
    { category: "Frontend", items: "HTML, CSS, React.js, Next.js" },
    { category: "Backend", items: "FastAPI, Node.js, REST APIs" },
    { category: "Data Science & AI", items: "Pandas, NumPy, Machine Learning, Deep Learning" },
    { category: "Tools", items: "Git, GitHub, Docker, Power BI" }
  ],

  experience: [
    {
      company: "",
      role: "",
      duration: "",
      description: ""
    }
  ],

  projects: [
    {
      name: "",
      description: "",
      technologies: "",
      github: "",
      demo: ""
    }
  ],

  education: [
    {
      degree: "",
      institution: "",
      year: "",
      grade: ""
    }
  ],

  certifications: [
    {
      name: "",
      issuer: "",
      year: ""
    }
  ],

  testimonials: [
    {
      name: "",
      role: "",
      message: ""
    }
  ],

  linkedin: "",
  github: ""
};

const sections = [
  { id: "basic", label: "Basic Details", number: "01" },
  { id: "hero", label: "Hero Section", number: "02" },
  { id: "about", label: "About Me", number: "03" },
  { id: "skills", label: "Technical Skills", number: "04" },
  { id: "experience", label: "Experience", number: "05" },
  { id: "projects", label: "Projects", number: "06" },
  { id: "testimonials", label: "Testimonials", number: "07" },
  { id: "education", label: "Education", number: "08" },
  { id: "certifications", label: "Certifications", number: "09" },
  { id: "contact", label: "Contact", number: "10" }
];

function PortfolioBuilder() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem("resumeAI_portfolio");
      return saved
        ? { ...initialData, ...JSON.parse(saved) }
        : initialData;
    } catch {
      return initialData;
    }
  });

  const [activeTab, setActiveTab] = useState("basic");
  const [template, setTemplate] = useState("modern");
  const [savedMessage, setSavedMessage] = useState("");
  const [fullPreview, setFullPreview] = useState(false);
  const [portfolioSlug, setPortfolioSlug] = useState(
    () => localStorage.getItem("resumeAI_portfolio_slug") || ""
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isPublished, setIsPublished] = useState(false);

  useEffect(() => {
    localStorage.setItem("resumeAI_portfolio", JSON.stringify(data));
  }, [data]);

  const updateField = (field, value) => {
    setData(previous => ({
      ...previous,
      [field]: value
    }));
  };

  const updateArrayItem = (field, index, key, value) => {
    setData(previous => ({
      ...previous,
      [field]: previous[field].map((item, i) =>
        i === index ? { ...item, [key]: value } : item
      )
    }));
  };

  const addItem = (field, emptyItem) => {
    setData(previous => ({
      ...previous,
      [field]: [...previous[field], emptyItem]
    }));
  };

  const removeItem = (field, index) => {
    setData(previous => ({
      ...previous,
      [field]: previous[field].filter((_, i) => i !== index)
    }));
  };

  const savePortfolio = async () => {
    if (!data.name.trim()) {
      alert("Please enter your name before saving your portfolio.");
      setActiveTab("basic");
      return null;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: data.name.trim(),
        portfolio_data: data,
        template
      };

      const endpoint = portfolioSlug
        ? `http://127.0.0.1:8000/portfolios/${portfolioSlug}`
        : "http://127.0.0.1:8000/portfolios";

      const response = await fetch(endpoint, {
        method: portfolioSlug ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Unable to save portfolio.");
      }

      const savedSlug = result.slug || portfolioSlug;
      setPortfolioSlug(savedSlug);
      localStorage.setItem("resumeAI_portfolio_slug", savedSlug);
      localStorage.setItem("resumeAI_portfolio", JSON.stringify(data));
      setSavedMessage("Portfolio saved to the database successfully!");
      setTimeout(() => setSavedMessage(""), 4000);
      return savedSlug;
    } catch (error) {
      setSavedMessage(`Save failed: ${error.message}`);
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const publishPortfolio = async () => {
    const slug = await savePortfolio();
    if (!slug) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/portfolios/${slug}/publish`,
        { method: "POST" }
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Unable to publish portfolio.");
      }

      setIsPublished(true);
      setSavedMessage(
        "Portfolio marked as published. The public website page is the next step."
      );
      setTimeout(() => setSavedMessage(""), 5000);
    } catch (error) {
      setSavedMessage(`Publishing failed: ${error.message}`);
    }
  };

  const handlePhoto = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Please select an image smaller than 2 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      updateField("photo", reader.result);
    };

    reader.readAsDataURL(file);
  };

  const renderInput = (label, value, onChange, placeholder = "") => (
    <label className="pb-field">
      {label}
      <input
        value={value || ""}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </label>
  );

  const renderTextarea = (label, value, onChange, rows = 4) => (
    <label className="pb-field">
      {label}
      <textarea
        rows={rows}
        value={value || ""}
        onChange={e => onChange(e.target.value)}
        placeholder={`Enter ${label.toLowerCase()}...`}
      />
    </label>
  );

  const renderCollection = (field, title, emptyItem, fields) => (
    <>
      <div className="pb-section-heading">
        <h2>{title}</h2>
        <p>Add as many entries as you need.</p>
      </div>

      {data[field].map((item, index) => (
        <div className="pb-entry" key={index}>
          <div className="pb-entry-heading">
            <strong>{title} #{index + 1}</strong>
            {data[field].length > 1 && (
              <button
                className="pb-remove"
                onClick={() => removeItem(field, index)}
              >
                Remove
              </button>
            )}
          </div>

          {fields.map(f => (
            <React.Fragment key={f.key}>
              {f.type === "textarea"
                ? renderTextarea(
                    f.label,
                    item[f.key],
                    value => updateArrayItem(field, index, f.key, value),
                    f.rows || 4
                  )
                : renderInput(
                    f.label,
                    item[f.key],
                    value => updateArrayItem(field, index, f.key, value),
                    f.placeholder || ""
                  )}
            </React.Fragment>
          ))}
        </div>
      ))}

      <button
        className="pb-add"
        onClick={() => addItem(field, emptyItem)}
      >
        + Add {title}
      </button>
    </>
  );

  const renderEditor = () => {
    switch (activeTab) {
      case "basic":
        return (
          <>
            <div className="pb-section-heading">
              <h2>Basic Details</h2>
              <p>Introduce yourself professionally.</p>
            </div>

            {renderInput("Full Name", data.name, v => updateField("name", v))}
            {renderInput("Professional Title", data.title, v => updateField("title", v), "Data Scientist | AI Engineer")}
            {renderInput("Email", data.email, v => updateField("email", v))}
            {renderInput("Phone", data.phone, v => updateField("phone", v))}
            {renderInput("Location", data.location, v => updateField("location", v))}

            <label className="pb-field">
              Profile Photo
              <input type="file" accept="image/*" onChange={handlePhoto} />
            </label>

            {data.photo && (
              <img
                src={data.photo}
                alt="Profile"
                className="pb-photo-thumb"
              />
            )}
          </>
        );

      case "hero":
        return (
          <>
            <div className="pb-section-heading">
              <h2>Hero Section</h2>
              <p>This is the first thing visitors see.</p>
            </div>

            {renderTextarea(
              "Introduction",
              data.introduction,
              v => updateField("introduction", v),
              5
            )}

            {renderInput(
              "Availability Status",
              data.availability,
              v => updateField("availability", v),
              "Open to opportunities"
            )}
          </>
        );

      case "about":
        return (
          <>
            <div className="pb-section-heading">
              <h2>About Me</h2>
              <p>Tell visitors about your background and interests.</p>
            </div>

            {renderTextarea(
              "Professional Biography",
              data.about,
              v => updateField("about", v),
              8
            )}
          </>
        );

      case "skills":
        return (
          <>
            <div className="pb-section-heading">
              <h2>Technical Skills</h2>
              <p>Organise your skills into categories.</p>
            </div>

            {data.skills.map((skill, index) => (
              <div className="pb-entry" key={index}>
                {renderInput(
                  "Category",
                  skill.category,
                  v => updateArrayItem("skills", index, "category", v)
                )}

                {renderTextarea(
                  "Skills (comma separated)",
                  skill.items,
                  v => updateArrayItem("skills", index, "items", v),
                  3
                )}

                {data.skills.length > 1 && (
                  <button
                    className="pb-remove"
                    onClick={() => removeItem("skills", index)}
                  >
                    Remove Category
                  </button>
                )}
              </div>
            ))}

            <button
              className="pb-add"
              onClick={() => addItem("skills", {
                category: "",
                items: ""
              })}
            >
              + Add Skill Category
            </button>
          </>
        );

      case "experience":
        return renderCollection(
          "experience",
          "Experience",
          { company: "", role: "", duration: "", description: "" },
          [
            { key: "company", label: "Company Name" },
            { key: "role", label: "Job Title" },
            { key: "duration", label: "Duration" },
            { key: "description", label: "Responsibilities", type: "textarea", rows: 5 }
          ]
        );

      case "projects":
        return renderCollection(
          "projects",
          "Projects",
          { name: "", description: "", technologies: "", github: "", demo: "" },
          [
            { key: "name", label: "Project Name" },
            { key: "description", label: "Project Description", type: "textarea" },
            { key: "technologies", label: "Technologies Used" },
            { key: "github", label: "GitHub URL" },
            { key: "demo", label: "Live Demo URL" }
          ]
        );

      case "testimonials":
        return renderCollection(
          "testimonials",
          "Testimonials",
          { name: "", role: "", message: "" },
          [
            { key: "name", label: "Reviewer Name" },
            { key: "role", label: "Reviewer Role" },
            { key: "message", label: "Recommendation", type: "textarea" }
          ]
        );

      case "education":
        return renderCollection(
          "education",
          "Education",
          { degree: "", institution: "", year: "", grade: "" },
          [
            { key: "degree", label: "Degree / Qualification" },
            { key: "institution", label: "Institution" },
            { key: "year", label: "Year / Duration" },
            { key: "grade", label: "CGPA / Grade" }
          ]
        );

      case "certifications":
        return renderCollection(
          "certifications",
          "Certifications",
          { name: "", issuer: "", year: "" },
          [
            { key: "name", label: "Certification Name" },
            { key: "issuer", label: "Issuing Organisation" },
            { key: "year", label: "Year" }
          ]
        );

      case "contact":
        return (
          <>
            <div className="pb-section-heading">
              <h2>Contact & Social Links</h2>
              <p>Let visitors connect with you.</p>
            </div>

            {renderInput("Email", data.email, v => updateField("email", v))}
            {renderInput("Phone", data.phone, v => updateField("phone", v))}
            {renderInput("LinkedIn URL", data.linkedin, v => updateField("linkedin", v))}
            {renderInput("GitHub URL", data.github, v => updateField("github", v))}
          </>
        );

      default:
        return null;
    }
  };

  // Only show optional portfolio sections when they contain real content.
  const hasText = value => typeof value === "string" && value.trim().length > 0;

  const visibleSkills = (data.skills || []).filter(skill =>
    hasText(skill.category) && hasText(skill.items)
  );

  const visibleExperience = (data.experience || []).filter(item =>
    [item.company, item.role, item.duration, item.description].some(hasText)
  );

  const visibleProjects = (data.projects || []).filter(project =>
    [project.name, project.description, project.technologies, project.github, project.demo].some(hasText)
  );

  const visibleTestimonials = (data.testimonials || []).filter(item =>
    [item.name, item.role, item.message].some(hasText)
  );

  const visibleEducation = (data.education || []).filter(item =>
    [item.degree, item.institution, item.year, item.grade].some(hasText)
  );

  const visibleCertifications = (data.certifications || []).filter(item =>
    [item.name, item.issuer, item.year].some(hasText)
  );

  const hasAbout = hasText(data.about) || hasText(data.location);
  const hasContact = [data.email, data.phone, data.location, data.linkedin, data.github].some(hasText);

  return (
    <div className={`portfolio-builder ${fullPreview ? "full-preview-mode" : ""}`}>

      <header className="portfolio-navbar">
        <div className="portfolio-logo">
          <span className="portfolio-logo-icon">R</span>
          ResumeAI
        </div>

        <nav>
          <a href="/">Home</a>
          <a href="/career-selection">Resume Builder</a>
          <a className="active" href="/portfolio-builder">Portfolio Builder</a>
        </nav>

        <div className="portfolio-header-actions">
          <button
            className="portfolio-save"
            onClick={savePortfolio}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Save Portfolio"}
          </button>
          <button
            className="portfolio-save"
            onClick={publishPortfolio}
            disabled={isSaving}
          >
            {isPublished ? "Update & Publish" : "Publish Portfolio"}
          </button>
        </div>
      </header>

      {savedMessage && (
        <div className="pb-save-message">{savedMessage}</div>
      )}

      <div className="portfolio-heading">
        <h1>Create Your Professional Portfolio</h1>
        <p>Build your personal website with ResumeAI.</p>
      </div>

      <div className={`portfolio-layout ${fullPreview ? "full-preview-layout" : ""}`}>

        {!fullPreview && <div className="portfolio-editor">

          <div className="portfolio-tabs">
            {sections.map(section => (
              <button
                key={section.id}
                className={activeTab === section.id ? "selected" : ""}
                onClick={() => setActiveTab(section.id)}
              >
                <span>{section.number}</span> {section.label}
              </button>
            ))}
          </div>

          <div className="portfolio-form">
            {renderEditor()}
          </div>

        </div>}

        <div className="portfolio-preview-container">

          <div className="preview-topbar">
            <h2>{fullPreview ? "Full Website Preview" : "Live Website Preview"}</h2>

            <div className="preview-toolbar-actions">
              <select
              value={template}
              onChange={e => setTemplate(e.target.value)}
            >
              <option value="modern">Modern Dark</option>
              <option value="minimal">Minimal Professional</option>
              <option value="creative">Creative Gradient</option>
              </select>
              {fullPreview ? (
                <>
                  <button className="preview-action-button" onClick={() => setFullPreview(false)}>Back to Editor</button>
                  <button className="preview-action-button primary" onClick={() => window.print()}>Print / Save PDF</button>
                </>
              ) : (
                <button className="preview-action-button primary" onClick={() => setFullPreview(true)}>Preview Full Website</button>
              )}
            </div>
          </div>

          <div className={`portfolio-live-preview ${template}`}>

            <div className="live-navbar">
              <strong>{data.name || "Your Name"}</strong>
              <a href="#pb-about">About</a>
              <a href="#pb-skills">Skills</a>
              <a href="#pb-projects">Projects</a>
              <a href="#pb-contact">Contact</a>
            </div>

            <section className="live-hero">

              <div className="live-hero-content">
                <span className="live-greeting">
                  {data.availability}
                </span>

                <p>HELLO, I'M</p>

                <h1>{data.name || "Your Name"}</h1>

                <h3>{data.title || "Your Professional Title"}</h3>

                <p className="live-introduction">
                  {data.introduction || "Your introduction will appear here."}
                </p>

                <div className="live-hero-buttons">
                  {data.email && (
                    <a href="#pb-contact" className="live-contact">
                      Contact Me
                    </a>
                  )}
                  
 

                  {data.github && (
                    <a href={data.github} target="_blank" rel="noreferrer">
                      GitHub
                    </a>
                  )}
                </div>
              </div>

              {data.photo && (
                <img
                  src={data.photo}
                  alt={data.name}
                  className="live-profile-photo"
                />
              )}

            </section>

            {hasAbout && (
              <section className="live-section" id="pb-about">
                <h2>About Me</h2>
                {hasText(data.about) && <p>{data.about}</p>}
                {hasText(data.location) && <p>{data.location}</p>}
              </section>
            )}

            {visibleSkills.length > 0 && (
              <section className="live-section" id="pb-skills">
                <h2>Technical Skills</h2>
                {visibleSkills.map((skill, index) => (
                  <div className="live-skill-category" key={index}>
                    <h3>{skill.category}</h3>
                    <div className="live-skills">
                      {skill.items.split(",").map(item => item.trim()).filter(Boolean).map((item, i) => (
                        <span key={i}>{item}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </section>
            )}

            {visibleExperience.length > 0 && (
              <section className="live-section">
                <h2>Work Experience</h2>
                {visibleExperience.map((item, index) => (
                  <div className="live-project" key={index}>
                    {hasText(item.role) && <h3>{item.role}</h3>}
                    {hasText(item.company) && <strong>{item.company}</strong>}
                    {hasText(item.duration) && <p>{item.duration}</p>}
                    {hasText(item.description) && <p>{item.description}</p>}
                  </div>
                ))}
              </section>
            )}

            {visibleProjects.length > 0 && (
              <section className="live-section" id="pb-projects">
                <h2>Featured Projects</h2>
                {visibleProjects.map((project, index) => (
                  <div className="live-project" key={index}>
                    {hasText(project.name) && <h3>{project.name}</h3>}
                    {hasText(project.description) && <p>{project.description}</p>}
                    {hasText(project.technologies) && <p>{project.technologies}</p>}
                    <div className="live-project-links">
                      {hasText(project.github) && (
                        <a href={project.github} target="_blank" rel="noreferrer">GitHub</a>
                      )}
                      {hasText(project.demo) && (
                        <a href={project.demo} target="_blank" rel="noreferrer">Live Demo</a>
                      )}
                    </div>
                  </div>
                ))}
              </section>
            )}

            {visibleTestimonials.length > 0 && (
              <section className="live-section">
                <h2>Testimonials</h2>
                {visibleTestimonials.map((item, index) => (
                  <div className="live-project" key={index}>
                    {hasText(item.message) && <p>"{item.message}"</p>}
                    {hasText(item.name) && <strong>{item.name}</strong>}
                    {hasText(item.role) && <p>{item.role}</p>}
                  </div>
                ))}
              </section>
            )}

            {visibleEducation.length > 0 && (
              <section className="live-section">
                <h2>Education</h2>
                {visibleEducation.map((item, index) => (
                  <div className="live-project" key={index}>
                    {hasText(item.degree) && <h3>{item.degree}</h3>}
                    {hasText(item.institution) && <p>{item.institution}</p>}
                    {(hasText(item.year) || hasText(item.grade)) && (
                      <p>{[item.year, item.grade].filter(hasText).join(" | ")}</p>
                    )}
                  </div>
                ))}
              </section>
            )}

            {visibleCertifications.length > 0 && (
              <section className="live-section">
                <h2>Certifications</h2>
                {visibleCertifications.map((item, index) => (
                  <div className="live-project" key={index}>
                    {hasText(item.name) && <h3>{item.name}</h3>}
                    {(hasText(item.issuer) || hasText(item.year)) && (
                      <p>{[item.issuer, item.year].filter(hasText).join(" | ")}</p>
                    )}
                  </div>
                ))}
              </section>
            )}

            {hasContact && (
              <section className="live-section" id="pb-contact">
                <h2>Let's Connect</h2>
                {hasText(data.email) && <p>Email: <a href={`mailto:${data.email}`}>{data.email}</a></p>}
                {hasText(data.phone) && <p>{data.phone}</p>}
                {hasText(data.location) && <p>{data.location}</p>}
                <div className="live-project-links">
                  {hasText(data.linkedin) && (
                    <a href={data.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
                  )}
                  {hasText(data.github) && (
                    <a href={data.github} target="_blank" rel="noreferrer">GitHub</a>
                  )}
                </div>
              </section>
            )}

            <footer className="live-portfolio-footer">
              <p>Designed with ResumeAI</p>
              <p>© {new Date().getFullYear()} {data.name}</p>
            </footer>

          </div>
        </div>

      </div>
    </div>
  );
}

export default PortfolioBuilder;
