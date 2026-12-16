from io import BytesIO
from xml.sax.saxutils import escape

from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    HRFlowable,
    KeepTogether,
)


# =====================================================
# COMMON HELPER FUNCTIONS
# =====================================================

def get_text(value):
    if value is None:
        return ""

    if isinstance(value, list):
        return ", ".join(
            filter(None, [get_text(item) for item in value])
        )

    if isinstance(value, dict):
        return ", ".join(
            f"{key.replace('_', ' ').title()}: {get_text(val)}"
            for key, val in value.items()
            if val
        )

    return str(value)


def get_contact_lines(resume):

    contact = resume.get("contact_information", {})

    if isinstance(contact, str):
        return [
            item.strip()
            for item in contact.split("|")
            if item.strip()
        ]

    personal = resume.get("personalDetails", {})

    if not isinstance(personal, dict):
        personal = {}

    fields = [
        contact.get("location") or personal.get("location"),
        contact.get("email") or contact.get("email_address")
        or personal.get("email"),
        contact.get("phone") or contact.get("phone_number")
        or personal.get("phone"),
        contact.get("linkedin") or contact.get("linkedin_url")
        or personal.get("linkedin"),
        contact.get("github") or contact.get("github_url")
        or personal.get("github"),
    ]

    return [str(item) for item in fields if item]


def get_item_title(item):

    if not isinstance(item, dict):
        return ""

    for key in [
        "title",
        "project_name",
        "degree",
        "role",
        "job_title",
        "name",
        "certification_name",
    ]:
        if item.get(key):
            return get_text(item[key])

    return ""


def get_item_details(item):

    if not isinstance(item, dict):
        return []

    excluded = [
        "title",
        "project_name",
        "degree",
        "role",
        "job_title",
        "name",
        "certification_name",
    ]

    details = []

    for key, value in item.items():

        if key in excluded or not value:
            continue

        details.append((key, value))

    return details


def format_label(key):

    labels = {
        "company": "Company",
        "company_name": "Company",
        "duration": "Duration",
        "dates": "Duration",
        "start_date": "Start Date",
        "end_date": "End Date",
        "technologies": "Technologies",
        "technologies_used": "Technologies",
        "description": "Description",
        "responsibilities": "Responsibilities",
        "university": "Institution",
        "institution": "Institution",
        "school": "Institution",
        "location": "Location",
        "cgpa": "CGPA",
        "percentage": "Percentage",
        "graduation_year": "Graduation Year",
        "field_of_study": "Field of Study",
        "skills": "Skills",
    }

    return labels.get(
        key,
        key.replace("_", " ").title()
    )


# =====================================================
# DOCX GENERATION
# =====================================================

def generate_docx(resume):

    doc = Document()

    section = doc.sections[0]

    section.top_margin = Inches(0.55)
    section.bottom_margin = Inches(0.55)
    section.left_margin = Inches(0.65)
    section.right_margin = Inches(0.65)

    # Default font
    normal = doc.styles["Normal"]

    normal.font.name = "Arial"
    normal.font.size = Pt(9)

    normal.paragraph_format.space_after = Pt(3)

    # -------------------------------------------------
    # HEADER
    # -------------------------------------------------

    name = doc.add_paragraph()

    name.alignment = WD_ALIGN_PARAGRAPH.CENTER

    run = name.add_run(
        get_text(resume.get("full_name", "Your Name"))
    )

    run.bold = True
    run.font.name = "Arial"
    run.font.size = Pt(20)
    run.font.color.rgb = RGBColor(35, 35, 35)

    name.paragraph_format.space_after = Pt(5)

    contact = doc.add_paragraph()

    contact.alignment = WD_ALIGN_PARAGRAPH.CENTER

    contact_run = contact.add_run(
        " | ".join(get_contact_lines(resume))
    )

    contact_run.font.size = Pt(8)
    contact_run.font.color.rgb = RGBColor(70, 70, 70)

    contact.paragraph_format.space_after = Pt(8)

    # Header divider
    divider = doc.add_paragraph()

    divider.paragraph_format.space_after = Pt(5)

    # -------------------------------------------------
    # SECTION HEADING
    # -------------------------------------------------

    def add_heading(title):

        paragraph = doc.add_paragraph()

        paragraph.paragraph_format.space_before = Pt(9)
        paragraph.paragraph_format.space_after = Pt(4)

        run = paragraph.add_run(title.upper())

        run.bold = True
        run.font.name = "Arial"
        run.font.size = Pt(10.5)
        run.font.color.rgb = RGBColor(48, 36, 92)

        return paragraph

    # -------------------------------------------------
    # BODY TEXT
    # -------------------------------------------------

    def add_body(text):

        if not text:
            return

        paragraph = doc.add_paragraph()

        paragraph.paragraph_format.space_after = Pt(4)
        paragraph.paragraph_format.line_spacing = 1.05

        run = paragraph.add_run(get_text(text))

        run.font.name = "Arial"
        run.font.size = Pt(9)

    # -------------------------------------------------
    # BULLET POINTS
    # -------------------------------------------------

    def add_bullet(text):

        if not text:
            return

        paragraph = doc.add_paragraph(style="List Bullet")

        paragraph.paragraph_format.left_indent = Inches(0.18)
        paragraph.paragraph_format.space_after = Pt(2)

        run = paragraph.add_run(get_text(text))

        run.font.name = "Arial"
        run.font.size = Pt(9)

    # -------------------------------------------------
    # EXPERIENCE AND PROJECT ITEMS
    # -------------------------------------------------

    def add_items(content):

        if not content:
            return

        items = content if isinstance(content, list) else [content]

        for item in items:

            if isinstance(item, dict):

                title = get_item_title(item)

                if title:

                    paragraph = doc.add_paragraph()

                    paragraph.paragraph_format.space_before = Pt(5)
                    paragraph.paragraph_format.space_after = Pt(2)

                    run = paragraph.add_run(title)

                    run.bold = True
                    run.font.name = "Arial"
                    run.font.size = Pt(9.5)

                for key, value in get_item_details(item):

                    if not value:
                        continue

                    label = format_label(key)

                    # Descriptions and responsibilities
                    if key in [
                        "description",
                        "responsibilities",
                        "achievements",
                        "key_responsibilities",
                    ]:

                        values = (
                            value if isinstance(value, list)
                            else [value]
                        )

                        for entry in values:
                            add_bullet(entry)

                    else:

                        paragraph = doc.add_paragraph()

                        paragraph.paragraph_format.space_after = Pt(2)

                        run = paragraph.add_run(
                            f"{label}: "
                        )

                        run.bold = True

                        paragraph.add_run(get_text(value))

            else:

                add_bullet(item)

    # =================================================
    # PROFESSIONAL SUMMARY
    # =================================================

    summary = (
        resume.get("professional_summary")
        or resume.get("professionalSummary")
    )

    if summary:

        add_heading("Professional Summary")
        add_body(summary)

    # =================================================
    # EXPERIENCE
    # =================================================

    experience = (
        resume.get("internships")
        or resume.get("experience")
        or resume.get("work_experience")
    )

    if experience:

        add_heading("Experience")
        add_items(experience)

    # =================================================
    # TECHNICAL SKILLS
    # =================================================

    skills = (
        resume.get("technical_skills")
        or resume.get("technicalSkills")
        or resume.get("skills")
    )

    if skills:

        add_heading("Technical Skills")

        if isinstance(skills, list):

            if skills and isinstance(skills[0], dict):

                for category in skills:

                    category_name = category.get("category", "")

                    category_skills = get_text(
                        category.get("skills", "")
                    )

                    if not category_name or not category_skills:
                        continue

                    paragraph = doc.add_paragraph()

                    paragraph.paragraph_format.space_after = Pt(3)

                    run = paragraph.add_run(
                        f"{category_name}: "
                    )

                    run.bold = True

                    paragraph.add_run(category_skills)

            else:

                add_body(skills)

        elif isinstance(skills, dict):

            for category, values in skills.items():

                paragraph = doc.add_paragraph()

                run = paragraph.add_run(
                    f"{category}: "
                )

                run.bold = True

                paragraph.add_run(get_text(values))

        else:

            add_body(skills)

    # =================================================
    # PROJECTS
    # =================================================

    projects = resume.get("projects")

    if projects:

        add_heading("Projects")
        add_items(projects)

    # =================================================
    # EDUCATION
    # =================================================

    education = resume.get("education")

    if education:

        add_heading("Education")
        add_items(education)

    # =================================================
    # CERTIFICATIONS
    # =================================================

    certifications = resume.get("certifications")

    if certifications:

        add_heading("Certifications")
        add_items(certifications)

    # Save DOCX
    output = BytesIO()

    doc.save(output)

    output.seek(0)

    return output


# =====================================================
# PDF GENERATION
# =====================================================

def generate_pdf(resume):

    output = BytesIO()

    pdf = SimpleDocTemplate(

        output,

        pagesize=A4,

        rightMargin=45,
        leftMargin=45,

        topMargin=35,
        bottomMargin=35,

        title="Professional Resume",
    )

    styles = getSampleStyleSheet()

    # -------------------------------------------------
    # NAME STYLE
    # -------------------------------------------------

    name_style = ParagraphStyle(

        "ResumeName",

        parent=styles["Title"],

        fontName="Helvetica-Bold",

        fontSize=19,

        leading=23,

        alignment=TA_CENTER,

        textColor=colors.HexColor("#222222"),

        spaceAfter=5,
    )

    # -------------------------------------------------
    # CONTACT STYLE
    # -------------------------------------------------

    contact_style = ParagraphStyle(

        "Contact",

        parent=styles["Normal"],

        fontName="Helvetica",

        fontSize=8,

        leading=11,

        alignment=TA_CENTER,

        textColor=colors.HexColor("#444444"),

        spaceAfter=3,
    )

    # -------------------------------------------------
    # SECTION HEADING STYLE
    # -------------------------------------------------

    heading_style = ParagraphStyle(

        "SectionHeading",

        parent=styles["Heading2"],

        fontName="Helvetica-Bold",

        fontSize=10.5,

        leading=13,

        textColor=colors.HexColor("#30245c"),

        spaceBefore=9,

        spaceAfter=4,
    )

    # -------------------------------------------------
    # BODY STYLE
    # -------------------------------------------------

    body_style = ParagraphStyle(

        "ResumeBody",

        parent=styles["Normal"],

        fontName="Helvetica",

        fontSize=8.8,

        leading=11.5,

        alignment=TA_LEFT,

        textColor=colors.HexColor("#222222"),

        spaceAfter=4,
    )

    # -------------------------------------------------
    # BOLD ITEM TITLE STYLE
    # -------------------------------------------------

    item_title_style = ParagraphStyle(

        "ItemTitle",

        parent=body_style,

        fontName="Helvetica-Bold",

        fontSize=9.3,

        leading=12,

        spaceBefore=4,

        spaceAfter=2,
    )

    # -------------------------------------------------
    # BULLET STYLE
    # -------------------------------------------------

    bullet_style = ParagraphStyle(

        "Bullet",

        parent=body_style,

        leftIndent=12,

        firstLineIndent=-8,

        spaceAfter=2,
    )

    story = []

    # =================================================
    # HEADER
    # =================================================

    name = escape(
        get_text(resume.get("full_name", "Your Name"))
    )

    story.append(
        Paragraph(name, name_style)
    )

    contact = " | ".join(get_contact_lines(resume))

    if contact:

        story.append(
            Paragraph(
                escape(contact),
                contact_style
            )
        )

    story.append(Spacer(1, 5))

    story.append(
        HRFlowable(
            width="100%",
            thickness=1,
            color=colors.HexColor("#333333"),
        )
    )

    story.append(Spacer(1, 5))

    # -------------------------------------------------
    # SECTION FUNCTION
    # -------------------------------------------------

    def add_section(title, content):

        if not content:
            return

        section_header = [

            Paragraph(
                title.upper(),
                heading_style
            ),

            HRFlowable(
                width="100%",
                thickness=0.5,
                color=colors.HexColor("#777777"),
            ),

            Spacer(1, 4),
        ]

        story.extend(section_header)

        # ---------------------------------------------
        # Technical Skills
        # ---------------------------------------------

        if title == "Technical Skills":

            if isinstance(content, list):

                if content and isinstance(content[0], dict):

                    for category in content:

                        category_name = category.get(
                            "category", ""
                        )

                        category_skills = get_text(
                            category.get("skills", "")
                        )

                        if not category_name or not category_skills:
                            continue

                        text = (
                            f"<b>{escape(str(category_name))}:</b> "
                            f"{escape(category_skills)}"
                        )

                        story.append(
                            Paragraph(text, body_style)
                        )

                else:

                    story.append(
                        Paragraph(
                            escape(get_text(content)),
                            body_style
                        )
                    )

            elif isinstance(content, dict):

                for category, values in content.items():

                    text = (
                        f"<b>{escape(str(category))}:</b> "
                        f"{escape(get_text(values))}"
                    )

                    story.append(
                        Paragraph(text, body_style)
                    )

            else:

                story.append(
                    Paragraph(
                        escape(get_text(content)),
                        body_style
                    )
                )

            return

        # ---------------------------------------------
        # Other Sections
        # ---------------------------------------------

        items = (
            content if isinstance(content, list)
            else [content]
        )

        for item in items:

            if isinstance(item, dict):

                title_text = get_item_title(item)

                if title_text:

                    story.append(
                        Paragraph(
                            escape(title_text),
                            item_title_style
                        )
                    )

                for key, value in get_item_details(item):

                    if not value:
                        continue

                    if key in [
                        "description",
                        "responsibilities",
                        "achievements",
                        "key_responsibilities",
                    ]:

                        values = (
                            value if isinstance(value, list)
                            else [value]
                        )

                        for entry in values:

                            story.append(
                                Paragraph(
                                    f"&bull; {escape(get_text(entry))}",
                                    bullet_style
                                )
                            )

                    else:

                        label = escape(format_label(key))

                        text = (
                            f"<b>{label}:</b> "
                            f"{escape(get_text(value))}"
                        )

                        story.append(
                            Paragraph(
                                text,
                                body_style
                            )
                        )

            else:

                story.append(
                    Paragraph(
                        f"&bull; {escape(get_text(item))}",
                        bullet_style
                    )
                )

    # =================================================
    # RESUME SECTION ORDER
    # =================================================

    add_section(
        "Professional Summary",
        resume.get("professional_summary")
        or resume.get("professionalSummary")
    )

    add_section(
        "Experience",
        resume.get("internships")
        or resume.get("experience")
        or resume.get("work_experience")
    )

    add_section(
        "Technical Skills",
        resume.get("technical_skills")
        or resume.get("technicalSkills")
        or resume.get("skills")
    )

    add_section(
        "Projects",
        resume.get("projects")
    )

    add_section(
        "Education",
        resume.get("education")
    )

    add_section(
        "Certifications",
        resume.get("certifications")
    )

    # ATS keywords are intentionally excluded.

    pdf.build(story)

    output.seek(0)

    return output