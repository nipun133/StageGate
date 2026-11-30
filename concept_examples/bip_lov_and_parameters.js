module.exports = {
  "1": [
    {
      "sql": "-- SQL Query LOV: Column 1 = Display Label (shown to user), Column 2 = Passed Value (:p_dept_id)\nSELECT department_name,  -- Col 1: Display Label (e.g., 'Finance')\n       department_id     -- Col 2: Value passed into parameter (e.g., 3000001)\nFROM   departments\nORDER BY 1",
      "output": "Dropdown displays: Finance\nParameter :p_dept_id receives: 3000001"
    }
  ],
  "3": [
    {
      "sql": "-- Menu Parameter with Multiple Selection + 'Can select all' (NULL Value Passed)\n-- MUST handle both IN (:p_dept_id) and :p_dept_id IS NULL!\nSELECT employee_id, last_name, salary\nFROM   employees\nWHERE  (department_id IN (:p_dept_id) OR :p_dept_id IS NULL)",
      "output": "User picks [60, 90] -> returns depts 60 & 90.\nUser picks 'All' (NULL passed) -> :p_dept_id IS NULL is TRUE -> returns all depts safely!"
    }
  ]
};
