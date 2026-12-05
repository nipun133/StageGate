# Database Triggers - Notes

## 1. DML Trigger Anatomy & Execution Sequence
- **What is a Trigger?**: PL/SQL code attached to a table or view that Oracle fires **automatically** whenever someone runs `INSERT`, `UPDATE`, or `DELETE`—you never call a trigger directly.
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
- **Statement-Level vs. Row-Level (CRITICAL)**:
  - **Statement-Level** *(Default when you omit `FOR EACH ROW`)*: Fires **exactly once** per DML command, whether the `UPDATE` touches 100 rows or **0 rows**!
  - **Row-Level** *(`FOR EACH ROW`)*: Fires **once for every matching row** (e.g., 3 matching rows = fires 3 times; 0 matching rows = fires 0 times).
- **The `WHEN` Clause Colon Trap**:
  - Inside `WHEN (...)`, write `NEW` and `OLD` **WITHOUT** a colon (`WHEN (NEW.salary > 50000)`). Putting `:NEW` in `WHEN` crashes with `ORA-04076: invalid NEW or OLD specification`.
  - Inside `BEGIN ... END;`, the colon (`:NEW.salary`) is **mandatory**!
- **Multi-Row Trigger Firing Order**:
  1. `BEFORE STATEMENT` triggers fire once.
  2. For each touched row: `BEFORE EACH ROW` → SQL change applied → `AFTER EACH ROW`.
  3. `AFTER STATEMENT` triggers fire once.

## 2. Correlation Identifiers (:NEW vs. :OLD) & Traps
- **What Are `:OLD` and `:NEW`?**: Only available in `FOR EACH ROW` triggers—`:OLD` holds the column's value **before** the DML change, and `:NEW` holds the incoming value **after** the change.
- **Value Table Across DML Events**:
  | DML Event | `:OLD` Value | `:NEW` Value |
  | :--- | :--- | :--- |
  | **`INSERT`** | All columns are **`NULL`** (no old row existed) | New values being inserted |
  | **`UPDATE`** | Original values before update | Proposed new values |
  | **`DELETE`** | Original values being deleted | All columns are **`NULL`** (no new row after delete) |
- **Two Classic Exam Traps**:
  1. **Missing `FOR EACH ROW` Trap (`ORA-04082`)**: Using `:NEW` or `:OLD` inside a statement-level trigger (where there is no single current row) fails compilation with:
     `ORA-04082: NEW or OLD references not allowed in table level triggers`.
  2. **Editing `:NEW` in `AFTER` Triggers (`ORA-04084`)**: Changing a column before saving (e.g., `:NEW.email := UPPER(:NEW.email);`) is **ONLY allowed in `BEFORE EACH ROW`** triggers! Once `AFTER` runs, the row is already written—modifying `:NEW` raises:
     `ORA-04084: cannot change NEW values for this trigger type`.

## 3. Conditional Predicates (INSERTING, UPDATING, DELETING)
- **What Are They For?**: When one combined trigger handles multiple events (`BEFORE INSERT OR UPDATE OR DELETE`), these boolean flags tell you **which** operation fired the trigger right now:
  ```sql
  IF INSERTING THEN
    ...
  ELSIF UPDATING('SALARY') THEN -- Optional specific column check (case-insensitive)
    ...
  ELSIF DELETING THEN
    ...
  END IF;
  ```
- **`UPDATING` vs. `UPDATING('COLUMN')` Rule**:
  - `UPDATING` (with no column name) returns **`TRUE`** for *any* `UPDATE` on the table.
  - `UPDATING('SALARY')` (case-insensitive column name) returns **`TRUE` only if `SALARY` is included in the `UPDATE`'s `SET` clause**—if someone runs `UPDATE employees SET department_id = 50;`, `UPDATING` is `TRUE` while `UPDATING('SALARY')` returns **`FALSE`**.

## 4. Transaction Control Restriction (ORA-04092) & Autonomous Transactions
- **Why Triggers Ban `COMMIT` and `ROLLBACK` (`ORA-04092`)**: Triggers run as part of the user's SQL transaction. If a trigger ran `COMMIT`, it would prematurely lock in changes even if the user later wanted to `ROLLBACK`! So Oracle strictly blocks `COMMIT`/`ROLLBACK`/`SAVEPOINT` inside normal triggers with:
  `ORA-04092: cannot COMMIT in a trigger` (or `cannot ROLLBACK in a trigger`).
- **`PRAGMA AUTONOMOUS_TRANSACTION` (Audit Log Exception)**:
  - Adding `PRAGMA AUTONOMOUS_TRANSACTION;` in the trigger's `DECLARE` section pauses the main transaction and opens an **independent mini-transaction**—allowing you to `INSERT` and `COMMIT` an audit record permanently even if the main DML later rolls back!
  - **Mandatory `COMMIT`/`ROLLBACK` Rule**: Inside an autonomous trigger, you **must** run explicit `COMMIT;` or `ROLLBACK;` before exiting, or Oracle crashes with `ORA-06519: active autonomous transaction detected and rolled back`.

## 5. The Mutating Table Trap (ORA-04091) & INSTEAD OF Triggers
- **What is a Mutating Table? (`ORA-04091`)**:
  - A table that is right in the middle of being changed by `UPDATE`, `DELETE`, `INSERT ... SELECT`, or `ON DELETE CASCADE`—its data is mid-transition and temporarily inconsistent!
  - **The Error Trap**: Inside a **row-level (`FOR EACH ROW`) trigger**, you **CANNOT run a `SELECT`, `INSERT`, `UPDATE`, or `DELETE` against that same table**! Oracle blocks it with:
    `ORA-04091: table ... is mutating, trigger/function may not see it`.
  - **Famous Exception**: A simple single-row `INSERT INTO tbl VALUES (...)` does **not** trigger `ORA-04091`.
  - **How to Fix It**: Don't query the table row-by-row—save changed IDs in `BEFORE`/`AFTER EACH ROW` and run your table query/validation once in an `AFTER STATEMENT` phase (or use a **Compound Trigger**).
- **`INSTEAD OF` Triggers (Strictly for Views)**:
  - Oracle won't let you run normal `INSERT`/`UPDATE`/`DELETE` on complex Views built from `JOIN` or `GROUP BY`.
  - Attaching an **`INSTEAD OF` trigger** to that View intercepts the DML and lets you run the actual `INSERT`/`UPDATE` into the real underlying tables!
  - **View Rules**: Always works at row-level (`FOR EACH ROW`); standard `BEFORE`/`AFTER` triggers **cannot** be placed on Views (`ORA-25001: cannot create this trigger type on views`).
