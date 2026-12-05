module.exports = {
  "1": [
    {
      "sql": "-- Standard: Full 4-stage explicit cursor lifecycle (DECLARE, OPEN, FETCH, CLOSE)\nDECLARE\n  CURSOR c_dept90 IS SELECT last_name, salary FROM employees WHERE department_id = 90;\n  v_name employees.last_name%TYPE;\n  v_sal  employees.salary%TYPE;\nBEGIN\n  OPEN c_dept90;\n  LOOP\n    FETCH c_dept90 INTO v_name, v_sal;\n    EXIT WHEN c_dept90%NOTFOUND;\n    DBMS_OUTPUT.PUT_LINE(v_name || ': ' || v_sal);\n  END LOOP;\n  CLOSE c_dept90;\nEND;\n/",
      "output": "King: 24000\nKochhar: 17000\nDe Haan: 17000"
    },
    {
      "sql": "-- Exam Trap: Calling OPEN twice without closing raises CURSOR_ALREADY_OPEN (ORA-06511)\nDECLARE\n  CURSOR c_emp IS SELECT employee_id FROM employees;\nBEGIN\n  OPEN c_emp;\n  OPEN c_emp;\nEXCEPTION\n  WHEN CURSOR_ALREADY_OPEN THEN\n    DBMS_OUTPUT.PUT_LINE('ORA-06511 Caught: Cursor already open!');\n    CLOSE c_emp;\nEND;\n/",
      "output": "ORA-06511 Caught: Cursor already open!"
    }
  ],
  "2": [
    {
      "sql": "-- Standard: Checking %NOTFOUND immediately after FETCH and tracking %ROWCOUNT\nDECLARE\n  CURSOR c_it IS SELECT last_name FROM employees WHERE department_id = 60;\n  v_name employees.last_name%TYPE;\nBEGIN\n  OPEN c_it;\n  DBMS_OUTPUT.PUT_LINE('Before 1st fetch ROWCOUNT = ' || c_it%ROWCOUNT);\n  LOOP\n    FETCH c_it INTO v_name;\n    EXIT WHEN c_it%NOTFOUND; -- Placed BEFORE processing to avoid duplicate last row!\n    DBMS_OUTPUT.PUT_LINE('Row ' || c_it%ROWCOUNT || ': ' || v_name);\n  END LOOP;\n  CLOSE c_it;\nEND;\n/",
      "output": "Before 1st fetch ROWCOUNT = 0\nRow 1: Hunold\nRow 2: Ernst"
    },
    {
      "sql": "-- Exam Trap: Checking %ROWCOUNT or FETCHing after CLOSE raises INVALID_CURSOR (ORA-01001)\nDECLARE\n  CURSOR c_emp IS SELECT last_name FROM employees;\n  v_name employees.last_name%TYPE;\nBEGIN\n  OPEN c_emp;\n  CLOSE c_emp;\n  FETCH c_emp INTO v_name; -- Cursor is already closed!\nEXCEPTION\n  WHEN INVALID_CURSOR THEN\n    DBMS_OUTPUT.PUT_LINE('ORA-01001 Caught: Cursor is not open!');\nEND;\n/",
      "output": "ORA-01001 Caught: Cursor is not open!"
    }
  ],
  "3": [
    {
      "sql": "-- Standard: Inline Cursor FOR loop handles record declaration, OPEN, FETCH, EXIT, and CLOSE\nBEGIN\n  FOR r_dept IN (SELECT department_id, department_name FROM departments WHERE department_id <= 20) LOOP\n    DBMS_OUTPUT.PUT_LINE(r_dept.department_id || ' - ' || r_dept.department_name);\n  END LOOP;\nEND;\n/",
      "output": "10 - Administration\n20 - Marketing"
    },
    {
      "sql": "-- Exam Trap: Manually calling OPEN on a cursor used in a Cursor FOR loop\nDECLARE\n  CURSOR c_depts IS SELECT department_id FROM departments;\nBEGIN\n  OPEN c_depts; -- FOR loop also tries to OPEN it!\n  FOR r IN c_depts LOOP\n    NULL;\n  END LOOP;\nEND;\n/",
      "output": "ORA-06511: PL/SQL: cursor already open"
    }
  ],
  "4": [
    {
      "sql": "-- Standard: Parameterized cursor reused with different inputs\nDECLARE\n  CURSOR c_sal (p_dept NUMBER, p_min NUMBER DEFAULT 15000) IS\n    SELECT last_name, salary FROM employees WHERE department_id = p_dept AND salary >= p_min;\nBEGIN\n  FOR r IN c_sal(90, 20000) LOOP\n    DBMS_OUTPUT.PUT_LINE('High: ' || r.last_name);\n  END LOOP;\n  FOR r IN c_sal(20, 10000) LOOP\n    DBMS_OUTPUT.PUT_LINE('Dept 20: ' || r.last_name);\n  END LOOP;\nEND;\n/",
      "output": "High: King\nDept 20: Hartstein"
    },
    {
      "sql": "-- Weak REF CURSOR (SYS_REFCURSOR): Flexible, can open different queries at runtime\nCREATE OR REPLACE PROCEDURE get_dept_emps (p_dept_id IN NUMBER, p_rc OUT SYS_REFCURSOR) IS\nBEGIN\n  OPEN p_rc FOR SELECT last_name FROM employees WHERE department_id = p_dept_id;\nEND;\n/\nDECLARE\n  v_rc   SYS_REFCURSOR;\n  v_name employees.last_name%TYPE;\nBEGIN\n  get_dept_emps(60, v_rc);\n  LOOP\n    FETCH v_rc INTO v_name;\n    EXIT WHEN v_rc%NOTFOUND;\n    DBMS_OUTPUT.PUT_LINE('Emp: ' || v_name);\n  END LOOP;\n  CLOSE v_rc;\nEND;\n/",
      "output": "Emp: Hunold\nEmp: Ernst"
    },
    {
      "sql": "-- Strong REF CURSOR (with RETURN): Enforces exact row structure at compile time\nDECLARE\n  TYPE t_emp_strong_rc IS REF CURSOR RETURN employees%ROWTYPE;\n  v_rc  t_emp_strong_rc;\n  v_row employees%ROWTYPE;\nBEGIN\n  OPEN v_rc FOR SELECT * FROM employees WHERE employee_id = 100;\n  FETCH v_rc INTO v_row;\n  DBMS_OUTPUT.PUT_LINE(v_row.last_name || ': ' || v_row.salary);\n  CLOSE v_rc;\nEND;\n/",
      "output": "King: 24000\nNote: Opening v_rc for a query that does not match employees%ROWTYPE fails compilation (PLS-00382)."
    }
  ],
  "5": [
    {
      "sql": "-- Standard: Locking rows with FOR UPDATE NOWAIT and updating via WHERE CURRENT OF\nDECLARE\n  CURSOR c_upd IS\n    SELECT employee_id, salary FROM employees WHERE department_id = 90 FOR UPDATE OF salary NOWAIT;\nBEGIN\n  FOR r IN c_upd LOOP\n    UPDATE employees SET salary = salary + 500 WHERE CURRENT OF c_upd;\n  END LOOP;\n  COMMIT; -- Committed strictly AFTER cursor loop finishes!\nEND;\n/",
      "output": "PL/SQL procedure successfully completed.\nNote: Committing INSIDE a FOR UPDATE loop triggers ORA-01002: fetch out of sequence on next iteration."
    }
  ]
};
