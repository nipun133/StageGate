module.exports = {
  "1": [
    {
      "sql": "-- Standard: Row-level trigger uses ':NEW' in body, NO colon inside WHEN clause\nCREATE OR REPLACE TRIGGER trg_cap_check\nBEFORE INSERT OR UPDATE OF salary ON employees\nFOR EACH ROW\nWHEN (NEW.salary > 50000)\nBEGIN\n  RAISE_APPLICATION_ERROR(-20050, 'Salary exceeds company cap of 50000');\nEND;\n/",
      "output": "Trigger created."
    }
  ],
  "2": [
    {
      "sql": "-- Standard: Modifying :NEW values is ONLY legal in BEFORE EACH ROW triggers\nCREATE OR REPLACE TRIGGER trg_normalize_email\nBEFORE INSERT OR UPDATE ON employees\nFOR EACH ROW\nBEGIN\n  :NEW.email := UPPER(TRIM(:NEW.email));\nEND;\n/",
      "output": "Trigger created."
    },
    {
      "sql": "-- Exam Trap 1: Using :NEW in a statement-level trigger (missing FOR EACH ROW)\nCREATE OR REPLACE TRIGGER trg_bad_stmt\nBEFORE UPDATE ON employees\nBEGIN\n  DBMS_OUTPUT.PUT_LINE(:NEW.salary);\nEND;\n/",
      "output": "ORA-04082: NEW or OLD references not allowed in table level triggers"
    },
    {
      "sql": "-- Exam Trap 2: Assigning to :NEW inside an AFTER trigger raises ORA-04084\nCREATE OR REPLACE TRIGGER trg_bad_after\nAFTER INSERT ON employees\nFOR EACH ROW\nBEGIN\n  :NEW.salary := 5000;\nEND;\n/",
      "output": "ORA-04084: cannot change NEW values for this trigger type"
    }
  ],
  "3": [
    {
      "sql": "-- Standard: Unified audit trigger using INSERTING / UPDATING / DELETING predicates\nCREATE OR REPLACE TRIGGER trg_emp_audit\nAFTER INSERT OR UPDATE OR DELETE ON employees\nFOR EACH ROW\nBEGIN\n  IF INSERTING THEN\n    DBMS_OUTPUT.PUT_LINE('Inserted ID: ' || :NEW.employee_id);\n  ELSIF UPDATING('SALARY') THEN\n    DBMS_OUTPUT.PUT_LINE('Salary changed: ' || :OLD.salary || ' -> ' || :NEW.salary);\n  ELSIF DELETING THEN\n    DBMS_OUTPUT.PUT_LINE('Deleted ID: ' || :OLD.employee_id);\n  END IF;\nEND;\n/",
      "output": "Trigger created."
    }
  ],
  "4": [
    {
      "sql": "-- Standard: Autonomous transaction commits audit entry even if main DML rolls back\nCREATE OR REPLACE TRIGGER trg_audit_auto\nBEFORE DELETE ON employees\nFOR EACH ROW\nDECLARE\n  PRAGMA AUTONOMOUS_TRANSACTION;\nBEGIN\n  INSERT INTO delete_audit_log (emp_id, log_ts) VALUES (:OLD.employee_id, SYSDATE);\n  COMMIT; -- Mandatory inside autonomous transaction!\nEND;\n/",
      "output": "Trigger created.\nNote: Without PRAGMA AUTONOMOUS_TRANSACTION, COMMIT inside a trigger raises ORA-04092."
    }
  ],
  "5": [
    {
      "sql": "-- Exam Trap: Row trigger querying the same mutating table raises ORA-04091\nCREATE OR REPLACE TRIGGER trg_mutating\nBEFORE UPDATE OF salary ON employees\nFOR EACH ROW\nDECLARE\n  v_max NUMBER;\nBEGIN\n  SELECT MAX(salary) INTO v_max FROM employees; -- Mutating table!\nEND;\n/\nUPDATE employees SET salary = salary + 100 WHERE employee_id = 100;",
      "output": "ORA-04091: table HR.EMPLOYEES is mutating, trigger/function may not see it"
    },
    {
      "sql": "-- Solution: Compound Trigger defers table query safely to AFTER STATEMENT phase\nCREATE OR REPLACE TRIGGER trg_safe_max_sal\nFOR UPDATE OF salary ON employees COMPOUND TRIGGER\n  v_max_sal NUMBER;\n  BEFORE STATEMENT IS BEGIN\n    SELECT MAX(salary) INTO v_max_sal FROM employees; -- Safe in statement phase!\n  END BEFORE STATEMENT;\n  BEFORE EACH ROW IS BEGIN\n    IF :NEW.salary > v_max_sal * 2 THEN\n      RAISE_APPLICATION_ERROR(-20010, 'Exceeds 2x max salary');\n    END IF;\n  END BEFORE EACH ROW;\nEND;\n/",
      "output": "Trigger created."
    }
  ],
  "6": [
    {
      "sql": "-- Standard: INSTEAD OF trigger makes a read-only join view support INSERT\nCREATE OR REPLACE TRIGGER trg_v_emp_dept_ins\nINSTEAD OF INSERT ON v_emp_dept\nFOR EACH ROW\nBEGIN\n  INSERT INTO employees (employee_id, last_name, department_id)\n  VALUES (:NEW.employee_id, :NEW.last_name, :NEW.department_id);\nEND;\n/",
      "output": "Trigger created."
    }
  ]
};
