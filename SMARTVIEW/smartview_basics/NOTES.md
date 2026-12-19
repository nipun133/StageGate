# Smart View for Office — 5-Min Cheat Sheet

## 1. Smart View Introduction, Capabilities & Installation
- **What Is Smart View?**: **Oracle Smart View for Office** — Microsoft Office add-in (**Word, Excel, PowerPoint, and Outlook**) for accessing and integrating **Oracle EPM** and **BI** content (designed for Oracle EPM & Fusion Financials).
  - **View, update, import, distribute, and share** data across Office apps from **cloud and on-premises** Oracle sources; save analyses **locally or centrally** and reuse them.
- **Key Capabilities**:
  - **Ad-hoc & Free-Form Analysis**: Slice, dice, **Zoom In / Zoom Out**, **Pivot**, **Keep Only / Remove Only** across **HFM** *(Hyperion Financial Management)*, **Hyperion Planning**, **Essbase**, **OBIEE**, and **EPM Cloud** data sources.
  - **Multidimensional & Relational Sources**: Pull live data from both OLAP cubes and relational BI sources; click **`Refresh`** to dynamically update numbers across Office documents.
  - **Smart Slices**: Create reusable **data perspectives** for users.
  - **Data Entry Forms & Write-back**: Acts as an Office-based interface for EPM on-prem/cloud **data entry forms** and **Submit Data** *(when enabled)*.
  - **Integration with Financial Reporting Center**: Download **FR Web Studio** reports directly into Smart View for Excel slicing.
- **Install & Verify Smart View**:
  - **Exact Install Steps**: Log in to Oracle Fusion Cloud → **Financial Reporting Center** → **Tasks** → **`Open Workspace for Financial Reports`** → in **EPM System Workspace**, select **`Tools -> Install -> Smart View`** → download & run installer from Oracle website.
  - **Prerequisites**: Close all Microsoft Office apps (**Excel, Word, PowerPoint, Outlook**) before running the installer.
  - **Verify Installation**: Check that the **`Smart View`** tab appears in the menu ribbon of **Excel, Word, and PowerPoint** *(if missing: `File -> Options -> Add-ins -> COM Add-ins -> Go... -> check Oracle Smart View for Office`)*.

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
  | **Copy** | Copies selected Smart View content (**data points**, **Smart Query definitions**, **Oracle BIEE Objects**) |
  | **Paste** | Pastes Smart View content from clipboard into the document (data points, Smart Query definitions, Oracle BIEE Objects) |
  | **Help** | Opens **online documentation help** and **Oracle technical support** for Smart View |

![Oracle Smart View Excel Ribbon: Panel, Connections, Functions, Refresh, Submit Data, Options](/images/smartview/real/smartview_ribbon.jpg)

- **`Options` Dialog (6 Key Tabs)**:
- **1. Member Options** *(Sheet-level — specific to the worksheet, can be applied to ALL worksheets in the Excel file)*:
  - Customizes the **display of member cells**.
  - **Zoom In Level**: Controls how deeply `Zoom In` expands hierarchies (`Next Level`, `All Levels`, `Bottom Level`, `Same Level`, `Same Generation`).
  - **Member Name Display**: Show **`Member Name Only`** (`10100`), **`Description/Alias Only`** (`Cash`), or **`Name and Description`**.
  - **Ancestor Position**: Place parent total **`Top`** or **`Bottom`**.
  - **Preserve Formulas and Comments in ad hoc operations (except pivot and undo)**.
- **2. Data Options** *(4 exact categories: **Suppress Rows**, **Suppress Columns**, **Replacement**, **Mode**)*:
  - **Suppress Rows / Columns**: `No Data / Missing` (`#Missing`), `Zero` (`0`), `Underscore`, `Repeated Members`, `Invalid`.
  - **Replacement Labels**: Display custom text instead of `#NoData` / `#Missing` (e.g., `0` or blank `""`).
  - **#NoAccess Label**: Text shown when user lacks Fusion Data Security for a row/cell.
  - **Mode**: e.g., **Navigate Without Data** (design ad-hoc grid layout quickly without pulling live balances until ready).
- **3. Advanced**:
  - **Shared Connections URL** (`.../workspace/SmartViewProviders`) & **Most Recently Used (MRU) items** management.
  - **Logging**: Capture **errors, warnings, information**, and diagnostics.
  - **Display**: Display **language**, Smart View **display properties**, **Undo/Redo limits**, and **Double-click to Zoom In/Out**.
  - **Compatibility**: Operations such as **reducing Excel file size** and **improving metadata storage**.
- **4. Formatting**:
  - **Thousands separator** in numeric data.
  - **Use Cell Styles** (Smart View styling) vs **Use Excel Formatting** *(retain Excel file formatting, cell formulas, cell styles, **scaling**, and **decimal places** instead of Smart View formatting)*.
  - **Form-level formatting**: e.g., **Repeat/retain Member Labels**, **Move Formatting on Operations**, **Adjust Column Width and Row Height**.
- **5. Cell Styles**:
  - Set **font size, family, color**, **background**, and **border color** for cell types: **Member**, **Data**, **Read-Only**, **Writable**, **Dirty** *(modified but not yet submitted)*, **Calculated**, **No Access**, **Linked**.

![Oracle Smart View Cell Styles Configuration](/images/smartview/real/styles_two_options_applied_dropdown.jpg)
- **6. Extensions**:
  - Enable **dynamic query building environment** via extensions, **check for updates**, **enable logging for extension installations**, and manage optional add-ons (**Oracle BI EE** for OTBI/BIP, **Smart Query**, **Predictive Planning**, **Disclosure Management**).

![Smart View Ribbon Buttons and 6 Options Dialog Tabs](/images/smartview/smartview_ribbon_and_options.svg)

## 4. Understanding Metadata & Member Selection
- **Understanding Metadata (Essbase Outline)**:
  - **Raw & unstructured data CANNOT be used** in Smart View — data must be **well structured and organized**.
  - Metadata refers to structured data usable in Excel: **Dimensions** (e.g., `Company`, `Account`, `Cost Center`, `Accounting Period`, `Ledger`, `Scenario`, `Currency`), **Hierarchies** (Parent → Child → Descendant rollups), **Members**, **Alias Tables**, **Attributes**, and **Generations / Levels**.
  - **Determines POV Options** and is **available ONLY once a connection is established** in Smart View.
  - **Generation vs. Level (Classic Essbase Distinction!)**:
    - **Generation (`Gen 1, Gen 2...`)**: Counted **TOP-DOWN** from the root (`Gen 1` = Dimension root, e.g., `Account`).
    - **Level (`Lev 0, Lev 1...`)**: Counted **BOTTOM-UP** from leaf posting nodes (**`Level 0`** = lowest leaf/detail level where actual data is entered/posted!).

![Essbase Metadata Generations Top-Down vs Levels Bottom-Up](/images/smartview/smartview_essbase_gen_vs_level.svg)
- **Member Selection (`Member Selection` Dialog)**:
  - Opens from the **`Essbase` / `Ad hoc` ribbon** → **`Member Selection`** to pick specific members from a dimension (Accounts, Periods, employees, departments, months, payments) into a **row, column, or filter**.
  - **3 Key Advantages**:
    1. **Ad Hoc Analysis**: Defines what data is returned to the worksheet.
    2. **Granularity and Scope**: Analyze data at **summary or detailed levels**.
    3. **Dynamic Reporting**: Easily shift ad-hoc query focus by adjusting selected members.
  - Filter by **Relationship** (**`Children`**, **`Descendants`**, **`Siblings`**, **`Ancestors`**, **`Parent`**, **`Level 0 Descendants`**), **Alias vs Name**, or **Wildcards** without manually typing account codes.
- **Core Ad-Hoc Ribbon Actions**:
  - **Zoom In** *(drill down)*, **Zoom Out** *(roll up)*, **Keep Only**, **Remove Only**, **Pivot** *(swap Row ↔ Column ↔ POV)*, **Refresh** *(reload live numbers)*.
