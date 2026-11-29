# Packages (Spec, Body & State) - Notes

## 1. Package Specification vs. Package Body
- **What is a Package?**: A named schema container grouping logically related types, variables, constants, cursors, exceptions, procedures, and functions together.
- **Two Separate Database Objects**:
  1. **Package Specification (Spec)**: Declares the **public interface** (header signatures, public variables, public cursors, exceptions). Compiled **first**:
     ```sql
     CREATE OR REPLACE PACKAGE emp_pkg IS
       c_min_sal CONSTANT NUMBER := 3000;
       PROCEDURE raise_pay (p_emp_id NUMBER, p_amt NUMBER);
     END emp_pkg;
     /
     ```
  2. **Package Body**: Implements every subprogram declared in the Spec, and can contain **private** variables/helper procedures invisible outside the package:
     ```sql
     CREATE OR REPLACE PACKAGE BODY emp_pkg IS
       v_private_counter NUMBER := 0; -- Private variable
       PROCEDURE raise_pay (p_emp_id NUMBER, p_amt NUMBER) IS
       BEGIN
         UPDATE employees SET salary = salary + p_amt WHERE employee_id = p_emp_id;
       END;
     END emp_pkg;
     /
     ```
- **Compilation & Dependency Rule (Major Advantage)**:
  - Modifying and recompiling **only the Package Body** does **NOT invalidate** any external procedures, functions, or triggers that call the package!
  - Modifying the **Package Spec** invalidates both its Body and all dependent external callers.

## 2. Bodiless Packages & Global Constants
- **Definition**: A Package Specification that contains only public constants, scalar variables, custom types, or exceptions (with **zero** procedures, functions, or cursors).
- **No Body Needed**: A bodiless package requires **no `CREATE PACKAGE BODY`** statement at all.
- **Use Case**: Centralizing application-wide constants (`global_const_pkg.c_tax_rate`), shared error codes, or `PRAGMA EXCEPTION_INIT` exceptions across all modules.

## 3. Package Session State, Initialization & ORA-04068
- **Session Persistence Rule**:
  - Public and private variables declared at the package level persist in user session memory (UGA/PGA) for the **entire lifetime of the session** (until disconnect).
  - Each connected session gets its own **isolated copy** of package variables; `COMMIT` or `ROLLBACK` does **not** reset package variables!
  - Adding `PRAGMA SERIALLY_REUSABLE;` resets package state after each server call/block instead of persisting across the session.
- **One-Time Initialization Block**:
  - Adding a `BEGIN ... END pkg_name;` block at the very bottom of the Package Body runs automatically **once per session** the very first time any item in the package is referenced (ideal for loading lookup tables into package collections).
- **The `ORA-04068` Recompilation Trap**:
  - If an active session already holds state in a stateful package and another DBA/developer recompiles that package, the session's next call fails with:
    `ORA-04068: existing state of packages has been discarded` (forcing state reset on the next call).

## 4. Subprogram Overloading Rules & Ambiguity Traps
- **Definition**: Declaring two or more procedures or functions with the **exact same name** inside the same package (or local block), differing in parameter count, order, or datatype **family**.
- **3 Classic Overloading Traps**:
  1. **Return Type Only Trap**: Two functions with the same name and identical parameters differing **only** in their `RETURN` datatype fail compilation (`PLS-00305` / ambiguous call).
  2. **Parameter Name or Mode Only Trap**: Differing only by parameter names (`p_a` vs `p_b`) or modes (`IN` vs `OUT`) is illegal!
  3. **Same Datatype Family Trap (`PLS-00307`)**: Overloading with types from the **same family** (`NUMBER` vs `INTEGER` vs `PLS_INTEGER`, or `CHAR` vs `VARCHAR2`) compiles cleanly in the Spec—but fails at runtime call with:
     `PLS-00307: too many declarations of '...' match this call`!

## 5. Forward Declarations & Mutually Recursive Private Procedures
- **Single-Pass Compiler Rule**: PL/SQL compiles top-to-bottom. A private procedure `proc_a` inside a Package Body **cannot call** private procedure `proc_b` if `proc_b` is physically written below `proc_a` (`PLS-00313: 'PROC_B' not declared in this scope`).
- **Forward Declaration Fix**:
  - Write the signature header `PROCEDURE proc_b (p_x NUMBER);` near the top of the Package Body before `proc_a`, then write the full body of `proc_b` later below. Essential for mutual recursion (`proc_a` calls `proc_b` and `proc_b` calls `proc_a`).
