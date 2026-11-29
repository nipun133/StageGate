# SQL Inside PL/SQL & Implicit Cursors - Notes

## 1. Single-Row SELECT ... INTO Syntax & Rules
- **Purpose**: Retrieves column values from **exactly one row** of a SQL query directly into PL/SQL variables or a `%ROWTYPE` record.
- **Syntax**:
  ```sql
  SELECT first_name, salary
  INTO v_fname, v_sal
  FROM employees
  WHERE employee_id = 100;
  ```
- **Strict Mapping Rules**:
  - Number of columns/expressions in `SELECT` must **strictly match** the number of target variables in `INTO`. Too few variables raises `PLS-00394: wrong number of values in the INTO list of a FETCH statement` (or `not enough values`); mismatching datatypes raises `ORA-06502` or `PLS-00386`.
  - Omitting `INTO` completely inside PL/SQL raises `PLS-00428: an INTO clause is expected in this SELECT statement`.

## 2. The Classic SELECT INTO Exceptions (NO_DATA_FOUND & TOO_MANY_ROWS)
- **`NO_DATA_FOUND` (`ORA-01403: no data found`)**:
  - Raised automatically when the `SELECT ... INTO` query matches **0 rows**.
- **`TOO_MANY_ROWS` (`ORA-01422: exact fetch returns more than requested number of rows`)**:
  - Raised automatically when the `SELECT ... INTO` query returns **2 or more rows**.
- **The Aggregate Exception Trap**:
  - Single-row aggregate queries without `GROUP BY` (e.g., `SELECT COUNT(*) INTO v_cnt FROM ...` or `SELECT MAX(salary) INTO v_max FROM ...`) **always return 1 row**—even on an empty table!
  - Therefore, `SELECT COUNT(*) INTO v_cnt` **never raises `NO_DATA_FOUND`** (`v_cnt` gets `0`; `MAX`/`SUM`/`AVG` assign `NULL`).
  - *Exception*: Adding `GROUP BY` *can* return 0 rows and raise `NO_DATA_FOUND`.

## 3. Variable-Column Naming Collision Trap
- **Scope Precedence Rule inside SQL Statements**:
  - Inside a SQL statement embedded in PL/SQL (`SELECT`, `UPDATE`, `DELETE`), if a PL/SQL variable shares the **exact same name** as a table column, Oracle resolves the name in favor of the **database column first**.
- **Catastrophic Bug Example**:
  ```sql
  DECLARE
    employee_id NUMBER := 105;
  BEGIN
    DELETE FROM employees WHERE employee_id = employee_id; -- Deletes ALL 107 rows!!
  END;
  ```
  - Oracle parses `WHERE employee_id = employee_id` as comparing the table column to itself (`column = column`), deleting every non-null row in the table!
- **Best Practice**: Prefix all local variables with **`v_`** (`v_employee_id`), parameters with **`p_`** (`p_emp_id`), constants with **`c_`**, or qualify using a block/procedure label (`<<main>>` → `main.employee_id`).

## 4. DML Statements & Transaction Control Inside PL/SQL
- **Direct DML**: `INSERT`, `UPDATE`, `DELETE`, and `MERGE` work natively in PL/SQL using PL/SQL variables as bind values (`WHERE department_id = v_dept_id`).
- **Zero-Row DML Behavior**:
  - Unlike `SELECT ... INTO`, if an `UPDATE` or `DELETE` affects **0 rows**, Oracle does **not** raise `NO_DATA_FOUND`—execution continues normally (`SQL%ROWCOUNT = 0`).
- **TCL in PL/SQL**:
  - `COMMIT`, `ROLLBACK`, and `SAVEPOINT` work inside PL/SQL blocks, though committing inside reusable procedures/triggers is restricted (and forbidden in triggers or functions called from SQL).

## 5. Implicit Cursor Attributes (SQL%FOUND, SQL%NOTFOUND, SQL%ROWCOUNT, SQL%ISOPEN)
- **What is the `SQL` Cursor?**: Whenever PL/SQL executes a `SELECT ... INTO` or a DML statement (`INSERT`, `UPDATE`, `DELETE`, `MERGE`), Oracle automatically opens, processes, and immediately closes an implicit cursor named **`SQL`**.
- **Attribute Summary Table**:
  | Attribute | Return Type | Meaning After DML / `SELECT ... INTO` |
  | :--- | :--- | :--- |
  | **`SQL%ROWCOUNT`** | `NUMBER` (Integer) | Number of rows processed/affected (`0` if none; `1` after successful `SELECT INTO`; `NULL` before any SQL runs in session) |
  | **`SQL%FOUND`** | `BOOLEAN` | `TRUE` if 1 or more rows affected; `FALSE` if 0 rows affected; `NULL` before any SQL |
  | **`SQL%NOTFOUND`** | `BOOLEAN` | `TRUE` if 0 rows affected; `FALSE` if >= 1 row affected; `NULL` before any SQL |
  | **`SQL%ISOPEN`** | `BOOLEAN` | **Always evaluates to `FALSE`** (Oracle automatically closes implicit cursors right after execution completes) |
- **The Attribute Overwrite Trap**:
  - Every subsequent SQL statement or `COMMIT` overwrites all `SQL%` attributes!
  - Always capture `v_rows := SQL%ROWCOUNT;` **immediately** on the line right after the DML statement—before calling another `SELECT`, `INSERT`, or `COMMIT`.
