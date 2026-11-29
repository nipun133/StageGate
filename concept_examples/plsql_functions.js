module.exports = {
  "1": [
    {
      "sql": "-- Standard: Function with header RETURN type and guaranteed RETURN on all paths\nCREATE OR REPLACE FUNCTION get_bonus (p_sal IN NUMBER) RETURN NUMBER IS\nBEGIN\n  IF p_sal > 10000 THEN\n    RETURN p_sal * 0.15;\n  ELSE\n    RETURN p_sal * 0.10;\n  END IF;\nEND;\n/\nSELECT get_bonus(20000) AS bonus FROM DUAL;",
      "output": "     BONUS\n----------\n      3000"
    },
    {
      "sql": "-- Exam Trap: Missing RETURN on a reachable path triggers ORA-06503 at runtime\nCREATE OR REPLACE FUNCTION bad_bonus (p_sal IN NUMBER) RETURN NUMBER IS\nBEGIN\n  IF p_sal > 10000 THEN\n    RETURN p_sal * 0.15;\n  END IF;\n  -- Forgot ELSE RETURN!\nEND;\n/\nSELECT bad_bonus(5000) FROM DUAL;",
      "output": "ORA-06503: PL/SQL: Function returned without value"
    }
  ],
  "2": [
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
  ],
  "4": [
    {
      "sql": "-- Standard: DETERMINISTIC enables Function-Based Indexes; RESULT_CACHE caches outputs in SGA\nCREATE OR REPLACE FUNCTION calc_net_pay (p_gross IN NUMBER)\n  RETURN NUMBER DETERMINISTIC RESULT_CACHE\nIS\nBEGIN\n  RETURN p_gross * 0.80;\nEND;\n/",
      "output": "Function created."
    }
  ]
};
