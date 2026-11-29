module.exports = {
  "1": [
    {
      "sql": "-- Standard: Function with header RETURN type and guaranteed RETURN on all paths\nCREATE OR REPLACE FUNCTION get_bonus (p_sal IN NUMBER) RETURN NUMBER IS\nBEGIN\n  IF p_sal > 10000 THEN\n    RETURN p_sal * 0.15;\n  ELSE\n    RETURN p_sal * 0.10;\n  END IF;\nEND;\n/\nSELECT get_bonus(20000) AS bonus FROM DUAL;",
      "output": "     BONUS\n----------\n      3000"
    },
    {
      "sql": "-- Exam Trap: Missing RETURN on a reachable path triggers ORA-06503 at runtime\nCREATE OR REPLACE FUNCTION bad_bonus (p_sal IN NUMBER) RETURN NUMBER IS\nBEGIN\n  IF p_sal > 10000 THEN\n    RETURN p_sal * 0.15;\n  END IF;\nEND;\n/\nSELECT bad_bonus(5000) FROM DUAL;",
      "output": "ORA-06503: PL/SQL: Function returned without value"
    }
  ],
  "2": [
    {
      "sql": "-- Standard: Calling a function inside PL/SQL expression vs inside SQL SELECT\nDECLARE\n  v_bonus NUMBER;\nBEGIN\n  v_bonus := get_bonus(12000);\n  DBMS_OUTPUT.PUT_LINE('PL/SQL Bonus: ' || v_bonus);\nEND;\n/\nSELECT last_name, get_bonus(salary) AS bonus FROM employees WHERE employee_id = 100;",
      "output": "PL/SQL Bonus: 1800\n\nLAST_NAME   BONUS\n--------- -------\nKing         3600"
    },
    {
      "sql": "-- Exam Trap: Calling a function as a standalone procedure statement fails\nBEGIN\n  get_bonus(5000); -- Return value ignored!\nEND;\n/",
      "output": "PLS-00221: 'GET_BONUS' is not a procedure or is undefined"
    }
  ],
  "3": [
    {
      "sql": "-- Exam Trap 1: Calling a function that performs DML from inside a SELECT query\nCREATE OR REPLACE FUNCTION log_and_get (p_id NUMBER) RETURN NUMBER IS\nBEGIN\n  INSERT INTO audit_log VALUES (p_id, SYSDATE);\n  RETURN p_id * 2;\nEND;\n/\nSELECT log_and_get(employee_id) FROM employees WHERE employee_id = 100;",
      "output": "ORA-14551: cannot perform a DML operation inside a query"
    },
    {
      "sql": "-- Exam Trap 2: Calling a function returning BOOLEAN inside a SQL query\nCREATE OR REPLACE FUNCTION is_high_paid (p_sal NUMBER) RETURN BOOLEAN IS\nBEGIN\n  RETURN p_sal > 15000;\nEND;\n/\nSELECT last_name FROM employees WHERE is_high_paid(salary);",
      "output": "ORA-00902: invalid datatype"
    }
  ]
};
