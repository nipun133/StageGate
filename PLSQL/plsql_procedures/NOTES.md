# Stored Procedures & Parameter Modes - Notes

## 1. Creating, Compiling & Invoking Stored Procedures
- **Syntax**:
  ```sql
  CREATE OR REPLACE PROCEDURE raise_salary (
    p_emp_id IN NUMBER,
    p_amount IN NUMBER DEFAULT 500
  ) IS
    v_old_sal employees.salary%TYPE; -- No DECLARE keyword!
  BEGIN
    UPDATE employees SET salary = salary + p_amount WHERE employee_id = p_emp_id;
  END raise_salary;
  /
  ```
- **Anatomy Rules**:
  - Uses **`IS` or `AS`** between the parameter header and local variable declarations (never `DECLARE`).
  - `OR REPLACE` updates an existing procedure without dropping its granted privileges (`GRANT EXECUTE`).
- **Invocation Methods**:
  - Inside PL/SQL block: `raise_salary(100, 1000);` (no `EXEC`).
  - SQL*Plus / SQL Developer command line: `EXECUTE raise_salary(100, 1000);` or `EXEC raise_salary(100);`.
  - Universal SQL `CALL` statement: `CALL raise_salary(100, 1000);` (parentheses required even with zero arguments).
- **Checking Compile Errors**: `SHOW ERRORS PROCEDURE raise_salary;` or query `USER_ERRORS`.

## 2. Parameter Modes: IN, OUT, IN OUT
- **Comparison Matrix**:
  | Mode | Default? | Passed Value Source | Inside Procedure | Caller Sees Changes? |
  | :--- | :--- | :--- | :--- | :--- |
  | **`IN`** | **Yes** | Literal, expression, constant, or variable | **Read-only constant** (cannot assign to it) | N/A |
  | **`OUT`** | No | **Must be a variable** | Starts uninitialized (`NULL`); write-target | Yes (on normal return) |
  | **`IN OUT`** | No | **Must be a variable** | Readable initial value AND writable | Yes (on normal return) |
- **Critical Parameter Traps**:
  1. **Unconstrained Datatypes Only**: Parameter headers **must omit sizes/precision** (`p_name VARCHAR2`, `p_id NUMBER`). Writing `p_name VARCHAR2(30)` raises `PLS-00103`.
  2. **Writing to `IN` Parameter**: Assigning `p_emp_id := 200;` inside the procedure fails compilation with: `PLS-00363: expression 'P_EMP_ID' cannot be used as an assignment target`.
  3. **Passing Literal to `OUT` / `IN OUT`**: Calling `get_dept(10, 'SALES')` when parameter 2 is `OUT` fails with `PLS-00363: expression 'SALES' cannot be used as an assignment target`.
  4. **`OUT` Variable Wiping Trap**: Regardless of what value the caller's variable holds before invoking an `OUT` parameter, PL/SQL resets it to `NULL` upon entering the procedure.

## 3. Parameter Passing Notations & DEFAULT
- **Three Passing Notations**:
  1. **Positional**: `adjust_pay(100, 500, 0.1);` — matched strictly by position.
  2. **Named (`=>`)**: `adjust_pay(p_pct => 0.1, p_emp_id => 100);` — order independent; great for skipping middle `DEFAULT` parameters.
  3. **Mixed**: Positional parameters **first**, named parameters **after** (`adjust_pay(100, p_pct => 0.1);`).
- **Notation Error Trap**: Placing a positional argument *after* a named argument (`adjust_pay(p_emp_id => 100, 500);`) fails compilation with:
  `PLS-00312: a positional parameter association may not follow a named association`.
- **`DEFAULT` Rule**: Only `IN` parameters can specify `DEFAULT` or `:=`. Adding `DEFAULT` to `OUT` or `IN OUT` raises `PLS-00230: OUT and IN OUT formal parameters may not have default expressions`.

## 4. NOCOPY Hint & Pass-by-Reference vs. Pass-by-Value
- **Default Mechanism**:
  - `IN` passes **by reference** (zero memory copy; fast).
  - `OUT` and `IN OUT` pass **by value** (PL/SQL copies the value into a local buffer, works on it, and copies back to the caller's variable **only if the procedure finishes without an unhandled exception**).
- **`NOCOPY` Compiler Hint** (`p_big_tab IN OUT NOCOPY t_large_table`):
  - Tells Oracle to pass `OUT`/`IN OUT` **by reference** to avoid expensive memory copying on large collections/records.
- **The Unhandled Exception Caveat**:
  - With default pass-by-value, an unhandled exception inside the procedure leaves the caller's variable **unchanged**.
  - With `NOCOPY`, modifications write straight into the caller's memory—so if an unhandled exception aborts halfway, the caller's variable ends up **partially mutated**!

## 5. Invoker Rights vs. Definer Rights (AUTHID) & Dropping
- **Definer Rights (`AUTHID DEFINER` — Default)**:
  - Procedure executes with the **privileges of the user who created/owns it**, and unqualified table names resolve in the **owner's schema**.
  - Roles are **disabled** inside Definer Rights stored units (direct object privileges are required!).
- **Invoker Rights (`AUTHID CURRENT_USER`)**:
  - Procedure executes with the **privileges of the calling user**, and unqualified table names resolve in the **caller's schema** (roles remain active).
- **Dropping**: `DROP PROCEDURE proc_name;`.
