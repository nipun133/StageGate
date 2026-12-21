# OTBI Views & Visualizations - Notes

## 1. Compound Layout & Helper Views
- **Compound Layout**: The canvas in the **Results** tab combining multiple Views (e.g., Title + Filters + Table + Graph) rendered together for a single Analysis.
  - **Multiple Compound Layouts**: You can create multiple named Compound Layouts inside one Analysis (e.g., `Summary View` and `Detail View`), then pick which layout displays on a Dashboard!
- **Essential Non-Chart Views**:
  - **Title View**: Displays report title, logo, subtitle, timestamp, and Help URL.
  - **Filters View**: Automatically renders active Criteria filter conditions so readers know what data scope is shown.
  - **Narrative View**: Displays dynamic prose sentences embedding column values using `@1`, `@2` positional placeholders (e.g., `Top earner is @1 with salary @2`).
  - **Performance Tile**: Large single-KPI card spotlighting one headline figure (e.g., `$4.2M Total Revenue`).
  - **View Selector**: Dropdown allowing users to dynamically switch between views (e.g., swap between `Pivot Table` and `Bar Graph`) inside one container.
  - **Column Selector**: Dropdown allowing users to dynamically swap which dimension/attribute column slices the view (e.g., switch rows between `Department`, `Location`, and `Manager`).
  - **Static Text / Ticker**: Static formatted text/HTML or horizontally scrolling headline ticker.

![Compound Layout and Helper Views](/images/otbi/helper_views.svg)

## 2. Table vs. Pivot Table (Layout Zones & Capabilities)
- **Table View**: Displays flat, detail/transactional records in standard rows and columns.
  - Supports **Table Prompts** (drop-down page slicer above the table), **Sections** (splits into separate mini-tables per member), **Total / Subtotal** rows, and column reordering.

![OTBI Flat Table View](/images/otbi/table_view.svg)

- **Pivot Table View**: Cross-tabulation matrix summarizing numeric measures across both **Row** and **Column** dimensions.
  - **6 Drop Targets in Pivot Table Layout**:
    1. **Pivot Table Prompts**: Interactive dropdown filter above the matrix.
    2. **Sections**: Repeats separate pivot tables per member (with optional *Show as Slider* — turns section values into an interactive slider bar instead of stacked tables!).
    3. **Columns**: Dimension headers running horizontally across the top.
    4. **Rows**: Dimension headers running vertically down the left side.
    5. **Measures**: Numeric metrics in the body cells *(includes `Measure Labels` element allowing multiple metrics across columns or rows)*.
    6. **Excluded**: Columns kept in the query (e.g. for sorting/filtering) without displaying inside that Pivot Table.
  - **Pivot Table Exam Classics**: Supports **Show Data As -> Percent of Row / Column / Parent**, **New Calculated Item**, and **Totals** placement (`Before` / `After` / `None`).

![Pivot Table Layout (6 Drop Zones) and Rendered Output](/images/otbi/pivot_table_view.svg)

## 3. Comparison & Trend Graphs (Bar, Line, Area)
- **Bar Graph**: Compares discrete categorical values or quantities across groups.
  - Variants: **Vertical** (column bars) vs **Horizontal** (long category labels), **Clustered/Grouped** (side-by-side comparison), **Stacked** (total + sub-parts), **100% Stacked** (relative percentage share across categories).

![Bar Graph Variants](/images/otbi/bar_graph.svg)

- **Line Graph**: Visualizes **continuous trends over time** (e.g., monthly revenue across 12 months, multi-year headcount trends).
  - *Line-Bar Combo*: Pairs bars and lines on dual Y-axes (e.g., Revenue as Bars + Margin % as Line).

![Line Graph and Line-Bar Combo](/images/otbi/line_combo_graph.svg)

- **Area Graph**: Same time-series continuity as Line Graph, **filled below the line** to emphasize **cumulative volume/magnitude** over time.
  - **Stacked Area**: Shows how multiple parts contribute to a changing total over time (watch out: overlapping unstacked areas can hide behind each other).

![Area and Stacked Area Graph](/images/otbi/area_graph.svg)

## 4. Proportion & Multi-Dimensional Charts (Pie, Treemap, Trellis)
- **Pie Chart**: Displays **proportional % breakdown of one whole** (100% composition) at a single point in time.
  - Best for **few categories** (ideally <= 5–7 slices); poor for negative values, time trends, or many tiny slices.

![Pie Chart](/images/otbi/pie_chart.svg)

- **Tree Map** *(Treemap)*: Displays **hierarchical data as nested proportional rectangles** in a single compact space.
  - Encodes **two measures simultaneously**: rectangle **Size** = primary metric (e.g., Revenue), rectangle **Color** = secondary metric (e.g., Profit % or Growth).
  - Ideal when you have **many leaf items across hierarchy levels** (where a Pie Chart would become unreadable).

![Tree Map Size and Color](/images/otbi/treemap_chart.svg)
- **Trellis Chart / Trellis Map** *(Small Multiples)*: Displays a **grid matrix of many small, repeating sub-charts** across Rows and Columns—all sharing synchronized axes for instant side-by-side comparison (avoiding "spaghetti" cluttered charts).
  - **Two Trellis Modes (Exam Classic)**:
    - **Simple Trellis**: Every cell in the grid shows the exact same chart type (e.g., 12 mini Line Charts, one per Product x Region).
    - **Advanced Trellis**: Embeds different micro-visualizations (e.g., sparklines, micro-bars, numbers) per metric column inside a pivot-style grid!

![Simple Trellis vs Advanced Trellis](/images/otbi/trellis_modes.svg)

## 5. Correlation & Pipeline Charts (Scatter & Funnel)
- **Scatter Chart** *(Bubble / Scatter Plot)*: Plots **two (or three) numeric measures** along X and Y axes to uncover **correlations, clusters, and outliers** (e.g., Marketing Spend vs Revenue; adding a 3rd measure controls **Bubble Size**, and color/shape encodes Dimension category).

![Scatter and Bubble Chart](/images/otbi/scatter_chart.svg)

- **Funnel Chart**: Visualizes **sequential, multi-stage process progression and drop-off / conversion** (e.g., Sales Opportunity Stages: `Lead -> Qualified -> Proposal -> Closed Won`, or Recruitment pipeline).
  - **Key Funnel Properties**: Compares **Actual** value vs **Target** value across stages using **Stage Width** and **Stage Color** thresholds.

![Funnel Chart](/images/otbi/funnel_chart.svg)

## 6. Chart Selection Cheat Sheet (Fast MCQ Mapping)
| Exam Question Scenario | Best Visualization |
| :--- | :--- |
| Flat row-by-row listing of transactions | **Table** |
| Cross-tab summary across both Row & Column headers + % of Row/Col | **Pivot Table** |
| Compare totals across discrete categories / stacked totals | **Bar Graph** |
| Track metric trend continuously over dates/months | **Line Graph** |
| Show trend AND cumulative volume/contribution over time | **Area Graph** |
| Show simple part-of-whole shares across <= 6 slices | **Pie Chart** |
| Compare many hierarchical items using BOTH Size & Color | **Tree Map** |
| Compare clean small-multiple mini-charts per dimension pair | **Trellis Chart (Simple / Advanced)** |
| Find correlation/outliers between 2–3 numeric measures | **Scatter Chart** |
| Track sequential stage conversion / pipeline drop-off | **Funnel Chart** |

## 7. How Many Measures Each View Takes (Layout Drop Zones)
| View / Chart | Measure Count | Layout Slot(s) |
| :--- | :---: | :--- |
| **Performance Tile / Gauge** | **1** | Single KPI / current value vs. target |
| **Pie Chart** | **1** *(per pie)* | `Slice Size` (% share of whole) |
| **Scatter Chart** *(2D)* | **2** | `X-Axis` + `Y-Axis` |
| **Bubble Chart** *(3D)* | **3** | `X-Axis` + `Y-Axis` + `Bubble Size` |
| **Tree Map** | **2** | `Size By` + `Color By` |
| **Funnel Chart** | **1–2** | `Actual` (+ optional `Target`) |
| **Line-Bar Combo** | **2+** | Dual Y-axes (e.g., Bars = Revenue, Line = Margin %) |
| **Bar / Line / Area / Trellis** | **1+ (Many)** | Multiple stacked/grouped series or mini-charts |
| **Table / Pivot Table** | **Any (0+ / Many)** | Flat columns or Matrix cells (`Measure Labels`) |
