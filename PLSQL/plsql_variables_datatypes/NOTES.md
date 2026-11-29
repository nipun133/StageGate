# Variables, Constants & Anchored Datatypes - Notes

## 1. Scalar Datatypes & PL/SQL vs. SQL Length Limits
- **What is a Scalar Variable?**: A variable that holds **one single value** at a time (like one number, string, or date), rather than a whole row or list.
- **Common Scalar Datatypes**:
  - `VARCHAR2(size)`: Variable-length text string. **Length Limit Trap**: Can hold up to **32,767 bytes** inside PL/SQL variables, whereas a database table column normally caps at **4,000 bytes** (or 32,767 only if DBA enables `MAX_STRING_SIZE = EXTENDED`). Inserting a 5,000-byte PL/SQL `VARCHAR2` into a `VARCHAR2(4000)` column fails with `ORA-01461` or `ORA-12899`.
  - `CHAR(size)`: Fixed-length text string padded with trailing spaces (max **32,767 bytes** in PL/SQL vs **2,000 bytes** in SQL table columns). An uninitialized `CHAR` starts as `NULL`, *not* spaces.
  - `NUMBER(p, s)`: Exact numeric where `p` = total digits allowed (1–38) and `s` = digits after the decimal point.
    - **How `NUMBER(5, 2)` works**: Allows up to **3** integer digits (`5 - 2 = 3`, max `999.99`) and **2** decimal digits. Extra decimal digits (`12.349` → `12.35`) round silently, while too many integer digits (`1234.56`) crash with `ORA-06502: PL/SQL: numeric or value error: number precision too large`.
  - `DATE` & `TIMESTAMP`: `DATE` stores year/month/day + hours/minutes/seconds; `TIMESTAMP` adds fractional seconds.

## 2. PLS_INTEGER vs. NUMBER & BINARY_INTEGER
- **`PLS_INTEGER`**:
  - Fast whole-number integer datatype storing values from **`-2,147,483,648` to `+2,147,483,647`**.
  - **Why Use It Over `NUMBER`?**: `PLS_INTEGER` uses your CPU's built-in hardware integer math instead of Oracle's decimal math library (`NUMBER`), making loop counters and heavy integer calculations noticeably faster.
  - **Overflow Trap**: Exceeding `2,147,483,647` fails at runtime with **`ORA-01426: numeric overflow`**.
- **`BINARY_INTEGER`**: Older legacy name that works identically to `PLS_INTEGER` in modern Oracle (10g–21c).

## 3. BOOLEAN Datatype & Three-Valued Logic
- **Valid Values**: Strictly **`TRUE`**, **`FALSE`**, or **`NULL`** (never put quotes `'TRUE'`, and never assign `1` or `0`—that causes a type error).
- **Three-Valued Logic (How `NULL` Means "Unknown")**:
  - `NOT NULL` stays **`NULL`** (the opposite of *unknown* is still *unknown*).
  - `TRUE OR NULL` = **`TRUE`** (if one side is definitely true, `OR` succeeds regardless of the unknown side).
  - `FALSE AND NULL` = **`FALSE`** (if one side is definitely false, `AND` fails regardless of the unknown side).
  - `TRUE AND NULL` = **`NULL`** (since the unknown side might be false, you can't confirm both are true).
- **SQL Compatibility Traps**:
  - SQL table columns (prior to Oracle 23ai) have **no `BOOLEAN` column type**.
  - Using a PL/SQL `BOOLEAN` directly inside a SQL query (`WHERE active = v_flag`) fails with `PLS-00382: expression is of wrong type` or `ORA-00902: invalid datatype`.
  - Passing a `BOOLEAN` straight to `DBMS_OUTPUT.PUT_LINE(v_flag)` fails with `PLS-00306: wrong number or types of arguments in call to 'PUT_LINE'`.

## 4. Variable Initialization, NOT NULL & CONSTANT Rules
- **Uninitialized Variables Default to `NULL`**:
  - Any variable declared without a value starts as **`NULL`**.
  - **Math Trap**: Adding to an uninitialized counter (`v_total NUMBER; v_total := v_total + 1;`) produces `NULL` (`NULL + 1 = NULL`)! Always initialize counters to `0` (`v_total NUMBER := 0;`).
- **Two Ways to Initialize**: Both `:=` and `DEFAULT` work identically in `DECLARE` (`v_tax NUMBER DEFAULT 0.05;`).
- **`CONSTANT` Rules** *(Fixed Read-Only Value)*:
  - Syntax: `c_rate CONSTANT NUMBER := 0.18;` — notice `CONSTANT` goes **before** the datatype.
  - **Trap 1 (Must Give Starting Value)**: Writing `c_rate CONSTANT NUMBER;` without `:= ...` fails compilation with `PLS-00322`.
  - **Trap 2 (Cannot Reassign Later)**: Trying to change `c_rate := 0.20;` in `BEGIN` fails compilation with `PLS-00363: expression 'C_RATE' cannot be used as an assignment target`.
- **`NOT NULL` Variable Rules** *(Never Allowed to Be Empty)*:
  - Syntax: `v_code VARCHAR2(10) NOT NULL := 'INIT';` — notice `NOT NULL` goes **after** the datatype.
  - **Trap 1 (Must Give Starting Value)**: Writing `v_code VARCHAR2(10) NOT NULL;` without an initial value fails compilation with `PLS-00218: a variable declared NOT NULL must have an initialization assignment`.
  - **Trap 2 (Setting to `NULL` Later)**: Assigning `v_code := NULL;` at runtime crashes with `ORA-06502: PL/SQL: numeric or value error`.

## 5. Anchored Datatypes (%TYPE & %ROWTYPE)
- **Why Anchor Instead of Hardcoding Sizes?**: If a table column is `VARCHAR2(20)` today and later expanded to `VARCHAR2(100)`, hardcoded PL/SQL variables start failing with truncation errors. Anchoring automatically matches the table's definition.
- **`%TYPE` (Copies One Column or Variable's Type)**:
  - Example: `v_sal employees.salary%TYPE;` (or copy another variable: `v_bonus v_sal%TYPE;`).
  - Automatically copies the exact datatype and length/precision.
- **`%ROWTYPE` (Copies All Columns of a Table/Cursor as One Record)**:
  - Example: `v_emp_rec employees%ROWTYPE;`
  - Creates a record variable with one field per column (`v_emp_rec.first_name`, `v_emp_rec.salary`), making `SELECT * INTO v_emp_rec FROM employees ...;` super clean.
- **Important `NOT NULL` Inheritance Trap**:
  - Anchoring to a **database column** (`employees.employee_id%TYPE`) copies **only the datatype and size**—it does **NOT** copy the column's `NOT NULL` constraint or `DEFAULT` value (so `v_id` still starts as `NULL`!).
  - However, anchoring to **another PL/SQL variable** declared `NOT NULL` (`v_copy v_not_null_var%TYPE;`) **DOES copy `NOT NULL`**, so `v_copy` must also be given a starting value or compilation fails (`PLS-00218`).
