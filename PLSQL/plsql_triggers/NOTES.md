# Database Triggers - Notes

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
  - **Statement-Level** *(Default — omit `FOR EACH ROW`)*: Fires **exactly once** per DML statement (even if 0 rows match!).
  - **Row-Level** *(`FOR EACH ROW`)*: Fires once for **each affected row** (0 times if 0 rows match).
- **The `WHEN` Clause Colon Trap**:
  - Inside `WHEN (...)`, reference `NEW` and `OLD` **without** a colon (`WHEN (NEW.salary > 50000)`). Using `:NEW` in `WHEN` raises `ORA-04076: invalid NEW or OLD specification`. Inside `BEGIN ... END;`, the colon (`:NEW.salary`) is **mandatory**!
- **Multi-Row Trigger Firing Sequence**:
  1. `BEFORE STATEMENT` triggers fire once.
  2. For each affected row: `BEFORE EACH ROW` → DML action → `AFTER EACH ROW`.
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
  2. **Modifying `:NEW` in `AFTER` Triggers (`ORA-04084`)**: Modifying `:NEW.col := ...;` (e.g., auto-generating timestamps or uppercasing text) is **only legal in `BEFORE EACH ROW`** triggers! Attempting to assign `:NEW` in an `AFTER` trigger raises:
     `ORA-04084: cannot change NEW values for this trigger type`.

## 3. Conditional Predicates (INSERTING, UPDATING, DELETING)
- Combined multi-event triggers inspect which DML fired the trigger using boolean predicates:
  ```sql
  IF INSERTING THEN
    ...
  ELSIF UPDATING('SALARY') THEN -- Optional specific column check
    ...
  ELSIF DELETING THEN
    ...
  END IF;
  ```

## 4. Transaction Control Restriction (ORA-04092) & Autonomous Transactions
- **Strict TCL Prohibition**: Triggers run inside the caller's atomic transaction; executing `COMMIT`, `ROLLBACK`, or `SAVEPOINT` inside a trigger is **strictly forbidden** and raises:
  `ORA-04092: cannot COMMIT in a trigger` (or `cannot ROLLBACK in a trigger`).
- **`PRAGMA AUTONOMOUS_TRANSACTION` (Audit Exception)**:
  - Placing `PRAGMA AUTONOMOUS_TRANSACTION;` in the trigger's `DECLARE` section suspends the parent transaction and runs an independent transaction—allowing audit logs to `COMMIT;` permanently even if the main DML rolls back!
  - **Trap**: An autonomous transaction **must** end with explicit `COMMIT;` or `ROLLBACK;` before returning, otherwise Oracle raises `ORA-06519: active autonomous transaction detected and rolled back`.

## 5. The Mutating Table Trap (ORA-04091) & INSTEAD OF Triggers
- **What is a Mutating Table? (`ORA-04091`)**:
  - A table currently being modified by DML (`UPDATE`, `DELETE`, `INSERT ... SELECT`, or `ON DELETE CASCADE`).
  - **The Error Trap**: A **row-level (`FOR EACH ROW`) trigger** **cannot query (`SELECT`) or modify (DML)** the same mutating table it fires on! Doing so raises:
    `ORA-04091: table ... is mutating, trigger/function may not see it`.
  - **Famous Exception**: Single-row `INSERT INTO tbl VALUES (...)` does **not** mutate `tbl`.
  - **Fix**: Avoid querying the table row-by-row—capture keys during row timing and run the validation/query in an `AFTER STATEMENT` phase (or use a **Compound Trigger** `FOR ... COMPOUND TRIGGER`).
- **`INSTEAD OF` Triggers (Strictly for Views)**:
  - Created exclusively on **Views** (making complex non-updatable join/group views support `INSERT`/`UPDATE`/`DELETE` by intercepting DML and updating underlying base tables).
  - Always implicitly row-level (`FOR EACH ROW`); standard `BEFORE`/`AFTER` triggers **cannot** be placed on views (`ORA-25001: cannot create this trigger type on views`).
