# Explicit Cursors & Cursor Variables - Notes

## 1. Explicit Cursor Lifecycle (DECLARE, OPEN, FETCH, CLOSE)
- **Purpose**: Gives row-by-row programmatic control over multi-row SQL queries (remember: `SELECT ... INTO` fails with `ORA-01422` for 2+ rows).
- **4-Stage Lifecycle**:
  ```sql
  DECLARE
    CURSOR c_emp IS SELECT employee_id, last_name FROM employees WHERE department_id = 90;
    v_id   employees.employee_id%TYPE;
    v_name employees.last_name%TYPE;
  BEGIN
    OPEN c_emp;                              -- 1. Executes query & identifies active set
    LOOP
      FETCH c_emp INTO v_id, v_name;         -- 2. Loads current row & advances pointer
      EXIT WHEN c_emp%NOTFOUND;
      DBMS_OUTPUT.PUT_LINE(v_id || ': ' || v_name);
    END LOOP;
    CLOSE c_emp;                             -- 3. Releases memory/context area
  END;
  ```
- **Lifecycle Error Traps**:
  - **`CURSOR_ALREADY_OPEN` (`ORA-06511`)**: Calling `OPEN` on an already open cursor without closing it first.
  - **`INVALID_CURSOR` (`ORA-01001`)**: Calling `FETCH` or `CLOSE` on a cursor that has not been opened yet (or was already closed).
  - **Cursor Leak**: Failing to `CLOSE` explicit cursors exhausts database limits (`ORA-01000: maximum open cursors exceeded`).

## 2. Explicit Cursor Attributes & The %NOTFOUND Placement Trap
- **4 Cursor Attributes**:
  | Attribute | Before `OPEN` | Open (Before 1st `FETCH`) | Open (1st `FETCH` succeeds) | Open (`FETCH` hits end) | After `CLOSE` |
  | :--- | :--- | :--- | :--- | :--- | :--- |
  | **`%ISOPEN`** | `FALSE` | **`TRUE`** | `TRUE` | `TRUE` | `FALSE` |
  | **`%FOUND`** | `INVALID_CURSOR` | `NULL` | `TRUE` | `FALSE` | `INVALID_CURSOR` |
  | **`%NOTFOUND`** | `INVALID_CURSOR` | `NULL` | `FALSE` | `TRUE` | `INVALID_CURSOR` |
  | **`%ROWCOUNT`** | `INVALID_CURSOR` | **`0`** | `1` (cumulative count) | Stays at final row count | `INVALID_CURSOR` |
- **The Stale-Buffer / Duplicate Last-Row Trap**:
  - When `FETCH` reaches the end of the result set and finds no row, it leaves the target variables holding the **previous row's values** and sets `%NOTFOUND := TRUE`.
  - Therefore, **`EXIT WHEN c_emp%NOTFOUND;` MUST be placed immediately after `FETCH`** and *before* processing logic—putting `EXIT WHEN` at the bottom of the loop processes the final row **twice**!

## 3. Cursor FOR Loops (Implicit Automation)
- **Syntax**:
  ```sql
  FOR r_emp IN c_emp LOOP
    DBMS_OUTPUT.PUT_LINE(r_emp.employee_id || ': ' || r_emp.last_name);
  END LOOP;
  ```
- **Inline Subquery Form**: `FOR r_emp IN (SELECT employee_id, last_name FROM employees) LOOP ... END LOOP;` (no `CURSOR` declaration needed!).
- **Automatic Management**: Oracle automatically declares `r_emp` as `c_emp%ROWTYPE`, performs `OPEN`, `FETCH`, exits cleanly when no rows remain, and automatically executes `CLOSE` when the loop ends (or even if an exception aborts the loop!).
- **Two Classic Traps**:
  1. Never manually call `OPEN`, `FETCH`, or `CLOSE` on a cursor driven by a Cursor `FOR` loop (causes `ORA-06511: cursor already open`).
  2. `r_emp` scope exists strictly inside the loop body and disappears after `END LOOP;`.

## 4. Parameterized Cursors
- **Syntax**:
  ```sql
  CURSOR c_dept_emp (p_dept_id NUMBER, p_min_sal NUMBER DEFAULT 5000) IS
    SELECT last_name, salary
    FROM employees
    WHERE department_id = p_dept_id AND salary >= p_min_sal;
  ```
- **Benefits & Rules**:
  - Allows reusing one cursor definition multiple times in a block (`OPEN c_dept_emp(60, 8000); ... CLOSE c_dept_emp; OPEN c_dept_emp(90); ...`).
  - **Datatype Restriction Trap**: Cursor parameters must specify unconstrained datatypes (`NUMBER`, `VARCHAR2`)—never add a length (`p_job VARCHAR2(10)`) or it fails compilation (`PLS-00103`).
  - Also compatible with Cursor `FOR` loops: `FOR r IN c_dept_emp(90) LOOP ... END LOOP;`.

## 5. Locking Rows with FOR UPDATE & WHERE CURRENT OF
- **`FOR UPDATE` Clause**:
  ```sql
  CURSOR c_lock IS
    SELECT employee_id, salary FROM employees WHERE department_id = 60
    FOR UPDATE OF salary NOWAIT;
  ```
  - Acquires exclusive row locks on all qualifying rows at **`OPEN`** time (`NOWAIT` throws `ORA-00054` immediately if locked; `WAIT 5` waits 5 seconds).
- **`WHERE CURRENT OF <cursor_name>`**:
  - Used inside `UPDATE` or `DELETE` to modify the exact row currently fetched without re-scanning via primary key (`UPDATE employees SET salary = salary * 1.1 WHERE CURRENT OF c_lock;`).
- **The `COMMIT` Inside `FOR UPDATE` Loop Trap (`ORA-01002`)**:
  - Issuing `COMMIT` (or `ROLLBACK`) inside a `FOR UPDATE` cursor loop **releases all acquired locks** and invalidates the active `FOR UPDATE` cursor!
  - The very next `FETCH` crashes with: **`ORA-01002: fetch out of sequence`**. Keep `COMMIT` *outside* the loop after `CLOSE`.

## 6. Cursor Variables (SYS_REFCURSOR & Strong vs. Weak REF CURSOR)
- **Why Use Cursor Variables?**: Static cursors are bound to a single fixed query at compile time. A `REF CURSOR` is a dynamic pointer that can be opened for different queries at runtime and returned to external clients (Java, Python, APIs) or other PL/SQL subprograms.
- **Two Forms**:
  - **Weak (Predefined `SYS_REFCURSOR`)**: No fixed return type; can point to any `SELECT` query with any column structure (`v_rc SYS_REFCURSOR;`).
  - **Strong `REF CURSOR`**: Declares a fixed `RETURN` record type (`TYPE t_emp_rc IS REF CURSOR RETURN employees%ROWTYPE;`) for compile-time type safety.
- **Restrictions Trap**:
  - A cursor variable **cannot** be used in a Cursor `FOR` loop (must use `OPEN v_rc FOR SELECT ...`, `FETCH`, `CLOSE`).
  - Cannot be used with `FOR UPDATE` + `WHERE CURRENT OF`.
