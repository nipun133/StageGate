# Exception Handling & Propagation - Notes

## 1. Exception Section Anatomy & Predefined Exceptions
- **Syntax**:
  ```sql
  EXCEPTION
    WHEN exception_name1 OR exception_name2 THEN
      ...
    WHEN OTHERS THEN
      ...
  ```
- **Essential Predefined Oracle Exceptions Table**:
  | Exception Name | Error Code | Exact Cause |
  | :--- | :--- | :--- |
  | **`NO_DATA_FOUND`** | `ORA-01403` (`SQLCODE = +100`) | `SELECT ... INTO` returns 0 rows or reading missing collection index |
  | **`TOO_MANY_ROWS`** | `ORA-01422` (`-1422`) | `SELECT ... INTO` returns 2 or more rows |
  | **`ZERO_DIVIDE`** | `ORA-01476` (`-1476`) | Division by zero (`x / 0`) |
  | **`VALUE_ERROR`** | `ORA-06502` (`-6502`) | Arithmetic, conversion, truncation, or `NOT NULL` error in **PL/SQL code** |
  | **`INVALID_NUMBER`** | `ORA-01722` (`-1722`) | Failed string-to-number conversion inside a **SQL statement** |
  | **`DUP_VAL_ON_INDEX`** | `ORA-00001` (`-1`) | Duplicate key inserted/updated in `PRIMARY KEY` or `UNIQUE` index |
  | **`CURSOR_ALREADY_OPEN`** | `ORA-06511` (`-6511`) | Opening an already open explicit cursor |
  | **`INVALID_CURSOR`** | `ORA-01001` (`-1001`) | Fetching or closing an unopened/closed cursor |
  | **`CASE_NOT_FOUND`** | `ORA-06592` (`-6592`) | `CASE` statement fails all `WHEN` branches without an `ELSE` |
- **Exam Distinction (`VALUE_ERROR` vs. `INVALID_NUMBER`)**:
  - `v_n := TO_NUMBER('abc');` (procedural PL/SQL statement) → raises **`VALUE_ERROR`** (`ORA-06502`).
  - `SELECT TO_NUMBER('abc') INTO v_n FROM DUAL;` (SQL statement) → raises **`INVALID_NUMBER`** (`ORA-01722`).

## 2. Non-Predefined Oracle Exceptions (PRAGMA EXCEPTION_INIT)
- **Why Needed?**: Thousands of `ORA-` errors (like `ORA-02292: child record found` or `ORA-01400: cannot insert NULL`) have no predefined PL/SQL name.
- **Syntax**:
  ```sql
  DECLARE
    e_child_exists EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_child_exists, -2292);
  BEGIN
    DELETE FROM departments WHERE department_id = 90;
  EXCEPTION
    WHEN e_child_exists THEN
      DBMS_OUTPUT.PUT_LINE('Cannot delete department while employees exist.');
  END;
  ```
- **Rules**: `PRAGMA EXCEPTION_INIT` is a compiler directive placed immediately after declaring the `EXCEPTION` identifier in `DECLARE`. Note that `-1403` maps to `NO_DATA_FOUND` (prefer predefined names).

## 3. User-Defined Exceptions & RAISE_APPLICATION_ERROR
- **User-Defined Exceptions (Business Logic Errors)**:
  - Declare (`e_invalid_sal EXCEPTION;`), trigger explicitly with **`RAISE e_invalid_sal;`**, and catch in `EXCEPTION` with `WHEN e_invalid_sal THEN`.
  - If unhandled, caller receives generic `ORA-06510: PL/SQL: unhandled user-defined exception`.
- **`RAISE_APPLICATION_ERROR(error_num, message [, keep_errors])`**:
  - Built-in procedure that immediately halts execution and returns a **custom error number and message** directly to the caller/SQL client.
  - **Valid Error Range Trap**: `error_num` **must strictly fall between `-20000` and `-20999`**. Supplying any number outside this range raises:
    `ORA-21000: error number argument to raise_application_error of ... is out of range`.
  - Third parameter (`TRUE`/`FALSE`, default `FALSE`): `TRUE` stacks the new error on top of existing errors; `FALSE` replaces the error stack.

## 4. WHEN OTHERS, SQLCODE & SQLERRM
- **`WHEN OTHERS` Placement Rule**:
  - Catches any exception not explicitly named above it.
  - **Strict Position Trap**: `WHEN OTHERS` **must always be the very last handler** in the `EXCEPTION` section. Placing another `WHEN` clause after `WHEN OTHERS` fails compilation with:
    `PLS-00370: OTHERS handler must be last among the exception handlers of a block`.
- **`SQLCODE` and `SQLERRM`**:
  - `SQLCODE`: Returns the numeric Oracle error code (negative integer like `-1422`, `+100` for `NO_DATA_FOUND`, or `0` if no exception active).
  - `SQLERRM`: Returns the full error message string (`SQLERRM(-1403)` returns the message for that code).
- **Direct SQL Prohibition Trap**:
  - You **cannot** call `SQLCODE` or `SQLERRM` directly inside an `INSERT INTO error_log VALUES (SQLCODE, SQLERRM);` SQL statement (`ORA-00904: invalid identifier` / `PLS-00231`).
  - **Fix**: Assign `v_code := SQLCODE; v_msg := SUBSTR(SQLERRM, 1, 200);` to local variables first, then insert the variables!

## 5. Exception Propagation & The Declaration Trap
- **Propagation Flow**:
  - When an exception occurs inside a nested inner block:
    1. If the inner block **handles** it cleanly, execution skips the rest of the inner block and **resumes normally** at the next statement in the outer block!
    2. If the inner block does **not** catch it, the exception **propagates outward** to the enclosing block's `EXCEPTION` section.
    3. If unhandled all the way to the host environment, PL/SQL rolls back any uncommitted DML executed by that failed block and returns the error to the caller.
- **The Declaration Section Trap (Exam Classic)**:
  - If an error occurs while initializing a variable inside the **`DECLARE`** section (e.g., `v_code VARCHAR2(2) := 'ABCD';`), **that block's own `EXCEPTION` handler will NOT catch it!**
  - Reason: The `EXCEPTION` section only guards statements between `BEGIN` and `EXCEPTION`. Declaration errors immediately propagate outward to the enclosing block or caller.
- **Handler Exception Trap & Re-Raising (`RAISE;`)**:
  - An error raised inside an `EXCEPTION` handler also skips remaining handlers in the same block and propagates outward.
  - Bare **`RAISE;`** inside an `EXCEPTION` handler re-throws the exact current exception outward (after logging it).
