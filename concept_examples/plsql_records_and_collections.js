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
      "sql": "-- Reference: Check .LIMIT across the 3 collection types\nDECLARE\n  TYPE t_assoc  IS TABLE OF NUMBER INDEX BY PLS_INTEGER;\n  TYPE t_nested IS TABLE OF NUMBER;\n  TYPE t_varray IS VARRAY(5) OF NUMBER;\n  v_a t_assoc;\n  v_n t_nested := t_nested(10, 20);\n  v_v t_varray := t_varray(10, 20);\nBEGIN\n  DBMS_OUTPUT.PUT_LINE('Assoc Limit: ' || NVL(TO_CHAR(v_a.LIMIT), 'UNBOUNDED'));\n  DBMS_OUTPUT.PUT_LINE('Nested Limit: ' || NVL(TO_CHAR(v_n.LIMIT), 'UNBOUNDED'));\n  DBMS_OUTPUT.PUT_LINE('Varray Limit: ' || v_v.LIMIT);\nEND;\n/",
      "output": "Assoc Limit: UNBOUNDED\nNested Limit: UNBOUNDED\nVarray Limit: 5"
    }
  ],
  "3": [
    {
      "sql": "-- Standard: Associative Array indexed by VARCHAR2 without constructor or EXTEND\nDECLARE\n  TYPE t_dept_budget IS TABLE OF NUMBER INDEX BY VARCHAR2(30);\n  v_budget t_dept_budget;\nBEGIN\n  v_budget('IT') := 500000;\n  v_budget('HR') := 250000;\n  IF v_budget.EXISTS('IT') THEN\n    DBMS_OUTPUT.PUT_LINE('IT Budget: ' || v_budget('IT'));\n  END IF;\nEND;\n/",
      "output": "IT Budget: 500000"
    },
    {
      "sql": "-- Exam Trap: Reading a non-existent key raises NO_DATA_FOUND\nDECLARE\n  TYPE t_map IS TABLE OF NUMBER INDEX BY VARCHAR2(20);\n  v_map t_map;\nBEGIN\n  DBMS_OUTPUT.PUT_LINE(v_map('SALES'));\nEND;\n/",
      "output": "ORA-01403: no data found"
    }
  ],
  "4": [
    {
      "sql": "-- Standard: Initialize Nested Table with constructor and allocate slots via EXTEND\nDECLARE\n  TYPE t_nums IS TABLE OF NUMBER;\n  v_nums t_nums := t_nums(); -- Empty initialized collection\nBEGIN\n  v_nums.EXTEND(2);\n  v_nums(1) := 100;\n  v_nums(2) := 200;\n  DBMS_OUTPUT.PUT_LINE('Count: ' || v_nums.COUNT);\nEND;\n/",
      "output": "Count: 2"
    },
    {
      "sql": "-- Exam Trap 1: Assigning to an uninitialized Nested Table or VARRAY\nDECLARE\n  TYPE t_nums IS TABLE OF NUMBER;\n  v_nums t_nums; -- NULL by default\nBEGIN\n  v_nums.EXTEND;\nEND;\n/",
      "output": "ORA-06531: Reference to uninitialized collection"
    },
    {
      "sql": "-- Exam Trap 2: Extending a VARRAY beyond its declared upper limit\nDECLARE\n  TYPE t_pair IS VARRAY(2) OF NUMBER;\n  v_pair t_pair := t_pair(10, 20);\nBEGIN\n  v_pair.EXTEND; -- Attempting 3rd slot on VARRAY(2)\nEND;\n/",
      "output": "ORA-06532: Subscript outside of limit"
    }
  ],
  "5": [
    {
      "sql": "-- Standard: Safe sparse traversal using FIRST / NEXT after DELETE(2)\nDECLARE\n  TYPE t_nums IS TABLE OF NUMBER;\n  v_list t_nums := t_nums(10, 20, 30);\n  v_idx  PLS_INTEGER;\nBEGIN\n  v_list.DELETE(2); -- Leaves indices 1 and 3 (sparse!)\n  v_idx := v_list.FIRST;\n  WHILE v_idx IS NOT NULL LOOP\n    DBMS_OUTPUT.PUT_LINE('Index ' || v_idx || ' = ' || v_list(v_idx));\n    v_idx := v_list.NEXT(v_idx);\n  END LOOP;\nEND;\n/",
      "output": "Index 1 = 10\nIndex 3 = 30"
    }
  ],
  "6": [
    {
      "sql": "-- Standard: Batched BULK COLLECT with LIMIT and safe COUNT = 0 exit + FORALL with INDICES OF\nDECLARE\n  CURSOR c_emps IS SELECT employee_id FROM employees WHERE department_id = 50;\n  TYPE t_id_tab IS TABLE OF employees.employee_id%TYPE;\n  v_ids t_id_tab;\nBEGIN\n  OPEN c_emps;\n  LOOP\n    FETCH c_emps BULK COLLECT INTO v_ids LIMIT 20;\n    EXIT WHEN v_ids.COUNT = 0; -- Safe even if final batch < 20!\n    FORALL i IN INDICES OF v_ids\n      UPDATE employees SET salary = salary * 1.02 WHERE employee_id = v_ids(i);\n  END LOOP;\n  CLOSE c_emps;\n  ROLLBACK;\nEND;\n/",
      "output": "PL/SQL procedure successfully completed."
    }
  ]
};
