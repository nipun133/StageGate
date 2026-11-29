module.exports = {
  "1": [
    {
      "sql": "-- Standard: PL/SQL VARCHAR2 holds up to 32,767 bytes (vs 4,000 byte SQL table limit)\nDECLARE\n  v_large_text VARCHAR2(32767);\n  v_fixed_code CHAR(5) := 'A1';\n  v_amount     NUMBER(6, 2) := 1234.567; -- Rounds automatically to 2 decimal places\nBEGIN\n  v_large_text := RPAD('X', 5000, 'X');\n  DBMS_OUTPUT.PUT_LINE('Text Len: ' || LENGTH(v_large_text));\n  DBMS_OUTPUT.PUT_LINE('Code Len: ' || LENGTH(v_fixed_code)); -- Blank-padded to 5\n  DBMS_OUTPUT.PUT_LINE('Amount: ' || v_amount);\nEND;\n/",
      "output": "Text Len: 5000\nCode Len: 5\nAmount: 1234.57"
    },
    {
      "sql": "-- Exam Trap: Integer overflow exceeding NUMBER(p-s) digits raises ORA-06502\nDECLARE\n  v_num NUMBER(5, 2) := 1234.56; -- Max 3 integer digits allowed (5 - 2 = 3)\nBEGIN\n  NULL;\nEND;\n/",
      "output": "ORA-06502: PL/SQL: numeric or value error: number precision too large"
    }
  ],
  "2": [
    {
      "sql": "-- Standard: PLS_INTEGER performs fast 32-bit native CPU integer math\nDECLARE\n  v_counter PLS_INTEGER := 100;\nBEGIN\n  v_counter := v_counter + 50;\n  DBMS_OUTPUT.PUT_LINE('Counter: ' || v_counter);\nEND;\n/",
      "output": "Counter: 150"
    },
    {
      "sql": "-- Exam Trap: Exceeding 32-bit signed max (2,147,483,647) raises numeric overflow\nDECLARE\n  v_big PLS_INTEGER := 2147483647;\nBEGIN\n  v_big := v_big + 1;\nEND;\n/",
      "output": "ORA-01426: numeric overflow"
    }
  ],
  "3": [
    {
      "sql": "-- Standard: BOOLEAN handles logical flags using TRUE, FALSE, or NULL\nDECLARE\n  v_is_eligible BOOLEAN := TRUE;\n  v_has_bonus   BOOLEAN := NULL;\nBEGIN\n  IF v_is_eligible AND NVL(v_has_bonus, FALSE) THEN\n    DBMS_OUTPUT.PUT_LINE('Both true');\n  ELSE\n    DBMS_OUTPUT.PUT_LINE('NULL poisoned AND condition to FALSE/UNKNOWN');\n  END IF;\nEND;\n/",
      "output": "NULL poisoned AND condition to FALSE/UNKNOWN"
    },
    {
      "sql": "-- Exam Trap: SQL queries cannot accept PL/SQL BOOLEAN variables directly\nDECLARE\n  v_active BOOLEAN := TRUE;\n  v_cnt    NUMBER;\nBEGIN\n  SELECT COUNT(*) INTO v_cnt FROM users WHERE is_active = v_active;\nEND;\n/",
      "output": "PLS-00382: expression is of wrong type"
    }
  ],
  "4": [
    {
      "sql": "-- Standard: Using DEFAULT and CONSTANT properly with mandatory initialization\nDECLARE\n  c_tax_rate CONSTANT NUMBER := 0.18;\n  v_item_qty NUMBER NOT NULL := 1;\n  v_discount NUMBER DEFAULT 0;\nBEGIN\n  DBMS_OUTPUT.PUT_LINE('Total Tax: ' || (v_item_qty * 100 * c_tax_rate - v_discount));\nEND;\n/",
      "output": "Total Tax: 18"
    },
    {
      "sql": "-- Exam Trap 1: Uninitialized NOT NULL variable fails compilation\nDECLARE\n  v_status VARCHAR2(10) NOT NULL;\nBEGIN\n  v_status := 'ACTIVE';\nEND;\n/",
      "output": "PLS-00218: a variable declared NOT NULL must have an initialization assignment"
    },
    {
      "sql": "-- Exam Trap 2: Reassigning a CONSTANT raises compilation error PLS-00363\nDECLARE\n  c_pi CONSTANT NUMBER := 3.14;\nBEGIN\n  c_pi := 3.14159;\nEND;\n/",
      "output": "PLS-00363: expression 'C_PI' cannot be used as an assignment target"
    }
  ],
  "5": [
    {
      "sql": "-- Standard: %TYPE anchors to a single column; %ROWTYPE anchors to the full table row\nDECLARE\n  v_emp_sal employees.salary%TYPE;        -- Does NOT inherit table NOT NULL constraint\n  v_emp_row employees%ROWTYPE;\nBEGIN\n  SELECT * INTO v_emp_row FROM employees WHERE employee_id = 100;\n  v_emp_sal := v_emp_row.salary;\n  DBMS_OUTPUT.PUT_LINE(v_emp_row.last_name || ': ' || v_emp_sal);\nEND;\n/",
      "output": "King: 24000"
    },
    {
      "sql": "-- Exam Trap: Anchoring to a PL/SQL NOT NULL variable DOES inherit NOT NULL!\nDECLARE\n  v_base NUMBER NOT NULL := 10;\n  v_copy v_base%TYPE; -- Inherits NOT NULL -> missing initializer fails compilation!\nBEGIN\n  NULL;\nEND;\n/",
      "output": "PLS-00218: a variable declared NOT NULL must have an initialization assignment"
    }
  ]
};
