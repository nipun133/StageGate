# Exception Handling & Propagation - Notes

## 1. Exception Section Anatomy & Predefined Exceptions
- **Purpose**: Catches runtime errors cleanly inside the `EXCEPTION` section instead of letting the whole program crash.
- **Syntax**:
  ```sql
  EXCEPTION
    WHEN exception_name1 OR exception_name2 THEN
      ...
    WHEN OTHERS THEN
      ...
  ```
- **Essential Built-In (Predefined) Exceptions**:
  | Exception Name | Error Code | When It Happens |
  | :--- | :--- | :--- |
  | **`NO_DATA_FOUND`** | `ORA-01403` (`SQLCODE = +100`) | `SELECT ... INTO` gets 0 rows, or reading a deleted/missing collection index |
  | **`TOO_MANY_ROWS`** | `ORA-01422` (`-1422`) | `SELECT ... INTO` gets 2 or more rows |
  | **`ZERO_DIVIDE`** | `ORA-01476` (`-1476`) | Dividing by zero (`x / 0`) |
  | **`VALUE_ERROR`** | `ORA-06502` (`-6502`) | Bad number/string conversion, text too long for variable, or `NULL` assigned to `NOT NULL` in **PL/SQL code** |
  | **`INVALID_NUMBER`** | `ORA-01722` (`-1722`) | Failed text-to-number conversion inside a **SQL statement** |
  | **`DUP_VAL_ON_INDEX`** | `ORA-00001` (`-1`) | Inserting/updating a duplicate value into a `PRIMARY KEY` or `UNIQUE` column |
  | **`CURSOR_ALREADY_OPEN`** | `ORA-06511` (`-6511`) | Opening an already open cursor |
  | **`INVALID_CURSOR`** | `ORA-01001` (`-1001`) | `FETCH` or `CLOSE` on an unopened/closed cursor |
  | **`CASE_NOT_FOUND`** | `ORA-06592` (`-6592`) | `CASE` statement finds no matching `WHEN` and has no `ELSE` |
- **Exam Classic (`VALUE_ERROR` vs. `INVALID_NUMBER`)**:
  - `v_n := TO_NUMBER('abc');` (inside PL/SQL) → raises **`VALUE_ERROR`** (`ORA-06502`).
  - `SELECT TO_NUMBER('abc') INTO v_n FROM DUAL;` (inside SQL) → raises **`INVALID_NUMBER`** (`ORA-01722`).
  - *Note*: `NO_DATA_FOUND` is the **only** error with a positive `SQLCODE` (`+100`); all other Oracle errors return negative codes.

## 2. Non-Predefined Oracle Exceptions (PRAGMA EXCEPTION_INIT)
- **What Is This For?**: Oracle has thousands of `ORA-` error numbers (like `ORA-02292: child record found` when deleting a department that still has employees, or `ORA-01400: cannot insert NULL`) that do **not** have built-in names like `NO_DATA_FOUND`.
- **How to Give One a Catchable Name**: Declare your own `EXCEPTION` variable in `DECLARE`, then link it to that Oracle error number using `PRAGMA EXCEPTION_INIT(name, -number);`:
  ```sql
  DECLARE
    e_child_exists EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_child_exists, -2292); -- Links e_child_exists to ORA-02292
  BEGIN
    DELETE FROM departments WHERE department_id = 90;
  EXCEPTION
    WHEN e_child_exists THEN
      DBMS_OUTPUT.PUT_LINE('Cannot delete department while employees still belong to it.');
  END;
  ```
- **Rule**: `PRAGMA EXCEPTION_INIT` must appear in `DECLARE` right after your `EXCEPTION` declaration.

## 3. User-Defined Exceptions & RAISE_APPLICATION_ERROR
- **Two Ways to Trigger Your Own Business Rules** *(e.g. rejecting negative salary or out-of-stock order)*:
  1. **User-Defined `EXCEPTION` (`RAISE e_name;`)**:
     - Declare `e_invalid_sal EXCEPTION;` in `DECLARE`, trigger manually with **`RAISE e_invalid_sal;`**, and catch it in `EXCEPTION` with `WHEN e_invalid_sal THEN`.
     - If you forget to catch it, the caller just sees a generic error: `ORA-06510: PL/SQL: unhandled user-defined exception`.
  2. **`RAISE_APPLICATION_ERROR(error_num, message [, keep_errors])`**:
     - Built-in procedure that immediately stops execution and sends **both a custom error code AND your custom error message** back to the caller/app (no `DECLARE` needed!).
     - **Valid Code Range Trap**: Your `error_num` **MUST be between `-20000` and `-20999`**. Using `-25000` or `-1` crashes with:
       `ORA-21000: error number argument to raise_application_error of ... is out of range`.
     - Optional 3rd argument (`TRUE`/`FALSE`, default `FALSE`): `TRUE` keeps earlier errors stacked underneath; `FALSE` replaces the stack with just your message.

## 4. WHEN OTHERS, SQLCODE & SQLERRM
- **`WHEN OTHERS` (Catch-All Safety Net)**:
  - Catches any unexpected error not matched by earlier `WHEN` clauses.
  - **Must Be Last Trap**: `WHEN OTHERS` **must always be the final handler** at the bottom of `EXCEPTION`. Putting another `WHEN` after `WHEN OTHERS` fails compilation with:
    `PLS-00370: OTHERS handler must be last among the exception handlers of a block`.
- **Inspecting Error Details (`SQLCODE` & `SQLERRM`)**:
  - `SQLCODE`: Gives the numeric error code (e.g., `-1422`, `+100` for `NO_DATA_FOUND`, or `0` when no error happened).
  - `SQLERRM`: Gives the readable text error message (`SQLERRM(-1403)` looks up the message for code `-1403`).
- **Direct SQL Logging Trap**:
  - You **cannot** put `SQLCODE` or `SQLERRM` directly inside an `INSERT INTO error_log VALUES (SQLCODE, SQLERRM);` SQL statement (`ORA-00904` / `PLS-00231`).
  - **Fix**: Copy them into local variables first (`v_code := SQLCODE; v_msg := SUBSTR(SQLERRM, 1, 200);`), then `INSERT` those variables!

## 5. Exception Propagation & The Declaration Trap
- **How Uncaught Errors Travel (Propagation)**:
  - Suppose an error happens inside a nested **inner** block:
    1. If the inner block **catches and handles** it, PL/SQL finishes the inner handler and **continues running normally** on the very next line of the outer block!
    2. If the inner block does **not** catch it, the error **bubbles upward** to the outer block's `EXCEPTION` section.
    3. If **no** block catches it at all, PL/SQL automatically rolls back uncommitted changes from that failed block and returns the error to the caller.
- **The Declaration Section Trap (Exam Classic)**:
  - If an error happens while initializing a variable inside **`DECLARE`** (e.g., `v_code VARCHAR2(2) := 'TOOLONG';`), **that block's own `EXCEPTION` section CANNOT catch it!**
  - Why? `EXCEPTION` only protects code between `BEGIN` and `EXCEPTION`. A `DECLARE` crash immediately bubbles outward to the enclosing outer block (or caller).
- **Errors Inside Handlers & Re-Raising (`RAISE;`)**:
  - Calling bare **`RAISE;`** inside an `EXCEPTION` handler re-throws the exact same error outward to the caller (commonly used after logging the error to a table so the caller still knows it failed).
