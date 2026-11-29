# Variables, Constants & Anchored Datatypes - Notes

## 1. Scalar Datatypes & PL/SQL vs. SQL Length Limits
- **Common Scalar Datatypes**:
  - `VARCHAR2(size)`: Variable-length character string. **Length Difference Trap**: Maximum length is **32,767 bytes** in PL/SQL, whereas SQL table columns allow a maximum of **4,000 bytes** (or 32,767 only if `MAX_STRING_SIZE = EXTENDED`). Inserting a 5,000-byte PL/SQL `VARCHAR2` into a `VARCHAR2(4000)` column raises `ORA-01461: can bind a LONG value only for insert into a LONG column` (or `ORA-12899`).
  - `CHAR(size)`: Fixed-length space-padded string (max **32,767 bytes** in PL/SQL vs **2,000 bytes** in SQL). Uninitialized `CHAR` defaults to `NULL`, not spaces.
  - `NUMBER(p, s)`: Exact numeric with precision `p` (1–38) and scale `s`. Fractional digits beyond `s` round automatically; integer overflow raises `ORA-06502: PL/SQL: numeric or value error: number precision too large`.
  - `DATE` & `TIMESTAMP`: `DATE` stores century through second; `TIMESTAMP` adds fractional seconds.

## 2. PLS_INTEGER vs. NUMBER & BINARY_INTEGER
- **`PLS_INTEGER`**:
  - Signed integer storing whole numbers from **`-2,147,483,648` to `+2,147,483,647`** (32-bit machine arithmetic).
  - **Why Use It**: Uses native CPU arithmetic instead of Oracle's decimal library arithmetic (`NUMBER`), making it significantly faster for loop counters and heavy math.
  - **Overflow Trap**: Exceeding `2,147,483,647` raises **`ORA-01426: numeric overflow`**.
- **`BINARY_INTEGER`**: Legacy alias functionally identical to `PLS_INTEGER` in Oracle 10g/12c/19c/21c.
- **`SIMPLE_INTEGER`**: Predefined subtype of `PLS_INTEGER` with an implicit `NOT NULL` constraint (must be initialized at declaration) that wraps around on overflow instead of throwing `ORA-01426`.

## 3. BOOLEAN Datatype & Three-Valued Logic
- **Valid Values**: Strictly **`TRUE`**, **`FALSE`**, or **`NULL`** (never quoted strings `'TRUE'` and never `1`/`0`).
- **Three-Valued Logic**:
  - `NOT NULL` evaluates to `NULL`.
  - `TRUE OR NULL` = `TRUE`; `FALSE AND NULL` = `FALSE`; `TRUE AND NULL` = `NULL`.
- **SQL Interoperability Trap**:
  - SQL table columns (through Oracle 21c) have **no `BOOLEAN` datatype**.
  - Passing a PL/SQL `BOOLEAN` variable into a SQL query (`WHERE active = v_flag`) or selecting a column into a `BOOLEAN` raises: `PLS-00382: expression is of wrong type` or `ORA-00902: invalid datatype`.
  - Passing a `BOOLEAN` directly to `DBMS_OUTPUT.PUT_LINE(v_flag)` fails with `PLS-00306: wrong number or types of arguments in call to 'PUT_LINE'`.

## 4. Variable Initialization, NOT NULL & CONSTANT Rules
- **Default Initialization**: Any uninitialized scalar variable automatically starts as **`NULL`**. Always initialize counters (`v_total NUMBER := 0;`) before adding (`v_total := v_total + 1;`) so `NULL` arithmetic doesn't wipe out the sum.
- **Initialization Operators**: Both `:=` and `DEFAULT` are valid in the `DECLARE` section (`v_tax NUMBER DEFAULT 0.05;`).
- **`CONSTANT` Rules**:
  - Syntax: `c_rate CONSTANT NUMBER := 0.18;` (must place `CONSTANT` *before* the datatype).
  - **Trap 1 (Must Initialize)**: Omitting initialization on a `CONSTANT` fails compilation with: `PLS-00322: declaration of a constant '...' must contain an initialization assignment`.
  - **Trap 2 (Read-Only)**: Reassigning a `CONSTANT` in `BEGIN` raises: `PLS-00363: expression '...' cannot be used as an assignment target`.
- **`NOT NULL` Variable Rules**:
  - Syntax: `v_code VARCHAR2(10) NOT NULL := 'INIT';` (`NOT NULL` goes *after* the datatype).
  - **Trap 1 (Must Initialize)**: Declaring `NOT NULL` without a starting value fails compilation with: `PLS-00218: a variable declared NOT NULL must have an initialization assignment`.
  - **Trap 2 (Runtime NULL Assignment)**: Assigning `NULL` to a `NOT NULL` variable at runtime raises: `ORA-06502: PL/SQL: numeric or value error`.

## 5. Anchored Datatypes (%TYPE & %ROWTYPE)
- **`%TYPE` (Scalar Anchoring)**:
  - Syntax: `v_sal employees.salary%TYPE;` (can also anchor to another variable: `v_bonus v_sal%TYPE;`).
  - Automatically inherits the exact datatype and length/precision of the column or variable. Prevents maintenance breaks if a table column is widened (e.g., `VARCHAR2(20)` → `VARCHAR2(100)`).
- **`%ROWTYPE` (Record Anchoring)**:
  - Syntax: `v_emp_rec employees%ROWTYPE;`
  - Creates a composite record containing one field for **every column** in the table, view, or explicit cursor, matching names and datatypes 1:1 (`v_emp_rec.salary`).
- **Critical Constraint Inheritance Trap**:
  - Anchoring to a **database column** (`table.col%TYPE`) inherits the **datatype and size only**—it does **NOT** inherit the table column's `NOT NULL` constraint or `DEFAULT` value (so `v_id employees.employee_id%TYPE;` still starts as `NULL` and allows `NULL`).
  - However, anchoring to **another PL/SQL variable** (`v_copy v_not_null_var%TYPE`) *does* inherit `NOT NULL` (requiring initialization!).
