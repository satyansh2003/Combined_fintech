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
    # Day 4 BRD
    create_brd(
        filename='Day4project/Day4_Risk_AML_Sentiment_BRD.docx',
        project_title='Day 4 Project - Risk Dashboard, AML & Sentiment Intelligence',
        objective='To develop a comprehensive Risk Intelligence Dashboard that integrates Anti-Money Laundering (AML) monitoring, market sentiment analysis, and overall financial risk visualization to enable users to comply, monitor, and stay ahead of the market.',
        scope='The project includes creating a FastAPI backend to serve dynamic risk, AML, and NLP sentiment data, and building a responsive frontend dashboard. The dashboard features real-time active alerts, 7-day sentiment trend charts, and an AML activities table with risk assessments.',
        features=[
            'Real-time AML Alerts Manager for flagged transactions.',
            'Sentiment AI Hub providing NLP analysis of market sentiment.',
            'Interactive KPI tracking (Active Alerts, Risk Score, AML Flags).',
            'Live Trend Charts visualizing positive, negative, and neutral market conditions.',
            'RESTful backend architecture for robust data generation and serving.'
        ],
        user_roles=[
            'Compliance Officer / Sys Admin: Monitors AML alerts and manages system settings.',
            'Risk Analyst: Tracks market sentiment and overall risk scores.',
            'Executive: Reviews top-level compliance and risk KPIs.'
        ],
        screenshots_needed=[
            'Website Output Screenshot: Master Risk Dashboard Overview',
            'Website Output Screenshot: AML Alerts Manager View',
            'Website Output Screenshot: Sentiment AI NLP Analysis View'
        ]
    )

    # Day 5 BRD
    create_brd(
        filename='Day5project/Day5_InsurTech_Analytics_BRD.docx',
        project_title='Day 5 Project - InsurTech Analytics, Integration & Final Pitch',
        objective='To build an Enterprise Risk Platform (Aegis Risk OS) focused on price risk analytics, data integration health, and generating high-level strategic board presentations for InsurTech executives.',
        scope='The scope covers building a premium UI with a sidebar navigation system integrating Price Risk Intelligence, an Integration Hub for API health, and an Executive Board Summary presentation mode. A FastAPI backend provides the mock data feeds simulating complex insurance pipelines.',
        features=[
            'Price Risk Intelligence dashboard with Loss Ratio Trends and Premium vs Expected Loss analysis.',
            'Integration Hub tracking system health, API latencies, and active data pipelines.',
            'Executive Board Summary mode for generating strategic presentation reports.',
            'AI Predictive Insights for commercial auto and property risk surges.',
            'High-end "dark theme" executive interface utilizing Chart.js.'
        ],
        user_roles=[
            'Chief Risk Officer (CRO): Analyzes portfolio risk distribution and loss ratios.',
            'Data Engineer: Monitors the Integration Hub for pipeline latency and failures.',
            'Board Member: Reviews the final executive summary and ROI metrics.'
        ],
        screenshots_needed=[
            'Website Output Screenshot: Price Risk Analytics Dashboard',
            'Website Output Screenshot: Integration Hub Data Pipeline Monitor',
            'Website Output Screenshot: Executive Board Summary Presentation'
        ]
    )
