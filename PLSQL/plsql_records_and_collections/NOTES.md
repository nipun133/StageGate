# Records, Collections & Bulk Processing - Notes

## 1. PL/SQL Records (%ROWTYPE vs. User-Defined TYPE IS RECORD)
- **What is a Record?**: A composite datatype storing multiple related fields of different datatypes as a single unit (like one row of data).
- **Two Ways to Declare**:
  1. **`%ROWTYPE`**: Automatically mirrors all columns of a table or cursor (`v_emp employees%ROWTYPE;`).
  2. **User-Defined Record (`TYPE ... IS RECORD`)**: Custom subset of fields, custom names, `NOT NULL`, `DEFAULT`, or nested records:
     ```sql
     TYPE t_emp_summary IS RECORD (
       emp_id   employees.employee_id%TYPE,
       full_name VARCHAR2(60) NOT NULL := 'N/A',
       dept_rec departments%ROWTYPE
     );
     ```
- **Operations & Traps**:
  - `SELECT col1, col2 INTO v_rec FROM ...;` populates fields positionally.
  - Record-to-record assignment (`v_rec1 := v_rec2;`) works **only** when both variables share the exact same record type declaration (or both are `%ROWTYPE` of the same table).
  - **Comparison Prohibition Trap**: You **cannot** compare two records directly (`IF v_rec1 = v_rec2` or `IS NULL`); raises `PLS-00306`. You must compare individual scalar fields (`v_rec1.emp_id = v_rec2.emp_id`).

## 2. Collection Types Comparison (Associative Arrays vs. Nested Tables vs. VARRAYs)
- | Feature | Associative Array (`INDEX BY`) | Nested Table | `VARRAY` (Variable-Size Array) |
  | :--- | :--- | :--- | :--- |
  | **Max Capacity** | Unbounded | Unbounded | **Fixed upper bound** (`VARRAY(10)`) |
  | **Sparsity** | **Sparse** (gaps allowed) | Starts dense; **becomes sparse** after `.DELETE(i)` | Always **dense** (cannot delete single middle element) |
  | **Index Type** | `PLS_INTEGER` / `BINARY_INTEGER` / `VARCHAR2` | Integer only (1-based) | Integer only (1-based) |
  | **Initialization** | **Not needed** (ready immediately) | **Must initialize** via constructor (`t_tab()`) | **Must initialize** via constructor (`t_var()`) |
  | **`.EXTEND` Required?** | **No** (illegal to call `.EXTEND`) | **Yes** | **Yes** (up to declared limit) |
  | **Database Column Storage** | PL/SQL only (**cannot** store in DB column) | Can store in DB column (out-of-line store table) | Can store in DB column (inline if <= 4KB) |

## 3. Associative Arrays (INDEX BY Tables)
- **Syntax**:
  ```sql
  TYPE t_salary_map IS TABLE OF NUMBER INDEX BY VARCHAR2(30);
  v_salaries t_salary_map;
  ```
- Key-value dictionary in memory; supports negative integer keys (`v_arr(-5) := 100;`), string keys (`v_salaries('IT') := 90000;`), or non-contiguous integers (`v_arr(100) := 1;`).
- **Reading Missing Key Trap**: Accessing a key that has never been assigned (`DBMS_OUTPUT.PUT_LINE(v_salaries('HR'))`) immediately raises **`ORA-01403: no data found`** (`NO_DATA_FOUND`). Always guard lookups with `v_salaries.EXISTS('HR')`.

## 4. Nested Tables & VARRAYs (Initialization & Sizing Traps)
- **Syntax**:
  - Nested Table: `TYPE t_id_list IS TABLE OF NUMBER;`
  - VARRAY: `TYPE t_top3 IS VARRAY(3) OF VARCHAR2(30);`
- **4 Classic Runtime Collection Exceptions**:
  1. **`COLLECTION_IS_NULL` (`ORA-06531`)**: Calling `.EXTEND` or assigning `v_list(1) := 10;` on a Nested Table or VARRAY before initializing it (`v_list := t_id_list();`).
  2. **`SUBSCRIPT_BEYOND_COUNT` (`ORA-06533`)**: Referencing/assigning an index larger than current `.COUNT` (e.g., `v_list(5) := 99;` when only 2 elements were extended).
  3. **`SUBSCRIPT_OUTSIDE_LIMIT` (`ORA-06532`)**: Exceeding the declared `MAX` size of a `VARRAY` via `.EXTEND`, or using index `<= 0` on a Nested Table/VARRAY.
  4. **`NO_DATA_FOUND` (`ORA-01403`)**: Reading an element index that was removed via `.DELETE(i)`.

## 5. Collection Methods & The Sparse Loop Trap
- **Key Built-in Methods**:
  - `COUNT`: Active number of elements (ignores deleted gaps).
  - `LIMIT`: Max allowed elements (`NULL` for Associative Arrays & Nested Tables; declared cap for `VARRAY`).
  - `FIRST` / `LAST`: Lowest and highest existing index (`NULL` if collection is empty).
  - `NEXT(i)` / `PRIOR(i)`: Next or previous valid index (safely skips deleted gaps!).
  - `EXISTS(i)`: Returns `TRUE` if index `i` holds a value (`FALSE` otherwise; never throws `NO_DATA_FOUND`).
  - `EXTEND` / `EXTEND(n)`: Appends `n` null slots (Nested Tables & VARRAYs only).
  - `TRIM` / `TRIM(n)`: Removes `n` elements from the end.
  - `DELETE` / `DELETE(i)` / `DELETE(i, j)`: Empties all or specific indices (Nested Tables & Associative Arrays; `VARRAY` allows only `.DELETE` with no arguments).
- **The Sparse `FOR 1..COUNT` Trap**:
  - After `v_tab.DELETE(2)` on a 3-element Nested Table (`COUNT` drops from 3 to 2, indices remaining are `1` and `3`), a loop `FOR i IN 1..v_tab.COUNT` misses index `3` AND crashes with **`ORA-01403: NO_DATA_FOUND`** at index `2`!
  - **Safe Traversal Pattern**:
    ```sql
    v_idx := v_tab.FIRST;
    WHILE v_idx IS NOT NULL LOOP
      DBMS_OUTPUT.PUT_LINE(v_tab(v_idx));
      v_idx := v_tab.NEXT(v_idx);
    END LOOP;
    ```

## 6. Bulk Processing: BULK COLLECT & FORALL
- **`BULK COLLECT` (SQL → PL/SQL Engine)**:
  - Fetches multiple rows in **one context switch** into a collection (`SELECT emp_id BULK COLLECT INTO v_ids FROM employees;`).
  - Auto-initializes and populates the target collection (even Nested Tables/VARRAYs!).
  - **Zero-Row Rule**: `BULK COLLECT` **NEVER raises `NO_DATA_FOUND`**; if 0 rows match, it leaves `v_ids.COUNT = 0`.
  - **Memory Control (`LIMIT`)**: For huge tables, fetch in batches inside an explicit cursor loop:
    ```sql
    LOOP
      FETCH c_emp BULK COLLECT INTO v_batch LIMIT 500;
      EXIT WHEN v_batch.COUNT = 0; -- NEVER exit on c_emp%NOTFOUND before processing v_batch!
      ...
    END LOOP;
    ```
    *Trap*: With `LIMIT`, if the final batch returns 200 rows (less than 500), Oracle sets `c_emp%NOTFOUND := TRUE` on that exact fetch—checking `EXIT WHEN c_emp%NOTFOUND` before processing would **skip those last 200 rows**! Always check `EXIT WHEN v_batch.COUNT = 0`.
- **`FORALL` (PL/SQL → SQL Engine)**:
  - Not a loop—it is a single declarative bulk DML binder sending all array values to SQL in **1 context switch**:
    ```sql
    FORALL i IN 1..v_ids.COUNT
      UPDATE employees SET salary = salary * 1.1 WHERE employee_id = v_ids(i);
    ```
  - Only **one** single DML statement is permitted under `FORALL` (no `BEGIN...END`, no `IF`, no `DBMS_OUTPUT`).
  - **Sparse Collections in `FORALL`**: Standard `1..COUNT` fails (`ORA-22160`) on sparse collections with gaps; use **`FORALL i IN INDICES OF v_ids`**.
  - **`SAVE EXCEPTIONS` & `SQL%BULK_ROWCOUNT`**: Appending `SAVE EXCEPTIONS` allows valid rows to succeed even if some rows fail, raising **`ORA-24381`** at the end so errors can be inspected in `SQL%BULK_EXCEPTIONS`. `SQL%BULK_ROWCOUNT(i)` returns rows affected for element `i`.
