# PL/SQL Architecture & Block Structure - Notes

## 1. PL/SQL vs. SQL Engines & Context Switching
- **What is PL/SQL?**: Oracle's **Procedural Language** extension to SQL. Plainly, SQL asks *what* data you want, while PL/SQL adds programming logic around SQL—variables, `IF/ELSE` branching, loops, functions, and error handling.
- **How the Two Engines Work Together**:
  - **PL/SQL Engine**: Runs programming logic (`IF`, loops, `:=` variable assignments, exception handling).
  - **SQL Engine**: Executes database statements (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, `MERGE`).
- **Context Switching (The Performance Trap)**:
  - Every time a PL/SQL block hits a SQL statement, the PL/SQL engine pauses, hands that SQL query over to the SQL engine, waits for it to finish, and gets the result back. That handoff is called a **Context Switch**.
  - **Example Trap**: Putting an `UPDATE` inside a 10,000-row loop forces **10,000 separate trips** between engines—very slow! Using one bulk SQL statement or `BULK COLLECT`/`FORALL` drops it to **1 trip**.
- **SQL vs. PL/SQL Quick Comparison**:
  | Feature | SQL | PL/SQL |
  | :--- | :--- | :--- |
  | **Style** | Tells Oracle *what* result you want | Tells Oracle *how* step-by-step (variables, loops, `IF`) |
  | **Execution** | Runs one query at a time | Sends an entire block to the DB in one call |
  | **Logic & Error Catching** | No loops or `TRY/CATCH` | Full `IF`, loops, and `EXCEPTION` handlers |
  | **Direct DDL / DCL** | Allowed (`CREATE`, `TRUNCATE`, `GRANT`) | **Not allowed directly** (must wrap in `EXECUTE IMMEDIATE`) |

## 2. Anonymous Block Structure (DECLARE, BEGIN, EXCEPTION, END)
- **What is an Anonymous Block?**: An unnamed, one-time PL/SQL script that you run right away (not saved inside the database).
- **Block Sections**:
  ```sql
  DECLARE          -- Optional: create variables, constants, cursors, custom exceptions
    v_message VARCHAR2(50) := 'Hello PL/SQL';
  BEGIN            -- Mandatory: main code that actually executes
    DBMS_OUTPUT.PUT_LINE(v_message);
  EXCEPTION        -- Optional: catches runtime errors so the block doesn't crash
    WHEN OTHERS THEN
      DBMS_OUTPUT.PUT_LINE(SQLERRM);
  END;             -- Mandatory: ends the block
  /                -- Tells SQL*Plus / SQL Developer to compile and run the block
  ```
- **Section Rules**:
  - Only `BEGIN ... END;` is **mandatory**; `DECLARE` and `EXCEPTION` are **optional**.
  - **Empty Block Trap**: You must put **at least one executable statement** inside `BEGIN ... END;`. Leaving `BEGIN END;` empty fails compilation with:
    `PLS-00103: Encountered the symbol "END" when expecting one of the following...`.
  - **Fix (`NULL;`)**: Write `BEGIN NULL; END;` when you intentionally want a placeholder that does nothing.
- **Anonymous Blocks vs. Named Subprograms**:
  - **Anonymous Blocks**: No name, not stored in the database, re-compiled from scratch every time you run them.
  - **Named Subprograms** *(Procedures, Functions, Packages, Triggers)*: Saved and compiled once inside the database so any session/app can call them by name anytime.

## 3. Basic Syntax Rules, Assignment (:=) & Terminators
- **Assignment (`:=`) vs. Comparison (`=`) Trap**:
  - To store a value in a variable, always use **`:=`** (`v_bonus := 500;`).
  - To compare two values in a condition, use **`=`** (`IF v_bonus = 500 THEN`).
  - Mistakenly writing `v_bonus = 500;` to assign a value fails compilation with `PLS-00103`.
- **Semicolon (`;`) vs. Forward Slash (`/`)**:
  - Every individual statement inside the block (each variable line in `DECLARE`, statements in `BEGIN`, and `END;`) ends with **`;`**.
  - In SQL*Plus / SQL Developer, `;` after `END;` only closes the block text—you must put **`/`** on a new line to actually run the block.
- **Variable Naming Rules (Identifiers) & Comments**:
  - Names must start with a letter (max 30 chars before Oracle 12.2, 128 chars in 12.2+/19c) and are case-insensitive (`v_sal` = `V_SAL`) unless wrapped in double quotes (`"MyVar"`).
  - Comments: `-- single-line comment` and `/* multi-line comment */`.
- **Handling Apostrophes in Strings (`q'[...]'`)**:
  - Strings use single quotes `'...'`. An apostrophe inside text (like `Oracle's`) breaks the string (`ORA-01756: quoted string not properly terminated`) unless you either double it (`'Oracle''s'`) or use the **`q` quote operator** (`q'[Oracle's]'`).

## 4. Nested Blocks, Variable Scope & Block Labels
- **Nested Blocks**: You can place a complete inner `DECLARE ... BEGIN ... EXCEPTION ... END;` block inside the `BEGIN` or `EXCEPTION` section of an outer block.
- **Who Can See Whose Variables (Scope)**:
  - **Outer → Inner (Allowed)**: Any variable declared in the outer block can be used inside nested inner blocks.
  - **Inner → Outer (Forbidden)**: Variables declared inside an inner block **exist only while that inner block runs** and are destroyed at its `END;`. Trying to read an inner variable from the outer block fails compilation with:
    `PLS-00201: identifier '...' must be declared`.
- **Same-Name Shadowing & Block Labels (`<<label>>`)**:
  - If an inner block declares a variable with the **exact same name** (`v_bonus`) as an outer block variable, the inner variable temporarily **hides (shadows)** the outer one while inside the inner block.
  - To still read the outer block's hidden variable from inside the inner block, put a label like `<<outer_blk>>` right before the outer `DECLARE` and access it as `outer_blk.v_bonus`.
- **Declaration Order Trap**: Always declare a variable *before* another variable tries to use it (e.g., `v_a NUMBER := v_b; v_b NUMBER := 5;` fails compilation because `v_b` isn't created yet).

## 5. Printing Output, Bind Variables & User Input (&var)
- **Printing Output (`DBMS_OUTPUT.PUT_LINE`)**:
  - Built-in package procedure that prints text lines from PL/SQL.
  - **Silent Output Trap**: Nothing appears on screen unless you enable `SET SERVEROUTPUT ON;` first in SQL*Plus / SQL Developer.
  - **`PUT` vs. `PUT_LINE`**: `PUT` prints text on the *same line* without a newline and won't flush until `PUT_LINE` or `NEW_LINE` is called.
  - **`BOOLEAN` Print Trap**: `PUT_LINE` can print text, numbers, and dates, **but PL/SQL cannot directly convert `BOOLEAN` (`TRUE`/`FALSE`) into text**. Calling `DBMS_OUTPUT.PUT_LINE(v_flag)` fails with:
    `PLS-00306: wrong number or types of arguments in call to 'PUT_LINE'` (use an `IF` or `CASE` to print `'TRUE'`/`'FALSE'`).
- **Bind (Host) Variables (`VARIABLE` & `:var`)**:
  - Variables created **outside** PL/SQL (in SQL*Plus / SQL Developer) so you can hold values across multiple blocks or print results after a block ends.
  - **How to use**: Declare outside with `VARIABLE g_total NUMBER;`, access inside PL/SQL with a colon (`:g_total := 100;`), and display outside with `PRINT g_total;`.
- **Substitution Variables (`&var`) — Taking User Input**:
  - Used when you want the tool (SQL*Plus / SQL Developer) to **ask/prompt the user to enter a value at runtime** before running the block.
  - **How it works**: Before sending your code to the Oracle compiler, the client swaps `&input_name` with whatever the user typed! (`&var` asks every time; `&&var` asks once and remembers the value for the session.)
  - **The Missing-Quotes Trap on Text Inputs**:
    - For **numbers**, write `v_id NUMBER := &enter_emp_id;` → if user types `100`, code becomes `v_id NUMBER := 100;` (works!).
    - For **strings/dates**, you **MUST wrap `'&var'` in single quotes**: `v_name VARCHAR2(30) := '&enter_name';`.
    - Why? If you omit quotes (`v_name VARCHAR2(30) := &enter_name;`) and user types `Steven`, Oracle compiles `v_name VARCHAR2(30) := Steven;`—treating `Steven` as a missing variable name and crashing with `PLS-00201: identifier 'STEVEN' must be declared`!

## 6. Legal vs. Illegal SQL Inside Static PL/SQL & EXECUTE IMMEDIATE
- **What Runs Directly in Normal (Static) PL/SQL**:
  - Single-row queries **with `INTO`**: `SELECT salary INTO v_sal FROM employees WHERE employee_id = 100;`
  - DML statements: `INSERT`, `UPDATE`, `DELETE`, `MERGE`.
  - Transaction Control (TCL): `COMMIT`, `ROLLBACK`, `SAVEPOINT`.
- **What FAILS If Written Directly in Normal PL/SQL**:
  1. **Plain `SELECT` without `INTO`**: Writing `SELECT salary FROM employees;` directly inside `BEGIN ... END;` fails compilation with:
     `PLS-00428: an INTO clause is expected in this SELECT statement` (Oracle needs to know which variable gets the column values).
  2. **Direct DDL (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`) & DCL (`GRANT`, `REVOKE`)**:
     - Writing `TRUNCATE TABLE temp_audit;` directly fails compilation with:
       `PLS-00103: Encountered the symbol "TRUNCATE" when expecting one of the following...`.
     - **Why**: Normal PL/SQL checks all table and column names before running; commands that create, drop, or alter tables must run dynamically at runtime instead.
- **How to Run DDL / Dynamic SQL (`EXECUTE IMMEDIATE`)**:
  - Wrap the SQL command as a text string: `EXECUTE IMMEDIATE 'TRUNCATE TABLE temp_audit';`.
  - Passing values dynamically uses bind placeholders (`:1`) + `USING`: `EXECUTE IMMEDIATE 'SELECT salary FROM employees WHERE employee_id = :1' INTO v_sal USING v_id;`.
  - **Semicolon Trap**: Never put `;` inside the SQL text string (`'TRUNCATE TABLE t;'` raises `ORA-00911: invalid character`). Only dynamic PL/SQL blocks (`'BEGIN my_proc; END;'`) keep `;` inside the quotes.
  - **Table/Column Bind Trap**: `:1` in `USING` only works for **data values** (`WHERE id = :1`), never table or column names (`ORA-00903: invalid table name`).
