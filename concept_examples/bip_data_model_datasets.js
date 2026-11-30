module.exports = {
  "2": [
    {
      "sql": "-- Standard SQL Data Set in BIP Data Model (Notice clean aliases -> become XML tag names!)\nSELECT d.department_id   AS dept_id,\n       d.department_name AS dept_name,\n       e.employee_id     AS emp_id,\n       e.last_name       AS emp_name,\n       e.salary          AS emp_sal\nFROM   departments d\nJOIN   employees e ON d.department_id = e.department_id\nWHERE  d.department_id = NVL(:p_dept_id, d.department_id)\nORDER BY d.department_id, e.last_name",
      "output": "<DATA_DS>\n  <G_1>\n    <DEPT_ID>90</DEPT_ID>\n    <DEPT_NAME>Executive</DEPT_NAME>\n    <EMP_ID>100</EMP_ID>\n    <EMP_NAME>King</EMP_NAME>\n    <EMP_SAL>24000</EMP_SAL>\n  </G_1>\n</DATA_DS>"
    }
  ]
};
