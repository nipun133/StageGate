# Database Triggers & Mutating Tables - Notes

## 1. DML Trigger Anatomy & Execution Sequence
- **Syntax**:
  ```sql
  CREATE OR REPLACE TRIGGER trg_emp_sal_guard
  BEFORE INSERT OR UPDATE OF salary ON employees
  FOR EACH ROW
  WHEN (NEW.salary > 50000) -- Notice: NO ':' colon inside WHEN clause!
  BEGIN
    DBMS_OUTPUT.PUT_LINE('High salary audit triggered');
  END;
  /
  ```
- **Statement-Level vs. Row-Level**:
  - **Statement-Level** *(Default — omit `FOR EACH ROW`)*: Fires **exactly once** per DML statement (even if the `UPDATE` matches 0 rows or 1,000 rows!).
  - **Row-Level** *(`FOR EACH ROW`)*: Fires once for **each affected row** (0 times if 0 rows match).
- **The `WHEN` Clause Colon Trap**:
  - Inside the `WHEN (...)` header filter, reference `NEW` and `OLD` **without** a colon (`WHEN (NEW.salary > 50000)`). Using `:NEW` in `WHEN` raises `ORA-04076: invalid NEW or OLD specification`. Inside `BEGIN ... END;`, the colon (`:NEW.salary`) is **mandatory**!
- **4-Stage Multi-Row Trigger Firing Sequence**:
  1. `BEFORE STATEMENT` triggers fire once.
  2. For each affected row:
     - `BEFORE EACH ROW` triggers fire.
     - The row DML operation runs & constraints check.
     - `AFTER EACH ROW` triggers fire.
  3. `AFTER STATEMENT` triggers fire once.

## 2. Correlation Identifiers (:NEW vs. :OLD) & Traps
- **Value Matrix Across DML Events**:
  | DML Event | `:OLD` Value | `:NEW` Value |
  | :--- | :--- | :--- |
  | **`INSERT`** | All columns are **`NULL`** | Proposed values being inserted |
  | **`UPDATE`** | Existing row values before change | Proposed new values after change |
  | **`DELETE`** | Existing row values being deleted | All columns are **`NULL`** |
- **Two Classic Traps**:
  1. **Statement-Level `:NEW`/`:OLD` Trap**: Referencing `:NEW` or `:OLD` without `FOR EACH ROW` fails compilation with:
     `ORA-04082: NEW or OLD references not allowed in table level triggers`.
  2. **Modifying `:NEW` in `AFTER` Triggers (`ORA-04084`)**: Assigning/modifying `:NEW.col := ...;` (e.g., auto-generating `created_at := SYSDATE` or `UPPER(:NEW.email)`) is **only legal in `BEFORE EACH ROW`** triggers! Attempting to modify `:NEW` in an `AFTER EACH ROW` trigger raises:
     `ORA-04084: cannot change NEW values for this trigger type`.

## 3. Conditional Predicates (INSERTING, UPDATING, DELETING)
- Combined multi-event triggers inspect which DML fired the trigger using boolean predicates:
  ```sql
  IF INSERTING THEN
    ...
  ELSIF UPDATING('SALARY') THEN -- Optional column name in single quotes (uppercase!)
    ...
  ELSIF DELETING THEN
    ...
  END IF;
  ```
- **Caveat**: Inside `UPDATING('col_name')`, the column name check is case-insensitive (`UPDATING('salary')` and `UPDATING('SALARY')` both work).

## 4. Transaction Control Prohibition (ORA-04092) & PRAGMA AUTONOMOUS_TRANSACTION
- **Strict TCL Prohibition**: Triggers execute as part of the caller's atomic transaction; executing `COMMIT`, `ROLLBACK`, or `SAVEPOINT` inside a trigger is **strictly forbidden** and raises:
  `ORA-04092: cannot COMMIT in a trigger` (or `cannot ROLLBACK in a trigger`).
- **`PRAGMA AUTONOMOUS_TRANSACTION` (Audit Logging Exception)**:
  - Adding `PRAGMA AUTONOMOUS_TRANSACTION;` in the `DECLARE` section of a trigger (or helper procedure) suspends the parent transaction and opens a **completely independent nested transaction**.
  - **Use Case**: Writing security/error audit logs that persist permanently even if the caller's main DML fails and rolls back!
  - **Mandatory Commit Rule**: An autonomous transaction **must** explicitly execute `COMMIT;` or `ROLLBACK;` before returning—forgetting raises `ORA-06519: active autonomous transaction detected and rolled back`.

## 5. The Mutating Table Trap (ORA-04091) & Compound Triggers
- **What is a Mutating Table?**: The table currently being modified by an active `INSERT`, `UPDATE`, or `DELETE` (or affected by `ON DELETE CASCADE`).
- **The Error (`ORA-04091`)**:
  - A **row-level (`FOR EACH ROW`) trigger** **cannot query (`SELECT`) or modify (DML)** the same table that is currently mutating!
  - Doing so immediately raises: **`ORA-04091: table ... is mutating, trigger/function may not see it`** because mid-statement rows are inconsistent.
  - **Famous Single-Row `INSERT` Exception**: Single-row `INSERT INTO emp VALUES (...)` does **not** raise `ORA-04091` when querying `emp`, whereas `INSERT INTO emp SELECT ...`, `UPDATE`, and `DELETE` always mutate!
- **The Modern Oracle Fix: Compound Triggers** *(Oracle 11g+)*:
  - One trigger combines statement-level and row-level timing points sharing local state (`t_ids`), completely eliminating `ORA-04091`:
    ```sql
    CREATE OR REPLACE TRIGGER trg_emp_compound
    FOR UPDATE OF salary ON employees COMPOUND TRIGGER
      TYPE t_dept_set IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
      g_depts t_dept_set;
      AFTER EACH ROW IS BEGIN
        g_depts(:NEW.department_id) := 1; -- Collect affected keys safely
      END AFTER EACH ROW;
      AFTER STATEMENT IS BEGIN
        -- Querying employees here is 100% legal (table is no longer mutating!)
        NULL;
      END AFTER STATEMENT;
    END trg_emp_compound;
    ```

## 6. INSTEAD OF Triggers & DDL/System Triggers
- **`INSTEAD OF` Triggers (Strictly for Views)**:
  - Placed exclusively on **Views** (making complex non-updatable multi-table join/aggregate views support `INSERT`/`UPDATE`/`DELETE`).
  - Fires *instead of* the DML statement; PL/SQL runs custom DML on the underlying base tables.
  - **Two Traps**: (1) `INSTEAD OF` triggers are **implicitly row-level** (`FOR EACH ROW` optional/assumed); (2) Standard `BEFORE`/`AFTER` triggers **cannot** be created on views (`ORA-25001: cannot create this trigger type on views`).
- **DDL & Database Event Triggers**: Created `ON SCHEMA` or `ON DATABASE` for events like `BEFORE DROP`, `AFTER CREATE`, `AFTER LOGON`, or `AFTER SERVERERROR`.
