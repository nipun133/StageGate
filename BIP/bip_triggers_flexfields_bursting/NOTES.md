# Data Model: Event Triggers, Flexfields & Bursting - Notes

## 1. Event Triggers (Before Data, After Data & Schedule)
- **What Are Event Triggers?**: Special hooks inside the Data Model that automatically run a stored PL/SQL function at specific moments during report execution.
- **3 Event Trigger Types (MCQ)**:
  1. **`Before Data`**: Runs **before** the SQL Data Sets execute (e.g., check preconditions, validate date range, populate a temporary/staging table).
  2. **`After Data`**: Runs **after** XML data is pulled from SQL, right before formatting the layout (e.g., write an audit record, clean up staging rows).
  3. **`Schedule`**: Used on scheduled jobs—decides whether a scheduled run should **actually execute** (`TRUE`) or **skip** (`FALSE`) when no qualifying rows exist!
- **Two Classic Trigger Rules**:
  - Must call a **PL/SQL Package Function that returns `BOOLEAN`** (`TRUE` = proceed, `FALSE` = stop/skip).
  - Runs against an Oracle Database data source where the PL/SQL package is compiled (not written inline as raw PL/SQL blocks inside Fusion SaaS where DB package creation is restricted).

## 2. Flexfields (Key & Descriptive Flexfields)
- **What is the Flexfields Section in Data Models?**: Built-in helper in the Data Model left pane used to extract dynamic Oracle **Key Flexfield (KFF)** segments (like Accounting / GL Code Combination segments) or **Descriptive Flexfields** without hardcoding `SEGMENT1..SEGMENT30` columns manually in SQL.
- **How It Works**: You add a Flexfield entry specifying Type (e.g., `Key Flexfield`), Application Short Name, Flexfield Code (`GL#`), and reference it in your SQL query using lexical placeholders (`&FLEX_SELECT`).

## 3. Bursting (Split & Deliver to Multiple Recipients in One Run)
- **What is Bursting?**: Takes **one single report execution**, **splits** the XML data by a key (like Customer ID, Invoice ID, or Employee ID), applies a layout template + output format to each slice, and **automatically delivers** each slice individually (Email, FTP, Content Server, Printer)!
- **Real Example**: Run *1* Monthly Payslip job for 500 employees -> Bursting splits it into **500 individual PDFs** and emails each employee *only their own payslip*!
- **Critical Bursting Setup Properties**:
  - **Split By**: The XML element path where BIP breaks one big XML into separate documents (e.g., `/DATA_DS/G_1/EMPLOYEE_ID`).
  - **Deliver By**: The XML element path used to match each split document to its delivery row (usually same key: `/DATA_DS/G_1/EMPLOYEE_ID`).
  - **SQL Query (Delivery Query)**: Selects fixed mandatory alias names telling BIP *how & where* to send each slice:
    | Fixed Alias | Meaning / Expected Value |
    | :--- | :--- |
    | **`KEY`** | Must **exactly match** the `Deliver By` element value (links data slice to recipient!) |
    | **`TEMPLATE`** | Name of the Report Layout template to apply (e.g., `'PayslipLayout'`) |
    | **`LOCALE`** | Language/region code (e.g., `'en-US'`) |
    | **`OUTPUT_FORMAT`** | Output file format (`'PDF'`, `'HTML'`, `'XLSX'`, `'CSV'`, `'RTF'`) |
    | **`DEL_CHANNEL`** | Delivery channel (`'EMAIL'`, `'FTP'`, `'PRINT'`, `'WCC'`, `'FILE'`) |
    | **`OUTPUT_NAME`** | Custom output/attachment filename (optional) |
    | **`PARAMETER1` .. `PARAMETER10`** | Channel details — for **`EMAIL`**: `PARAMETER1` = To email, `2` = CC, `3` = From, `4` = Subject, `5` = Body text, `6` = `'true'` (attach output!) |
- **The #1 Bursting Exam Trap (`Enable Bursting`)**:
  - Defining Bursting in the **Data Model** is only half the setup!
  - Bursting **will NEVER run** unless you also open the **Report -> Properties -> Enable Bursting** checkbox (and when scheduling, check *"Use Bursting Definition to Determine Output & Delivery Destination"*!).
