# Explicit Cursors & SYS_REFCURSOR - Notes

## 1. Explicit Cursor Lifecycle (DECLARE, OPEN, FETCH, CLOSE)
- **Why Do We Need Explicit Cursors?**: `SELECT ... INTO` crashes (`ORA-01422`) whenever a query returns more than 1 row. An **explicit cursor** lets you open a multi-row query and process its rows **one by one** inside a loop.
- **4-Stage Lifecycle**:
  ```sql
  DECLARE
    CURSOR c_emp IS SELECT employee_id, last_name FROM employees WHERE department_id = 90;
    v_id   employees.employee_id%TYPE;
    v_name employees.last_name%TYPE;
  BEGIN
    OPEN c_emp;                              -- 1. Runs the SELECT query and finds matching rows
    LOOP
      FETCH c_emp INTO v_id, v_name;         -- 2. Pulls next row into variables & moves pointer forward
      EXIT WHEN c_emp%NOTFOUND;              -- 3. Stop if no more rows left
      DBMS_OUTPUT.PUT_LINE(v_id || ': ' || v_name);
    END LOOP;
    CLOSE c_emp;                             -- 4. Frees memory held by the cursor
  END;
  ```
- **Common Cursor Lifecycle Errors**:
  - **`CURSOR_ALREADY_OPEN` (`ORA-06511`)**: Trying to `OPEN` a cursor that is already open (must `CLOSE` first).
  - **`INVALID_CURSOR` (`ORA-01001`)**: Calling `FETCH` or `CLOSE` before opening the cursor, or after it has already been closed.
  - **Cursor Leak**: Forgetting `CLOSE` leaves cursors stuck open in memory until you hit the database limit (`ORA-01000: maximum open cursors exceeded`).

## 2. Explicit Cursor Attributes & The %NOTFOUND Placement Trap
- **4 Status Attributes**:
  | Attribute | Before `OPEN` | Open (Before 1st `FETCH`) | Open (1st `FETCH` gets a row) | Open (`FETCH` runs out of rows) | After `CLOSE` |
  | :--- | :--- | :--- | :--- | :--- | :--- |
  | **`%ISOPEN`** | `FALSE` | **`TRUE`** | `TRUE` | `TRUE` | `FALSE` |
  | **`%FOUND`** | `INVALID_CURSOR` | `NULL` | `TRUE` | `FALSE` | `INVALID_CURSOR` |
  | **`%NOTFOUND`** | `INVALID_CURSOR` | `NULL` | `FALSE` | `TRUE` | `INVALID_CURSOR` |
  | **`%ROWCOUNT`** | `INVALID_CURSOR` | **`0`** | `1` (total rows fetched so far) | Keeps final count | `INVALID_CURSOR` |
- **The Duplicate Last-Row Trap (CRITICAL)**:
  - When `FETCH` hits the end and finds no more rows, it sets `%NOTFOUND := TRUE`, **but it leaves your variables holding the previous (last) row's values!**
  - Therefore, **`EXIT WHEN c_emp%NOTFOUND;` MUST sit right after `FETCH`** and *before* your `DBMS_OUTPUT`/processing code. Putting `EXIT WHEN` at the bottom of the loop prints/processes the last row **twice**!

## 3. Cursor FOR Loops (Implicit Automation)
- **Syntax**:
  ```sql
  FOR r_emp IN c_emp LOOP
    DBMS_OUTPUT.PUT_LINE(r_emp.employee_id || ': ' || r_emp.last_name);
  END LOOP;
  ```
- **Shortcut Inline Query**: You don't even need `DECLARE`—just write `FOR r_emp IN (SELECT employee_id, last_name FROM employees) LOOP ... END LOOP;`.
- **Why It's Easier**: Oracle automatically creates the row record `r_emp`, runs `OPEN`, `FETCH`es each row, stops at the end, and automatically runs `CLOSE` when the loop finishes (even if an error occurs inside!).
- **Two Traps**:
  1. Never manually write `OPEN`, `FETCH`, or `CLOSE` for a cursor used in a Cursor `FOR` loop (`ORA-06511: cursor already open`).
  2. `r_emp` exists only *inside* the loop—trying to use `r_emp` after `END LOOP;` fails compilation (`PLS-00201`).

## 4. Parameterized Cursors & SYS_REFCURSOR
- **Parameterized Cursors (Reusable Filter Inputs)**:
  ```sql
  CURSOR c_dept_emp (p_dept_id NUMBER, p_min_sal NUMBER DEFAULT 5000) IS
    SELECT last_name, salary FROM employees WHERE department_id = p_dept_id AND salary >= p_min_sal;
  ```
  - Lets you reuse one cursor query with different inputs (`FOR r IN c_dept_emp(90) LOOP ...`).
  - **Parameter Length Trap**: Never specify a size on cursor parameters (`NUMBER`, `VARCHAR2` only—writing `p_job VARCHAR2(10)` fails with `PLS-00103`).
- **`SYS_REFCURSOR` & Weak vs. Strong `REF CURSOR` (Cursor Variables)**:
  - **What Is a `REF CURSOR`?**: A normal `CURSOR` is locked to one fixed `SELECT` query inside one block. A **`REF CURSOR`** is a **cursor variable** that you can point to *different* `SELECT` queries at runtime (`OPEN v_rc FOR SELECT ...;`) and pass out of stored procedures (`OUT`) to Java, Python, or another PL/SQL block!
  - **Strong vs. Weak `REF CURSOR` Comparison (Exam Classic)**:
    | Feature | Strong `REF CURSOR` | Weak `REF CURSOR` (`SYS_REFCURSOR`) |
    | :--- | :--- | :--- |
    | **Declaration** | Has a **`RETURN` clause**: `TYPE t_emp_rc IS REF CURSOR RETURN employees%ROWTYPE;` | **No `RETURN` clause**: `TYPE t_weak_rc IS REF CURSOR;` (or built-in **`SYS_REFCURSOR`**) |
    | **Flexibility** | **Strict**: Every `OPEN ... FOR` query must return the exact same column structure | **Flexible**: Can open *any* `SELECT` query with any number/type of columns |
    | **Error Checking** | Catches column mismatches at **compile time** (`PLS-00382`) | No compile check—mismatch fails at **runtime** (`ROWTYPE_MISMATCH` / `ORA-06504`) |
  - **Trap**: Neither Strong nor Weak `REF CURSOR` can be used in a Cursor `FOR` loop (`FOR r IN v_rc LOOP`)—you must use `OPEN` / `FETCH` / `CLOSE`.

## 5. Locking Rows with FOR UPDATE & WHERE CURRENT OF
- **`FOR UPDATE` Clause (Prevent Concurrent Edits)**:
  ```sql
  CURSOR c_lock IS
    SELECT employee_id, salary FROM employees WHERE department_id = 60
    FOR UPDATE OF salary NOWAIT;
  ```
  - Immediately **locks** all matching rows as soon as `OPEN` runs, stopping other users from modifying them until your transaction finishes (`NOWAIT` fails right away with `ORA-00054` if someone else already holds a lock; `WAIT 5` waits 5 seconds).
- **`WHERE CURRENT OF <cursor_name>`**:
  - Clean shortcut inside `UPDATE` or `DELETE` meaning *"update/delete the exact row my cursor is sitting on right now"*:
    `UPDATE employees SET salary = salary * 1.1 WHERE CURRENT OF c_lock;`
- **The `COMMIT` Inside `FOR UPDATE` Loop Trap (`ORA-01002`)**:
  - Running `COMMIT` (or `ROLLBACK`) *inside* a `FOR UPDATE` loop unlocks all rows and **breaks the open cursor**!
  - The very next `FETCH` crashes with **`ORA-01002: fetch out of sequence`**. Always put `COMMIT;` *after* the cursor closes.
