import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  User,
  BriefcaseBusiness,
  GraduationCap,
  Code,
  Target,
  ArrowLeft,
  ArrowRight,
  Plus,
  Trash2
} from "lucide-react";

// Reusable Input Component
const Input = ({ label, value, onChange, placeholder, type = "text" }) => (
  <div className="form-group">
    <label>{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  </div>
);

// Reusable TextArea Component
const TextArea = ({ label, value, onChange, placeholder }) => (
  <div className="form-group">
    <label>{label}</label>
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows="4"
    />
  </div>
);

function ExperiencedForm() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    portfolio: "",

    professionalSummary: "",

    experiences: [
      {
        company: "",
        role: "",
        duration: "",
        responsibilities: "",
        achievements: ""
      }
    ],

    degree: "",
    university: "",
    graduationYear: "",

    skills: "",

    certifications: [
      {
        name: "",
        issuer: ""
      }
    ],

    jobTitle: "",
    companyName: "",
    jobDescription: ""
  });

  const sections = [
    { title: "Personal Details", icon: User },
    { title: "Professional Summary", icon: BriefcaseBusiness },
    { title: "Work Experience", icon: BriefcaseBusiness },
    { title: "Education", icon: GraduationCap },
    { title: "Skills & Certifications", icon: Code },
    { title: "Target Job", icon: Target },
    { title: "Review Information", icon: BriefcaseBusiness }
  ];

  // Update normal fields
  const updateField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  // Update repeatable fields
  const updateArrayField = (section, index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  // Add experience or certification
  const addItem = (section, emptyItem) => {
    setFormData((prev) => ({
      ...prev,
      [section]: [...prev[section], emptyItem]
    }));
  };

  // Remove experience or certification
  const removeItem = (section, index) => {
    setFormData((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index)
    }));
  };

  // Validation
  const nextStep = () => {
    let error = "";

    if (step === 1) {
      if (!formData.fullName.trim()) {
        error = "Please enter your full name.";
      } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
        error = "Please enter a valid email address.";
      } else if (formData.phone.replace(/\D/g, "").length < 7) {
        error = "Please enter a valid phone number.";
      }
    }

    else if (step === 2) {
      if (!formData.professionalSummary.trim()) {
        error = "Please enter your professional summary.";
      }
    }

    else if (step === 3) {
      const hasExperience = formData.experiences.some(
        (item) => item.company.trim() && item.role.trim()
      );

      if (!hasExperience) {
        error = "Please enter at least one work experience with company and role.";
      }
    }

    else if (step === 4) {
      if (
        !formData.degree.trim() ||
        !formData.university.trim()
      ) {
        error = "Please complete your education details.";
      }
    }

    else if (step === 5) {
      if (!formData.skills.trim()) {
        error = "Please enter your professional skills.";
      }
    }

    else if (step === 6) {
      if (
        !formData.jobTitle.trim() ||
        !formData.jobDescription.trim()
      ) {
        error = "Please enter your target job title and job description.";
      }
    }

    if (error) {
      alert(error);
      return;
    }

    setStep((prev) => prev + 1);
  };

  const previousStep = () => {
    setStep((prev) => prev - 1);
  };

  // Submit
  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("Experienced Professional Information:", formData);

    alert("Your information has been collected successfully!");
  };

  return (
    <div className="fresher-form-page">

      {/* NAVBAR */}
      <nav className="career-nav">
        <div className="career-logo">
          <GraduationCap size={25} />
          <span>ResumeAI</span>
        </div>

        <button onClick={() => navigate("/career-selection")}>
          <ArrowLeft size={17} /> Back
        </button>
      </nav>

      <div className="form-container">

        {/* HEADING */}
        <div className="form-heading">
          <span className="career-badge">
            EXPERIENCED PROFESSIONAL RESUME BUILDER
          </span>

          <h1>Build Your Professional Resume</h1>

          <p>
            Share your professional experience to create an ATS-friendly resume.
          </p>
        </div>

        {/* PROGRESS */}
        <div className="form-progress">
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${(step / sections.length) * 100}%`
              }}
            />
          </div>

          <span>
            Step {step} of {sections.length}
          </span>
        </div>

        <div className="form-layout">

          {/* SIDEBAR */}
          <aside className="form-sidebar">
            {sections.map((section, index) => {
              const Icon = section.icon;

              return (
                <div
                  key={section.title}
                  className={`form-sidebar-item ${
                    step === index + 1 ? "active" : ""
                  } ${
                    step > index + 1 ? "completed" : ""
                  }`}
                >
                  <Icon size={19} />
                  <span>{section.title}</span>
                </div>
              );
            })}
          </aside>

          {/* FORM */}
          <form className="form-card" onSubmit={handleSubmit}>

            {/* STEP 1 */}
            {step === 1 && (
              <>
                <h2><User /> Personal Information</h2>

                <p className="form-subtitle">
                  Let's start with your basic details.
                </p>

                <div className="form-grid">

                  <Input
                    label="Full Name *"
                    value={formData.fullName}
                    onChange={(v) => updateField("fullName", v)}
                    placeholder="Enter your full name"
                  />

                  <Input
                    label="Email Address *"
                    type="email"
                    value={formData.email}
                    onChange={(v) => updateField("email", v)}
                    placeholder="example@email.com"
                  />

                  <Input
                    label="Phone Number *"
                    type="tel"
                    value={formData.phone}
                    onChange={(v) => updateField("phone", v)}
                    placeholder="+91 9876543210"
                  />

                  <Input
                    label="Location"
                    value={formData.location}
                    onChange={(v) => updateField("location", v)}
                    placeholder="City, Country"
                  />

                  <Input
                    label="LinkedIn Profile"
                    value={formData.linkedin}
                    onChange={(v) => updateField("linkedin", v)}
                    placeholder="LinkedIn URL"
                  />

                  <Input
                    label="Portfolio / Website"
                    value={formData.portfolio}
                    onChange={(v) => updateField("portfolio", v)}
                    placeholder="Portfolio URL"
                  />

                </div>
              </>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <>
                <h2><BriefcaseBusiness /> Professional Summary</h2>

                <p className="form-subtitle">
                  Introduce your professional background and expertise.
                </p>

                <TextArea
                  label="Professional Summary *"
                  value={formData.professionalSummary}
                  onChange={(v) =>
                    updateField("professionalSummary", v)
                  }
                  placeholder="Describe your professional background, experience, strengths and expertise..."
                />
              </>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <>
                <h2><BriefcaseBusiness /> Work Experience</h2>

                <p className="form-subtitle">
                  Add your previous and current employment details.
                </p>

                {formData.experiences.map((experience, index) => (
                  <div className="repeat-section" key={index}>

                    <div className="repeat-heading">
                      <strong>Experience {index + 1}</strong>

                      {formData.experiences.length > 1 && (
                        <button
                          type="button"
                          className="remove-btn"
                          onClick={() =>
                            removeItem("experiences", index)
                          }
                        >
                          <Trash2 size={16} /> Remove
                        </button>
                      )}
                    </div>

                    <Input
                      label="Company Name *"
                      value={experience.company}
                      onChange={(v) =>
                        updateArrayField(
                          "experiences", index, "company", v
                        )
                      }
                      placeholder="Company name"
                    />

                    <Input
                      label="Job Role *"
                      value={experience.role}
                      onChange={(v) =>
                        updateArrayField(
                          "experiences", index, "role", v
                        )
                      }
                      placeholder="Software Developer"
                    />

                    <Input
                      label="Duration"
                      value={experience.duration}
                      onChange={(v) =>
                        updateArrayField(
                          "experiences", index, "duration", v
                        )
                      }
                      placeholder="Jan 2023 - Present"
                    />

                    <TextArea
                      label="Responsibilities"
                      value={experience.responsibilities}
                      onChange={(v) =>
                        updateArrayField(
                          "experiences", index, "responsibilities", v
                        )
                      }
                      placeholder="Describe your responsibilities and daily tasks..."
                    />

                    <TextArea
                      label="Achievements"
                      value={experience.achievements}
                      onChange={(v) =>
                        updateArrayField(
                          "experiences", index, "achievements", v
                        )
                      }
                      placeholder="Mention measurable achievements, if any..."
                    />

                  </div>
                ))}

                <button
                  type="button"
                  className="add-btn"
                  onClick={() =>
                    addItem("experiences", {
                      company: "",
                      role: "",
                      duration: "",
                      responsibilities: "",
                      achievements: ""
                    })
                  }
                >
                  <Plus size={17} /> Add Another Experience
                </button>
              </>
            )}

            {/* STEP 4 */}
            {step === 4 && (
              <>
                <h2><GraduationCap /> Education</h2>

                <p className="form-subtitle">
                  Add your educational qualifications.
                </p>

                <div className="form-grid">

                  <Input
                    label="Degree *"
                    value={formData.degree}
                    onChange={(v) => updateField("degree", v)}
                    placeholder="B.Tech Computer Science"
                  />

                  <Input
                    label="University / College *"
                    value={formData.university}
                    onChange={(v) => updateField("university", v)}
                    placeholder="Institution name"
                  />

                  <Input
                    label="Graduation Year"
                    value={formData.graduationYear}
                    onChange={(v) => updateField("graduationYear", v)}
                    placeholder="2022"
                  />

                </div>
              </>
            )}

            {/* STEP 5 */}
            {step === 5 && (
              <>
                <h2><Code /> Skills & Certifications</h2>

                <p className="form-subtitle">
                  Highlight your technical and professional skills.
                </p>

                <TextArea
                  label="Professional Skills *"
                  value={formData.skills}
                  onChange={(v) => updateField("skills", v)}
                  placeholder="Python, Java, SQL, Project Management..."
                />

                <div className="repeat-section">
                  <h3>Certifications (Optional)</h3>

                  {formData.certifications.map((cert, index) => (
                    <div className="repeat-card" key={index}>

                      <div className="repeat-heading">
                        <strong>Certification {index + 1}</strong>

                        {formData.certifications.length > 1 && (
                          <button
                            type="button"
                            className="remove-btn"
                            onClick={() =>
                              removeItem("certifications", index)
                            }
                          >
                            <Trash2 size={16} /> Remove
                          </button>
                        )}
                      </div>

                      <Input
                        label="Certification Name"
                        value={cert.name}
                        onChange={(v) =>
                          updateArrayField(
                            "certifications", index, "name", v
                          )
                        }
                        placeholder="Certification name"
                      />

                      <Input
                        label="Issuing Organisation"
                        value={cert.issuer}
                        onChange={(v) =>
                          updateArrayField(
                            "certifications", index, "issuer", v
                          )
                        }
                        placeholder="Organisation name"
                      />

                    </div>
                  ))}

                  <button
                    type="button"
                    className="add-btn"
                    onClick={() =>
                      addItem("certifications", {
                        name: "",
                        issuer: ""
                      })
                    }
                  >
                    <Plus size={17} /> Add Certification
                  </button>
                </div>
              </>
            )}

            {/* STEP 6 */}
            {step === 6 && (
              <>
                <h2><Target /> Target Job Details</h2>

                <p className="form-subtitle">
                  Tell us about the position you are applying for.
                </p>

                <Input
                  label="Target Job Title *"
                  value={formData.jobTitle}
                  onChange={(v) => updateField("jobTitle", v)}
                  placeholder="e.g. Senior Python Developer"
                />

                <Input
                  label="Company Name (Optional)"
                  value={formData.companyName}
                  onChange={(v) => updateField("companyName", v)}
                  placeholder="Company name"
                />

                <TextArea
                  label="Job Description *"
                  value={formData.jobDescription}
                  onChange={(v) => updateField("jobDescription", v)}
                  placeholder="Paste the complete job description here..."
                />
              </>
            )}

            {/* STEP 7 */}
            {step === 7 && (
              <>
                <h2><BriefcaseBusiness /> Review Your Information</h2>

                <p className="form-subtitle">
                  Please verify your details before submitting.
                </p>

                <div className="review-section">
                  <h3>Personal Information</h3>
                  <p><strong>Name:</strong> {formData.fullName}</p>
                  <p><strong>Email:</strong> {formData.email}</p>
                  <p><strong>Phone:</strong> {formData.phone}</p>
                  <p><strong>Location:</strong> {formData.location || "Not provided"}</p>
                  <p><strong>LinkedIn:</strong> {formData.linkedin || "Not provided"}</p>
                  <p><strong>Portfolio:</strong> {formData.portfolio || "Not provided"}</p>
                </div>

                <div className="review-section">
                  <h3>Professional Summary</h3>
                  <p>{formData.professionalSummary}</p>
                </div>

                <div className="review-section">
                  <h3>Work Experience</h3>

                  {formData.experiences
                    .filter((item) => item.company.trim() || item.role.trim())
                    .map((item, index) => (
                      <div key={index}>
                        <strong>{item.role} - {item.company}</strong>
                        <p>{item.duration}</p>
                        <p>{item.responsibilities}</p>
                        <p><strong>Achievements:</strong> {item.achievements || "Not provided"}</p>
                      </div>
                    ))}
                </div>

                <div className="review-section">
                  <h3>Education</h3>
                  <p><strong>Degree:</strong> {formData.degree}</p>
                  <p><strong>University:</strong> {formData.university}</p>
                  <p><strong>Graduation Year:</strong> {formData.graduationYear || "Not provided"}</p>
                </div>

                <div className="review-section">
                  <h3>Skills</h3>
                  <p>{formData.skills}</p>
                </div>

                <div className="review-section">
                  <h3>Certifications</h3>

                  {formData.certifications
                    .filter((cert) => cert.name.trim())
                    .map((cert, index) => (
                      <p key={index}>
                        {cert.name} - {cert.issuer}
                      </p>
                    ))}
                </div>

                <div className="review-section">
                  <h3>Target Job</h3>
                  <p><strong>Job Title:</strong> {formData.jobTitle}</p>
                  <p><strong>Company:</strong> {formData.companyName || "Not specified"}</p>
                  <p><strong>Job Description:</strong></p>
                  <p>{formData.jobDescription}</p>
                </div>
              </>
            )}

            {/* NAVIGATION */}
            <div className="form-navigation">

              <button
                type="button"
                className="form-back-btn"
                onClick={
                  step === 1
                    ? () => navigate("/career-selection")
                    : previousStep
                }
              >
                <ArrowLeft size={17} />
                {step === 1 ? "Back" : "Previous"}
              </button>

              {step < sections.length ? (
                <button
                  type="button"
                  className="form-next-btn"
                  onClick={nextStep}
                >
                  Next Step <ArrowRight size={17} />
                </button>
              ) : (
                <button
                  type="submit"
                  className="form-next-btn"
                >
                  Submit Information <ArrowRight size={17} />
                </button>
              )}

            </div>

          </form>
        </div>
      </div>
    </div>
  );
}

export default ExperiencedForm;