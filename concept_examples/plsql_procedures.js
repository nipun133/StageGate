module.exports = {
  "1": [
    {
      "sql": "-- Standard: Creating a stored procedure (uses IS, not DECLARE) and invoking inside PL/SQL\nCREATE OR REPLACE PROCEDURE greet_emp (p_name IN VARCHAR2) IS\n  v_prefix VARCHAR2(10) := 'Hello, ';\nBEGIN\n  DBMS_OUTPUT.PUT_LINE(v_prefix || p_name);\nEND greet_emp;\n/\nBEGIN\n  greet_emp('Steven');\nEND;\n/",
      "output": "Procedure created.\n\nHello, Steven"
    },
    {
      "sql": "-- Client Calls: Executing from SQL*Plus / SQL Developer prompt via EXEC or SQL CALL\nEXEC greet_emp('Neena');\nCALL greet_emp('Lex');",
      "output": "Hello, Neena\nHello, Lex"
    }
  ],
  "2": [
    {
      "sql": "-- Standard: Using IN, OUT, and IN OUT parameter modes properly\nCREATE OR REPLACE PROCEDURE calc_bonus (\n  p_sal   IN NUMBER,\n  p_bonus OUT NUMBER,\n  p_total IN OUT NUMBER\n) IS\nBEGIN\n  p_bonus := p_sal * 0.10;\n  p_total := p_total + p_bonus;\nEND;\n/\nDECLARE\n  v_b NUMBER := 999; -- Will be wiped to NULL on entering OUT parameter!\n  v_t NUMBER := 1000;\nBEGIN\n  calc_bonus(5000, v_b, v_t);\n  DBMS_OUTPUT.PUT_LINE('Bonus=' || v_b || ', RunningTotal=' || v_t);\nEND;\n/",
      "output": "Bonus=500, RunningTotal=1500"
    },
    {
      "sql": "-- Exam Trap: Assigning to an IN parameter or passing a literal to OUT raises PLS-00363\nCREATE OR REPLACE PROCEDURE bad_proc (p_in IN NUMBER) IS\nBEGIN\n  p_in := 10;\nEND;\n/",
      "output": "PLS-00363: expression 'P_IN' cannot be used as an assignment target"
    }
  ],
  "3": [
    {
      "sql": "-- Standard: Named notation (=>) skips optional middle DEFAULT parameters\nCREATE OR REPLACE PROCEDURE log_msg (\n  p_id  IN NUMBER,\n  p_lvl IN VARCHAR2 DEFAULT 'INFO',\n  p_msg IN VARCHAR2\n) IS\nBEGIN\n  DBMS_OUTPUT.PUT_LINE(p_id || ' [' || p_lvl || '] ' || p_msg);\nEND;\n/\nBEGIN\n  log_msg(1, p_msg => 'Started'); -- Valid mixed notation\nEND;\n/",
      "output": "1 [INFO] Started"
    },
    {
      "sql": "-- Exam Trap: Positional argument after named association fails compilation\nBEGIN\n  log_msg(p_id => 1, 'WARN', 'Error');\nEND;\n/",
      "output": "PLS-00312: a positional parameter association may not follow a named association"
    }
  ]
};
