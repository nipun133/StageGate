module.exports = {
  "1": [
    {
      "sql": "-- Standard: Correct ELSIF syntax and explicit IS NULL check\nDECLARE\n  v_score NUMBER := NULL;\nBEGIN\n  IF v_score >= 90 THEN\n    DBMS_OUTPUT.PUT_LINE('Grade A');\n  ELSIF v_score >= 60 THEN\n    DBMS_OUTPUT.PUT_LINE('Pass');\n  ELSIF v_score IS NULL THEN\n    DBMS_OUTPUT.PUT_LINE('Absent / Missing Score');\n  ELSE\n    DBMS_OUTPUT.PUT_LINE('Fail');\n  END IF;\nEND;\n/",
      "output": "Absent / Missing Score"
    },
    {
      "sql": "-- Exam Trap: Writing ELSEIF instead of ELSIF fails compilation\nBEGIN\n  IF 1 = 2 THEN NULL;\n  ELSEIF 1 = 1 THEN NULL;\n  END IF;\nEND;\n/",
      "output": "PLS-00103: Encountered the symbol \"1\" when expecting one of the following:\n:= . ( @ % ;"
    }
  ],
  "2": [
    {
      "sql": "-- Standard: CASE Expression (ends with END, returns NULL if unmatched)\nDECLARE\n  v_tier VARCHAR2(10) := 'BRONZE';\n  v_disc NUMBER;\nBEGIN\n  v_disc := CASE v_tier\n              WHEN 'GOLD'   THEN 20\n              WHEN 'SILVER' THEN 10\n            END; -- Unmatched 'BRONZE' returns NULL without error\n  DBMS_OUTPUT.PUT_LINE('Discount: ' || NVL(TO_CHAR(v_disc), 'NULL'));\nEND;\n/",
      "output": "Discount: NULL"
    },
    {
      "sql": "-- Exam Trap: CASE Statement (ends with END CASE;) without ELSE raises ORA-06592 when unmatched\nDECLARE\n  v_tier VARCHAR2(10) := 'BRONZE';\nBEGIN\n  CASE v_tier\n    WHEN 'GOLD'   THEN DBMS_OUTPUT.PUT_LINE('20%');\n    WHEN 'SILVER' THEN DBMS_OUTPUT.PUT_LINE('10%');\n  END CASE;\nEND;\n/",
      "output": "ORA-06592: CASE not found while executing CASE statement"
    }
  ],
  "3": [
    {
      "sql": "-- Standard: Basic LOOP always runs at least once before evaluating EXIT WHEN\nDECLARE\n  v_step NUMBER := 1;\nBEGIN\n  LOOP\n    DBMS_OUTPUT.PUT_LINE('Step ' || v_step);\n    v_step := v_step + 1;\n    EXIT WHEN v_step > 3;\n  END LOOP;\nEND;\n/",
      "output": "Step 1\nStep 2\nStep 3"
    }
  ],
  "4": [
    {
      "sql": "-- Standard: WHILE loop checks condition upfront; if FALSE/NULL, runs 0 times\nDECLARE\n  v_num NUMBER := 10;\nBEGIN\n  WHILE v_num < 5 LOOP\n    DBMS_OUTPUT.PUT_LINE('Will not print');\n    v_num := v_num + 1;\n  END LOOP;\n  DBMS_OUTPUT.PUT_LINE('Loop finished immediately');\nEND;\n/",
      "output": "Loop finished immediately"
    }
  ],
  "5": [
    {
      "sql": "-- Standard: REVERSE still requires lower..upper bounds (1..3 counts 3, 2, 1)\nBEGIN\n  FOR i IN REVERSE 1..3 LOOP\n    DBMS_OUTPUT.PUT_LINE('Countdown: ' || i);\n  END LOOP;\nEND;\n/",
      "output": "Countdown: 3\nCountdown: 2\nCountdown: 1"
    },
    {
      "sql": "-- Exam Trap 1: Writing REVERSE 3..1 executes 0 times (lower bound > upper bound)\nBEGIN\n  FOR i IN REVERSE 3..1 LOOP\n    DBMS_OUTPUT.PUT_LINE('Never executes!');\n  END LOOP;\nEND;\n/",
      "output": "PL/SQL procedure successfully completed. (0 lines printed)"
    },
    {
      "sql": "-- Exam Trap 2: Assigning to the FOR loop counter fails compilation\nBEGIN\n  FOR i IN 1..5 LOOP\n    i := i + 1;\n  END LOOP;\nEND;\n/",
      "output": "PLS-00363: expression 'I' cannot be used as an assignment target"
    }
  ],
  "6": [
    {
      "sql": "-- Standard: CONTINUE skips iteration; <<outer>> label exits nested loop cleanly\nBEGIN\n  <<outer_loop>>\n  FOR i IN 1..3 LOOP\n    FOR j IN 1..3 LOOP\n      CONTINUE WHEN j = 2; -- Skips j=2\n      EXIT outer_loop WHEN i = 2 AND j = 3;\n      DBMS_OUTPUT.PUT_LINE('i=' || i || ', j=' || j);\n    END LOOP;\n  END LOOP;\nEND;\n/",
      "output": "i=1, j=1\ni=1, j=3\ni=2, j=1"
    }
  ]
};
