# Control Structures (Conditionals & Loops) - Notes

## 1. IF-THEN-ELSIF-ELSE Branching & NULL Evaluation
- **Syntax**:
  ```sql
  IF condition1 THEN
    ...
  ELSIF condition2 THEN
    ...
  ELSE
    ...
  END IF;
  ```
- **Spelling Traps**:
  - Always **`ELSIF`** (one word, no second `E`). Writing `ELSEIF` raises `PLS-00103`.
  - Writing `ELSE IF` opens a *second nested* `IF` block that requires an extra `END IF;`!
  - Closing keyword is strictly **`END IF;`** (with a space).
- **The `NULL` Evaluation Trap**:
  - An `IF` branch executes **only** when its condition evaluates strictly to **`TRUE`**.
  - If a condition evaluates to `FALSE` or **`NULL` (`UNKNOWN`)**, PL/SQL skips the `THEN` block and moves to `ELSIF`/`ELSE`.
  - Therefore, `IF v_x = NULL THEN` and `IF v_x <> NULL THEN` **both** fail into `ELSE` (must use `IS NULL` / `IS NOT NULL`).

## 2. CASE Statement vs. CASE Expression (The ORA-06592 Trap)
- **Two Forms in PL/SQL**:
  - **CASE Expression**: Returns a value assigned to a variable (`v_grade := CASE ... END;`).
  - **CASE Statement**: Executes procedural statements (`WHEN 'A' THEN proc_a(); ... END CASE;`).
- **Critical Differences Comparison**:
  | Feature | `CASE` Expression | `CASE` Statement |
  | :--- | :--- | :--- |
  | **Closing Keyword** | **`END`** (just `END`) | **`END CASE;`** (`CASE` is mandatory) |
  | **Inside `WHEN`** | Single expression value | Full procedural statements ending with `;` |
  | **Omitted `ELSE` when no `WHEN` matches** | Silently returns **`NULL`** (no error) | Raises **`ORA-06592: CASE not found while executing CASE statement`** |
- **Simple `CASE NULL` Trap**:
  - In a simple selector (`CASE v_status WHEN NULL THEN ...`), Oracle checks `v_status = NULL`, which is always `UNKNOWN` and **never matches**—use searched `CASE WHEN v_status IS NULL THEN ...`.

## 3. Basic LOOP, EXIT & EXIT WHEN
- **Syntax**:
  ```sql
  LOOP
    v_cnt := v_cnt + 1;
    EXIT WHEN v_cnt > 5;
  END LOOP;
  ```
- Guarantees **at least 1 execution** (post-test loop, similar to `do-while`).
- **Best Practice**: Use `EXIT WHEN condition;` instead of `IF condition THEN EXIT; END IF;`.
- **Infinite Loop Trap**: Omitting `EXIT` / `EXIT WHEN` (or testing a condition that stays `NULL`) creates an infinite loop.

## 4. WHILE Loops
- **Syntax**:
  ```sql
  WHILE condition LOOP
    ...
  END LOOP;
  ```
- **Pre-Test Evaluation**: The condition is evaluated **before** each iteration.
- If the condition starts as `FALSE` or **`NULL`**, the loop body executes **0 times**.

## 5. Numeric FOR Loops & Iterator Traps
- **Syntax**:
  ```sql
  FOR i IN [REVERSE] lower_bound..upper_bound LOOP
    ...
  END LOOP;
  ```
- **5 Classic Deloitte Stage Gate Traps**:
  1. **Implicit Variable Scope**: The loop index `i` is **automatically declared** as `PLS_INTEGER` by the `FOR` loop. Do not declare `i` in `DECLARE` (if you do, the loop creates a *separate* local `i` that shadows yours and disappears at `END LOOP`).
  2. **Read-Only Counter**: Assigning a value to the counter inside the loop (`i := i + 2;`) fails compilation with:
     `PLS-00363: expression 'I' cannot be used as an assignment target`.
  3. **`REVERSE` Bound Trap**: `REVERSE` still requires **`lower_bound..upper_bound`** (`FOR i IN REVERSE 1..5 LOOP` prints `5, 4, 3, 2, 1`). Writing `FOR i IN REVERSE 5..1` causes `5 > 1`, so the loop executes **0 times** with no error!
  4. **Fixed Step**: Always increments or decrements strictly by `1` (no custom step syntax in standard numeric `FOR` loops prior to 21c loop iteration extensions).
  5. **One-Time Bound Evaluation**: Expressions in `1..v_limit` are evaluated **once** at loop start; modifying `v_limit` inside the loop does not change iteration count.

## 6. CONTINUE, Loop Labels, GOTO & NULL Placeholder
- **`CONTINUE` & `CONTINUE WHEN`** *(Oracle 11g+)*: Skips the remainder of the current iteration and jumps immediately to the next loop iteration check.
- **Labeled Nested Loops (`<<outer_loop>>`)**:
  - Prefix an outer loop with `<<outer_loop>>` so `EXIT outer_loop WHEN ...;` or `CONTINUE outer_loop;` exits/advances the outer loop directly from inside an inner loop.
- **`GOTO <<label>>`**:
  - Unconditionally jumps to a labeled statement (`<<done_lbl>>`).
  - **Restrictions**: Cannot jump *into* an `IF`, `CASE`, `LOOP`, sub-block, or `EXCEPTION` handler, and cannot jump *out* of an `EXCEPTION` handler back into the current block (`PLS-00375`).
- **`NULL;` Statement**: Explicit pass-through / no-op statement required whenever a block (`BEGIN NULL; END;`) or `ELSE`/`WHEN` branch has no action to execute.
