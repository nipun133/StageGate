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
  - **Object-oriented, multidimensional OLAP database** automatically created when you create a **Chart of Accounts (COA)** in Oracle Fusion GL; automatically updates when data is modified.
  - Dimensions correspond to COA segments (**Entity, Account, Cost Center, Product, Intercompany**) + **Ledger, Currency, Accounting Period, Scenario (`Actual`/`Budget`), Balance Amount**.
  - **Hierarchy Roll-ups**: Fast retrieval of massive balances and parent totals (e.g., Total Assets, Total Expenses) without SQL joins.
  - **Drill-Down Capability (FRC)**: Drill down from any parent value → child value → **detail balances, subledger transactions, and journal lines**; review in **PDF, HTML, and Microsoft Excel**.
- **FRS vs. OTBI vs. BI Publisher (Classic Exam Trap)**:
  | Tool | Data Source | Best For |
  | :--- | :--- | :--- |
  | **FRS / Web Studio** | **GL Essbase Cubes** | Formatted **financial statements** (Balance Sheet, P&L, Cash Flow) |
  | **OTBI** | **Subject Areas** (ADF VOs) | **Real-time ad-hoc operational analytics** & interactive dashboards |
  | **BI Publisher (BIP)** | Raw **SQL Data Models** | **Pixel-perfect documents** (checks, invoices, POs), EFT eText, bursting |

![FRS vs OTBI vs BIP Data Sources and Financial Reporting Center](/images/frs/frs_architecture_comparison.svg)

## 2. Workspace, Web Studio Components & User Point of View (POV)
- **Financial Reporting Workspace** *(also called **EPM Workspace** — Enterprise Performance Management System Workspace)*:
  - Browser window for **power users / developers / admins** to navigate BI Catalog apps, administer workspace, **create/schedule/monitor batch jobs**, and export/import (`.des`) reports.
- **Financial Reporting Web Studio Components (Exact 9 Items)**:
  - **`Header`** (top text/image), **`Text`** (text, functions, POV values, members), **`Image`** (header/footer/body graphic), **`Body`** (tables, graphs, charts area), **`Grid`** (rows & columns matrix), **`Chart`** (graphical data), **`Row`** (horizontal data), **`Column`** (vertical data), **`Footer`** (bottom text/image).
  - *Launch*: EPM Workspace → **`Tools -> Launch Financial Reporting Web Studio...`** (no client installation required).
- **User Point of View (POV)**:
  - Dimensions placed in the **User POV** apply globally to all grids using that dimension; **if ALL dimensions are placed on the grid, the User POV bar will NOT be displayed**.
  - **User POV Bar Displays ONLY**:
    1. Dimensions **not** currently defined in a page, row, or column.
    2. Dimensions in a row, column, or page **flagged for the current POV**.
    3. Dimensions for which a member is **not selected on a Grid POV**.
    4. **Attribute dimensions** dragged to the POV area in the **Dimension Layout** dialog box.
  - **User POV vs Grid POV**: User POV lets end-users switch values at runtime; Grid POV can lock a single Grid independently.

![Oracle FR Web Studio Design Mode: Header, Body, Grid1, Footer, Grid POV Bar (orange buttons) and Formula Bar](/images/frs/real/formula_example.jpg)

![Oracle FR Runtime User POV Bar (red box: Entity: Total Entity) and Preview Prompt](/images/frs/real/pov_total_entity.jpg)

## 3. Row/Column Types, Formatting & Conditional Formatting
- **3 Core Row & Column Types in FRS Grids (High-Yield MCQ)**:
  | Type | Purpose |
  | :--- | :--- |
  | **Data** | Fetches dimension members from DB connection; **defaults to top-level member**; **indicated by symbol `#`** |
  | **Formula** | Displays values based on user-specified formula (totals, averages, computations across rows/columns) |
  | **Text** | Static text typed in a cell or added dynamically via a **text function** |
  - *Note*: Some Oracle docs also mention **`Separator`** as a 4th visual blank/line divider row or column for statement layout.
- **Formatting in FR Web Studio (`Format Cells` — 6 Tabs)**:
  - **`Number`** (prefix/suffix, negative symbols `(123)` / red, decimal places, thousands separator, scaling), **`Alignment`**, **`Font`** (style, size, family), **`Borders & Shading`**, **`Replace`** *(replace a value based on requirement)*, and **`Inherit Formatting`** *(inherit existing formatting options)*.
  - **Suppression**: **Suppress Missing** (`#MISSING`), **Suppress Zero** (`0`), or **Suppress No Data** rows/columns.

![Oracle FR Web Studio Format Cells — Font Tab](/images/frs/real/cf6.jpg)

![Oracle FR Web Studio Format Cells — Borders & Shading Tab](/images/frs/real/cf5.jpg)
- **Conditional Formatting**:
  - Dynamically changes formatting when a condition is met (**`Allow Not`**, **`Allow Parentheses`**, `Format Cells`).
  - **CRITICAL Rule**: **Conditional formatting takes precedence over ALL formatting defined by the user!**

![Oracle FR Web Studio Conditional Format — Condition Dropdown](/images/frs/real/cf1.jpg)

![Oracle FR Web Studio Conditional Format — Multi-Condition & Allow Parentheses](/images/frs/real/cf4.jpg)

![FRS Web Studio Grid — POV, Row/Column Types and Dynamic Text](/images/frs/frs_grid_row_col_types.svg)

## 4. Functions in FR Web Studio (Math & Text Functions)
- **Math / Numeric Functions** *(used in **Formula** rows/columns)*:
  - `Abs()`, `Average()`, `AverageA()`, `Cell[row, col]`, `Column[]`, `Count()`, `CountA()`, `Difference()`, `Eval()`, `IfThen()`, `Max()`, `Min()`, `Sum()`, `Rank()`, `Round()`, `PercentOfTotal` (`PctOfTotal`), **`Variance(A, B)`**, **`VariancePercent(A, B)`**.
  - *Row/Column Syntax*: `Row[1]`, `Col[A]`, `Sum([1:5])`, `Col[A] - Col[B]`.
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
