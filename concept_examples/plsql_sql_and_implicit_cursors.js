module.exports = {
  "1": [
    {
      "sql": "-- Standard: SELECT ... INTO retrieves single row directly into variables or %ROWTYPE\nDECLARE\n  v_name employees.last_name%TYPE;\n  v_sal  employees.salary%TYPE;\nBEGIN\n  SELECT last_name, salary\n  INTO v_name, v_sal\n  FROM employees\n  WHERE employee_id = 100;\n  DBMS_OUTPUT.PUT_LINE(v_name || ' earns ' || v_sal);\nEND;\n/",
      "output": "King earns 24000"
    },
    {
      "sql": "-- Exam Trap: Mismatching column count vs INTO variable count fails compilation\nDECLARE\n  v_name employees.last_name%TYPE;\nBEGIN\n  SELECT last_name, salary INTO v_name FROM employees WHERE employee_id = 100;\nEND;\n/",
      "output": "PL/SQL: ORA-00947: not enough values"
    }
  ],
  "2": [
    {
      "sql": "-- Exam Trap 1: 0 rows returned by SELECT INTO raises NO_DATA_FOUND (ORA-01403)\nDECLARE\n  v_name employees.last_name%TYPE;\nBEGIN\n  SELECT last_name INTO v_name FROM employees WHERE employee_id = 99999;\nEXCEPTION\n  WHEN NO_DATA_FOUND THEN\n    DBMS_OUTPUT.PUT_LINE('ORA-01403 Caught: Employee does not exist');\nEND;\n/",
      "output": "ORA-01403 Caught: Employee does not exist"
    },
    {
      "sql": "-- Exam Trap 2: 2+ rows returned by SELECT INTO raises TOO_MANY_ROWS (ORA-01422)\nDECLARE\n  v_name employees.last_name%TYPE;\nBEGIN\n  SELECT last_name INTO v_name FROM employees WHERE department_id = 90;\nEXCEPTION\n  WHEN TOO_MANY_ROWS THEN\n    DBMS_OUTPUT.PUT_LINE('ORA-01422 Caught: Multiple employees in dept 90');\nEND;\n/",
      "output": "ORA-01422 Caught: Multiple employees in dept 90"
    },
    {
      "sql": "-- Aggregate Gotcha: COUNT(*) on non-existent rows returns 0 and NEVER raises NO_DATA_FOUND\nDECLARE\n  v_cnt NUMBER;\nBEGIN\n  SELECT COUNT(*) INTO v_cnt FROM employees WHERE employee_id = 99999;\n  DBMS_OUTPUT.PUT_LINE('Count is: ' || v_cnt);\nEND;\n/",
      "output": "Count is: 0"
    }
  ],
  "3": [
    {
      "sql": "-- Exam Trap: Local variable named identical to table column causes column=column self-match!\n<<demo_blk>>\nDECLARE\n  employee_id NUMBER := 100;\n  v_count     NUMBER;\nBEGIN\n  -- BAD: DELETE FROM employees WHERE employee_id = employee_id; (Deletes ALL rows!)\n  -- SAFE: Qualify with block label or use v_ prefix\n  SELECT COUNT(*) INTO v_count FROM employees e WHERE e.employee_id = demo_blk.employee_id;\n  DBMS_OUTPUT.PUT_LINE('Matched Safely: ' || v_count);\nEND;\n/",
      "output": "Matched Safely: 1"
    }
  ],
  "4": [
    {
      "sql": "-- Standard: DML matching 0 rows does NOT raise NO_DATA_FOUND; check SQL%ROWCOUNT\nDECLARE\n  v_dept_id NUMBER := 999;\nBEGIN\n  UPDATE employees SET salary = salary * 1.1 WHERE department_id = v_dept_id;\n  DBMS_OUTPUT.PUT_LINE('No error raised; rows updated = ' || SQL%ROWCOUNT);\n  ROLLBACK;\nEND;\n/",
      "output": "No error raised; rows updated = 0"
    }
  ],
  "5": [
    {
      "sql": "-- Standard: Capturing SQL%ROWCOUNT immediately before any other SQL overwrites it\nDECLARE\n  v_updated NUMBER;\nBEGIN\n  UPDATE employees SET salary = salary + 100 WHERE department_id = 90;\n  v_updated := SQL%ROWCOUNT; -- Must capture BEFORE COMMIT/another SQL!\n  IF SQL%FOUND THEN\n    DBMS_OUTPUT.PUT_LINE('Updated ' || v_updated || ' rows.');\n  END IF;\n  IF NOT SQL%ISOPEN THEN\n    DBMS_OUTPUT.PUT_LINE('SQL%ISOPEN is always FALSE for implicit cursors.');\n  END IF;\n  ROLLBACK;\nEND;\n/",
      "output": "Updated 3 rows.\nSQL%ISOPEN is always FALSE for implicit cursors."
    }
  ]
};
