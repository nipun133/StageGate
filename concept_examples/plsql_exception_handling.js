module.exports = {
  "1": [
    {
      "sql": "-- Exam Distinction: String conversion error in PL/SQL raises VALUE_ERROR; in SQL raises INVALID_NUMBER\nDECLARE\n  v_num NUMBER;\nBEGIN\n  v_num := TO_NUMBER('ABC'); -- Procedural conversion\nEXCEPTION\n  WHEN VALUE_ERROR THEN\n    DBMS_OUTPUT.PUT_LINE('Caught VALUE_ERROR (ORA-06502) in PL/SQL');\n  WHEN INVALID_NUMBER THEN\n    DBMS_OUTPUT.PUT_LINE('Caught INVALID_NUMBER (ORA-01722)');\nEND;\n/",
      "output": "Caught VALUE_ERROR (ORA-06502) in PL/SQL"
    },
    {
      "sql": "-- Standard: Catching DUP_VAL_ON_INDEX (ORA-00001) on primary/unique key violation\nBEGIN\n  INSERT INTO departments (department_id, department_name) VALUES (10, 'Duplicate Dept');\nEXCEPTION\n  WHEN DUP_VAL_ON_INDEX THEN\n    DBMS_OUTPUT.PUT_LINE('ORA-00001 Caught: Department ID 10 already exists!');\nEND;\n/",
      "output": "ORA-00001 Caught: Department ID 10 already exists!"
    }
  ],
  "2": [
    {
      "sql": "-- Standard: Associating a non-predefined ORA error (-2292) via PRAGMA EXCEPTION_INIT\nDECLARE\n  e_child_found EXCEPTION;\n  PRAGMA EXCEPTION_INIT(e_child_found, -2292);\nBEGIN\n  DELETE FROM departments WHERE department_id = 90;\nEXCEPTION\n  WHEN e_child_found THEN\n    DBMS_OUTPUT.PUT_LINE('ORA-02292 Caught: Child employee records exist!');\nEND;\n/",
      "output": "ORA-02292 Caught: Child employee records exist!"
    }
  ],
  "3": [
    {
      "sql": "-- Pattern 1: User-defined EXCEPTION declared, manually raised with RAISE, and caught locally\nDECLARE\n  e_invalid_sal EXCEPTION;\n  v_sal         NUMBER := -500;\nBEGIN\n  IF v_sal < 0 THEN\n    RAISE e_invalid_sal;\n  END IF;\nEXCEPTION\n  WHEN e_invalid_sal THEN\n    DBMS_OUTPUT.PUT_LINE('Caught custom rule: Salary must be positive!');\nEND;\n/",
      "output": "Caught custom rule: Salary must be positive!"
    },
    {
      "sql": "-- Pattern 2: RAISE_APPLICATION_ERROR sends custom code (-20000..-20999) + message to caller\nDECLARE\n  v_sal NUMBER := -500;\nBEGIN\n  IF v_sal < 0 THEN\n    RAISE_APPLICATION_ERROR(-20001, 'Salary cannot be negative!');\n  END IF;\nEND;\n/",
      "output": "ORA-20001: Salary cannot be negative!"
    },
    {
      "sql": "-- Exam Trap: Using error number outside -20000..-20999 raises ORA-21000\nBEGIN\n  RAISE_APPLICATION_ERROR(-25000, 'Out of range');\nEND;\n/",
      "output": "ORA-21000: error number argument to raise_application_error of -25000 is out of range"
    }
  ],
  "4": [
    {
      "sql": "-- Standard: Assign SQLCODE and SQLERRM to variables before logging into SQL table\nDECLARE\n  v_err_code NUMBER;\n  v_err_msg  VARCHAR2(200);\n  v_res      NUMBER;\nBEGIN\n  v_res := 10 / 0;\nEXCEPTION\n  WHEN OTHERS THEN\n    v_err_code := SQLCODE;\n    v_err_msg  := SUBSTR(SQLERRM, 1, 200);\n    DBMS_OUTPUT.PUT_LINE('Code: ' || v_err_code || ' | Msg: ' || v_err_msg);\nEND;\n/",
      "output": "Code: -1476 | Msg: ORA-01476: divisor is equal to zero"
    },
    {
      "sql": "-- Exam Trap: Placing another WHEN handler after WHEN OTHERS fails compilation\nBEGIN\n  NULL;\nEXCEPTION\n  WHEN OTHERS THEN NULL;\n  WHEN NO_DATA_FOUND THEN NULL;\nEND;\n/",
      "output": "PLS-00370: OTHERS handler must be last among the exception handlers of a block"
    }
  ],
  "5": [
    {
      "sql": "-- Exam Trap: Error in DECLARE section bypasses the same block's EXCEPTION handler!\nBEGIN\n  DECLARE\n    v_code VARCHAR2(2) := 'TOOLONG'; -- Fails in DECLARE!\n  BEGIN\n    NULL;\n  EXCEPTION\n    WHEN VALUE_ERROR THEN\n      DBMS_OUTPUT.PUT_LINE('Inner handler NEVER runs!');\n  END;\nEXCEPTION\n  WHEN VALUE_ERROR THEN\n    DBMS_OUTPUT.PUT_LINE('Caught only by the OUTER block handler!');\nEND;\n/",
      "output": "Caught only by the OUTER block handler!"
    },
    {
      "sql": "-- Standard: Logging an error and using bare RAISE; to re-throw the exact exception outward\nBEGIN\n  DECLARE\n    v_res NUMBER;\n  BEGIN\n    v_res := 10 / 0;\n  EXCEPTION\n    WHEN ZERO_DIVIDE THEN\n      DBMS_OUTPUT.PUT_LINE('Step 1: Logged divide-by-zero locally...');\n      RAISE; -- Re-throws the exact same ZERO_DIVIDE outward\n  END;\nEXCEPTION\n  WHEN ZERO_DIVIDE THEN\n    DBMS_OUTPUT.PUT_LINE('Step 2: Outer block also notified via RAISE!');\nEND;\n/",
      "output": "Step 1: Logged divide-by-zero locally...\nStep 2: Outer block also notified via RAISE!"
    }
  ]
};
