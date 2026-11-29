module.exports = {
  "1": [
    {
      "sql": "-- Standard: Running DDL via EXECUTE IMMEDIATE without trailing semicolon\nBEGIN\n  EXECUTE IMMEDIATE 'TRUNCATE TABLE staging_temp';\nEND;\n/",
      "output": "PL/SQL procedure successfully completed."
    },
    {
      "sql": "-- Exam Trap: Placing a semicolon at the end of a dynamic SQL DDL/DML string\nBEGIN\n  EXECUTE IMMEDIATE 'TRUNCATE TABLE staging_temp;';\nEND;\n/",
      "output": "ORA-00911: invalid character"
    }
  ],
  "2": [
    {
      "sql": "-- Standard: Dynamic single-row query with INTO and bind variable USING\nDECLARE\n  v_sal employees.salary%TYPE;\nBEGIN\n  EXECUTE IMMEDIATE 'SELECT salary FROM employees WHERE employee_id = :id'\n    INTO v_sal\n    USING 100;\n  DBMS_OUTPUT.PUT_LINE('Salary = ' || v_sal);\nEND;\n/",
      "output": "Salary = 24000"
    }
  ],
  "3": [
    {
      "sql": "-- Exam Trap: Attempting to pass a table name via a USING bind placeholder\nDECLARE\n  v_cnt NUMBER;\nBEGIN\n  EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM :tbl' INTO v_cnt USING 'EMPLOYEES';\nEND;\n/",
      "output": "ORA-00903: invalid table name"
    },
    {
      "sql": "-- Proper Practice: Concatenate validated table name with DBMS_ASSERT\nDECLARE\n  v_cnt NUMBER;\n  v_tbl VARCHAR2(30) := 'EMPLOYEES';\nBEGIN\n  EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || DBMS_ASSERT.SIMPLE_SQL_NAME(v_tbl)\n    INTO v_cnt;\n  DBMS_OUTPUT.PUT_LINE('Rows: ' || v_cnt);\nEND;\n/",
      "output": "Rows: 107"
    }
  ],
  "4": [
    {
      "sql": "-- Verification Query: Inspecting direct dependencies in Oracle Data Dictionary\nSELECT name, type, referenced_name, referenced_type\nFROM user_dependencies\nWHERE referenced_name = 'EMPLOYEES';",
      "output": "NAME                TYPE       REFERENCED_NAME  REFERENCED_TYPE\n------------------  ---------  ---------------  ---------------\nGET_ANNUAL_SAL      FUNCTION   EMPLOYEES        TABLE\nTRG_EMP_AUDIT       TRIGGER    EMPLOYEES        TABLE"
    }
  ]
};
