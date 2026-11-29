module.exports = {
  "1": [
    {
      "sql": "-- Standard: Single PL/SQL block minimizes network round-trips; SQL runs inside SQL engine\nDECLARE\n  v_emp_count NUMBER;\nBEGIN\n  -- Causes 1 context switch from PL/SQL engine to SQL engine\n  SELECT COUNT(*) INTO v_emp_count FROM employees;\n  DBMS_OUTPUT.PUT_LINE('Total Employees: ' || v_emp_count);\nEND;\n/",
      "output": "Total Employees: 107\n\nPL/SQL procedure successfully completed."
    },
    {
      "sql": "-- Performance Contrast: Context switching inside a loop (slow) vs single SQL UPDATE (fast)\nBEGIN\n  FOR r IN (SELECT employee_id FROM employees WHERE department_id = 60) LOOP\n    -- Each iteration triggers a separate PL/SQL -> SQL context switch\n    UPDATE employees SET salary = salary * 1.05 WHERE employee_id = r.employee_id;\n  END LOOP;\nEND;\n/",
      "output": "PL/SQL procedure successfully completed.\nNote: 5 separate SQL context switches occurred instead of 1 set-based SQL UPDATE."
    }
  ],
  "2": [
    {
      "sql": "-- Standard: Full anonymous block with DECLARE, BEGIN, EXCEPTION, and END;\nDECLARE\n  v_sal NUMBER := 5000;\n  v_pct NUMBER := 0;\n  v_res NUMBER;\nBEGIN\n  v_res := v_sal / v_pct;\nEXCEPTION\n  WHEN ZERO_DIVIDE THEN\n    DBMS_OUTPUT.PUT_LINE('Cannot divide salary by zero!');\nEND;\n/",
      "output": "Cannot divide salary by zero!\n\nPL/SQL procedure successfully completed."
    },
    {
      "sql": "-- Minimal Valid Block: DECLARE and EXCEPTION are optional, but BEGIN needs >= 1 statement\nBEGIN\n  NULL; -- Explicit no-op placeholder makes the block valid\nEND;\n/",
      "output": "PL/SQL procedure successfully completed."
    },
    {
      "sql": "-- Exam Trap: Empty BEGIN ... END; block fails compilation\nBEGIN\nEND;\n/",
      "output": "PLS-00103: Encountered the symbol \"END\" when expecting one of the following:\n( begin case declare exit for goto if loop mod null pragma raise return select update while with..."
    }
  ],
  "3": [
    {
      "sql": "-- Standard: Assignment uses ':=' while comparison uses '='; quote operator handles apostrophes\nDECLARE\n  v_dept VARCHAR2(30);\n  v_note VARCHAR2(50);\nBEGIN\n  v_dept := 'IT';\n  v_note := q'[Oracle's PL/SQL engine!]';\n  IF v_dept = 'IT' THEN\n    DBMS_OUTPUT.PUT_LINE(v_note);\n  END IF;\nEND;\n/",
      "output": "Oracle's PL/SQL engine!\n\nPL/SQL procedure successfully completed."
    },
    {
      "sql": "-- Exam Trap: Using '=' instead of ':=' for variable assignment\nDECLARE\n  v_bonus NUMBER;\nBEGIN\n  v_bonus = 1000;\nEND;\n/",
      "output": "PLS-00103: Encountered the symbol \"=\" when expecting one of the following:\n:= . ( @ % ;"
    }
  ],
  "4": [
    {
      "sql": "-- Standard: <<outer_blk>> label resolves shadowed variable names inside nested blocks\n<<outer_blk>>\nDECLARE\n  v_bonus NUMBER := 500;\nBEGIN\n  DECLARE\n    v_bonus NUMBER := 1200; -- Shadows outer v_bonus\n  BEGIN\n    DBMS_OUTPUT.PUT_LINE('Inner bonus: ' || v_bonus);\n    DBMS_OUTPUT.PUT_LINE('Outer bonus: ' || outer_blk.v_bonus);\n  END;\n  -- v_bonus refers back to outer_blk's 500 here\n  DBMS_OUTPUT.PUT_LINE('Back in outer: ' || v_bonus);\nEND;\n/",
      "output": "Inner bonus: 1200\nOuter bonus: 500\nBack in outer: 500"
    },
    {
      "sql": "-- Exam Trap: Accessing an inner block's local variable from the outer block\nBEGIN\n  DECLARE\n    v_secret NUMBER := 42;\n  BEGIN\n    NULL;\n  END;\n  DBMS_OUTPUT.PUT_LINE(v_secret); -- Out of scope!\nEND;\n/",
      "output": "PLS-00201: identifier 'V_SECRET' must be declared"
    }
  ],
  "5": [
    {
      "sql": "-- Standard: Enable SERVEROUTPUT and use bind variables to pass output back to host client\nSET SERVEROUTPUT ON;\nVARIABLE g_tax NUMBER;\nBEGIN\n  :g_tax := 450;\n  DBMS_OUTPUT.PUT('Calculated tax: ');\n  DBMS_OUTPUT.PUT_LINE(:g_tax);\nEND;\n/\nPRINT g_tax;",
      "output": "Calculated tax: 450\n\n     G_TAX\n----------\n       450"
    },
    {
      "sql": "-- Taking User Input: Substitution variables (&var) prompt the user before the block runs\n-- Notice single quotes around '&enter_name' for text, no quotes needed for numeric &enter_id\nDECLARE\n  v_id   NUMBER := &enter_emp_id;       -- User enters: 100\n  v_name VARCHAR2(30) := '&enter_name'; -- User enters: King\nBEGIN\n  DBMS_OUTPUT.PUT_LINE('Entered ID: ' || v_id || ', Name: ' || v_name);\nEND;\n/",
      "output": "Enter value for enter_emp_id: 100\nEnter value for enter_name: King\nEntered ID: 100, Name: King"
    },
    {
      "sql": "-- Exam Trap 1: Forgetting single quotes around a text substitution variable ('&var')\nDECLARE\n  v_name VARCHAR2(30) := &enter_name; -- User types King -> becomes v_name := King;\nBEGIN\n  NULL;\nEND;\n/",
      "output": "PLS-00201: identifier 'KING' must be declared\nCause: Without quotes around '&enter_name', Oracle treats the typed text as an undeclared identifier."
    },
    {
      "sql": "-- Exam Trap 2: Passing a BOOLEAN variable directly to DBMS_OUTPUT.PUT_LINE\nDECLARE\n  v_is_valid BOOLEAN := TRUE;\nBEGIN\n  DBMS_OUTPUT.PUT_LINE(v_is_valid);\nEND;\n/",
      "output": "PLS-00306: wrong number or types of arguments in call to 'PUT_LINE'\nCause: BOOLEAN has no implicit string conversion in Oracle; use a CASE expression or IF statement."
    }
  ],
  "6": [
    {
      "sql": "-- Standard: SELECT ... INTO and DML/TCL run directly; DDL uses EXECUTE IMMEDIATE without trailing ';'\nBEGIN\n  DELETE FROM temp_log WHERE log_date < SYSDATE - 30;\n  COMMIT;\n  EXECUTE IMMEDIATE 'TRUNCATE TABLE staging_cache';\nEND;\n/",
      "output": "PL/SQL procedure successfully completed."
    },
    {
      "sql": "-- Exam Trap 1: Bare SELECT statement without an INTO clause inside PL/SQL\nBEGIN\n  SELECT first_name FROM employees WHERE employee_id = 100;\nEND;\n/",
      "output": "PLS-00428: an INTO clause is expected in this SELECT statement"
    },
    {
      "sql": "-- Exam Trap 2: Trailing ';' inside dynamic SQL string raises ORA-00911\nBEGIN\n  EXECUTE IMMEDIATE 'TRUNCATE TABLE temp_copy;';\nEND;\n/",
      "output": "ORA-00911: invalid character"
    }
  ]
};
