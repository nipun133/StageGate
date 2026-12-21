# OTBI Analysis Logic, Filtering, Variables & Interactivity - Notes

## 1. Columns, Aggregation, Formulas & Column Properties
- **Columns in Analysis (Criteria Tab)**:
  - Drag columns from Subject Areas into **Selected Columns**. Duplicate columns can be added twice (e.g., once as raw `Salary` and once as `% of Total`).
- **Sorting Values in Views**:
  - Click column gear -> **Sort**: `Sort Ascending` / `Sort Descending` (**replaces** existing sorts), `Add Ascending Sort` / `Add Descending Sort` (**appends** multi-column tie-breaker sorts), or `Clear All Sorts`.

![Criteria Column Sort Menu: Sort Ascending, Add Ascending Sort, Clear All Sorts](/images/otbi/real/views01.gif)

  - Sorting in **Criteria** sets the default query sort; **View-level sorting** (in Table/Pivot/Graph) overrides Criteria sort only for that specific view.

![View-Level Sort Column Context Menu in Results](/images/otbi/real/views02.gif)

- **Edit Formula (`fx`) & Bins**:
  - **Edit Formula**: Modify column heading/expression using SQL-style functions (`CASE WHEN`, `RANK()`, `SUM(...) BY ...`, `TIMESTAMPDIFF`, `RSUM` running sum, `RCOUNT`).

![Edit Column Formula Dialog with Functions, Filter, Column and Variable Buttons](/images/otbi/real/analysis29.gif)
  - **Bins Tab**: No-code UI inside Edit Formula to bucket values into ranges/labels (e.g., Salary `< 5000 -> 'Low'`, `>= 5000 -> 'High'`)—generates a `CASE WHEN` expression behind the scenes!
  - **Aggregation Rule (`Edit Formula` → `Aggregation Rule (Totals Row)` dropdown, or Pivot Measure Gear)**:
    - **`Default (Sum)` / `Server Determined`**: Uses the RPD's built-in rule on that Measure (usually `Sum` or `Count`).
    - **Explicit options**: **`Sum`**, **`Average`** *(not `Avg`)*, **`Min`**, **`Max`**, **`Count`**, **`Count Distinct`**, **`Server Complex Aggregate`**, **`None`** — overrides how OTBI rolls up totals/subtotals without rewriting SQL.
    - **`Report-Based Total (when applicable)`**: **NOT** in the regular base-measure `Aggregation Rule` dropdown — it's a **separate toggle** in the **Totals Row (`Σ`)** / applicable calculated-measure settings! For `Margin % = Profit / Revenue` (`IT = 50%` = `$50/$100`, `HR = 10%` = `$10/$100`), `Sum` wrongly totals `60%`; **`Report-Based Total`** re-evaluates the ratio at the total level (`$60 / $200 = 30%`) using the rows rendered in the report.
- **Column Properties (Gear -> Column Properties — 6 Key Tabs)**:

![Criteria Column Gear Menu Highlighting Column Properties](/images/otbi/real/analysis17.gif)

  1. **Style**: Font, alignment, background/cell padding, text wrapping.

![Column Properties Style Tab](/images/otbi/real/obe/t_style_1113.gif)

  2. **Column Format**: Hide column (`Hide` checkbox — keeps column in query for filtering/sorting/master-detail without displaying it!), **Suppress** vs **Repeat** duplicate values across rows, custom Heading/Folder text.

![Column Properties Column Format Tab: Hide, Custom Headings, Value Suppression Suppress vs Repeat](/images/otbi/real/obe/t_fmt_1113.gif)

  3. **Data Format**: Treat text as HTML/plain, override numeric decimals, currency symbols, percentage, or custom Date masks.

![Column Properties Data Format Tab: Override Default Data Format and Currency](/images/otbi/real/obe/col_data_format.gif)

  4. **Conditional Format**: Highlight cells/rows dynamically (red/green font or background) when a condition is true (`Revenue < 10000`).
  5. **Interaction**: Set click behavior separately for **Column Heading** (`Default` = standard heading behavior / `None` = disable heading clicks) and **Value**:
     - `Default (Drill)`: Clicking a hierarchical/dimension value drills down to the next level in the hierarchy (e.g. `Year -> Quarter -> Month`).
     - `None`: Disables all click interaction on the values (no drill, no popup).
     - `Action Links`: Clicking opens the configured link/menu (*Navigate to BI Content*, *Web Page*, etc.).
     - `Send Master-Detail Events`: Clicking broadcasts the value on a named **Channel** to update linked Detail views.

![Column Properties Interaction Tab Dropdown: Default (Drill), None, Drill, Action Links, Send Master-Detail Events](/images/otbi/real/obe/t_md_send.gif)

![Column Properties Interaction Tab: Send Master-Detail Events and Specify Channel](/images/otbi/real/analysis68.gif)

  6. **Write Back**: Allows authorized users to update values directly from a Table view back to the DB (**disabled in Fusion OTBI**, so Fusion normally shows only the 5 tabs above instead of the 6th `Write Back` tab seen in on-prem OBIEE).
- **Analysis Properties (`Interactions` Tab)**: Controls which runtime right-click options consumers can use inside views (`Move Columns`, `Sort Columns`, `Create/Edit/Remove Groups`, `Include/Exclude Columns`).

![Analysis Properties Interactions Runtime Options](/images/otbi/real/analysis23.gif)

## 2. Calculated Item vs. Calculated Measure vs. New Group
- **Exact Comparison (Exam Classic)**:
  | Feature | Applies To | Purpose & Where Created | Key Rule / Trap |
  | :--- | :--- | :--- | :--- |
  | **New Group** | **Dimension Members** *(Attribute / Hierarchical rows)* | Bundles multiple existing dimension members into one custom label (`East + West -> 'Americas'`) in **Selection Steps / New Group** | Relies on underlying measure aggregation (avoids double-counting); reusable across analyses when saved to Catalog |
  | **Calculated Item** | **Dimension Members** *(Attribute / Hierarchical rows)* | Computes math (`Sum`, `Avg`, custom expression like `$1 - $2`) **between specific members** of the same column in **Selection Steps / Calculated Item** | Computed **after aggregation**; **cannot be drilled down** into; `$1` / `$2` syntax references selected members |
  | **Calculated Measure** | **Numeric Facts / Measures** *(Columns)* | Builds a new metric column from numeric facts (`"Gross Amt" - "Discount Amt"`) via **Edit Formula (`fx`)** or **New Calculated Measure** in Pivot/View | Evaluates across fact metrics, supports percentages/ratios |

![Right-Click Context Menu: Drill, Keep Only, Remove, Create Group, Create Calculated Item](/images/otbi/real/analysis76.gif)

![New Group Dialog: Display Label and Available to Selected Members](/images/otbi/real/obe/t_calc_1116.gif)

![Selection Steps Showing Added Custom Group](/images/otbi/real/obe/new_group.gif)

## 3. Filters vs. Selection Steps (Execution Order Trap!)
- **Filters (Criteria Tab — SQL `WHERE` / Pre-Aggregation)**:
  - Runs **before** aggregation (`SUM`, `AVG`, `COUNT`) and **before** any View renders, reducing the data fetched from the server.
  - Works on both **attribute** columns and **measure** columns (`Sales > 10000`).
  - **Filter Types**: Value (`is equal to / is in`, `is between`, `is like`, `is null`), **SQL Expression**, **Presentation/Session Variable**, **Saved Filter** (reusable catalog filter), and **Based on Results of Another Analysis**.

![Criteria Filters Pane](/images/otbi/real/filtering17.gif)

![Catalog Saved Filters Reuse](/images/otbi/real/filtering21.gif)

  - **Protect Filter**: Check **Protect Filter** so Dashboard Prompts will NOT overwrite that mandatory filter (`AND`-ed instead).

![Edit Filter Dialog with Protect Filter and Convert to SQL Checkboxes](/images/otbi/real/filtering18.gif)

![New Condition Criteria Filter Dialog](/images/otbi/real/analysis39.gif)

- **Selection Steps (Results Tab — Post-Aggregation Member Selection)**:
  - Applies **after** initial query aggregation, step-by-step from top to bottom on **Attribute** and **Hierarchical** columns only (**cannot** be built on pure Measure columns directly!).
  - **Common Actions**: `Start with all members`, `Keep only`, `Remove`, `Add` (specific members, Top/Bottom N, family hierarchy relatives like `Children`, `Siblings`, `Ancestors`, `Descendants`), **Groups & Calculated Items**, and **Override with Prompt**.

![Results Tab Showing Compound Layout and Selection Steps Pane](/images/otbi/real/obe/sel_steps1.gif)

![Selection Steps New Member Step Dialog with Override with Prompt](/images/otbi/real/filtering28.gif)
- **CRITICAL Exam Difference**:
  - Filtering `Department = 'Sales'` via a **Filter** drops all other departments *before* `Report Totals` / `% of Total` are calculated.
  - Restricting via **Selection Steps** (`Keep Only 'Sales'`) keeps only `'Sales'` visible in that view while preserving underlying query context/calculated items & hierarchy navigation!
  - **Important**: Selection Steps apply **only to the view/compound layout** where active (and can differ per Table/Pivot if not shared), whereas Criteria Filters filter the entire Analysis dataset.

## 4. Oracle BI Variable Types & Syntax (High-Yield MCQ!)
| Variable Type | Scope & Lifespan | Where Created | Syntax in Formulas / Filters | Syntax in Text / Titles / HTML |
  | :--- | :--- | :--- | :--- | :--- |
  | **Repository** *(Static / Dynamic)* | Global across **all users** on BI Server | Admin Tool (RPD) | `VALUEOF("VAR_NAME")` | `@{biServer.variables['VAR_NAME']}` |
  | **Session** *(System / Non-System)* | Per **user login session** (`USER`, `DISPLAYNAME`, roles) | RPD Init Blocks | `VALUEOF(NQ_SESSION."VAR")` *(or `VALUEOF(NQ_SESSION.USER)`)* | `@{biServer.variables['NQ_SESSION.VAR']}` |
  | **Presentation** | Dynamic value picked by user in a **Prompt** on page/dashboard | **Dashboard / Analysis Prompt** (*Set a Variable -> Presentation Variable*) | `@{pv_name}{default}` *(quotes `'@{pv}{X}'` for strings)* | `@{pv_name}{default}` |
  | **Request** | Temporarily **overrides a Session Variable** for **1 request** | **Dashboard Prompt** (*Set a Variable -> Request Variable*) | Passed into `NQ_SESSION` during that query | Matches target Session Variable name |
- **Presentation Variable Default Value Rule**: Always include a fallback `{default}` inside curly braces (`@{p_year}{2026}`) so the analysis doesn't break on initial load before the user clicks Apply!

![Static Text View Referencing a Presentation Variable](/images/otbi/real/obe/req_var.gif)

## 5. Prompts, Action Links & Master-Detail Linking
- **Prompts Comparison**:
  - **Inline / Analysis Prompt** (*Prompts* tab inside an Analysis): Applies **only** to that single Analysis when run standalone (overridden if placed on a Dashboard that already supplies a Dashboard Prompt!).
  - **Dashboard Prompt** (Saved Catalog object `.prompt`): Shared across **all analyses** on the **Dashboard** or specific **Page** (*Scope = Dashboard vs Page*).

![Global New Menu Highlighting Dashboard Prompt](/images/otbi/real/obe/pres_var.gif)
  - **Prompt Types**:
    1. **Column Prompt**: Filters a real column; supports **`is prompted`** filters inside analyses!
    2. **Variable Prompt**: Sets a **Presentation** or **Request** variable directly without binding a column filter.
    3. **Image Prompt**: Clickable HTML image map regions (`<AREA>`) filtering choices visually.
    4. **Currency Prompt**: Lets users switch display currency when configured.
  - **Cascading Prompts (`Limit values by`)**: Check **`Limit values by -> All Prompts`** (or specific parent prompt) so selecting `Country = India` narrows the `City` dropdown automatically!
  - **`is prompted` Rule**: An analysis only responds to a Column Prompt if that column has a Filter set to **`is prompted`** (or isn't blocked by `Protect Filter`).

![New Column Prompt Dialog](/images/otbi/real/prompts1c.gif)

![Prompt Options: Limit Values By All Prompts and Set a Variable](/images/otbi/real/prompts1b.gif)

- **Action Links & Action Link Menus**:
  - **Action Types**:
    1. **Navigate to BI Content** (drill to another OTBI Analysis or Dashboard Page, **passing prompted filter context**!).
    2. **Navigate to a Web Page** (open external URL / Fusion Deep Link with dynamic parameters).
    3. **Invoke a Web Service** / Java Method / Browser Script (rare in Fusion SaaS).
  - **Action Link Menu**: Groups multiple related Action Links into a clean pop-up dropdown menu when clicking a value or dashboard link.
  - **Conditional Action Links**: Show/enable an Action Link **only** when a condition is met (e.g., enable "View Overdue Details" only if `Days > 30`).

![Column Properties Interaction Tab Configured for Action Links Menu](/images/otbi/real/obe/t_md_listen.gif)

![Edit Action Dialog: Navigate to BI Content from Catalog](/images/otbi/real/actions27.gif)

- **Master-Detail View Linking in Compound Layout**:
  - Connects a **Master View** (Table, Pivot, Graph, Gauge, Funnel, Map) to one or more **Detail Views** (Table, Pivot, Graph) on the **same Analysis / Dashboard page** — clicking a data point/row in the Master dynamically filters/re-slices the Detail view with **no full page reload**.
  - **2-Step Exact Configuration (MCQ)**:
    1. **Master Column (Criteria -> Column Properties -> Interaction)**: Set Primary Interaction = **`Send Master-Detail Events`** and enter a **`Specify channel`** string (e.g., `ch_dept` — **case-sensitive**!).
    2. **Detail View (Edit View -> View Properties)**: Check **`Listen to Master-Detail Events`** and enter the **exact same channel name** (`ch_dept`)! *(Common Trap: Detail view does NOT respond if channel spelling/case differs, or if the master column is not placed in an edge/prompt/section of the Master view!)*

![Master-Detail Linked Detail View Responding to Master Selection](/images/otbi/real/views62.gif)
