# Scheduling Reports & ESS Scheduled Jobs - Notes

## 1. Scheduling Reports in BI Publisher (Reports & Analytics Scheduler)
- **How to Schedule Directly in BIP**: Locate your Report (`.xdo`) in BI Catalog -> click **More -> Schedule**.
- **The 5 Tabs Inside BIP's Schedule Screen**:
  1. **General**: Enter or choose values for all Report Parameters.
  2. **Output**:
     - Set Output Name, Layout, and Format (`PDF`, `Excel`, `CSV`, etc.).
     - Choose **Destination**: **Email**, **FTP / SFTP**, **Printer**, **Content Server (WCC)**, or **Fax**.
     - *Bursting Toggle*: Check **"Use Bursting Definition to Determine Output & Delivery Destination"** when the report uses Bursting!
  3. **Schedule**: Pick Frequency (**Once**, **Hourly/Minute**, **Daily**, **Weekly**, **Monthly**, **Specific Dates**), Start/End dates, plus optional **Schedule Trigger** (skips run if trigger returns `FALSE`).
  4. **Notification**: Send status emails to specified addresses when the job **Completes**, **Fails**, **Skips**, or **Completes with Warning**.
  5. **Diagnostic**: Turn on XML/SQL diagnostic logging when debugging failed jobs.
- **Checking Scheduled Runs**: Click **More -> History** (or top menu **Open -> Report Job History**) to view status (`Success`, `Failed`, `Paused`), error logs, or download generated files.

## 2. What is an ESS Job & Why Register BIP Reports There?
- **What is ESS?**: **Enterprise Scheduler Service**—Oracle Fusion's central background job engine accessed by end-users at **Navigator -> Tools -> Scheduled Processes**.
- **Why Register a BIP Report as an ESS Job (Instead of Only BIP Scheduler)?**:
  - End users run everything from one familiar Fusion screen (**Scheduled Processes**), without ever needing to browse `/xmlpserver`!
  - Works seamlessly inside **ESS Job Sets** (chaining multiple processes/reports together in sequence or parallel).
  - Integrates directly with Fusion Roles & Privileges (`Privilege` / Security) and logs output right inside Scheduled Processes.

## 3. Registering & Running a BIP Report as an ESS Job (High-Yield MCQ Flow)
- **Where to Register**: **Setup and Maintenance** -> search task **`Manage Enterprise Scheduler Job Definitions and Job Sets`** (pick the task matching your module: Financials/SCM, HCM, or CRM).
- **Mandatory Fields When Defining the ESS Job (`+ Create`)**:
  | Field | Exact Value / Rule (MCQ Classic) |
  | :--- | :--- |
  | **Display Name** | User-friendly name shown in **Scheduled Processes** |
  | **Name** | Unique technical internal code (no spaces, e.g. `CUST_INV_RPT`) |
  | **Path** | Logical ESS folder path (e.g., `/financials/custom/`) |
  | **Job Application Name** | Matches module (`FscmEss` for Financials/SCM, `EarHcmEss` for HCM, `CrmEss` for CRM) |
  | **Job Type** | Strictly **`BIPJobType`**! |
  | **Report ID** | Exact BI Catalog path **including `.xdo`** (e.g., `/Custom/Financials/InvoiceReport.xdo`) |
  | **Default Output Format** | Default file type (`PDF`, `Excel`, `HTML`, `CSV`, etc.) |
  | **Enable submission from Scheduled Processes** | Must be **checked** so users can search & run it! |
- **Parameters Tab (CRITICAL ORDER TRAP)**:
  - Parameters created in the ESS Job Definition **MUST match the Data Model parameter order (1st, 2nd, 3rd...)** and data types—mismatching parameter order or omitting required parameters breaks execution!
  - **List of Values in ESS**: ESS parameters use **ESS List of Values Sources** (or View Objects / lookups), separate from the Data Model's BIP LOVs.
- **Running It**: Go to **Navigator -> Tools -> Scheduled Processes -> Schedule New Process** -> search the **Display Name** -> enter parameters -> **Submit** -> refresh until Status = **Succeeded** -> click **Republish / Output** to view PDF/Excel!
