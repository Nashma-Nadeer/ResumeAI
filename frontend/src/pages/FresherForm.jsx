import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  GraduationCap,
  Code,
  FolderGit2,
  BriefcaseBusiness,
  Target,
  ArrowLeft,
  ArrowRight,
  Plus,
  Trash2
} from "lucide-react";

// REUSABLE INPUT COMPONENT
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

// REUSABLE TEXTAREA COMPONENT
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

function FresherForm() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    github: "",
    degree: "",
    university: "",
    graduationYear: "",
    cgpa: "",
    skills: "",
    projects: [{ name: "", description: "", technologies: "" }],
    internships: [{ company: "", role: "", duration: "", responsibilities: "" }],
    certifications: [{ name: "", issuer: "" }],
    jobTitle: "",
    companyName: "",
    jobDescription: ""
  });

  const sections = [
    { title: "Personal Details", icon: User },
    { title: "Education", icon: GraduationCap },
    { title: "Technical Skills", icon: Code },
    { title: "Projects & Internships", icon: FolderGit2 },
    { title: "Target Job", icon: Target },
    { title: "Review Information", icon: BriefcaseBusiness }
  ];

  const updateField = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const updateArrayField = (section, index, field, value) => {
    const updated = [...formData[section]];
    updated[index][field] = value;

    setFormData({ ...formData, [section]: updated });
  };

  const addItem = (section, emptyItem) => {
    setFormData({
      ...formData,
      [section]: [...formData[section], emptyItem]
    });
  };

  const removeItem = (section, index) => {
    setFormData({
      ...formData,
      [section]: formData[section].filter((_, i) => i !== index)
    });
  };

  // FORM VALIDATION

  const nextStep = () => {
    let error = "";

    if (step === 1) {
      if (!formData.fullName.trim()) {
        error = "Please enter your full name.";
      } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
        error = "Please enter a valid email address.";
      } else if (
        !formData.phone.trim() ||
        formData.phone.replace(/\D/g, "").length < 7
      ) {
        error = "Please enter a valid phone number.";
      }
    }

    else if (step === 2) {
      if (
        !formData.degree.trim() ||
        !formData.university.trim() ||
        !formData.graduationYear.trim()
      ) {
        error = "Please complete all required education fields.";
      }
    }

    else if (step === 3) {
      if (!formData.skills.trim()) {
        error = "Please enter your technical skills.";
      }
    }

    else if (step === 5) {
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

    setStep(step + 1);
  };

  const previousStep = () => setStep(step - 1);

  // FORM SUBMISSION

  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch("http://127.0.0.1:8000/generate-resume", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalDetails: {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          location: formData.location,
          linkedin: formData.linkedin,
          github: formData.github,
        },
        education: {
          degree: formData.degree,
          institution: formData.university,
          graduationYear: formData.graduationYear,
          cgpa: formData.cgpa,
        },
        skills: formData.skills.split(",").map(skill => skill.trim()).filter(Boolean),
        projects: formData.projects,
        internships: formData.internships,
        certifications: formData.certifications,
        jobTitle: formData.jobTitle,
        companyName: formData.companyName,
        jobDescription: formData.jobDescription,
      }),
    });

    const data = await response.json();

if (!response.ok) {
  throw new Error(data.detail || "Resume generation failed.");
}

// Convert Gemini's JSON string into a JavaScript object
let parsedResume;

try {
  parsedResume = typeof data.resume === "string"
    ? JSON.parse(data.resume.replace(/```json|```/g, "").trim())
    : data.resume;
} catch {
  throw new Error("The AI returned an invalid resume format. Please try again.");
}

// Navigate to the resume preview page
navigate("/resume-preview", {
  state: {
    resume: parsedResume,
    jobTitle: formData.jobTitle,
    jobDescription: formData.jobDescription,
  },
});
} catch (error) {
    console.error("Resume Generation Error:", error);
    alert("Unable to generate resume: " + error.message);
  }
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
            FRESHER RESUME BUILDER
          </span>

          <h1>Build Your Professional Resume</h1>

          <p>
            Provide your information to create an ATS-friendly resume.
          </p>

        </div>

        {/* PROGRESS BAR */}

        <div className="form-progress">

          <div className="progress-track">

            <div
              className="progress-fill"
              style={{ width: `${(step / sections.length) * 100}%` }}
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

          {/* FORM CONTENT */}

          <form className="form-card" onSubmit={handleSubmit}>

            {/* STEP 1: PERSONAL INFORMATION */}

            {step === 1 && (
              <>

                <h2>
                  <User /> Personal Information
                </h2>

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
                    label="GitHub / Portfolio"
                    value={formData.github}
                    onChange={(v) => updateField("github", v)}
                    placeholder="Portfolio URL"
                  />

                </div>

              </>
            )}

            {/* STEP 2: EDUCATION */}

            {step === 2 && (
              <>

                <h2>
                  <GraduationCap /> Education
                </h2>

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
                    placeholder="Enter institution name"
                  />

                  <Input
                    label="Graduation Year *"
                    value={formData.graduationYear}
                    onChange={(v) => updateField("graduationYear", v)}
                    placeholder="2026"
                  />

                  <Input
                    label="CGPA / Percentage"
                    value={formData.cgpa}
                    onChange={(v) => updateField("cgpa", v)}
                    placeholder="8.5 / 10"
                  />

                </div>

              </>
            )}

            {/* STEP 3: TECHNICAL SKILLS */}

            {step === 3 && (
              <>

                <h2>
                  <Code /> Technical Skills
                </h2>

                <p className="form-subtitle">
                  List your technical and professional skills.
                </p>

                <TextArea
                  label="Technical Skills *"
                  value={formData.skills}
                  onChange={(v) => updateField("skills", v)}
                  placeholder="Python, Java, SQL, React, Machine Learning, Power BI..."
                />

                <p className="form-hint">
                  Separate skills using commas.
                </p>

              </>
            )}

            {/* STEP 4: PROJECTS AND INTERNSHIPS */}

            {step === 4 && (
              <>

                <h2>
                  <FolderGit2 /> Projects & Internships
                </h2>

                <p className="form-subtitle">
                  Showcase your practical experience.
                </p>

                {/* PROJECTS */}

                <div className="repeat-section">

                  <h3>Projects</h3>

                  {formData.projects.map((project, index) => (

                    <div className="repeat-card" key={index}>

                      <div className="repeat-heading">

                        <strong>Project {index + 1}</strong>

                        {formData.projects.length > 1 && (

                          <button
                            type="button"
                            className="remove-btn"
                            onClick={() => removeItem("projects", index)}
                          >
                            <Trash2 size={16} /> Remove
                          </button>

                        )}

                      </div>

                      <Input
                        label="Project Name"
                        value={project.name}
                        onChange={(v) =>
                          updateArrayField("projects", index, "name", v)
                        }
                        placeholder="Project name"
                      />

                      <TextArea
                        label="Project Description"
                        value={project.description}
                        onChange={(v) =>
                          updateArrayField("projects", index, "description", v)
                        }
                        placeholder="Explain what you developed and achieved."
                      />

                      <Input
                        label="Technologies Used"
                        value={project.technologies}
                        onChange={(v) =>
                          updateArrayField("projects", index, "technologies", v)
                        }
                        placeholder="Python, React, SQL..."
                      />

                    </div>

                  ))}

                  <button
                    type="button"
                    className="add-btn"
                    onClick={() =>
                      addItem("projects", {
                        name: "",
                        description: "",
                        technologies: ""
                      })
                    }
                  >
                    <Plus size={17} /> Add Another Project
                  </button>

                </div>

                {/* INTERNSHIPS */}

                <div className="repeat-section">

                  <h3>Internships (Optional)</h3>

                  {formData.internships.map((internship, index) => (

                    <div className="repeat-card" key={index}>

                      <div className="repeat-heading">

                        <strong>Internship {index + 1}</strong>

                        {formData.internships.length > 1 && (

                          <button
                            type="button"
                            className="remove-btn"
                            onClick={() => removeItem("internships", index)}
                          >
                            <Trash2 size={16} /> Remove
                          </button>

                        )}

                      </div>

                      <Input
                        label="Company Name"
                        value={internship.company}
                        onChange={(v) =>
                          updateArrayField("internships", index, "company", v)
                        }
                        placeholder="Company name"
                      />

                      <Input
                        label="Role"
                        value={internship.role}
                        onChange={(v) =>
                          updateArrayField("internships", index, "role", v)
                        }
                        placeholder="Python Developer Intern"
                      />

                      <Input
                        label="Duration"
                        value={internship.duration}
                        onChange={(v) =>
                          updateArrayField("internships", index, "duration", v)
                        }
                        placeholder="3 months"
                      />

                      <TextArea
                        label="Responsibilities"
                        value={internship.responsibilities}
                        onChange={(v) =>
                          updateArrayField("internships", index, "responsibilities", v)
                        }
                        placeholder="Describe your work and contributions."
                      />

                    </div>

                  ))}

                  <button
                    type="button"
                    className="add-btn"
                    onClick={() =>
                      addItem("internships", {
                        company: "",
                        role: "",
                        duration: "",
                        responsibilities: ""
                      })
                    }
                  >
                    <Plus size={17} /> Add Another Internship
                  </button>

                </div>

                {/* CERTIFICATIONS */}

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
                            onClick={() => removeItem("certifications", index)}
                          >
                            <Trash2 size={16} /> Remove
                          </button>

                        )}

                      </div>

                      <Input
                        label="Certification Name"
                        value={cert.name}
                        onChange={(v) =>
                          updateArrayField("certifications", index, "name", v)
                        }
                        placeholder="Certification name"
                      />

                      <Input
                        label="Issuing Organisation"
                        value={cert.issuer}
                        onChange={(v) =>
                          updateArrayField("certifications", index, "issuer", v)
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
                    <Plus size={17} /> Add Another Certification
                  </button>

                </div>

              </>
            )}

            {/* STEP 5: TARGET JOB */}

            {step === 5 && (
              <>

                <h2>
                  <Target /> Target Job Details
                </h2>

                <p className="form-subtitle">
                  Tell us about the job you're applying for.
                </p>

                <Input
                  label="Target Job Title *"
                  value={formData.jobTitle}
                  onChange={(v) => updateField("jobTitle", v)}
                  placeholder="e.g. Python Developer"
                />

                <Input
                  label="Company Name (Optional)"
                  value={formData.companyName}
                  onChange={(v) => updateField("companyName", v)}
                  placeholder="Enter company name"
                />

                <TextArea
                  label="Job Description *"
                  value={formData.jobDescription}
                  onChange={(v) => updateField("jobDescription", v)}
                  placeholder="Paste the complete job description here..."
                />

              </>
            )}

            {/* STEP 6: REVIEW INFORMATION */}

            {step === 6 && (
              <>

                <h2>
                  <BriefcaseBusiness /> Review Your Information
                </h2>

                <p className="form-subtitle">
                  Please verify your details before submitting.
                </p>

                {/* PERSONAL INFORMATION */}

                <div className="review-section">

                  <h3>Personal Information</h3>

                  <p><strong>Name:</strong> {formData.fullName}</p>
                  <p><strong>Email:</strong> {formData.email}</p>
                  <p><strong>Phone:</strong> {formData.phone}</p>
                  <p><strong>Location:</strong> {formData.location || "Not provided"}</p>
                  <p><strong>LinkedIn:</strong> {formData.linkedin || "Not provided"}</p>
                  <p><strong>GitHub:</strong> {formData.github || "Not provided"}</p>

                </div>

                {/* EDUCATION */}

                <div className="review-section">

                  <h3>Education</h3>

                  <p><strong>Degree:</strong> {formData.degree}</p>
                  <p><strong>University:</strong> {formData.university}</p>
                  <p><strong>Graduation Year:</strong> {formData.graduationYear}</p>
                  <p><strong>CGPA:</strong> {formData.cgpa || "Not provided"}</p>

                </div>

                {/* TECHNICAL SKILLS */}

                <div className="review-section">

                  <h3>Technical Skills</h3>

                  <p>{formData.skills}</p>

                </div>

                {/* PROJECTS */}

                <div className="review-section">

                  <h3>Projects</h3>

                  {formData.projects.filter(p => p.name.trim()).length > 0 ? (

                    formData.projects
                      .filter(p => p.name.trim())
                      .map((project, index) => (

                        <div key={index}>

                          <strong>{project.name}</strong>
                          <p>{project.description}</p>
                          <p>Technologies: {project.technologies}</p>

                        </div>

                      ))

                  ) : (
                    <p>No projects added.</p>
                  )}

                </div>

                {/* INTERNSHIPS */}

                <div className="review-section">

                  <h3>Internships</h3>

                  {formData.internships.filter(i => i.company.trim()).length > 0 ? (

                    formData.internships
                      .filter(i => i.company.trim())
                      .map((internship, index) => (

                        <div key={index}>

                          <strong>{internship.company}</strong>
                          <p>{internship.role} | {internship.duration}</p>
                          <p>{internship.responsibilities}</p>

                        </div>

                      ))

                  ) : (
                    <p>No internships added.</p>
                  )}

                </div>

                {/* CERTIFICATIONS */}

                <div className="review-section">

                  <h3>Certifications</h3>

                  {formData.certifications.filter(c => c.name.trim()).length > 0 ? (

                    formData.certifications
                      .filter(c => c.name.trim())
                      .map((cert, index) => (

                        <p key={index}>
                          {cert.name} – {cert.issuer}
                        </p>

                      ))

                  ) : (
                    <p>No certifications added.</p>
                  )}

                </div>

                {/* TARGET JOB */}

                <div className="review-section">

                  <h3>Target Job</h3>

                  <p><strong>Job Title:</strong> {formData.jobTitle}</p>

                  <p>
                    <strong>Company:</strong>{" "}
                    {formData.companyName || "Not specified"}
                  </p>

                  <p><strong>Job Description:</strong></p>

                  <p>{formData.jobDescription}</p>

                </div>

              </>
            )}

            {/* FORM NAVIGATION */}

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

export default FresherForm;