# Data Model: List of Values (LOVs) & Parameters - Notes

## 1. List of Values (LOVs) — SQL Query vs. Fixed Data
- **What is an LOV?**: A dropdown/menu list defined in the Data Model so users can pick valid inputs for a Parameter instead of typing IDs from memory.
- **Two Types of LOVs**:
  1. **SQL Query**: Dynamic list fetched live from Fusion tables (e.g., `SELECT name, organization_id FROM hr_operating_units ORDER BY 1`).
  2. **Fixed Data**: Hardcoded static Label/Value pairs typed manually (great for small fixed lists like Status: `'Approved'` / `'A'`, `'Draft'` / `'D'`).
- **The 2-Column Display vs. Value Rule (CLASSIC MCQ TRAP)**:
  - When a SQL Query LOV returns **2 columns**:
    - **Column 1** = **Display Label** shown to the user in the dropdown (e.g., `department_name`: `'Finance'`).
    - **Column 2** = **Passed Value** sent into the SQL Parameter (e.g., `department_id`: `3000001`).
  - If your SQL LOV selects **only 1 column**, that single column is used as **both** the displayed text and the passed value!

## 2. Parameters & SQL Binding (`:p_name`)
- **What is a Parameter?**: A runtime input field shown above the report so users can filter data (by Date, Business Unit, Status, etc.) before running.
- **3 Common Parameter Types**:
  - **Text**: Free-form text/number input box (can use `%` wildcards if SQL uses `LIKE`).
  - **Menu**: Dropdown/list of values attached to an **LOV** defined in the Data Model.
  - **Date**: Calendar date picker with a specified **Date Format String** (e.g., `yyyy-MM-dd` or `MM-dd-yyyy`).
- **How to Bind a Parameter in Your Data Set Query**:
  - Prefix the exact Parameter **`Name`** with a **colon `:`** inside your SQL `WHERE` clause:
    `WHERE department_id = :p_dept_id AND hire_date >= :p_from_date`
  - Key Parameter Settings:
    - **Default Value**: Pre-filled starting value when the report opens (`{$SYSDATE()$}` works for current system date!).
    - **Mandatory**: Forces the user to enter/pick a value before running.
    - **Row Placement (`1`, `2`, ...)**: Controls which row on the parameter bar displays this prompt.
    - **Refresh other parameters on change**: Reloads dependent/cascading LOV parameters whenever this parent parameter changes!

## 3. Menu Parameter Traps ("Multiple Selection" & "Can Select All")
- **Trap 1 — Single-Value `=` vs. `Multiple Selection`**:
  - Checking **Multiple Selection** lets the user pick multiple values at once from the Menu dropdown.
  - You **MUST** write **`WHERE col IN (:p_param)`** in your SQL query—writing **`WHERE col = :p_param` crashes** at runtime when more than 1 value is picked!
- **Trap 2 — `Can select all` (`NULL Value Passed` vs. `All Values Passed`)**:
  - Checking **Can select all** adds an `"All"` option in the dropdown, controlled by two modes:
  | Option | What BIP Passes Into `:p_param` When "All" Is Picked | SQL Pattern Required & Gotcha |
  | :--- | :--- | :--- |
  | **`NULL Value Passed`** *(Recommended Default)* | Passes **`NULL`** into `:p_param` | SQL must explicitly handle `NULL`: `WHERE (dept_id IN (:p_dept) OR :p_dept IS NULL)` (otherwise `dept_id IN (NULL)` returns **0 rows**!) |
  | **`All Values Passed`** | Passes **every single LOV value** comma-separated | Works with simple `IN (:p_dept)`, **BUT crashes (`ORA-01795`)** if your LOV has more than **1,000 items**! |
