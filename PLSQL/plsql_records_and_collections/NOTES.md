# Records, Collections & Bulk Processing - Notes

## 1. PL/SQL Records (%ROWTYPE vs. User-Defined TYPE IS RECORD)
- **What is a Record?**: A composite datatype storing multiple related fields of different datatypes as a single unit (like one row of data).
- **Two Ways to Declare**:
  1. **`%ROWTYPE`**: Automatically mirrors all columns of a table or cursor (`v_emp employees%ROWTYPE;`).
  2. **User-Defined Record (`TYPE ... IS RECORD`)**: Custom subset of fields, custom names, `NOT NULL`, `DEFAULT`, or nested records:
     ```sql
     TYPE t_emp_summary IS RECORD (
       emp_id    employees.employee_id%TYPE,
       full_name VARCHAR2(60) NOT NULL := 'N/A'
     );
     ```
- **Operations & Traps**:
  - `SELECT col1, col2 INTO v_rec FROM ...;` populates fields positionally.
  - Record-to-record assignment (`v_rec1 := v_rec2;`) works **only** when both variables share the exact same record type declaration (or both are `%ROWTYPE` of the same table).
  - **Comparison Prohibition Trap**: You **cannot** compare two records directly (`IF v_rec1 = v_rec2` or `IS NULL`); raises `PLS-00306`. You must compare individual scalar fields (`v_rec1.emp_id = v_rec2.emp_id`).

## 2. Collection Types Comparison & Initialization Traps
- | Feature | Associative Array (`INDEX BY`) | Nested Table | `VARRAY` (Variable-Size Array) |
  | :--- | :--- | :--- | :--- |
  | **Max Capacity** | Unbounded | Unbounded | **Fixed upper bound** (`VARRAY(10)`) |
  | **Sparsity** | **Sparse** (gaps allowed) | Starts dense; **becomes sparse** after `.DELETE(i)` | Always **dense** (cannot delete single middle element) |
  | **Index Type** | `PLS_INTEGER` / `VARCHAR2` | Integer only (1-based) | Integer only (1-based) |
  | **Initialization** | **Not needed** (ready immediately) | **Must initialize** via constructor (`t_tab()`) | **Must initialize** via constructor (`t_var()`) |
  | **`.EXTEND` Required?** | **No** (illegal to call `.EXTEND`) | **Yes** | **Yes** (up to declared limit) |
  | **Database Column Storage** | PL/SQL only (**cannot** store in DB column) | Can store in DB column | Can store in DB column |
- **Key Runtime Exceptions**:
  - **`COLLECTION_IS_NULL` (`ORA-06531`)**: Referencing or extending an uninitialized Nested Table or `VARRAY` (`v_list := t_id_list();` omitted).
  - **`SUBSCRIPT_BEYOND_COUNT` (`ORA-06533`)**: Accessing an index higher than current `.COUNT`.
  - **`SUBSCRIPT_OUTSIDE_LIMIT` (`ORA-06532`)**: Exceeding the declared `MAX` size of a `VARRAY`.
  - **`NO_DATA_FOUND` (`ORA-01403`)**: Reading an unassigned Associative Array key or a deleted collection index.

## 3. Essential Collection Methods & Sparse Traversal
- **Core Methods**:
  - `COUNT`: Active number of elements (ignores deleted gaps).
  - `LIMIT`: Max allowed elements (`NULL` for Associative Arrays & Nested Tables; declared cap for `VARRAY`).
  - `FIRST` / `LAST` / `NEXT(i)`: Lowest index, highest index, and next populated index (skips gaps!).
  - `EXISTS(i)`: Returns `TRUE` if index `i` holds a value (`FALSE` otherwise; safe check before reading).
  - `EXTEND(n)`: Appends `n` slots (Nested Tables & `VARRAY`s only).
  - `DELETE` / `DELETE(i)`: Deletes all or specific index `i` (`VARRAY` only allows `.DELETE` without arguments).
- **The Sparse `FOR 1..COUNT` Trap**:
  - Calling `.DELETE(2)` leaves a gap (`1, 3`) while shrinking `.COUNT` to `2`—looping `1..v_tab.COUNT` skips index `3` and crashes with **`ORA-01403: NO_DATA_FOUND`** on index `2`!
  - **Safe Loop**: Start at `v_tab.FIRST` and advance with `v_idx := v_tab.NEXT(v_idx)` while `v_idx IS NOT NULL`.

## 4. Bulk Processing Essentials (BULK COLLECT & FORALL)
- **`BULK COLLECT` (SQL → PL/SQL Engine)**:
  - Fetches multiple rows into a collection in **one context switch** (`SELECT emp_id BULK COLLECT INTO v_ids FROM employees;`).
  - Auto-initializes the collection and **NEVER raises `NO_DATA_FOUND`** (`COUNT = 0` if 0 rows match).
  - **`LIMIT` Batching Trap**: When fetching batches (`FETCH c BULK COLLECT INTO v_ids LIMIT 100;`), exit using **`EXIT WHEN v_ids.COUNT = 0;`**, **never** `EXIT WHEN c%NOTFOUND;` at the top (that would drop the final partial batch!).
- **`FORALL` (PL/SQL → SQL Engine)**:
  - Sends bulk DML for an entire array in **one context switch** (dramatically faster than `FOR` loop DML):
    ```sql
    FORALL i IN 1..v_ids.COUNT
      UPDATE employees SET salary = salary * 1.1 WHERE employee_id = v_ids(i);
    ```
  - Only **one single DML statement** is allowed inside `FORALL` (no `BEGIN...END`, no `IF`, no `DBMS_OUTPUT`).
