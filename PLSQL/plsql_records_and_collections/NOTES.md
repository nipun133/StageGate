# Records, Collections & Bulk Processing - Notes

## 1. PL/SQL Records (%ROWTYPE vs. User-Defined TYPE IS RECORD)
- **What is a Record?**: One variable holding **multiple related fields** together as a single unit (just like one row from a table, e.g. ID + Name + Salary together).
- **Two Ways to Create a Record**:
  1. **`%ROWTYPE`**: Automatically creates fields matching every column of a table or cursor (`v_emp employees%ROWTYPE;`).
  2. **User-Defined Record (`TYPE ... IS RECORD`)**: Lets you pick only specific custom fields, add `NOT NULL` or `DEFAULT`, or nest another record inside:
     ```sql
     TYPE t_emp_summary IS RECORD (
       emp_id    employees.employee_id%TYPE,
       full_name VARCHAR2(60) NOT NULL := 'N/A'
     );
     ```
- **Rules & Traps**:
  - `SELECT col1, col2 INTO v_rec FROM ...;` fills the record fields in order.
  - You can copy a whole record (`v_rec1 := v_rec2;`) **only if** both variables were created from the exact same `TYPE` (or same table's `%ROWTYPE`).
  - **Cannot Compare Directly**: Writing `IF v_rec1 = v_rec2` or `IF v_rec1 IS NULL` fails compilation (`PLS-00306`). Always compare individual fields (`v_rec1.emp_id = v_rec2.emp_id`).

## 2. Collection Types Comparison & Initialization Traps
- **What Are PL/SQL Collections?**: List/array variables that hold **multiple rows or values** in memory (3 types in Oracle):
  1. **Associative Array (`INDEX BY`)**: Key-value map (like a HashMap/Dictionary in Java/Python)—ready immediately with **zero initialization**, PL/SQL memory only (cannot store as a table column).
  2. **Nested Table (`TYPE t IS TABLE OF ...`)**: Unlimited resizable list/array (numbered `1, 2, 3...`). Starts **`NULL`**, so you **must initialize** with `t()` and grow with `.EXTEND` before assigning!
  3. **`VARRAY` (`VARRAY(N)`)**: Fixed maximum-size array (e.g., max 10 items). Starts **`NULL`**, must initialize with `t()` and grow with `.EXTEND`, and you cannot delete middle elements.
- **Dense vs. Sparse**: **Dense** = all numbers packed `1, 2, 3` with no missing holes. **Sparse** = gaps allowed (e.g., indices `1, 3` after `.DELETE(2)`, or string keys `'IT'`, `'HR'`).
- **Comparison Table**:
  | Feature | Associative Array (`INDEX BY`) | Nested Table | `VARRAY` (Variable-Size Array) |
  | :--- | :--- | :--- | :--- |
  | **Max Capacity** | Unlimited | Unlimited | **Fixed max limit** (`VARRAY(10)`) |
  | **Gaps (Sparsity)** | **Sparse** (gaps & string keys OK) | Starts dense; **becomes sparse** after `.DELETE(i)` | Always **dense** (no single-item `.DELETE(i)`) |
  | **Index Type** | Integer (`PLS_INTEGER`) or Text (`VARCHAR2`) | Integer only (1-based) | Integer only (1-based) |
  | **Needs Constructor (`t()`)?** | **No** (ready immediately) | **Yes** (starts `NULL`) | **Yes** (starts `NULL`) |
  | **Needs `.EXTEND`?** | **No** (error if called) | **Yes** | **Yes** (up to max limit) |
  | **Store in DB Table Column?** | **No** (PL/SQL only) | **Yes** | **Yes** |
- **Key Runtime Exceptions**:
  - **`COLLECTION_IS_NULL` (`ORA-06531`)**: Using or extending a Nested Table or `VARRAY` before initializing it (`v_list := t_id_list();` was forgotten).
  - **`SUBSCRIPT_BEYOND_COUNT` (`ORA-06533`)**: Reading/writing index 5 when `.EXTEND` only made 3 slots.
  - **`SUBSCRIPT_OUTSIDE_LIMIT` (`ORA-06532`)**: Trying to `.EXTEND` a `VARRAY` past its declared max size.
  - **`NO_DATA_FOUND` (`ORA-01403`)**: Reading an unassigned key in an Associative Array or a `.DELETE(i)`'d gap in a Nested Table.

## 3. Essential Collection Methods & Sparse Traversal
- **Core Methods**:
  - `COUNT`: Total **populated** items currently stored (skips deleted gaps).
  - `LIMIT`: Max allowed items (`NULL` for Associative Arrays & Nested Tables; returns max cap for `VARRAY`).
  - `FIRST` / `LAST` / `NEXT(i)`: Lowest index, highest index, and next existing index (jumps right over deleted gaps!).
  - `EXISTS(i)`: Safely returns `TRUE`/`FALSE` to check if index `i` has data without crashing.
  - `EXTEND(n)`: Adds `n` empty slots at the end (Nested Tables & `VARRAY`s only).
  - `DELETE` / `DELETE(i)`: Wipes everything or removes specific index `i` (`VARRAY` supports only full `.DELETE`, not `.DELETE(i)`).
- **The Sparse `FOR 1..COUNT` Crash Trap**:
  - Suppose you have indices `1, 2, 3` and call `.DELETE(2)`. Now only `1` and `3` exist, and `.COUNT` becomes `2`.
  - A loop `FOR i IN 1..v_tab.COUNT` checks index `1` (OK), then index `2` (**CRASH! `ORA-01403: NO_DATA_FOUND`**) and never even reaches index `3`!
  - **Safe Loop**: Always start at `v_idx := v_tab.FIRST` and step forward with `v_idx := v_tab.NEXT(v_idx)` using `WHILE v_idx IS NOT NULL`.

## 4. Bulk Processing Essentials (BULK COLLECT & FORALL)
- **Why Bulk Processing Exists**: Instead of making 1,000 slow trips between PL/SQL and SQL inside a row-by-row loop, pull/push entire arrays in **one single trip (context switch)**:
- **`BULK COLLECT` (SQL → PL/SQL in 1 Trip)**:
  - Loads multiple query rows straight into a collection: `SELECT emp_id BULK COLLECT INTO v_ids FROM employees;`.
  - **Auto-Initializes**: Even Nested Tables do **not** need `t()` or `.EXTEND` with `BULK COLLECT`—and if 0 rows match, it **never raises `NO_DATA_FOUND`** (`v_ids.COUNT` is simply `0`).
  - **Batching Trap (`LIMIT 100` + `EXIT WHEN`)**: When reading millions of rows in chunks (`FETCH c BULK COLLECT INTO v_ids LIMIT 100;`), exit using **`EXIT WHEN v_ids.COUNT = 0;`**, **NOT** `EXIT WHEN c%NOTFOUND;` at the top! Why? If the final batch has 30 rows (`< 100`), `c%NOTFOUND` turns `TRUE` immediately—putting `EXIT WHEN c%NOTFOUND` before your loop work would accidentally throw away those final 30 rows!
- **`FORALL` (PL/SQL → SQL in 1 Trip)**:
  - Sends an array of DML operations in **1 trip** (not a PL/SQL `LOOP`—notice no `LOOP`/`END LOOP;` keywords!):
    ```sql
    FORALL i IN 1..v_ids.COUNT
      UPDATE employees SET salary = salary * 1.1 WHERE employee_id = v_ids(i);
    ```
  - **Single-Statement Rule**: Only **one single SQL DML statement** (`INSERT`/`UPDATE`/`DELETE`/`MERGE`) is allowed inside `FORALL`—no `IF`, no `BEGIN...END`, no `DBMS_OUTPUT`.
