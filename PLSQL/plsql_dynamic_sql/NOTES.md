# Dynamic SQL & Object Dependencies - Notes

## 1. Why Static PL/SQL Fails & EXECUTE IMMEDIATE Syntax
- **When Static PL/SQL Cannot Compile**:
  1. Executing **DDL** (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`) or **DCL** (`GRANT`, `REVOKE`) inside PL/SQL.
  2. Supplying table names, column names, or `WHERE` clauses dynamically at runtime.
- **Native Dynamic SQL (`EXECUTE IMMEDIATE`) Syntax**:
  ```sql
  EXECUTE IMMEDIATE dynamic_sql_string
    [INTO {variable1 [, variable2]... | record}]
    [USING [IN | OUT | IN OUT] bind_arg1 [, bind_arg2]...];
  ```
- **The Trailing Semicolon Trap**:
  - Never include a trailing `;` at the end of a dynamic SQL statement string (e.g., `'TRUNCATE TABLE temp_log;'` raises `ORA-00911: invalid character`).
  - **Exception**: Dynamic **PL/SQL blocks** (`'BEGIN my_proc(:1); END;'`) **must** end with `;` inside the string!

## 2. Dynamic Queries (INTO), Bind Variables (USING) & SQL Injection
- **Using `INTO` & `USING` Safely**:
  ```sql
  EXECUTE IMMEDIATE 'SELECT salary FROM employees WHERE employee_id = :id'
    INTO v_sal
    USING v_emp_id;
  ```
- **Why Bind Variables (`:placeholder` + `USING`) Matter**:
  1. **Blocks SQL Injection**: Prevents user strings like `'1 OR 1=1'` from altering query structure.
  2. **Performance (Soft Parses)**: Reuses the same shared SQL cursor in Oracle's Library Cache instead of hard-parsing every literal value.
- **Positional vs. Name-Based Placeholder Matching Trap**:
  - In a **dynamic SQL statement**, placeholders (`:a`, `:a`) are matched **strictly by position**—repeating `:a` twice requires passing **two** arguments in `USING`!
  - In a **dynamic PL/SQL block** (`BEGIN ... END;`), duplicate placeholder names match **by name** (pass once in `USING`).
- **Multi-Row Dynamic Queries**: Use `EXECUTE IMMEDIATE ... BULK COLLECT INTO coll;` or `OPEN sys_refcursor FOR v_sql USING ...;`.

## 3. The Identifier Binding Trap (Table & Column Names)
- **Strict Bind Restriction**: Bind placeholders (`:1`, `:tbl`) can **only** substitute **literal data values** (like numbers, dates, strings in `WHERE` or `VALUES`)—never schema object names, table names, column names, or SQL keywords!
- **Trap Example**:
  ```sql
  EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM :tbl_name' INTO v_cnt USING 'EMPLOYEES';
  ```
  Raises: **`ORA-00903: invalid table name`** (Oracle treats `:tbl_name` literally, not as table identifier).
- **Safe Pattern**: Concatenate the table name string AND validate it against injection using `DBMS_ASSERT.SIMPLE_SQL_NAME(p_table_name)` (or `SQL_OBJECT_NAME`):
  `EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || DBMS_ASSERT.SIMPLE_SQL_NAME(p_tbl) INTO v_cnt;`

## 4. Object Dependencies & Compilation Invalidation
- **Direct vs. Indirect Dependencies**:
  - **Direct Dependency**: Procedure `P1` queries table `EMPLOYEES` (`P1` directly depends on `EMPLOYEES`).
  - **Indirect Dependency**: Procedure `P2` calls `P1` (`P2` indirectly depends on `EMPLOYEES` via `P1`).
  - Inspected via `USER_DEPENDENCIES` (`NAME`, `TYPE`, `REFERENCED_NAME`, `REFERENCED_TYPE`).
- **Invalidation Rules**:
  - Dropping or altering an underlying table column or a **Package Specification** automatically sets dependent procedures/views/triggers to **`INVALID`** status in `USER_OBJECTS`.
  - **Package Immunity**: Recompiling only a **Package Body** does **not** invalidate external dependents (since the public Spec signature did not change).
- **Automatic Runtime Recompilation**: When an `INVALID` procedure is next called, Oracle automatically tries to recompile it; if successful, it becomes `VALID` and runs seamlessly; if broken (e.g., referenced column was dropped), the call fails with `ORA-04063` / `ORA-06575`.
