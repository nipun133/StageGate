# Deloitte Stage Gate Preparation — SQL & PL/SQL Master Repository ⚡

Comprehensive preparation materials, interactive web application, topic notes, and practice drills for the **Deloitte Stage Gate examination** (Oracle Database standard).

- 🌐 **Live Web App**: [stage-gate-8a890.web.app](https://stage-gate-8a890.web.app)
- 🤖 **Agent Rules & Exam Guidelines**: [AGENTS.md](AGENTS.md)
- 🎯 **Practice Drills Matrix**: [sql_drills/DRILLS_MATRIX.md](sql_drills/DRILLS_MATRIX.md)

---

## 📚 Curriculum & Topic Notes (`SQL/`)

1. **[General Knowledge / Engine Essentials](SQL/general_knowledge/NOTES.md)** — Clauses order, logical processing, NVL vs COALESCE, 3-valued logic, data types (`NUMBER(p, s)`).
2. **[SELECT Statement](SQL/select_statement/NOTES.md)** — Column projection, arithmetic expressions, alias scoping rules, NULL propagation.
3. **[WHERE Clause](SQL/where_clause/NOTES.md)** — Comparison operators, LIKE / ESCAPE syntax, IN / NOT IN with NULL poisons, BETWEEN bounds.
4. **[ORDER BY Clause](SQL/order_by_clause/NOTES.md)** — Positional sorting, NULLS FIRST / LAST, expressions, alias legality in ORDER BY.
5. **[Character Functions](SQL/character_functions/NOTES.md)** — UPPER, LOWER, INITCAP, SUBSTR, INSTR, LPAD, RPAD, TRIM, REPLACE, TRANSLATE.
6. **[Numeric Functions](SQL/numeric_functions/NOTES.md)** — ROUND, TRUNC, MOD, CEIL, FLOOR, ABS, SIGN.
7. **[Date Functions](SQL/date_functions/NOTES.md)** — SYSDATE, date arithmetic, MONTHS_BETWEEN, ADD_MONTHS, NEXT_DAY, LAST_DAY, ROUND/TRUNC on dates.
8. **[Conversion Functions](SQL/conversion_functions/NOTES.md)** — TO_CHAR, TO_NUMBER, TO_DATE, format models (`YYYY`, `MM`, `MON`, `DY`, `HH24:MI:SS`).
9. **[Group Functions](SQL/group_functions/NOTES.md)** — COUNT(*), COUNT(col), SUM, AVG, MIN, MAX, GROUP BY, HAVING vs WHERE traps.
10. **[Joins](SQL/joins/NOTES.md)** — ANSI-92 vs Oracle-proprietary (`(+)`), INNER, LEFT/RIGHT/FULL OUTER, CROSS JOIN, NATURAL JOIN, USING vs ON.
11. **[Subqueries](SQL/subqueries/NOTES.md)** — Single-row, multi-row (`ANY`, `ALL`, `IN`), correlated subqueries, `EXISTS` vs `NOT EXISTS` immunity.
12. **[Set Operators](SQL/set_operators/NOTES.md)** — UNION, UNION ALL, INTERSECT, MINUS, column count & datatype matching rules.
13. **[DDL & Constraints](SQL/ddl_and_constraints/NOTES.md)** — CREATE, ALTER, DROP, TRUNCATE vs DELETE, column-level vs table-level constraints, ON DELETE CASCADE / SET NULL.
14. **[DML & Transactions](SQL/dml_and_transactions/NOTES.md)** — INSERT, UPDATE, DELETE, MERGE, COMMIT, ROLLBACK, SAVEPOINT, MVCC row-level locking (`SELECT ... FOR UPDATE`, `NOWAIT`, `WAIT n`).
15. **[Views & Other Database Objects](SQL/views_and_other_objects/NOTES.md)** — Simple vs complex views, `WITH CHECK OPTION`, `WITH READ ONLY`, Sequences, Indexes, Synonyms.
16. **[Advanced SQL (Window Functions)](SQL/advanced_sql/NOTES.md)** — Analytic functions (`ROW_NUMBER`, `RANK`, `DENSE_RANK`), `OVER (PARTITION BY ... ORDER BY ...)`, Running totals, `ROWS` vs `RANGE`.

---

## ⚡ Curriculum & Topic Notes (`PLSQL/`)

1. **[PL/SQL Architecture & Blocks](PLSQL/plsql_blocks_architecture/NOTES.md)** — Engines & context switching, `DECLARE/BEGIN/EXCEPTION/END`, `:=` vs `=`, `/` runner, scope & `<<label>>`, `DBMS_OUTPUT` & `BOOLEAN` trap, DDL restriction (`PLS-00428`, `PLS-00103`).
2. **[Variables, Constants & Anchored Types](PLSQL/plsql_variables_datatypes/NOTES.md)** — `VARCHAR2(32767)` vs `4000`, `PLS_INTEGER`, `BOOLEAN`, `CONSTANT` & `NOT NULL` traps (`PLS-00322`, `PLS-00218`), `%TYPE` & `%ROWTYPE`.
3. **[Control Structures](PLSQL/plsql_control_structures/NOTES.md)** — `IF`/`ELSIF`, `CASE` statement (`ORA-06592`) vs expression, `LOOP`/`WHILE`/`FOR` (`REVERSE`, `PLS-00363`), `CONTINUE`, `GOTO`, `NULL;`.
4. **[SQL in PL/SQL & Implicit Cursors](PLSQL/plsql_sql_and_implicit_cursors/NOTES.md)** — `SELECT ... INTO` (`ORA-01403`, `ORA-01422`), variable-column naming trap, DML/`TCL`, `SQL%FOUND`, `SQL%NOTFOUND`, `SQL%ROWCOUNT`, `SQL%ISOPEN`.
5. **[Records, Collections & Bulk SQL](PLSQL/plsql_records_and_collections/NOTES.md)** — `%ROWTYPE` vs `RECORD`, Associative Arrays, Nested Tables, `VARRAY`s, methods & sparse traps, `BULK COLLECT` & `FORALL`.
6. **[Explicit Cursors & SYS_REFCURSOR](PLSQL/plsql_explicit_cursors/NOTES.md)** — 4-stage lifecycle, `%NOTFOUND` placement trap, Cursor `FOR` loops, parameterized cursors, `FOR UPDATE`/`WHERE CURRENT OF` (`ORA-01002`), `SYS_REFCURSOR`.
7. **[Exception Handling & Propagation](PLSQL/plsql_exception_handling/NOTES.md)** — Predefined exceptions, `PRAGMA EXCEPTION_INIT`, user exceptions, `RAISE_APPLICATION_ERROR(-20000..-20999)`, `SQLCODE`/`SQLERRM`, `DECLARE` block trap.
8. **[Stored Procedures & Parameters](PLSQL/plsql_procedures/NOTES.md)** — `IN`/`OUT`/`IN OUT`, positional/named/mixed notation, `NOCOPY`, `AUTHID DEFINER` vs `CURRENT_USER`, `PLS-00363`.
9. **[Stored Functions & SQL Callability](PLSQL/plsql_functions/NOTES.md)** — Mandatory `RETURN` (`ORA-06503`), SQL purity rules (`ORA-14551`, no `BOOLEAN` in SQL), `DETERMINISTIC` & `RESULT_CACHE`.
10. **[Packages (Spec, Body & State)](PLSQL/plsql_packages/NOTES.md)** — Spec vs Body compilation dependency, bodiless packages, session state (`ORA-04068`), init block, forward declarations, overloading (`PLS-00307`).
11. **[Database Triggers & Mutating Tables](PLSQL/plsql_triggers/NOTES.md)** — Statement vs row timing, `:NEW`/`:OLD` (`ORA-04082`, `ORA-04084`), `INSERTING`/`UPDATING`/`DELETING`, `PRAGMA AUTONOMOUS_TRANSACTION`, `ORA-04091` & Compound Triggers, `INSTEAD OF`.
12. **[Dynamic SQL & Dependencies](PLSQL/plsql_dynamic_sql/NOTES.md)** — `EXECUTE IMMEDIATE ... INTO ... USING`, bind-variable identifier trap (`ORA-00903`), `DBMS_ASSERT`, `USER_DEPENDENCIES` & invalidation.

---

## 🤖 Agent Guidelines (`AGENTS.md`)
The repository contains the strict execution protocols and teaching rules in [AGENTS.md](AGENTS.md):
- Core mission & technology focus (Oracle DB exclusively).
- Directory structure & topic tracking rules.
- Interactive teaching protocol (1 concept per turn, descriptive Oracle errors `ORA-XXXXX`).
- Master drills matrix & random interleaved testing protocol.
- Strict anti-spoiler & remediation workflows.
