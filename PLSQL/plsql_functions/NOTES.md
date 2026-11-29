# Stored Functions & SQL Callability - Notes

## 1. Creating Functions & The Mandatory RETURN Rules
- **Purpose**: A named PL/SQL block specifically built to **calculate and send back (`RETURN`) a single value**—just like built-in SQL functions (`UPPER`, `ROUND`, `NVL`).
- **Syntax**:
  ```sql
  CREATE OR REPLACE FUNCTION get_annual_sal (p_emp_id IN NUMBER)
    RETURN NUMBER
  IS
    v_sal employees.salary%TYPE;
  BEGIN
    SELECT salary * 12 INTO v_sal FROM employees WHERE employee_id = p_emp_id;
    RETURN v_sal;
  END get_annual_sal;
  /
  ```
- **Two Strict `RETURN` Traps**:
  1. **Header Return Clause**: Must say `RETURN datatype` **without** length/size (`RETURN VARCHAR2`, never `RETURN VARCHAR2(20)`).
  2. **The `ORA-06503` Runtime Trap**: Every reachable branch (`IF`/`ELSIF`/`ELSE`) must run a `RETURN value;`! Notice Oracle lets the function **compile** even if you forget `ELSE`, and only crashes **at runtime** when that missing branch hits `END;` without returning:
     `ORA-06503: PL/SQL: Function returned without value`.
- **Immediate Exit**: Running `RETURN value;` immediately exits the function back to the caller (any lines written after `RETURN` in that branch are skipped).

## 2. Stored Procedures vs. Stored Functions Comparison
- | Feature | Stored Procedure | Stored Function |
  | :--- | :--- | :--- |
  | **Main Job** | Perform an action (updates, inserts, logs) | Calculate and return a single answer |
  | **`RETURN` in Header** | Not allowed | **Mandatory** |
  | **`RETURN` Statement** | Optional (`RETURN;` just exits early with no value) | **Mandatory** (`RETURN val;` sends back the answer) |
  | **Usable in `SELECT` / `WHERE`?** | **No** (never allowed inside SQL queries) | **Yes** (as long as purity rules are followed) |
  | **How to Call** | Standalone statement: `proc_name(args);` | Part of an expression: `v_x := fn_name(args);` or `SELECT fn_name(col) ...` |
- **Standalone Call Trap**: Calling a function as a standalone command (`get_annual_sal(100);` or `EXEC get_annual_sal(100);`) without saving/using its return value fails with:
  `PLS-00221: 'GET_ANNUAL_SAL' is not a procedure or is undefined`.

## 3. Calling PL/SQL Functions from SQL Statements (Purity & Restrictions)
- You can use your custom PL/SQL functions right inside `SELECT`, `WHERE`, `GROUP BY`, `ORDER BY`, `VALUES`, and `SET` (e.g., `SELECT last_name, get_tax(salary) FROM employees;`).
- **Why SQL Restricts Functions**: When a `SELECT` query reads rows, Oracle promises it is only *reading* data cleanly without changing the database halfway through. So Oracle bans side-effects inside SQL-called functions:
- **6 Mandatory Rules for Calling a Function Inside SQL**:
  1. **Must Return a SQL Type**: Return value must be a valid SQL column type (`NUMBER`, `VARCHAR2`, `DATE`). Returning PL/SQL-only types (`BOOLEAN`, `RECORD`, Associative Array) crashes SQL with `ORA-00902: invalid datatype` or `PLS-00382`.
  2. **`IN` Parameters Only**: Functions with `OUT` or `IN OUT` parameters **cannot** run inside SQL (`ORA-06572: Function ... has out arguments`).
  3. **No DML Inside `SELECT` (`ORA-14551`)**: A function called from `SELECT` cannot execute `INSERT`, `UPDATE`, `DELETE`, or `MERGE` (unless marked autonomous):
     `ORA-14551: cannot perform a DML operation inside a query`.
  4. **No `COMMIT` / `ROLLBACK` or DDL**: Trying to `COMMIT`, `ROLLBACK`, or alter tables inside a SQL-called function fails with `ORA-14552: cannot perform a DDL, commit or rollback inside a query or DML`.
  5. **Cannot Read/Edit the Same Table Being Updated**: A function called inside `UPDATE employees` or `DELETE FROM employees` cannot query or edit `employees` (`ORA-04091`).
  6. **`DETERMINISTIC` Keyword**: Required in the header (`RETURN NUMBER DETERMINISTIC IS`) if you want to build a **Function-Based Index** on that function (raises `ORA-30553` if missing).
