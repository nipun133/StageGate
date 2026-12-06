# Data Model: Data Sets, Links & Sample XML - Notes

## 1. Data Model Overview & Data Sources
- **What is a Data Model (`.xdm`)?**: The backend data engine of a BI Publisher report. It defines *where* to fetch data, *how* to structure the XML hierarchy, and what inputs (**Parameters / LOVs**) or automation (**Triggers / Bursting**) run with it.
- **6 Sections Visible Inside the Data Model Editor (Left Pane)**:
  1. **Data Sets**: SQL queries or external sources returning raw columns/rows.
  2. **Event Triggers**: PL/SQL functions run `Before Data`, `After Data`, or on `Schedule`.
  3. **Flexfields**: Pulls dynamic Oracle Key/Descriptive Flexfield segments.
  4. **List of Values (LOVs)**: Reusable dropdown/menu value lists for parameters.
  5. **Parameters**: Runtime user filters (`:p_name`) passed into queries.
  6. **Bursting**: Splits one output XML into individual documents and delivers each to separate recipients.
- **Fusion Data Sources (Database Connections)**:
  - **`ApplicationDB_FSCM`**: Financials, Procurement, Projects, & Supply Chain tables.
  - **`ApplicationDB_HCM`**: Human Capital Management (HR / Payroll / Absence) tables.
  - **`ApplicationDB_CRM`**: Sales / CX / Customer Engagement tables.
  - **`ORACLE_BI_EE`**: OTBI Subject Area logical SQL queries.

## 2. Creating SQL Query Data Sets & Query Builder
- **Supported Data Set Types**: While BI Publisher supports `SQL Query`, `XML File`, `Web Service`, `HTTP`, `LDAP`, and `Oracle BI Analysis`, **SQL Query** is the primary source used in Fusion BIP.
- **SQL Query Types**:
  - **Standard SQL**: Normal `SELECT ... FROM ...` query (must start with `SELECT` or `WITH`).
  - **Procedure Call**: Calls a stored PL/SQL procedure returning a `REF CURSOR`.
  - **Non-Standard SQL**: Allows special database-specific syntax when Standard SQL parser rejects valid SQL.
- **Query Builder**: Visual drag-and-drop tool inside the SQL Data Set dialog that lets you pick tables, drag joins between columns, add conditions, and auto-generate SQL without typing table names from memory.
- **Column Alias Rule**: Every expression (`SUM(amount)`, `COUNT(*)`, `TO_CHAR(...)`) **should have a clean alias** (`AS total_amt`). BI Publisher converts column aliases directly into XML tag names (`<TOTAL_AMT>`) used by your report layout!

## 3. Parent-Child Data Sets, Group Links & Properties
- **Multiple Data Sets & Parent-Child Linking**:
  - When a report needs a nested hierarchy (e.g., **Department** header rows containing **Employees** underneath each department), you can create two SQL Data Sets (`G_DEPT` and `G_EMP`).
  - Click the gear/arrow on a key column (`DEPARTMENT_ID`) in the **Diagram** view and drag a **Create Link** to the matching column in the child Data Set—forming a nested parent-child XML structure!
- **Group & Element Properties**:
  - You can rename the Group (`G_1` -> `G_DEPT`), add **Group Filters**, set **XML Tag Name** vs **Display Name**, and control **Value If Null** (e.g., display `'0'` or blank when a numeric XML element is `NULL`).
- **Summary Column & Global-Level Functions (Diagram View)**:
  - **Summary Column (Group-Level)**: Computes **`Sum`, `Average`, `Count`, `Minimum`, `Maximum`, `First`, or `Last`** on a child element *per group* (e.g., total salary inside `G_DEPT`) without needing `GROUP BY` in SQL—keeping all detail rows + subtotals in XML.
  - **Global-Level Functions**: Computes a **grand total** across the entire Data Model.

## 4. Viewing Data & Mandatory "Save As Sample Data" Rule
- **Testing via the `Data` Tab**:
  - Click **Data** -> pick **Rows** to preview (`5`, `10`, `50`, `100`, `200` — default is `5` rows!) -> click **View**.
  - **View Formats**:
    - **Tree View**: Visual expandable hierarchy showing raw `<XML>` structure.
    - **Table View**: Spreadsheet-like preview to quickly verify rows/columns visually.
- **Save As Sample Data (CRITICAL EXAM RULE)**:
  - Clicking **Save As Sample Data** saves the preview XML output directly inside the `.xdm` Data Model file.
  - **Why It Matters**: Both **Create Report (Layout Editor)** and **Export XML** (for MS Word RTF template testing) rely on this saved Sample Data! Without Sample Data saved, the online Layout Editor (`.xpt`) cannot display fields or preview your design.
