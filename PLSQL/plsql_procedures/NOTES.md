# Stored Procedures & Parameter Modes - Notes

## 1. Creating, Compiling & Invoking Stored Procedures
- **What Is a Stored Procedure?**: A named PL/SQL block **saved permanently in the database** to perform an action (like giving raises, inserting logs, or running business steps).
- **Syntax**:
  ```sql
  CREATE OR REPLACE PROCEDURE raise_salary (
    p_emp_id IN NUMBER,
    p_amount IN NUMBER DEFAULT 500
  ) IS
    v_old_sal employees.salary%TYPE; -- Uses IS/AS instead of DECLARE!
  BEGIN
    UPDATE employees SET salary = salary + p_amount WHERE employee_id = p_emp_id;
  END raise_salary;
  /
  ```
- **Syntax Rules**:
  - Always uses **`IS` or `AS`** before local variables—**never `DECLARE`**.
  - `OR REPLACE` updates the procedure cleanly without erasing existing `GRANT EXECUTE` permissions given to other users.
- **How to Run (Call) It**:
  - From inside another PL/SQL block: `raise_salary(100, 1000);` (no `EXEC`).
  - From SQL*Plus / SQL Developer prompt: `EXECUTE raise_salary(100, 1000);` or `EXEC raise_salary(100);`.
  - Using SQL `CALL`: `CALL raise_salary(100, 1000);` (must include `()` even if there are zero arguments!).
- **Debugging & Deleting**: Run `SHOW ERRORS PROCEDURE raise_salary;` (or query `USER_ERRORS`) to see compilation mistakes; remove with `DROP PROCEDURE proc_name;`.

## 2. Parameter Modes: IN, OUT, IN OUT
- **Plain-English Meaning**:
  - **`IN`** *(Default)*: Caller passes data **into** the procedure. The procedure can read it like a constant, **never change it**.
  - **`OUT`**: Procedure sends a result **back out** into the caller's variable. Whatever value the caller's variable had before calling gets **wiped to `NULL`** when the procedure starts!
  - **`IN OUT`**: Caller passes an initial value **in**, the procedure updates it, and sends the modified value **back out** in that same variable.
- **Comparison Table**:
  | Mode | Default? | What Caller Must Pass | Inside Procedure | Caller Sees New Value? |
  | :--- | :--- | :--- | :--- | :--- |
  | **`IN`** | **Yes** | Value, `'abc'`, `10+5`, constant, or variable | **Read-only** (cannot assign to it) | N/A |
  | **`OUT`** | No | **Must be a variable** (cannot pass `'abc'` or `10`) | Starts as `NULL`; assign result to it | Yes (only if no crash/exception) |
  | **`IN OUT`** | No | **Must be a variable** | Reads initial value AND overwrites it | Yes (only if no crash/exception) |
- **4 Classic Parameter Traps**:
  1. **No Sizes Allowed in Parameter Types**: Parameter headers must omit widths (`p_name VARCHAR2`, `p_id NUMBER`). Writing `p_name VARCHAR2(30)` fails compilation (`PLS-00103`).
  2. **Trying to Modify an `IN` Parameter**: Writing `p_emp_id := 200;` inside the procedure fails with `PLS-00363: expression 'P_EMP_ID' cannot be used as an assignment target`.
  3. **Passing Literal to `OUT` / `IN OUT`**: Calling `get_dept(10, 'SALES')` when the 2nd param is `OUT` fails with `PLS-00363: expression 'SALES' cannot be used as an assignment target` (must pass a writable variable like `v_dept`).
  4. **Crash Leaves Caller Variable Unchanged**: If an unhandled exception aborts the procedure partway through, `OUT`/`IN OUT` changes are **not** copied back to the caller's variable.

## 3. Parameter Passing Notations & DEFAULT
- **Three Ways to Pass Arguments**:
  1. **Positional**: `adjust_pay(100, 500, 0.1);` — matched strictly in left-to-right order.
  2. **Named (`=>`)**: `adjust_pay(p_pct => 0.1, p_emp_id => 100);` — any order is fine; lets you skip middle parameters that have `DEFAULT` values!
  3. **Mixed**: Positional arguments **first**, named (`=>`) arguments **after** (`adjust_pay(100, p_pct => 0.1);`).
- **Order Trap (`PLS-00312`)**: Putting a positional value *after* a named argument (`adjust_pay(p_emp_id => 100, 500);`) fails compilation with:
  `PLS-00312: a positional parameter association may not follow a named association`.
- **`DEFAULT` Rule**: Only `IN` parameters can have `DEFAULT` (or `:=`). Putting `DEFAULT` on `OUT` or `IN OUT` raises `PLS-00230: OUT and IN OUT formal parameters may not have default expressions`.
