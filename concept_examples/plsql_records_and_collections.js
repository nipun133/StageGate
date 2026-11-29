module.exports = {
  "1": [
    {
      "sql": "-- Standard: User-defined RECORD subset & direct SELECT INTO population\nDECLARE\n  TYPE t_emp_mini IS RECORD (\n    id   employees.employee_id%TYPE,\n    name employees.last_name%TYPE,\n    sal  employees.salary%TYPE\n  );\n  v_emp t_emp_mini;\nBEGIN\n  SELECT employee_id, last_name, salary INTO v_emp\n  FROM employees WHERE employee_id = 100;\n  DBMS_OUTPUT.PUT_LINE(v_emp.name || ' - ' || v_emp.sal);\nEND;\n/",
      "output": "King - 24000"
    },
    {
      "sql": "-- Exam Trap: Comparing two record variables directly fails compilation\nDECLARE\n  r1 employees%ROWTYPE;\n  r2 employees%ROWTYPE;\nBEGIN\n  IF r1 = r2 THEN NULL; END IF;\nEND;\n/",
      "output": "PLS-00306: wrong number or types of arguments in call to '='"
    }
  ],
  "2": [
    {
      "sql": "-- 1. Associative Array (INDEX BY): Ready immediately, no constructor or EXTEND needed\nDECLARE\n  TYPE t_budget_map IS TABLE OF NUMBER INDEX BY VARCHAR2(20);\n  v_map t_budget_map;\nBEGIN\n  v_map('IT') := 500000;\n  v_map('HR') := 250000;\n  DBMS_OUTPUT.PUT_LINE('IT Budget = ' || v_map('IT') || ', Keys = ' || v_map.COUNT);\nEND;\n/",
      "output": "IT Budget = 500000, Keys = 2"
    },
    {
      "sql": "-- 2. Nested Table: Starts NULL, so MUST initialize with constructor + call EXTEND\nDECLARE\n  TYPE t_num_tab IS TABLE OF NUMBER;\n  v_nums t_num_tab := t_num_tab(10, 20); -- Constructor initializes 2 elements\nBEGIN\n  v_nums.EXTEND;       -- Adds 3rd slot\n  v_nums(3) := 30;\n  v_nums.DELETE(2);    -- Nested Table becomes sparse (indices 1 and 3 remain)\n  DBMS_OUTPUT.PUT_LINE('Count=' || v_nums.COUNT || ', Last=' || v_nums(v_nums.LAST));\nEND;\n/",
      "output": "Count=2, Last=30"
    },
    {
      "sql": "-- 3. VARRAY: Fixed max size, MUST initialize with constructor + call EXTEND, always dense\nDECLARE\n  TYPE t_phones IS VARRAY(3) OF VARCHAR2(15);\n  v_phones t_phones := t_phones('9876543210');\nBEGIN\n  v_phones.EXTEND(2);\n  v_phones(2) := '9123456780';\n  v_phones(3) := '9988776655';\n  DBMS_OUTPUT.PUT_LINE('Count=' || v_phones.COUNT || ', Max Limit=' || v_phones.LIMIT);\nEND;\n/",
      "output": "Count=3, Max Limit=3"
    },
    {
      "sql": "-- Exam Trap 1: Accessing uninitialized Nested Table or VARRAY\nDECLARE\n  TYPE t_nums IS TABLE OF NUMBER;\n  v_nums t_nums; -- NULL by default\nBEGIN\n  v_nums.EXTEND;\nEND;\n/",
      "output": "ORA-06531: Reference to uninitialized collection"
    },
    {
      "sql": "-- Exam Trap 2: Extending a VARRAY beyond its declared upper limit\nDECLARE\n  TYPE t_pair IS VARRAY(2) OF NUMBER;\n  v_pair t_pair := t_pair(10, 20);\nBEGIN\n  v_pair.EXTEND;\nEND;\n/",
      "output": "ORA-06532: Subscript outside of limit"
    }
  ],
  "3": [
    {
      "sql": "-- Standard: Safe sparse traversal using FIRST / NEXT after DELETE(2)\nDECLARE\n  TYPE t_nums IS TABLE OF NUMBER;\n  v_list t_nums := t_nums(10, 20, 30);\n  v_idx  PLS_INTEGER;\nBEGIN\n  v_list.DELETE(2); -- Leaves indices 1 and 3 (sparse!)\n  v_idx := v_list.FIRST;\n  WHILE v_idx IS NOT NULL LOOP\n    DBMS_OUTPUT.PUT_LINE('Index ' || v_idx || ' = ' || v_list(v_idx));\n    v_idx := v_list.NEXT(v_idx);\n  END LOOP;\nEND;\n/",
      "output": "Index 1 = 10\nIndex 3 = 30"
    },
    {
      "sql": "-- Exam Trap: Looping 1..COUNT on a sparse collection crashes with NO_DATA_FOUND\nDECLARE\n  TYPE t_nums IS TABLE OF NUMBER;\n  v_list t_nums := t_nums(10, 20, 30);\nBEGIN\n  v_list.DELETE(2); -- COUNT becomes 2, but index 2 is gone!\n  FOR i IN 1..v_list.COUNT LOOP\n    DBMS_OUTPUT.PUT_LINE(v_list(i)); -- Crashes at i = 2!\n  END LOOP;\nEND;\n/",
      "output": "10\nORA-01403: no data found"
    }
  ],
  "4": [
    {
      "sql": "-- Standard: Simple BULK COLLECT + FORALL (1 SQL->PL/SQL switch + 1 PL/SQL->SQL switch)\nDECLARE\n  TYPE t_id_tab IS TABLE OF employees.employee_id%TYPE;\n  v_ids t_id_tab;\nBEGIN\n  SELECT employee_id BULK COLLECT INTO v_ids FROM employees WHERE department_id = 90;\n  FORALL i IN 1..v_ids.COUNT\n    UPDATE employees SET salary = salary * 1.05 WHERE employee_id = v_ids(i);\n  DBMS_OUTPUT.PUT_LINE('Updated ' || SQL%ROWCOUNT || ' rows in 1 FORALL!');\n  ROLLBACK;\nEND;\n/",
      "output": "Updated 3 rows in 1 FORALL!"
    },
    {
      "sql": "-- Batched Pattern: BULK COLLECT with LIMIT + EXIT WHEN v_ids.COUNT = 0 (never c%NOTFOUND at top!)\nDECLARE\n  CURSOR c_emps IS SELECT employee_id FROM employees WHERE department_id = 50;\n  TYPE t_id_tab IS TABLE OF employees.employee_id%TYPE;\n  v_ids t_id_tab;\nBEGIN\n  OPEN c_emps;\n  LOOP\n    FETCH c_emps BULK COLLECT INTO v_ids LIMIT 20;\n    EXIT WHEN v_ids.COUNT = 0;\n    FORALL i IN 1..v_ids.COUNT\n      UPDATE employees SET salary = salary * 1.02 WHERE employee_id = v_ids(i);\n  END LOOP;\n  CLOSE c_emps;\n  ROLLBACK;\nEND;\n/",
      "output": "PL/SQL procedure successfully completed."
    }
  ]
};
