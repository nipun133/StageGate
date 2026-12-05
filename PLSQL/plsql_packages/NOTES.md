# Packages (Spec, Body & State) - Notes

## 1. Package Specification vs. Package Body
- **What is a Package?**: A named folder/container in the database that groups related variables, constants, cursors, exceptions, procedures, and functions together in one organized unit.
- **Two Separate Parts**:
  1. **Package Specification (Spec — The Public Menu)**: Lists **what outsiders are allowed to see and call** (procedure/function headers, public variables/constants). Must be compiled **first**:
     ```sql
     CREATE OR REPLACE PACKAGE emp_pkg IS
       c_min_sal CONSTANT NUMBER := 3000;
       PROCEDURE raise_pay (p_emp_id NUMBER, p_amt NUMBER);
     END emp_pkg;
     /
     ```
  2. **Package Body (The Private Kitchen)**: Contains the **actual code** for everything promised in the Spec, plus any **private** helper variables/procedures that external code cannot see or call directly:
     ```sql
     CREATE OR REPLACE PACKAGE BODY emp_pkg IS
       v_private_counter NUMBER := 0; -- Hidden from callers outside the package!
       PROCEDURE raise_pay (p_emp_id NUMBER, p_amt NUMBER) IS
       BEGIN
         UPDATE employees SET salary = salary + p_amt WHERE employee_id = p_emp_id;
       END;
     END emp_pkg;
     /
     ```
- **How to Call Package Items (Always Use Dot Notation: `package_name.item_name`)**:
  - **Call a Procedure**: `emp_pkg.raise_pay(100, 500);` inside PL/SQL (or `EXEC emp_pkg.raise_pay(100, 500);` / `CALL emp_pkg.raise_pay(100, 500);` from SQL*Plus / SQL Developer).
  - **Call a Function**: `v_tax := emp_pkg.get_tax(5000);` or inside SQL: `SELECT emp_pkg.get_tax(salary) FROM employees;`.
  - **Read a Public Constant/Variable**: `DBMS_OUTPUT.PUT_LINE(emp_pkg.c_min_sal);` (trying to access private Body variables like `emp_pkg.v_private_counter` fails with `PLS-00302`).
  - **Trap**: You can never run `EXEC emp_pkg;` on the package name alone—you must specify `package_name.procedure_name`!
- **Recompilation Benefit**:
  - Fixing a bug inside **only the Package Body** does **NOT break or invalidate** other procedures/triggers that call the package (because the public Spec headers didn't change!).
  - Changing the **Package Spec** invalidates its Body and dependent external callers.

## 2. Bodiless Packages & Session State
- **Bodiless Packages (Spec Only)**:
  - If a Package Spec holds *only* shared constants, variables, types, or exceptions (and **zero** procedures/functions/cursors needing code), you don't create a Body at all! Great for storing shared app constants (`app_constants.c_gst_rate`).
- **Package Session State (Variables Remember Values Between Calls!)**:
  - Normal variables inside a procedure disappear when the procedure finishes.
  - **Package-level variables** stay alive in memory for **your entire login session** until you disconnect (keeping their latest value across multiple calls!). Each connected user gets their own private copy.
  - **`COMMIT` / `ROLLBACK` Trap**: Committing or rolling back SQL changes does **NOT** reset package variables!
- **One-Time Initialization Block**: Adding an anonymous `BEGIN ... END pkg_name;` section at the very bottom of the Package Body runs **automatically once per session** the first time anyone touches the package (perfect for loading lookup config once).

## 3. Subprogram Overloading Rules & Ambiguity Traps
- **What is Overloading?**: Creating two or more procedures or functions with the **exact same name** inside the same package that accept different inputs (e.g., `find_emp(100)` looks up by ID, while `find_emp('King')` looks up by name).
- **3 Classic Overloading Traps**:
  1. **Return Type Only Trap**: Two functions with identical parameter lists differing *only* in their `RETURN` datatype fail compilation.
  2. **Parameter Name or Mode Only Trap**: Differing only by parameter names (`p_a` vs `p_b`) or modes (`IN` vs `OUT`) is illegal!
  3. **Same Datatype Family Trap (`PLS-00307`)**: Overloading with types from the **same family** (`NUMBER` vs `INTEGER` vs `PLS_INTEGER`, or `CHAR` vs `VARCHAR2`) compiles without error in the Spec—but crashes when someone calls it because Oracle can't decide which one to run:
     `PLS-00307: too many declarations of '...' match this call`!
