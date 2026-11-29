# Stored Functions & SQL Callability - Notes

## 1. Creating Functions & The Mandatory RETURN Rules
- **Purpose**: A named PL/SQL subprogram specifically designed to **compute and return a single value**.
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
  1. **Header Return Clause**: Must declare `RETURN datatype` (without size constraints, e.g., `RETURN VARCHAR2`, never `RETURN VARCHAR2(20)`).
  2. **The `ORA-06503` Runtime Trap**: Every reachable execution path inside the function body **must execute a `RETURN expr;` statement**! If an `IF` condition fails and execution reaches `END;` without returning, Oracle raises:
     `ORA-06503: PL/SQL: Function returned without value`.
- **Execution Control**: Executing `RETURN` immediately exits the function back to the caller (skipping any subsequent lines).

## 2. Stored Procedures vs. Stored Functions Comparison
- | Feature | Stored Procedure | Stored Function |
  | :--- | :--- | :--- |
  | **Primary Purpose** | Perform an action / process DML | Compute and return a single value |
  | **`RETURN` Clause in Header** | Forbidden | **Mandatory** |
  | **`RETURN` Statement** | Optional (`RETURN;` only exits early without value) | **Mandatory** (`RETURN val;` returns value) |
  | **Invoked Inside `SELECT` / `WHERE`?** | **No** (never callable in SQL queries) | **Yes** (if purity rules are satisfied) |
  | **Standalone Call Syntax** | `proc_name(args);` or `EXEC proc_name;` | Must capture return value: `v_x := fn_name(args);` |
- **Standalone Call Trap**: Calling a function as a standalone statement (`get_annual_sal(100);` or `EXEC get_annual_sal(100);`) fails with: `PLS-00221: 'GET_ANNUAL_SAL' is not a procedure or is undefined`.

## 3. Calling PL/SQL Functions from SQL Statements (Purity & Restrictions)
- Functions can be invoked directly inside SQL `SELECT`, `WHERE`, `GROUP BY`, `ORDER BY`, `VALUES`, and `SET` clauses (e.g., `SELECT last_name, get_tax(salary) FROM employees;`).
- **6 Mandatory Rules for SQL-Callable Functions**:
  1. **SQL-Compatible Return Type**: Must return a valid SQL scalar/object datatype (`NUMBER`, `VARCHAR2`, `DATE`). Functions returning `BOOLEAN`, `RECORD`, or Associative Arrays fail inside SQL (`ORA-00902: invalid datatype` or `PLS-00382`).
  2. **`IN` Parameters Only**: Functions using `OUT` or `IN OUT` parameters **cannot** be called from SQL queries (`ORA-06572: Function ... has out arguments`).
  3. **No DML Inside `SELECT` (`ORA-14551`)**: A function invoked from a `SELECT` query cannot execute `INSERT`, `UPDATE`, `DELETE`, or `MERGE` against any table (unless autonomous). Violation raises:
     `ORA-14551: cannot perform a DML operation inside a query`.
  4. **No DDL or TCL (`COMMIT` / `ROLLBACK`)**: Calling `COMMIT` or `ROLLBACK` inside a SQL-invoked function fails with `ORA-14552: cannot perform a DDL, commit or rollback inside a query or DML`.
  5. **No Side Effects on Query Table**: A function called inside `UPDATE` or `DELETE` cannot query or modify the same table (`ORA-04091`).
  6. **`DETERMINISTIC` Keyword**: Required in the function header (`RETURN NUMBER DETERMINISTIC IS`) whenever creating a Function-Based Index on that function (`ORA-30553` otherwise).
