# PL/SQL Architecture & Block Structure - Notes

## 1. PL/SQL vs. SQL Engines & Context Switching
- **What is PL/SQL?**: Oracle's **Procedural Language** extension to SQL. It combines declarative SQL power with procedural capabilities (variables, conditional branching, loops, and structured error handling).
- **Dual-Engine Architecture**:
  - **PL/SQL Engine**: Processes procedural statements (`IF`, `LOOP`, variable assignments `:=`, exceptions).
  - **SQL Engine**: Processes SQL statements (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, `MERGE`).
- **Context Switching**:
  - Whenever a PL/SQL block executes a SQL statement, the PL/SQL engine pauses, sends the SQL query across to the SQL engine, waits for execution, and receives the result back. This handoff is called a **Context Switch**.
  - **Performance Trap**: Placing SQL statements inside a row-by-row loop (e.g., 10,000 loop iterations = 10,000 context switches) degrades performance drastically. Bulk processing (`BULK COLLECT` and `FORALL`) minimizes context switching.
- **SQL vs. PL/SQL Comparison**:
  | Feature | SQL | PL/SQL |
  | :--- | :--- | :--- |
  | **Paradigm** | Declarative (what data to fetch) | Procedural (step-by-step logic & flow) |
  | **Execution Unit** | Single statement at a time | Full compiled block sent in one network call |
  | **Flow Control / Error Trapping** | None (`CASE` only for expressions) | `IF`, Loops, Exceptions, Variables, Subprograms |
  | **Direct DDL / DCL** | Permitted (`CREATE`, `GRANT`, etc.) | **Forbidden directly** (must use Dynamic SQL) |

## 2. Anonymous Block Structure (DECLARE, BEGIN, EXCEPTION, END)
- **Block Sections**:
  ```sql
  DECLARE          -- Optional: variables, constants, cursors, user exceptions
    v_message VARCHAR2(50) := 'Hello PL/SQL';
  BEGIN            -- Mandatory: executable procedural & SQL statements
    DBMS_OUTPUT.PUT_LINE(v_message);
  EXCEPTION        -- Optional: runtime error handlers
    WHEN OTHERS THEN
      DBMS_OUTPUT.PUT_LINE(SQLERRM);
  END;             -- Mandatory: terminates block
  /                -- Client runner command to execute the block
  ```
- **Section Rules**:
  - Only `BEGIN ... END;` is **mandatory**; `DECLARE` and `EXCEPTION` are **optional**.
  - **Empty Block Compilation Trap**: A block must contain **at least one executable statement** inside `BEGIN ... END;`. Leaving `BEGIN END;` empty raises:
    `PLS-00103: Encountered the symbol "END" when expecting one of the following...`.
  - **Placeholder Fix**: Use `NULL;` (`BEGIN NULL; END;`) when a valid no-op statement is needed.
- **Anonymous Blocks vs. Named Subprograms**:
  - **Anonymous Blocks**: Unnamed, not stored in the database, compiled and executed on demand every time they run.
  - **Named Subprograms** *(Procedures, Functions, Packages, Triggers)*: Compiled once, stored in the database Data Dictionary, and reusable across sessions.

## 3. Lexical Rules, Assignment (:=) & Execution Terminators
- **Assignment vs. Equality Trap**:
  - Assignment strictly uses colon-equals **`:=`** (`v_bonus := 500;`).
  - Comparison/equality strictly uses **`=`** (`IF v_bonus = 500 THEN`).
  - Attempting assignment with `=` (e.g., `v_bonus = 500;`) fails to compile with `PLS-00103`.
- **Statement Terminator (`;`) vs. Block Runner (`/`)**:
  - Every individual statement inside the block (including `DECLARE` lines and `END;`) terminates with a semicolon **`;`**.
  - In SQL*Plus and SQL Developer, hitting Enter after `END;` does **not** execute the block—a forward slash **`/`** on its own line is required to compile and execute the PL/SQL block.
- **Identifiers & Comments**:
  - Identifiers must start with a letter (max 30 bytes prior to 12.2, 128 bytes in Oracle 12.2+/19c) and are case-insensitive unless double-quoted (`"MyVar"`).
  - Comments: Single-line `-- comment` and multi-line `/* comment */`.
- **Single Quotes & Alternative Quoting (`q'[...]'`)**:
  - String literals use single quotes `'...'`. Apostrophes inside strings must be doubled (`'It''s Oracle'`) or wrapped with the `q` operator (`q'[It's Oracle]'`); unescaped apostrophes raise `ORA-01756: quoted string not properly terminated`.

## 4. Nested Blocks, Variable Scope & Qualification Labels
- **Nesting**: A complete `DECLARE ... BEGIN ... EXCEPTION ... END;` block can be nested anywhere inside the `BEGIN` or `EXCEPTION` section of an outer block.
- **Scope & Visibility Rules**:
  - **Outer → Inner**: Variables declared in an outer block are **visible** to all nested inner blocks.
  - **Inner → Outer**: Variables declared inside an inner block are **destroyed when the inner block ends** and are strictly invisible to the outer block. Referencing an inner variable from the outer block raises:
    `PLS-00201: identifier '...' must be declared`.
- **Variable Shadowing & Block Labels (`<<label>>`)**:
  - If an inner block declares a variable with the **exact same name** as an outer block variable, the inner declaration **shadows (hides)** the outer variable within that inner block.
  - To access the outer block's shadowed variable from inside the inner block, label the outer block with `<<outer_blk>>` and qualify the variable: `outer_blk.v_name`.
- **Declaration Order Trap**: A variable must be declared before it is referenced in another declaration or statement (forward references fail compilation).

## 5. Output & Environment (DBMS_OUTPUT & Bind Variables)
- **`DBMS_OUTPUT.PUT_LINE`**:
  - Built-in package procedure used to print lines to an in-memory buffer.
  - **Silent Output Trap**: Output stays invisible unless the client enables `SET SERVEROUTPUT ON;` in the session.
  - **`DBMS_OUTPUT.PUT` vs. `PUT_LINE`**: `PUT` appends text without a newline and does not display anything until `DBMS_OUTPUT.NEW_LINE` or `PUT_LINE` is invoked.
  - **The `BOOLEAN` Print Trap**: `PUT_LINE` accepts `VARCHAR2` (and implicitly converts `NUMBER` and `DATE`), **but SQL/PLSQL cannot implicitly convert `BOOLEAN` to text**. Calling `DBMS_OUTPUT.PUT_LINE(v_flag)` on a `BOOLEAN` raises:
    `PLS-00306: wrong number or types of arguments in call to 'PUT_LINE'`.
- **Bind (Host) Variables**:
  - Declared outside PL/SQL in the client environment (`VARIABLE g_total NUMBER;`) and accessed inside PL/SQL with a colon prefix (`:g_total := 100;`).
  - Retain their values after the anonymous block finishes (`PRINT g_total;`).
- **Substitution Variables (`&var`)**:
  - Resolved by the client **before** sending code to the PL/SQL compiler. Character inputs must be wrapped in single quotes (`v_name VARCHAR2(30) := '&input_name';`).

## 6. Legal vs. Illegal SQL Directly Inside Static PL/SQL & EXECUTE IMMEDIATE
- **Directly Permitted in Static PL/SQL**:
  - Single-row queries **using `INTO`**: `SELECT col INTO v_var FROM table ...;`
  - DML statements: `INSERT`, `UPDATE`, `DELETE`, `MERGE`.
  - Transaction Control (TCL): `COMMIT`, `ROLLBACK`, `SAVEPOINT`.
- **Strictly Illegal Directly in Static PL/SQL**:
  1. **Bare `SELECT` without `INTO`**: Running `SELECT salary FROM employees;` inside `BEGIN ... END;` fails compilation with:
     `PLS-00428: an INTO clause is expected in this SELECT statement`.
  2. **Direct DDL (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`) & DCL (`GRANT`, `REVOKE`)**:
     - Directly writing `TRUNCATE TABLE temp_audit;` inside `BEGIN ... END;` raises:
       `PLS-00103: Encountered the symbol "TRUNCATE" when expecting one of the following...`.
     - **Why**: Static PL/SQL validates object names and dependencies at compile time; DDL modifies schema metadata dynamically.
- **Executing DDL / Dynamic SQL (`EXECUTE IMMEDIATE`)**:
  - Syntax: `EXECUTE IMMEDIATE 'TRUNCATE TABLE temp_audit';` (or with bind values: `EXECUTE IMMEDIATE 'SELECT salary FROM employees WHERE employee_id = :1' INTO v_sal USING v_id;`).
  - **Semicolon Trap**: Never put a trailing semicolon `;` inside a dynamic SQL string (`'TRUNCATE TABLE t;'` raises `ORA-00911: invalid character`). Only dynamic PL/SQL blocks (`'BEGIN proc; END;'`) need `;` inside.
  - **Identifier Bind Trap**: Bind placeholders (`:1`) in `USING` work only for **values**, never table/column names (`ORA-00903: invalid table name`).
