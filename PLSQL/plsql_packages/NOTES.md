# Packages (Spec, Body & State) - Notes

## 1. Package Specification vs. Package Body
- **What is a Package?**: A named schema container grouping logically related types, variables, constants, cursors, exceptions, procedures, and functions together.
- **Two Separate Database Objects**:
  1. **Package Specification (Spec)**: Declares the **public interface** (header signatures, public variables, public cursors, exceptions). Must be compiled **first**:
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
- **Compilation & Dependency Advantage**:
  - Modifying and recompiling **only the Package Body** does **NOT invalidate** external procedures, functions, or triggers that call the package!
  - Modifying the **Package Spec** invalidates both its Body and dependent external callers.

## 2. Bodiless Packages & Session State
- **Bodiless Packages**:
  - A Package Specification containing only public constants, scalar variables, types, or exceptions (with **zero** procedures, functions, or cursors) requires **no Package Body**. Ideal for global application constants (`app_const.c_tax_rate`).
- **Package Session State Persistence**:
  - Package-level variables persist in session memory for the **entire lifetime of the user session** (until disconnect), isolated per user session.
  - **`COMMIT` / `ROLLBACK` Rule**: Transaction control does **not** reset package variables!
- **One-Time Initialization Block**: Adding an anonymous `BEGIN ... END pkg_name;` section at the bottom of the Package Body runs automatically **once per session** when the package is first referenced.

## 3. Subprogram Overloading Rules & Ambiguity Traps
- **Definition**: Declaring two or more procedures or functions with the **exact same name** inside the same package (or local block), differing in parameter count, order, or datatype **family**.
- **3 Classic Overloading Traps**:
  1. **Return Type Only Trap**: Two functions with identical parameters differing **only** by their `RETURN` datatype fail compilation.
  2. **Parameter Name or Mode Only Trap**: Differing only by parameter names (`p_a` vs `p_b`) or modes (`IN` vs `OUT`) is illegal!
  3. **Same Datatype Family Trap (`PLS-00307`)**: Overloading with types from the **same family** (`NUMBER` vs `INTEGER` vs `PLS_INTEGER`, or `CHAR` vs `VARCHAR2`) compiles cleanly in the Spec—but fails when called with:
     `PLS-00307: too many declarations of '...' match this call`!
