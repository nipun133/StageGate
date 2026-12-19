# Financial Reporting Studio (FRS) — 5-Min Cheat Sheet

## 1. FRS Overview, Functionality & Essbase Cube
- **What Is FRS?**: **Financial Reporting Studio** *(now **Financial Reporting Web Studio**)* — Oracle Fusion Cloud tool for building **boardroom-ready, multi-dimensional financial statements** (Balance Sheet, Income Statement / P&L, Cash Flow).
- **Key Functionality**:
  - Connects directly to **GL Essbase Balances Cubes** (pre-aggregated OLAP balances — **no SQL required**, instant roll-ups/drill-downs).
  - Supports **real-time GL balances** updated automatically when journals are **Posted**.
  - Drag-and-drop **grids, formulas, charts, text boxes, images**, conditional formatting, and scheduled distribution (**Books & Batches**).
- **What Financial Reporting Center Comprises (Exact Slide List)**:
  1. **Financial Reporting Web Studio**
  2. **Account Groups**
  3. **Smart View**
  4. **Sunburst**
  5. **Oracle Transactional Business Intelligence (Analysis and Dashboards)**
  6. **Oracle Business Intelligence Publisher**
  7. **Business Intelligence Mobile Apps**
- **Essbase Cube (Core Data Source)**:
  - **Multidimensional OLAP cube** automatically created per **Chart of Accounts (COA)** in Oracle Fusion GL.
  - Dimensions correspond to COA segments (**Entity, Account, Cost Center, Product, Intercompany**) + **Ledger, Currency, Accounting Period, Scenario (`Actual`/`Budget`), Balance Amount**.
  - **Hierarchy Roll-ups**: Instant parent-level totals (e.g., Total Assets, Total Expenses) without writing complex SQL joins.
- **FRS vs. OTBI vs. BI Publisher (Classic Exam Trap)**:
  | Tool | Data Source | Best For |
  | :--- | :--- | :--- |
  | **FRS / Web Studio** | **GL Essbase Cubes** | Formatted **financial statements** (Balance Sheet, P&L, Cash Flow) |
  | **OTBI** | **Subject Areas** (ADF VOs) | **Real-time ad-hoc operational analytics** & interactive dashboards |
  | **BI Publisher (BIP)** | Raw **SQL Data Models** | **Pixel-perfect documents** (checks, invoices, POs), EFT eText, bursting |

![FRS vs OTBI vs BIP Data Sources and Financial Reporting Center](/images/frs/frs_architecture_comparison.svg)

## 2. Workspace, Web Studio Components & User Point of View (POV)
- **Financial Reporting Workspace** *(Tools → Reports and Analytics → Explore Repository / Workspace)*:
  - Central portal to **browse/manage folders**, **set permissions**, **run reports (HTML/PDF/Excel)**, **bundle reports into Books**, **schedule Batches**, and **migrate (Import/Export)** objects.
- **Financial Reporting Web Studio Components**:
  - **Grid**: Core row/column matrix connected to a **Database Connection (Essbase Cube)** displaying balances, formulas, and member names.
  - **Text Box**: Static or dynamic titles/footnotes (supports dynamic **text functions** like `<<GetHeading(...)>>`, `<<MemberAlias(...)>>`, `<<CurrDate()>>`).
  - **Image**: Company logos or branding graphics.
  - **Chart**: Visual bar/line/pie chart bound to data in a Grid.
  - **Header / Footer**: Repeating page headers and footers (titles, page numbers, timestamps, POV selections).
  - **Point of View (POV) Bar**: Global dimension selectors controlling what slice of data renders.
- **User Point of View (POV)**:
  - Dimensions **not** placed on Rows, Columns, or Pages live in the **POV** so users can pick a single slice dynamically (e.g., `Ledger`, `Accounting Period = Jun-26`, `Currency = USD`, `Scenario = Actual`).
  - **Report / User POV** vs **Grid POV**:
    - **User POV**: Allows end-users to change dimension values at runtime when viewing the report.
    - **Grid POV**: Fixed or overridden specifically for one Grid inside a report (can lock a single Grid to a different Period/Scenario than another Grid).

## 3. Row/Column Types, Formatting & Conditional Formatting
- **4 Row & Column Types in FRS Grids (High-Yield MCQ)**:
  | Type | Purpose |
  | :--- | :--- |
  | **Data** | Pulls live numeric balances from **Essbase Cube** members (e.g., `Actual` Revenue, `40000 - Sales`) |
  | **Formula** | Computes math across other rows/columns (`Row[1] + Row[2]`, `Variance(Col[A], Col[B])`) |
  | **Text** | Static labels, section headings, or blank spacer descriptions |
  | **Separator** | Visual blank/line divider row or column for clean statement layout |
- **Formatting in FR Web Studio**:
  - **Appearance**: Font, color, cell shading, borders (e.g., single underline for subtotals, double underline for Grand Totals), alignment.
  - **Number Formatting**: Currency symbols, decimal places, negative format `(123)`, **Scaling** (divide by `1,000` for Thousands / `1,000,000` for Millions).
  - **Suppression**: **Suppress Missing** (`#MISSING`), **Suppress Zero** (`0`), or **Suppress No Data** rows/columns to keep statements compact.
  - **Auto-Calculations & Sorting**: Insert automatic rollups/totals and sort members inside grids.
- **Conditional Formatting**:
  - Dynamically changes **font color, background shading, borders, or text replacement** when a cell meets a rule (e.g., if `Variance < 0` → highlight red; if `#MISSING` → display `"N/A"` or `0`).

![FRS Web Studio Grid — POV, Row/Column Types and Dynamic Text](/images/frs/frs_grid_row_col_types.svg)

## 4. Functions in FR Web Studio (Math & Text Functions)
- **Math / Numeric Functions** *(used in **Formula** rows/columns)*:
  - `Sum`, `Average`, `Count`, `Min`, `Max`, `Abs`, `Round`, `Rank`, `Top`, `Bottom`, `PercentOfTotal` (`PctOfTotal`)
  - **Financial Variance**: `Variance(A, B)` *(raw difference)* and **`VariancePercent(A, B)`** *(% change)*
  - *Row/Column Syntax*: `Row[1]`, `Col[A]`, `Sum([1:5])`, `Col[A] - Col[B]`
- **Text / Dynamic Functions** *(used in **Text Boxes, Headers/Footers, Custom Headings** — wrapped in `<< ... >>`)*:
  - `<<MemberAlias(...)>>` — Displays member **Alias / Description** (e.g., `Cash and Equivalents`).
  - `<<MemberName(...)>>` — Displays raw member **Code / Name** (e.g., `10100`).
  - `<<POVAlias(...)>>` / `<<POVDescription(...)>>` — Prints the active **POV** value (e.g., `Jun-26`, `US Primary Ledger`).
  - `<<CellText(...)>>` — Displays account/cell annotations or comments.
  - `<<GetHeading(...)>>`, `<<CurrDate()>>` / `<<Date()>>`, `<<Page()>>` / `<<PageNumber()>>`, `<<PageCount()>>`.

## 5. Migrating & Scheduling FR Web Studio Reports
- **Migrating Reports (DEV → TEST → PROD — Exact Steps)**:
  1. Log in to the **Source instance** → open **EPM Workspace**.
  2. Select the report file → **`File -> Export`** (downloads a **`.des`** file to your local machine).
  3. Log in to the **Target instance** → open **EPM Workspace** → go to the **BI Catalog** tab → open the **custom folder** location.
  4. **`Import`** the downloaded **`.des`** file from your machine.
  5. **Finally, validate Database credentials** *(classic final-step MCQ trap!)*.
  - **Folder Best Practice**: Store custom reports under `/Shared Folders/Custom/` (never modify seeded reports directly — upgrades overwrite them).
- **Scheduling FR Web Studio Reports (Books, Batches & Scheduler)**:
  - **Book**: Bundles multiple reports (and/or snapshots) into one single **PDF** deliverable with a Table of Contents.
  - **Batch**: Groups one or more **Reports / Books** together to run automatically in sequence with defined **POV values** and output format (**PDF, HTML, Excel**).
  - **Batch Scheduler** *(Workspace → Tools / Schedule)*: Schedules a Batch to run **once or recurring** (daily, monthly close, quarterly) and saves **Snapshots** in the Repository or **emails** results automatically.

![FRS Report Migration Steps and Scheduling Hierarchy](/images/frs/frs_migration_and_scheduling.svg)
