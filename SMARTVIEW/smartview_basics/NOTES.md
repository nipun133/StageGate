# Smart View for Office — 5-Min Cheat Sheet

## 1. Smart View Introduction, Capabilities & Installation
- **What Is Smart View?**: **Oracle Smart View for Office** — Microsoft Office add-in (**Excel, Word, PowerPoint**) providing a live, interactive interface directly into **Oracle Fusion GL Essbase Balances Cubes** *(plus EPM, OTBI/OBIEE, and BI Publisher)*.
- **Key Capabilities**:
  - **Ad-hoc Analysis in Excel**: Slice, dice, **Zoom In / Zoom Out**, **Pivot**, **Keep Only / Remove Only** directly on live GL balances.
  - **Refreshable Reports**: Pull live data without manual CSV exports; click **`Refresh`** to update numbers anytime.
  - **Write-back / Submit Data** *(in Planning/Essbase when enabled)* & **Copy/Paste Data Points** into Word/PowerPoint decks that stay linked to live data!
  - **Integration with Financial Reporting Center**: Download **FR Web Studio** reports directly into Smart View for Excel slicing.
- **Install & Verify Smart View**:
  - **Download**: From **Financial Reporting Center** (*Panel Drawer → Open Workspace for Financial Reports → Install Smart View*) or Oracle website (`SmartView.exe` installer).
  - **Prerequisites**: Close all Microsoft Office apps (**Excel, Word, PowerPoint, Outlook**) before running the installer.
  - **Verify Installation**: Open **Excel** → check that the **`Smart View`** ribbon tab appears at the top (if missing: `File -> Options -> Add-ins -> COM Add-ins -> Go... -> check Oracle Smart View for Office`).

## 2. Configure Connection (Shared vs. Private Connections)
- **Panel Path**: `Smart View` ribbon → **`Panel`** → **`Shared Connections`** *(or `Private Connections`)*.
- **Shared Connection URL (Classic Exam Fact!)**:
  - Set inside **`Smart View -> Options -> Advanced -> Shared Connections URL`**:
    `https://<fusion-host>/workspace/SmartViewProviders`
- **Shared vs. Private Connections**:
  - **Shared Connections**: Driven by the central **`Shared Connections URL`** pointing to Oracle Fusion server; shows **all** authorized cubes/apps after login (`Oracle Essbase` → GL Cube).
  - **Private Connections**: Saved individually per user on their local machine (quick shortcut straight to one specific cube/URL).

![Oracle Smart View Shared Connections Panel](/images/smartview/real/connections_shared_cloud_102xe95a8e43.jpg)

![Oracle Smart View Private Connections Panel](/images/smartview/real/connections_private_108xe977c465.jpg)

![Smart View Shared vs Private Connection Flow](/images/smartview/smartview_connection_flow.svg)

## 3. Smart View Ribbon & `Options` Dialog
- **Smart View Ribbon Buttons (Exact Slide List)**:
  | Ribbon Button | Purpose |
  | :--- | :--- |
  | **Panel** | Access and manage **shared and private connections**, **task lists**, and **extensions** |
  | **Connections** | View **active or recent connections**, reset the current connection to default |
  | **Functions** | Create and manage functions using the **Function Builder** or **POV Manager** |
  | **Refresh** | Refresh data in the **current or all worksheets** from the data source |
  | **Submit Data** | Save data updates in the worksheet **back to the data source** |
  | **Options** | Opens the 6-tab **Options** dialog below (`Member`, `Data`, `Advanced`, `Formatting`, `Cell Styles`, `Extensions`) |

![Oracle Smart View Excel Ribbon: Panel, Connections, Functions, Refresh, Submit Data, Options](/images/smartview/real/smartview_ribbon.jpg)

- **`Options` Dialog (6 Key Tabs)**:
- **1. Member Options**:
  - **Zoom In Level**: Controls how deeply `Zoom In` expands hierarchies (`Next Level`, `All Levels`, `Bottom Level`, `Same Level`, `Same Generation`).
  - **Member Name Display**: Show **`Member Name Only`** (`10100`), **`Description/Alias Only`** (`Cash`), or **`Name and Description`**.
  - **Ancestor Position**: Place parent total **`Top`** or **`Bottom`**.
  - **Preserve Formulas and Comments in ad hoc operations (except pivot and undo)**.
- **2. Data Options**:
  - **Suppress Rows / Columns**: `No Data / Missing` (`#Missing`), `Zero` (`0`), `Underscore`, `Repeated Members`, `Invalid`.
  - **Replacement Labels**: Display custom text instead of `#NoData` / `#Missing` (e.g., `0` or blank `""`).
  - **#NoAccess Label**: Text shown when user lacks Fusion Data Security for a row/cell.
  - **Navigate Without Data**: Design ad-hoc grid layout quickly without pulling live balances until ready.
- **3. Advanced**:
  - **Shared Connections URL** (`.../workspace/SmartViewProviders`), **Logging / Diagnostics**, **Number of Undo/Redo Actions**, **Double-click to Zoom In/Out**, **Compatibility Mode**.
- **4. Formatting**:
  - **Use Cell Styles** (Oracle Smart View styling vs **Use Excel Formatting** to preserve your own fonts/colors/borders on Refresh!).
  - **Move Formatting on Operations**, **Adjust Column Width and Row Height**, **Repeat Member Labels**.
- **5. Cell Styles**:
  - Visual color coding distinguishing cell types inside Excel: **Member**, **Data**, **Read-Only**, **Writable**, **Dirty** *(modified but not yet submitted)*, **Calculated**, **No Access**, **Linked**.

![Oracle Smart View Cell Styles Configuration](/images/smartview/real/styles_two_options_applied_dropdown.jpg)
- **6. Extensions**:
  - Manage/install/enable optional Smart View add-on extensions (e.g., **Oracle BI EE** for OTBI/BIP, **Smart Query**, **Predictive Planning**, **Disclosure Management**).

![Smart View Ribbon Buttons and 6 Options Dialog Tabs](/images/smartview/smartview_ribbon_and_options.svg)

## 4. Understanding Metadata & Member Selection
- **Understanding Metadata (Essbase Outline)**:
  - Metadata defines the **structure of the Cube**: **Dimensions** (e.g., `Company`, `Account`, `Cost Center`, `Accounting Period`, `Ledger`, `Scenario`, `Currency`), **Hierarchies** (Parent → Child → Descendant rollups), **Generations / Levels**, and **Aliases** (friendly descriptions).
  - **Generation vs. Level (Classic Essbase Distinction!)**:
    - **Generation (`Gen 1, Gen 2...`)**: Counted **TOP-DOWN** from the root (`Gen 1` = Dimension root, e.g., `Account`).
    - **Level (`Lev 0, Lev 1...`)**: Counted **BOTTOM-UP** from leaf posting nodes (**`Level 0`** = lowest leaf/detail level where actual data is entered/posted!).

![Essbase Metadata Generations Top-Down vs Levels Bottom-Up](/images/smartview/smartview_essbase_gen_vs_level.svg)
- **Member Selection (`Member Selection` Dialog)**:
  - Opens from the **`Essbase` / `Ad hoc` ribbon** → **`Member Selection`**.
  - Lets you search/filter and pick members by **Relationship** (**`Children`**, **`Descendants`**, **`Siblings`**, **`Ancestors`**, **`Parent`**, **`Level 0 Descendants`**), **Alias vs Name**, or **Wildcards** without manually typing account codes.
- **Core Ad-Hoc Ribbon Actions**:
  - **Zoom In** *(drill down)*, **Zoom Out** *(roll up)*, **Keep Only**, **Remove Only**, **Pivot** *(swap Row ↔ Column ↔ POV)*, **Refresh** *(reload live numbers)*.
