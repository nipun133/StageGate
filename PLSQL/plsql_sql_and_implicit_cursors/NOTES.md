# SQL Inside PL/SQL & Implicit Cursors - Notes

## 1. Single-Row SELECT ... INTO Syntax & Rules
- **Purpose**: Pulls column values from **exactly one row** of a query and stores them into PL/SQL variables (or a `%ROWTYPE` record).
- **Syntax**:
  ```sql
  SELECT first_name, salary
  INTO v_fname, v_sal
  FROM employees
  WHERE employee_id = 100;
  ```
- **Strict Mapping Rules**:
  - The number of columns in `SELECT` must **match** the number of variables in `INTO` (too few raises `ORA-00947: not enough values` or `PLS-00394`; mismatched types raise `ORA-06502` or `PLS-00386`).
  - Leaving out `INTO` in a PL/SQL `SELECT` fails compilation with `PLS-00428: an INTO clause is expected in this SELECT statement`.

## 2. The Classic SELECT INTO Exceptions (NO_DATA_FOUND & TOO_MANY_ROWS)
- **`NO_DATA_FOUND` (`ORA-01403: no data found`)**:
  - Automatically raised when `SELECT ... INTO` finds **0 matching rows**.
- **`TOO_MANY_ROWS` (`ORA-01422: exact fetch returns more than requested number of rows`)**:
  - Automatically raised when `SELECT ... INTO` finds **2 or more rows** (variables can hold only 1 row!).
- **The Aggregate (`COUNT`, `MAX`, `SUM`) Exception Trap**:
  - Aggregate queries *without* `GROUP BY` (`SELECT COUNT(*) INTO v_cnt FROM ...` or `SELECT MAX(salary) INTO v_max FROM ...`) **always return 1 row**—even if no table rows match!
  - Therefore, `SELECT COUNT(*) INTO v_cnt` **never raises `NO_DATA_FOUND`** (`v_cnt` becomes `0`; `MAX`/`SUM`/`AVG` become `NULL`).
  - *Watch out*: If you add `GROUP BY`, then 0 matching rows *does* return 0 rows and raises `NO_DATA_FOUND`.

## 3. Variable-Column Naming Collision Trap
- **Rule**: Inside a SQL query written inside PL/SQL (`SELECT`, `UPDATE`, `DELETE`), if a PL/SQL variable has the **exact same name** as a table column, Oracle assumes you mean the **table column first**!
- **Dangerous Bug Example**:
  ```sql
  DECLARE
    employee_id NUMBER := 105;
  BEGIN
    DELETE FROM employees WHERE employee_id = employee_id; -- Wipes the ENTIRE table!!
  END;
  ```
  - Why? Oracle reads both sides of `employee_id = employee_id` as the **column**, which is true for every employee whose ID is not null—deleting every row!
- **Safe Fix**: Always prefix variables with `v_` (`v_employee_id`), parameters with `p_`, constants with `c_`, or label the block (`<<main>>`) and write `main.employee_id`.

## 4. DML Statements & Transaction Control Inside PL/SQL
- **Direct DML**: `INSERT`, `UPDATE`, `DELETE`, and `MERGE` run directly inside PL/SQL using your variables as filter/update values (`WHERE department_id = v_dept_id`).
- **Zero-Row DML Does NOT Crash**:
  - Unlike `SELECT ... INTO`, if an `UPDATE` or `DELETE` matches **0 rows**, Oracle raises **NO error** (`NO_DATA_FOUND` is NOT raised)—execution simply continues (`SQL%ROWCOUNT` is `0`).
- **TCL (`COMMIT` / `ROLLBACK` / `SAVEPOINT`)**: Allowed directly inside PL/SQL blocks, though forbidden inside triggers and SQL-called functions.

## 5. Implicit Cursor Attributes (SQL%FOUND, SQL%NOTFOUND, SQL%ROWCOUNT, SQL%ISOPEN)
- **What is the Implicit `SQL` Cursor?**: You don't declare or open it yourself—every time you run a `SELECT ... INTO`, `INSERT`, `UPDATE`, `DELETE`, or `MERGE` inside PL/SQL, Oracle quietly creates an automatic cursor named **`SQL`** behind the scenes to track what happened, then immediately closes it.
- **4 Attributes You Can Check Right After a Query/DML**:
  | Attribute | Type | Value After DML or `SELECT ... INTO` |
  | :--- | :--- | :--- |
  | **`SQL%ROWCOUNT`** | `NUMBER` | How many rows were touched/fetched (`0` if none; `1` after valid `SELECT INTO`; `NULL` if no SQL has run yet) |
  | **`SQL%FOUND`** | `BOOLEAN` | `TRUE` if >= 1 row affected; `FALSE` if 0 rows affected; `NULL` before any SQL |
  | **`SQL%NOTFOUND`** | `BOOLEAN` | `TRUE` if 0 rows affected; `FALSE` if >= 1 row affected; `NULL` before any SQL |
  | **`SQL%ISOPEN`** | `BOOLEAN` | **Always `FALSE`** (because Oracle closes the implicit cursor immediately after the statement finishes) |
- **The Overwrite Trap**:
  - Every new SQL statement or `COMMIT` immediately overwrites all `SQL%` attributes!
  - Always save `v_rows := SQL%ROWCOUNT;` on the **very next line** after your `UPDATE`/`DELETE`—before running `COMMIT` or logging to another table.
