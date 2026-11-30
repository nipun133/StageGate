module.exports = {
  "3": [
    {
      "sql": "-- Standard BIP Bursting Delivery Query (Fixed uppercase aliases REQUIRED by Oracle!)\n-- Split By: /DATA_DS/G_1/EMPLOYEE_ID | Deliver By: /DATA_DS/G_1/EMPLOYEE_ID\nSELECT DISTINCT\n       e.employee_id            AS \"KEY\",          -- Must match Deliver By element value\n       'Payslip_RTF_Layout'     AS \"TEMPLATE\",     -- Exact Layout name on Report (.xdo)\n       'en-US'                  AS \"LOCALE\",\n       'PDF'                    AS \"OUTPUT_FORMAT\",\n       'EMAIL'                  AS \"DEL_CHANNEL\",\n       e.email                  AS \"PARAMETER1\",   -- To email\n       'hr-notify@company.com'  AS \"PARAMETER3\",   -- From email\n       'Monthly Payslip'        AS \"PARAMETER4\",   -- Email Subject\n       'Please find attached.'  AS \"PARAMETER5\",   -- Email Body\n       'true'                   AS \"PARAMETER6\"    -- Attach output file? ('true'/'false')\nFROM   employees e\nWHERE  e.department_id = NVL(:p_dept_id, e.department_id)",
      "output": "Splits 1 run into individual PDFs per EMPLOYEE_ID and emails each employee separately.\nNote: Requires Report -> Properties -> Enable Bursting = Checked!"
    }
  ]
};
