# ERP Basics — 5-Minute Exam Cheat Sheet

## 1. Core Definition, Extended Enterprise & BI
- **ERP Breakdown**: **Enterprise** (economic unit) + **Resource** (money, material, staff, assets) + **Planning** (goals, policies, procedures).
- **What ERP Does**: Real-time business-process management using **integrated modules** sharing **one central relational database**—eliminating **functional silos** and manual re-entry.
- **Extended Enterprise**: ERP modules that support a business's **external operations** (customers, suppliers, partners) and extend core ERP performance.
- **ERP vs. BI (Business Intelligence)**: **ERP** organizes and stores transactional data; **BI** mines that ERP data and presents usable visuals/reports (BI needs ERP to function fully).
- **Integration Challenges**: Data Silos, Slow Manual Processes, Lack of Real-Time/Accurate Data, Inability to achieve Strategic Customer Experience.

## 2. Evolution of ERP (Timeline MCQs)
| Decade | Milestone |
| :--- | :--- |
| **1960s** | Basic **MRP** *(Material Requirement Planning)* introduced |
| **1970s** | First commercial MRP software providers appeared |
| **1980s** | **MRP II** (advanced manufacturing capabilities) |
| **1990s** | **ERP** born — inter-functional integration (accounting, logistics, inventory) |
| **2000s** | Extended add-ons (**SCM, CRM *(Customer Relationship Management)*, BI, Advanced Reporting**) |
| **2010s** | Real-time processing + **Machine Learning & IoT** |
| **2015s** | **Artificial Intelligence (AI)** mixed into ERP |
| **2020s** | **Cloud ERP**, built-in intelligence, integrated security, mobile-friendly, modular |

## 3. Core Modules & Oracle Cloud Process Flows
- **Core ERP Modules**: Finance, Sales, Purchase, HRMS, CRM *(Customer Relationship Management)*, Inventory Management, Warehouse Management, e-Commerce.
- **Key Module Groupings (MCQ Traps)**:
  - **SCM (Supply Chain Management)**: Product Mgmt, Order Mgmt, **Inventory**, Manufacturing, Maintenance.
  - **GRC (Governance, Risk & Compliance)**: **Financial Compliance**, Issue & Risk Manager, Access/Transaction/Configuration Controls.
  - **EPM (Enterprise Performance Management)**: Reconciliation, Planning & Budgeting, Profitability Analysis.
  - **HCM**: Global HR, Workforce Lifecycle, Recruitment, Payroll, Talent Mgmt, Compensation, Benefits.
- **Oracle Cloud Financials — 4 Process Areas**:
  1. **Order to Cash (O2C)**: Receivables, Cash Management
  2. **Procure to Pay (P2P)**: Payables, Payments (+ Project Management)
  3. **Projects to Close**: Project Costing, Project Billing
  4. **Record to Report (R2R)**: Fixed Assets, General Ledger, Accounting Hub, Sub Ledger Accounting (SLA)
- **Financials Data Flow**:
  | Step | Source | ESS Job / Process | Destination |
  | :--- | :--- | :--- | :--- |
  | **1** | Subledgers (`AP, AR, PO, FA`) → `SLA` | **Create Accounting** | `GL Interface` |
  | **2** | `GL Interface` | **Journal Import (JI)** | `GL Journals` |
  | **3** | `GL Journals` | **Posting** | `GL_BALANCES` & `Essbase` |
  | **4** | `GL_BALANCES` & `Essbase` | **Info Delivery** | `SmartView (Excel)`, `GAM Dashboard`, `Inquiry & Reporting`, `FR` |

## 4. Implementation Approaches, Life Cycle & Challenges
- **ERP Life Cycle**: `Initial Planning` -> `Planning` -> `Requirements` -> `Analysis & Design` -> `Implementation` -> `Test` -> `Deployment` -> `Evaluation`.
- **Implementation Models Comparison**:
  | Model | Quality Control & Testing | Risk Management | Feedback / Retrospection |
  | :--- | :--- | :--- | :--- |
  | **Waterfall** | At the **last phase** of project (`Analysis > Design > Code > Test`) | **No risk identification**; firefighting during testing | At the **end of project** |
  | **Iterative (Hybrid)** | Early detection/fixing in each iteration + regression testing | Risk ID & mitigation in dev/test of each iteration | At end of each iteration |
  | **Agile** | **Early detection & fixing in every sprint followed by stabilization** | Early ID & mitigation in **every sprint** | After every sprint (**retrospection meeting**) |
  | **Spiral Model** *(Baseline Exam)* | Iterative cycles with prototyping | **Primary focus = Risk Management** | Evaluated each spiral loop |
- **Top ERP Challenges**: Inadequate requirements (wrong package, **unnecessary customization**), Resistance to change, Lack of top management support / org readiness, Inadequate training, Unrealistic expectations (**underestimated cost & time**, **overestimated ROI**).

## 5. Project Roles & Technical Consultant Deliverables
- **Steering Committee**: Project Sponsor(s), Engagement Partner, Business Transformation Lead, Program/Project Managers.
- **Client vs. Vendor Roles**:
  - **Project Sponsor**: Key decision maker; approves budget, time, resources.
  - **SMEs / Key Users**: Domain experts; define business requirements and validate data.
  - **Change Management Team**: Handles stakeholder communication, eliminates fear/doubts, prepares users.
- **Technical Consultant Deliverables Across Phases (4-Step Story)**:
  | Phase | Mental Hook | What You Actually Do (With Full Forms) |
  | :--- | :--- | :--- |
  | **1. Design** | **Plan what to build** | • Identify **RICEW** (**R**eports, **I**nterfaces, **C**onversions, **E**xtensions, **W**orkflows) & track in **RICEW Tracker**<br>• Build **Technical POCs** *(Proof of Concepts)*<br>• Update **RTM** *(Requirement Traceability Matrix)* |
  | **2. Configure / Build** | **Code it & move to TEST** | • Write **Technical Specs** from **FSD** *(Functional Specification Document)*<br>• **Dev Build** in DEV<br>• Run **Unit Testing & FUT** *(Functional Unit Testing)*<br>• Prepare **Migration Checklist** & **migrate custom objects to TEST** |
  | **3. Test** | **Fix bugs** | • Fix defects found during **SIT** *(System Integration Testing)* & **UAT** *(User Acceptance Testing)* |
  | **4. Deploy** | **Go live & babysit** | • **Migrate to Production**<br>• **Cutover Plan / Execution** *(go-live switchover)*<br>• **Hypercare** *(post go-live support)* |
- **Phase Trap Cheatsheet**: Tech Spec from **FSD** → **Build** | **FUT** → **Build** | **SIT & UAT fixes** → **Test** | **Cutover & Hypercare** → **Deploy**.

## 6. ERP Vendors (SAP, Oracle, Microsoft, Workday)
- **SAP**: Founded in **1972** by **5 former IBM engineers**; **#1 Tier-I** ERP market leader (>30,000 relational tables; criticized for complexity for small/medium firms); offerings include **RISE with SAP** & **Business Technology Platform (BTP)**.
- **Oracle**: **#2 Tier-I** ERP; originally the DB for SAP since late '70s; first ERP (**Oracle Financials**) released in **1989**; major ERP competitor post-**2004**.
- **Microsoft Dynamics**: Focused on **Tier-II** clients; known for **great ease of use**.
- **Workday**: Cloud-native ERP; products include **Workday Financial Mgmt**, **Workday HCM**, **Workday Adaptive Planning**, **Workday Peakon Employee Voice**, **Workday Strategic Sourcing**, and Professional Services Automation.

## 7. PDF Knowledge Checks (Quick Self-Test)
1. **When did basic MRP get introduced?** -> **1960s**
2. **Which is NOT an advantage of ERP?** -> **Helps in creating walls and barriers within a company** *(ERP breaks down walls!)*
3. **Inventory is part of which business process?** -> **Supply Chain Management (SCM)**
4. **Which approach has early detection & fixing in each sprint followed by stabilization?** -> **Agile**
5. **Five former _____ engineers founded SAP in 1972.** -> **IBM**
6. **Financial Compliance is part of which Oracle Cloud offering?** -> **Governance, Risk, and Compliance (GRC)**
