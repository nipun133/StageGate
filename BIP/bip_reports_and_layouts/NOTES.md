# Creating Reports, Layouts & Properties - Notes

## 1. Creating a Report (.xdo) & Linking a Data Model
- **How to Create a Report**:
  - From BI Catalog: **+ Create -> Report** (or click **Create Report** at the top-right inside a saved Data Model!).
  - **Wizard (`Guide Me`) vs. Manual Link**: Step through the wizard, OR cancel the wizard -> click the magnifying glass next to **Data Model** -> pick your `.xdm` Data Model -> add/upload Layout(s) -> Save as `.xdo` inside `/Shared Folders/Custom/...`.
- **1-to-Many Architecture (MCQ)**:
  - **One Data Model (`.xdm`)** can feed **many Reports (`.xdo`)**.
  - **One Report (`.xdo`)** can contain **multiple Layouts** inside it (e.g., a PDF invoice layout AND an Excel summary layout sharing the exact same Data Model!).

## 2. Layout Template Types (RTF, eText, Excel & .xpt)
- **4 Core BI Publisher Layout Types (High-Yield MCQ)**:
  | Layout Type | How It Is Built | Best Use Case & Exam Traps |
  | :--- | :--- | :--- |
  | **RTF Template (`.rtf`)** | Built offline in **Microsoft Word** via **Oracle BI Publisher Desktop Add-in** | **Most popular in Fusion!** Pixel-perfect PDFs, Invoices, POs, Checks, Offer Letters. Uses XML tags like `<?for-each:G_1?>`, `<?EMP_NAME?>`, `<?if:SALARY>5000?>...<?end if?>` |
  | **eText Template (`.rtf`)** | Built as a structured table in Word with **`DEFINE` / `<NEW RECORD>`** commands | **Bank EFT / ACH / SEPA payments & EDI flat files!** Generates fixed-position (`POSITION`, `LENGTH`) or delimited plain-text `.txt`/`.csv` files (never used for visual PDFs!) |
  | **Excel Template (`.xls`/`.xlsx`)** | Built in Microsoft Excel using **`XDO_`** named cells + hidden **`XDO_METADATA`** sheet | Native multi-sheet spreadsheets (`XDO_SHEET_?`), real Excel formulas (`SUM`), and large flat exports |
  | **BI Publisher Layout (`.xpt`)** | Built online directly inside the **browser Layout Editor** | Quick drag-and-drop charts, pivots, tables; **only layout supporting `Interactive` View Mode!** |
- **Sample Data Requirement**: Both the online `.xpt` Layout Editor and offline RTF testing (via **Export XML** from the Data Model) require **Sample Data** to be saved on the Data Model first.

## 3. Output Formats, View Modes & Report Properties
- **Supported Output Formats**: **PDF**, **HTML**, **RTF**, **Excel (`.xlsx`)**, **PowerPoint (`.pptx`)**, **CSV**, **Data (XML)** (`Interactive` mode works with `.xpt` layouts).
- **Critical Report Properties (Top-Right `Properties` Link)**:
  - **Auto Run** *(Checked by default)*: Immediately runs the SQL query when a user opens the report. **Uncheck Auto Run** for heavy reports so users pick Parameters first and then click **Apply**!
  - **Enable Bursting**: **Mandatory ON** to execute the Data Model's Bursting definition during scheduled runs.
  - **Show Parameter Bar / Location**: Controls parameter prompt bar visibility (`Horizontal` / `Vertical`).
  - **Default Layout & Output Formats**: Sets default landing layout/format and lets you disable unwanted formats (e.g., hide CSV on an invoice).
