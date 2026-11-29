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
- **Classic Spelling Traps**:
  - Always spell it **`ELSIF`** (one word, no second `E`). Writing `ELSEIF` fails compilation (`PLS-00103`).
  - Writing two words `ELSE IF` actually starts a *second nested* `IF` inside `ELSE`, forcing you to add an extra `END IF;`!
  - Closing keyword is always **`END IF;`** (with a space).
- **The `NULL` Condition Trap**:
  - An `IF` or `ELSIF` branch runs **only when its condition is strictly `TRUE`**.
  - If a variable is `NULL`, comparisons like `v_x = NULL`, `v_x <> NULL`, or `v_x > 10` evaluate to **unknown (`NULL`)**—never `TRUE`! So Oracle skips `THEN` and falls straight into `ELSE`.
  - Always check emptiness using **`IS NULL`** or **`IS NOT NULL`**.

## 2. CASE Statement vs. CASE Expression (The ORA-06592 Trap)
- **Two Ways to Use `CASE` in PL/SQL**:
  - **CASE Expression**: Computes and **returns a value** to store in a variable (`v_disc := CASE v_tier WHEN 'GOLD' THEN 20 END;`).
  - **CASE Statement**: Chooses which **action/statements** to run (`CASE v_tier WHEN 'GOLD' THEN apply_discount(); END CASE;`).
- **Key Differences Comparison**:
  | Feature | `CASE` Expression (Returns a Value) | `CASE` Statement (Runs Code) |
  | :--- | :--- | :--- |
  | **How It Ends** | **`END;`** (no `CASE` word) | **`END CASE;`** (`CASE` is required) |
  | **Inside `WHEN`** | Single value/expression only | Full statements ending with `;` |
  | **When No `WHEN` Matches & No `ELSE`** | Quietly returns **`NULL`** (no crash) | Crashes with **`ORA-06592: CASE not found while executing CASE statement`** |
- **Simple `CASE NULL` Trap**:
  - Writing `CASE v_status WHEN NULL THEN ...` compares `v_status = NULL` behind the scenes, which is **never true** even when `v_status` is `NULL`! Use searched syntax instead: `CASE WHEN v_status IS NULL THEN ...`.

## 3. Basic LOOP, EXIT & EXIT WHEN
- **Syntax**:
  ```sql
  LOOP
    v_cnt := v_cnt + 1;
    EXIT WHEN v_cnt > 5;
  END LOOP;
  ```
- **How It Runs**: Checks the exit rule *inside* the loop, so the body always executes **at least 1 time** (just like `do-while` in other languages).
- **Best Practice**: Prefer clean `EXIT WHEN condition;` over `IF condition THEN EXIT; END IF;`.
- **Infinite Loop Trap**: Forgetting `EXIT WHEN`, or having a variable stay `NULL` so `v_cnt > 5` is never `TRUE`, makes the loop run forever.

## 4. WHILE Loops
- **Syntax**:
  ```sql
  WHILE condition LOOP
    ...
  END LOOP;
  ```
- **How It Runs (Pre-Test)**: Checks the condition **before** entering the loop every time.
- If the condition starts out as `FALSE` or **`NULL`**, the loop body runs **0 times**.

## 5. Numeric FOR Loops & Iterator Traps
- **Syntax**:
  ```sql
  FOR i IN [REVERSE] lower_bound..upper_bound LOOP
    ...
  END LOOP;
  ```
- **5 Classic Exam Traps**:
  1. **Auto-Declared Loop Counter**: You do **NOT** declare `i` in `DECLARE`. Oracle creates `i` automatically as a `PLS_INTEGER` only for that loop and deletes it at `END LOOP;` (referencing `i` after `END LOOP;` fails with `PLS-00201`).
  2. **Read-Only Counter**: You cannot modify `i` inside the loop (`i := i + 2;`)—doing so fails compilation with `PLS-00363: expression 'I' cannot be used as an assignment target`.
  3. **`REVERSE` Bound Order Trap**: Even with `REVERSE`, you **must still write `lower..upper`** (`FOR i IN REVERSE 1..5 LOOP` counts `5, 4, 3, 2, 1`). Writing `FOR i IN REVERSE 5..1` causes `5 > 1`, so Oracle runs the loop **0 times** with zero error!
  4. **Fixed Step of 1**: Standard numeric `FOR` loops always step by `+1` (or `-1` with `REVERSE`).
  5. **Bounds Evaluated Once**: In `FOR i IN 1..v_limit`, Oracle reads `v_limit` **once** before the loop begins; changing `v_limit` inside the loop will not shorten or extend the loop.

## 6. CONTINUE, Loop Labels & NULL Placeholder
- **`CONTINUE` & `CONTINUE WHEN`** *(Oracle 11g+)*: Immediately skips the rest of the current loop iteration and jumps to the next iteration.
- **Labeling Nested Loops (`<<outer_loop>>`)**: Put `<<outer_loop>>` right above an outer loop so an inner loop can directly jump out of or advance the outer one (`EXIT outer_loop WHEN ...;` or `CONTINUE outer_loop;`).
- **`NULL;` Statement**: Explicit "do nothing" placeholder required whenever a block (`BEGIN NULL; END;`) or an `ELSE`/`WHEN` branch needs a valid statement with no action.
