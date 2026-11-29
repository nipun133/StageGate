module.exports = {
  "1": [
    {
      "sql": "-- Standard: Spec exposes public procedure; Body implements logic and hides private variables\nCREATE OR REPLACE PACKAGE counter_pkg IS\n  PROCEDURE increment_and_show;\nEND counter_pkg;\n/\nCREATE OR REPLACE PACKAGE BODY counter_pkg IS\n  v_calls NUMBER := 0; -- Private state\n  PROCEDURE increment_and_show IS\n  BEGIN\n    v_calls := v_calls + 1;\n    DBMS_OUTPUT.PUT_LINE('Call count: ' || v_calls);\n  END;\nEND counter_pkg;\n/",
      "output": "Package created.\nPackage body created."
    }
  ],
  "2": [
    {
      "sql": "-- Standard: Bodiless package holding global constants + session-persistent state\nCREATE OR REPLACE PACKAGE app_constants IS\n  c_gst_rate  CONSTANT NUMBER := 0.18;\n  c_max_retry CONSTANT PLS_INTEGER := 3;\nEND app_constants;\n/\nBEGIN\n  DBMS_OUTPUT.PUT_LINE('GST on 1000 = ' || (1000 * app_constants.c_gst_rate));\nEND;\n/",
      "output": "Package created.\n\nGST on 1000 = 180"
    }
  ],
  "3": [
    {
      "sql": "-- Valid Overloading: Parameters from distinct datatype families (NUMBER vs VARCHAR2)\nCREATE OR REPLACE PACKAGE lookup_pkg IS\n  PROCEDURE find_emp (p_id IN NUMBER);\n  PROCEDURE find_emp (p_email IN VARCHAR2);\nEND lookup_pkg;\n/",
      "output": "Package created."
    },
    {
      "sql": "-- Exam Trap: Overloading with NUMBER and PLS_INTEGER (same numeric family) raises PLS-00307 on call!\nCREATE OR REPLACE PACKAGE bad_overload IS\n  PROCEDURE test (p_x IN NUMBER);\n  PROCEDURE test (p_x IN PLS_INTEGER);\nEND bad_overload;\n/\nEXEC bad_overload.test(10);",
      "output": "PLS-00307: too many declarations of 'TEST' match this call"
    }
  ]
};
