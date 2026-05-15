import docx
from docx.shared import Inches, Pt
from docx.enum.text import WD_PARAGRAPH_ALIGNMENT

def create_brd(filename, project_title, objective, scope, features, user_roles, screenshots_needed):
    doc = docx.Document()
    
    # Title
    title = doc.add_heading(f'Business Requirement Document (BRD)\nProject: {project_title}', 0)
    title.alignment = WD_PARAGRAPH_ALIGNMENT.CENTER
    
    # Document Info
    doc.add_heading('1. Document Information', level=1)
    doc.add_paragraph('Date: 14th May 2026\nVersion: 1.0\nAuthor: Satyansh Kumar')
    
    # Project Objective
    doc.add_heading('2. Project Objective', level=1)
    doc.add_paragraph(objective)
    
    # Scope
    doc.add_heading('3. Project Scope', level=1)
    doc.add_paragraph(scope)
    
    # Key Features
    doc.add_heading('4. Key Features & Functional Requirements', level=1)
    for feature in features:
        doc.add_paragraph(feature, style='List Bullet')
        
    # User Roles
    doc.add_heading('5. User Roles & Permissions', level=1)
    for role in user_roles:
        doc.add_paragraph(role, style='List Bullet')
        
    # Output Screenshots Section
    doc.add_heading('6. Application Output Screenshots', level=1)
    doc.add_paragraph('Below are the screenshots depicting the output of the application:', style='Normal')
    
    for screenshot_label in screenshots_needed:
        p = doc.add_paragraph()
        run = p.add_run(f'\n\n[ SPACE FOR SCREENSHOT: {screenshot_label} ]\n\n')
        run.bold = True
        run.font.size = Pt(12)
        p.alignment = WD_PARAGRAPH_ALIGNMENT.CENTER
        
        # Add a border-like blank area or lines
        doc.add_paragraph('-----------------------------------------------------------------------------------------------------------------------------------------')
        for _ in range(5):
            doc.add_paragraph()
        doc.add_paragraph('-----------------------------------------------------------------------------------------------------------------------------------------')
        
    doc.save(filename)
    print(f'Saved {filename}')

if __name__ == "__main__":
    # 1. Fintech_day3project BRD
    create_brd(
        filename='Fintech_day3project_BRD.docx',
        project_title='Fintech Day 3 Project - Loan Default Prediction App',
        objective='To build and deploy a dynamic web application capable of predicting the Probability of Default (PD) for loan applicants in real-time, integrating a premium aesthetic user interface with predictive analytics.',
        scope='The project includes designing the frontend UI/UX using HTML/CSS/JS, building the dynamic forms to capture borrower details (Income, Loan Amount, Credit Score, Employment Length), and connecting this interface to a FastAPI backend for real-time model inference.',
        features=[
            'Interactive UI for capturing borrower financial details.',
            'Dynamic display of Probability of Default (PD) percentage and Expected Loss (EL).',
            'Risk assessment categorization (Low, Medium, High) with visual indicators.',
            'Responsive design with dark mode and premium aesthetics.',
            'Integration with RESTful API for real-time predictions.'
        ],
        user_roles=[
            'Applicant/User: Enters details to check loan eligibility and risk.',
            'System Administrator: Monitors prediction API uptime and system logs.'
        ],
        screenshots_needed=[
            'Website Output Screenshot: Loan Application Form UI',
            'Website Output Screenshot: Real-time Prediction Result (PD and EL)',
            'Website Output Screenshot: Risk Assessment Display'
        ]
    )

    # 2. HDFC Bank Use Case BRD
    create_brd(
        filename='HDFC_Bank_Use_Case_BRD.docx',
        project_title='HDFC Bank Use Case - ML Loan Prediction Pipeline',
        objective='To implement a robust and scalable backend pipeline utilizing LightGBM and FastAPI to serve real-time credit risk assessments tailored for HDFC Bank\'s institutional lending criteria.',
        scope='This project covers the development of the machine learning inference pipeline, data preprocessing mechanisms, model deployment via FastAPI, and the design of the Early Warning System (EWS) for institutional loan evaluation.',
        features=[
            'Data preprocessing pipeline for transforming raw borrower inputs.',
            'Ensemble machine learning inference using LightGBM for optimal accuracy.',
            'RESTful API endpoints for receiving prediction requests and serving responses.',
            'Early Warning System (EWS) logic for proactive risk mitigation.',
            'Scalable architecture suitable for concurrent banking requests.'
        ],
        user_roles=[
            'Loan Officer: Evaluates applicant risk utilizing the backend predictions.',
            'Data Scientist: Updates and maintains the LightGBM models.',
            'IT Administrator: Manages the FastAPI server and infrastructure.'
        ],
        screenshots_needed=[
            'Website Output Screenshot: FastAPI Swagger UI / Endpoints Documentation',
            'Website Output Screenshot: API Request and JSON Response Data',
            'Website Output Screenshot: Backend Processing Logs'
        ]
    )

    # 3. Fintechmodule_projects BRD
    create_brd(
        filename='Fintechmodule_projects_BRD.docx',
        project_title='Fintech Module Projects - Advanced Financial Suite',
        objective='To develop a comprehensive suite of advanced fintech modules, incorporating KYC facial verification, exploratory data analysis (EDA) dashboards, and sophisticated CyberNexus threat matrices.',
        scope='The scope encompasses multiple sub-modules: Facial KYC integration utilizing webcam capture, corporate-grade financial data visualization, and an automated KYC/AML compliance reporting tool with session-based CSV exports.',
        features=[
            'Facial KYC verification module with real-time image capture and processing.',
            'CyberNexus Financial Intelligence dashboard with 2D threat matrix heatmaps.',
            'Automated KYC/AML compliance reporting system with CSV export functionality.',
            'High-end corporate financial dashboard UI tailored for executive presentations.',
            'Integration of "Know Your Customer Before You Lend" methodologies into the credit scoring pipeline.'
        ],
        user_roles=[
            'Compliance Officer: Reviews KYC logs and AML reports.',
            'Executive/Stakeholder: Views the CyberNexus financial dashboard for strategic insights.',
            'Customer: Undergoes facial KYC verification during onboarding.'
        ],
        screenshots_needed=[
            'Website Output Screenshot: Facial KYC Verification Interface',
            'Website Output Screenshot: CyberNexus Threat Matrix Heatmap',
            'Website Output Screenshot: Automated KYC/AML Compliance Export Dashboard'
        ]
    )
