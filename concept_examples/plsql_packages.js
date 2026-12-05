module.exports = {
  "1": [
    {
      "sql": "-- Standard: Spec exposes public procedure; Body implements logic and hides private variables\nCREATE OR REPLACE PACKAGE counter_pkg IS\n  PROCEDURE increment_and_show;\nEND counter_pkg;\n/\nCREATE OR REPLACE PACKAGE BODY counter_pkg IS\n  v_calls NUMBER := 0; -- Private state hidden outside package\n  PROCEDURE increment_and_show IS\n  BEGIN\n    v_calls := v_calls + 1;\n    DBMS_OUTPUT.PUT_LINE('Call count: ' || v_calls);\n  END;\nEND counter_pkg;\n/\nEXEC counter_pkg.increment_and_show;\nEXEC counter_pkg.increment_and_show;",
      "output": "Package created.\nPackage body created.\n\nCall count: 1\nCall count: 2"
    },
    {
      "sql": "-- Exam Trap: Accessing a private Body variable from outside the package fails compilation\nBEGIN\n  DBMS_OUTPUT.PUT_LINE(counter_pkg.v_calls); -- v_calls is NOT in the Spec!\nEND;\n/",
      "output": "PLS-00302: component 'V_CALLS' must be declared"
    }
  ],
  "2": [
    {
      "sql": "-- Pattern 1: Bodiless package holding global constants (no Body needed!)\nCREATE OR REPLACE PACKAGE app_constants IS\n  c_gst_rate  CONSTANT NUMBER := 0.18;\n  c_max_retry CONSTANT PLS_INTEGER := 3;\nEND app_constants;\n/\nBEGIN\n  DBMS_OUTPUT.PUT_LINE('GST on 1000 = ' || (1000 * app_constants.c_gst_rate));\nEND;\n/",
      "output": "Package created.\n\nGST on 1000 = 180"
    },
    {
      "sql": "-- Pattern 2: Package session state + one-time initialization block persists across calls & ROLLBACK\nCREATE OR REPLACE PACKAGE session_cfg IS\n  g_session_hits NUMBER := 0;\n  PROCEDURE hit;\nEND session_cfg;\n/\nCREATE OR REPLACE PACKAGE BODY session_cfg IS\n  PROCEDURE hit IS\n  BEGIN\n    g_session_hits := g_session_hits + 1;\n    DBMS_OUTPUT.PUT_LINE('Hits so far: ' || g_session_hits);\n  END;\nBEGIN\n  g_session_hits := 100; -- Runs ONCE per session on very first package reference!\nEND session_cfg;\n/\nEXEC session_cfg.hit;\nROLLBACK; -- Does NOT reset package state!\nEXEC session_cfg.hit;",
      "output": "Hits so far: 101\nRollback complete.\nHits so far: 102"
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
