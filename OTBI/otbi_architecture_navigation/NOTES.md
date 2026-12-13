# OTBI Architecture, Subject Areas & Navigation - Notes

## 1. OTBI Overview & Key Features
- **What Is OTBI?**: **Oracle Transactional Business Intelligence** — real-time, self-service operational reporting built directly into Oracle Fusion Cloud Applications (ERP/Financials, HCM, SCM, CX), powered by Oracle BI Enterprise Edition (OBIEE) / Analytics.
- **4 Core Features**:
  1. **Self-service ad-hoc analysis**: Drag-and-drop columns with **zero SQL required**.
  2. **Access real-time data**: Queries **live Fusion transactional data** immediately (no ETL batch lag or external warehouse required).
  3. **Value-added & cross-functional content**: Ships with pre-built subject areas, pre-seeded analyses/dashboards, and **cross-subject area** reporting across modules.
  4. **Customizable**: Easily add formulas, filters, prompts, custom visualizations, and save custom copies safely in `/Shared Folders/Custom/`.
- **OTBI vs. BI Publisher (BIP) vs. FRS (Exam Distinction)**:
  | Tool | Data Engine | Best For |
  | :--- | :--- | :--- |
  | **OTBI** | Pre-built **Subject Areas** (ADF View Objects -> Logical SQL) | **Real-time ad-hoc operational analysis**, interactive dashboards, KPIs, drill-downs |
  | **BI Publisher (BIP)** | Raw **SQL Queries** (`Data Models`) | **Pixel-perfect formatted documents** (invoices, checks, POs), EFT eText, high-volume bursting |
  | **FRS / Smart View** | **GL Essbase Balances Cubes** | **Multi-dimensional financial statements** (Balance Sheet, P&L) & Excel ad-hoc cube slicing |

## 2. OTBI Architecture & Security Layer
- **4-Layer Request Flow**:
  1. **Presentation Services (Web UI / Catalog)**: Browser interface (`/analytics`), renders Analyses, Prompts, Dashboards, Views, and holds the Web Catalog.
  2. **Oracle BI Server (RPD Semantic Layer)**: Translates drag-and-drop Subject Area selections into **Logical SQL**, applies semantic joins/aggregations/hierarchies, then generates optimized physical queries.
  3. **ADF Business Components / View Objects (VO Layer)**: Fusion's pre-built security-aware data access layer (`PVOs`).
  4. **Fusion Transactional Database**: Live Oracle DB tables queried in real time.
- **Native Fusion Security (RBAC)**:
  - OTBI automatically enforces **Functional Security** (which Subject Areas you can see) and **Data Security** (row-level security via Fusion Roles & Data Access Sets — e.g., managers see only their BU/employees).
  - **Catalog Security**: Object/folder access is controlled via **Permissions** (`Read` = view, `Run` = execute without editing definition, `Write` = edit, `Delete`, `Full Control` = full edit + delete + manage permissions).

## 3. Subject Areas, Dimensions, Facts & Cross-Subject Area Joins
- **Subject Area**: A pre-packaged, business-process-aligned logical star schema (e.g., *Payables Invoices - Transactions Real Time*, *Workforce Management - Worker Assignment Real Time*).
- **Inside a Subject Area (3 Column Types)**:
  1. **Attribute Columns** *(Descriptive text/dates/IDs, e.g. `Supplier Name`, `Department` — Blue/Folder items inside **Dimension** folders)*.
  2. **Hierarchical Columns** *(Tree members with expand/collapse drill levels, e.g. `Time`, `Organization Tree`, `Account Hierarchy`)*.
  3. **Measure / Fact Columns** *(Aggregatable numeric metrics, e.g. `Invoice Amount`, `Headcount` — Yellow/Ruler icon inside **Fact** folders)*.
- **Cross-Subject Area Queries (Multiple Subject Areas in One Analysis)**:
  - Add related Subject Areas in Criteria via **`Add/Remove Subject Areas`** (overlapping **Common / Conformed Dimensions** like `Time`, `Business Unit`, or `Worker` let you combine metrics from two modules).
  - **The Unrelated-Dimension Null/Error Trap (`ENABLE_DIMENSIONALITY`)**: Combining facts with non-conformed dimensions can drop rows or error; fix it on the **Advanced** tab by checking **"Show Total value for all measures on unrelated dimensions"** (adds `SET VARIABLE ENABLE_DIMENSIONALITY = 1;` to Logical SQL).
  - **Metric Rule**: At least **one Measure/Fact column** from each included Subject Area is required so BI Server binds the fact tables properly!

## 4. Analysis Lifecycle, Catalog Window & Editor Tabs
- **Catalog Window**: Found via **Tools -> Reports and Analytics -> Browse Catalog** (`/analytics`).
  - **My Folders**: Private personal workspace.
  - **Shared Folders**: Team/org workspace (`/Shared Folders/Custom/` for custom content; **never edit seeded Oracle folders directly**).
  - **Archive / Unarchive**: Exports/imports portable `.catalog` archive files between pods (`DEV -> TEST -> PROD`).
- **4 Tabs Inside the Analysis Editor**:
  | Tab | What You Do Here |
  | :--- | :--- |
  | **Criteria** | Pick **Subject Area(s)**, add/reorder columns, set **Column Properties**, **Edit Formula**, sorting, and **Filters** (pre-aggregation) |
  | **Results** | Preview output in **Compound Layout**, add/remove **Views** (Tables, Pivots, Charts), configure **Selection Steps**, and link **Master-Detail** views |
  | **Prompts** | Build **Inline / Analysis Prompts** (Column, Variable, or Image Prompts) scoped specifically to that Analysis |
  | **Advanced** | Inspect/edit **Logical SQL** & **XML**, inject **Prefix** variables (`SET VARIABLE ENABLE_DIMENSIONALITY=1;`), and **Bypass Oracle BI Presentation Services Cache** |
- **BI Composer vs. Analysis Editor (Answers)**: **BI Composer** is a simplified step-by-step guided wizard for quick tables/graphs; the full **Analysis Editor** is required for complex formulas, Selection Steps, Master-Detail, Variables, and Advanced Logical SQL.
