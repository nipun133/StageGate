window.STAGE_GATE_DATA = [
  {
    "id": "general_knowledge",
    "title": "0. General Knowledge",
    "folder": "general_knowledge",
    "track": "SQL",
    "content": "# Topic Notes: General Knowledge\n\n## 1. SQL Logical Order of Execution\n\n- **Engine Processing Sequence**:\n  1. `FROM` & `JOIN`: Identifies tables, evaluates join conditions, and builds initial working dataset.\n  2. `WHERE`: Filters individual rows based on row-level predicates.\n  3. `GROUP BY`: Collapses filtered rows into summary groups.\n  4. `HAVING`: Filters aggregated summary groups.\n  5. `SELECT`: Computes expressions, resolves column projection, and assigns column aliases.\n  6. `DISTINCT`: Removes duplicate rows from the projected output.\n  7. `ORDER BY`: Sorts the final output rows.\n  8. `FETCH / OFFSET`: Limits the final number of rows returned.\n\n- **Column Alias Trap in WHERE / HAVING**:\n  - Column aliases defined in `SELECT` cannot be referenced in `WHERE` or `HAVING`.\n  - Attempting to do so fails with: `invalid identifier`.\n  - **Reason**: `WHERE` (step 2) and `HAVING` (step 4) execute before `SELECT` (step 5) assigns the alias.\n\n- **Column Aliases in ORDER BY**:\n  - Column aliases defined in `SELECT` are completely valid and supported in `ORDER BY`.\n  - **Reason**: `ORDER BY` (step 7) executes after `SELECT` (step 5).\n\n- **Aggregate Functions in WHERE**:\n  - Aggregate functions (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) cannot be placed in `WHERE`.\n  - Attempting to do so fails with: `group function is not allowed here`.\n  - **Reason**: Aggregation happens in `GROUP BY` (step 3); individual rows in `WHERE` (step 2) are not yet grouped.\n",
    "examples": {
      "1": [
        {
          "sql": "SELECT department_id, COUNT(*) AS dept_count\nFROM employees\nWHERE salary > 3000\nGROUP BY department_id\nHAVING COUNT(*) >= 2\nORDER BY dept_count DESC;",
          "output": "DEPARTMENT_ID  DEPT_COUNT\n-------------  ----------\n           50           5\n           80           3\n           60           2"
        }
      ]
    }
  },
  {
    "id": "select_statement",
    "title": "1. SELECT Statement",
    "folder": "select_statement",
    "track": "SQL",
    "content": "# SELECT Statement - Notes\n\n## 1. Basic SELECT (Projection)\n- **Syntax**: `SELECT col1, col2 FROM table_name;`\n- `*` selects all columns from the table.\n- Listing specific column names fetches only those columns.\n- **Literal Constants in SELECT**: You can select fixed numbers or text strings directly without referencing table columns (e.g., `SELECT 1, 'Active' FROM employees;`). Oracle simply repeats that constant value for every matching row returned.\n- **Semicolon (`;`)**: **Not mandatory** in pure SQL syntax. In client tools (SQL*Plus, SQL Developer), it is used as a statement terminator to send the query (a slash `/` on a new line can also execute it). In programming APIs or dynamic SQL, `;` is forbidden.\n\n## 2. Column Aliases & Quote Rules\n- **Syntax**: `SELECT col AS alias_name FROM table;` or `SELECT col alias_name FROM table;`\n- Renames the column header in the query output. The `AS` keyword is optional.\n- By default, Oracle displays aliases in all-uppercase.\n- **Double Quotes (`\"\"`)**: Mandatory if the alias contains spaces, special symbols (e.g. `$`, `#`), or requires exact lowercase/mixed case (e.g., `\"Full Name\"`, `\"Annual Salary ($)\"`).\n- **Exam Trap**: Never use single quotes (`''`) for aliases (single quotes are strictly for text literals, not column aliases). Using `''` for an alias causes: `FROM keyword not found where expected`.\n\n## 3. Arithmetic Expressions & NULL\n- Math operators (`+`, `-`, `*`, `/`) can be applied directly to numeric columns or literals in the `SELECT` clause (e.g., `SELECT salary * 12 FROM employees;`).\n- `NULL` represents an unknown/missing value (not zero, not blank).\n- Any arithmetic calculation involving `NULL` always results in `NULL` (e.g., `4000 + NULL = NULL`).\n\n## 4. Handling NULL in Arithmetic with NVL()\n- **Syntax**: `NVL(column_or_expression, default_value)`\n- Replaces a `NULL` with a specified replacement value so arithmetic calculations are not wiped out to `NULL`.\n- Example: `SELECT item_price + NVL(shipping_fee, 0) AS total_amount FROM orders;`\n- Both arguments in `NVL` must have compatible data types; datatype mismatch raises: `invalid number`.\n\n## 5. String Concatenation (||) & Literals\n- **Syntax**: `SELECT col1 || ' literal text ' || col2 AS alias_name FROM table;`\n- Uses two vertical bars `||` to combine columns and text into one output column.\n- Fixed text characters and spaces must be wrapped in single quotes `'...'` (e.g., `' is a '`).\n- **Concatenating with NULL**: In Oracle, `'Hello' || NULL || 'World'` treats `NULL` as an empty string (returns `'HelloWorld'`).\n\n## 6. The Oracle DUAL Table\n- **Syntax**: `SELECT expression FROM DUAL;`\n- In Oracle, every `SELECT` query strictly requires a `FROM` clause; omitting it raises: `FROM keyword not found where expected`.\n- `DUAL` is Oracle's built-in pseudo-table with 1 row and 1 column (`DUMMY`).\n- Used to test math, functions, or view system values like `SYSDATE` without referencing a user table.\n\n## 7. Eliminating Duplicates with DISTINCT\n- **Syntax**: `SELECT DISTINCT col1, col2 FROM table;`\n- Removes duplicate rows from the query output.\n- Must appear immediately after the `SELECT` keyword; placing it mid-list (e.g., `SELECT col1, DISTINCT col2`) causes: `missing expression`.\n- When used with multiple columns, it evaluates uniqueness across the combination of all listed columns.\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: Select all columns and rows using asterisk (*)\nSELECT * FROM departments\nWHERE department_id IN (10, 20);",
          "output": "DEPARTMENT_ID  DEPARTMENT_NAME  MANAGER_ID  LOCATION_ID\n-------------  ---------------  ----------  -----------\n           10  Administration          200         1700\n           20  Marketing               201         1800"
        },
        {
          "sql": "-- Best Practice: Project only specific columns needed by the application\nSELECT department_id, department_name\nFROM departments\nWHERE department_id IN (10, 20);",
          "output": "DEPARTMENT_ID  DEPARTMENT_NAME\n-------------  ---------------\n           10  Administration\n           20  Marketing"
        }
      ],
      "2": [
        {
          "sql": "-- Standard: Renaming output headers using optional AS keyword (uppercased by default)\nSELECT first_name AS fname, salary AS monthly_pay\nFROM employees\nWHERE employee_id = 100;",
          "output": "FNAME   MONTHLY_PAY\n------  -----------\nSteven        24000"
        },
        {
          "sql": "-- Alternative: Renaming output headers by omitting AS keyword\nSELECT first_name fname, salary monthly_pay\nFROM employees\nWHERE employee_id = 100;",
          "output": "FNAME   MONTHLY_PAY\n------  -----------\nSteven        24000"
        },
        {
          "sql": "-- Standard: Double quotes preserve exact lowercase, spaces, and special symbols\nSELECT first_name AS \"First Name\",\n       salary * 12 AS \"Annual Salary ($)\"\nFROM employees\nWHERE employee_id = 100;",
          "output": "First Name  Annual Salary ($)\n----------  -----------------\nSteven                 288000"
        },
        {
          "sql": "-- Exam Trap: Using single quotes for column alias raises error\nSELECT first_name 'Employee Name' FROM employees;\n-- Error: FROM keyword not found where expected",
          "output": "Error: FROM keyword not found where expected\nCause: Single quotes are strictly for text literals; aliases requiring spaces must use double quotes (\"...\")."
        }
      ],
      "3": [
        {
          "sql": "-- Standard: Arithmetic operators (+, -, *, /) applied directly in SELECT\nSELECT salary, salary * 12 AS annual_sal, salary + 500 AS sal_with_bonus\nFROM employees\nWHERE employee_id = 100;",
          "output": "    SALARY  ANNUAL_SAL  SAL_WITH_BONUS\n----------  ----------  --------------\n     24000      288000           24500"
        },
        {
          "sql": "-- Rule: Any arithmetic operation involving NULL results in NULL\nSELECT salary, commission_pct, salary * commission_pct AS comm_amount\nFROM employees\nWHERE employee_id = 100;",
          "output": "    SALARY  COMMISSION_PCT  COMM_AMOUNT\n----------  --------------  -----------\n     24000                        <NULL>"
        },
        {
          "sql": "-- Dual test: NULL arithmetic propagation holds across all operators\nSELECT 100 + NULL AS r1, 50 * NULL AS r2, 0 / NULL AS r3 FROM dual;",
          "output": "R1      R2      R3\n------  ------  ------\n<NULL>  <NULL>  <NULL>"
        }
      ],
      "4": [
        {
          "sql": "-- Standard: NVL replaces NULL with replacement value to safeguard calculations\nSELECT employee_id, salary, commission_pct,\n       salary + (salary * NVL(commission_pct, 0)) AS total_compensation\nFROM employees\nWHERE employee_id IN (100, 145);",
          "output": "EMPLOYEE_ID      SALARY  COMMISSION_PCT  TOTAL_COMPENSATION\n-----------  ----------  --------------  ------------------\n        100       24000                               24000\n        145       14000             .4                19600"
        },
        {
          "sql": "-- Exam Trap: NVL arguments must share compatible datatypes (Number vs Char raises error)\nSELECT NVL(commission_pct, 'No Commission') FROM employees;\n-- Error: invalid number",
          "output": "Error: invalid number\nCause: commission_pct is numeric, but 'No Commission' is a character string that cannot be coerced to number."
        }
      ],
      "5": [
        {
          "sql": "-- Standard: Concatenating columns and string literals using || operator\nSELECT first_name || ' ' || last_name AS full_name\nFROM employees\nWHERE employee_id = 100;",
          "output": "FULL_NAME\n-----------\nSteven King"
        },
        {
          "sql": "-- Practical: Building complete sentences using literals and column values\nSELECT first_name || ' earns $' || salary || ' per month' AS emp_summary\nFROM employees\nWHERE employee_id = 100;",
          "output": "EMP_SUMMARY\n------------------------------------\nSteven earns $24000 per month"
        },
        {
          "sql": "-- Oracle Feature: Concatenating NULL with text treats NULL as empty string\nSELECT 'Hello' || NULL || 'World' AS greeting FROM dual;",
          "output": "GREETING\n----------\nHelloWorld"
        }
      ],
      "6": [
        {
          "sql": "-- Standard: DUAL is a 1-row pseudo-table used to compute expressions and system values\nSELECT 25 * 4 AS calc_res, SYSDATE AS sys_dt FROM dual;",
          "output": "  CALC_RES  SYS_DT\n----------  ---------\n       100  13-NOV-26"
        },
        {
          "sql": "-- Architecture: DUAL has exactly 1 column named DUMMY with a single row value 'X'\nSELECT * FROM dual;",
          "output": "DUMMY\n-----\nX"
        },
        {
          "sql": "-- Exam Trap: In Oracle, omitting the FROM clause is illegal syntax\nSELECT 10 + 5;\n-- Error: FROM keyword not found where expected",
          "output": "Error: FROM keyword not found where expected\nCause: Oracle SQL strictly requires a FROM clause in every SELECT statement (unlike SQL Server or MySQL)."
        }
      ],
      "7": [
        {
          "sql": "-- Standard: DISTINCT removes duplicate values from the output\nSELECT DISTINCT department_id\nFROM employees\nWHERE department_id IN (10, 20, 90)\nORDER BY department_id;",
          "output": "DEPARTMENT_ID\n-------------\n           10\n           20\n           90"
        },
        {
          "sql": "-- Multi-Column: Evaluates uniqueness across the combination of all listed columns\nSELECT DISTINCT department_id, job_id\nFROM employees\nWHERE department_id = 20;",
          "output": "DEPARTMENT_ID  JOB_ID\n-------------  ----------\n           20  MK_MAN\n           20  MK_REP"
        },
        {
          "sql": "-- Exam Trap: DISTINCT must appear immediately after SELECT; mid-list placement fails\nSELECT department_id, DISTINCT job_id FROM employees;\n-- Error: missing expression",
          "output": "Error: missing expression\nCause: DISTINCT is a statement-level modifier and must precede all selected columns."
        }
      ]
    }
  },
  {
    "id": "where_clause",
    "title": "2. WHERE Clause",
    "folder": "where_clause",
    "track": "SQL",
    "content": "# WHERE Clause - Notes\n\n## 1. Basic Filtering & Comparison Operators\n- **Syntax**: `SELECT col1, col2 FROM table_name WHERE condition;`\n- Filters rows returned by the query; placed immediately after the `FROM` clause.\n- Comparison operators: `=` (equal), `>` (greater than), `<` (less than), `>=` (greater or equal), `<=` (less or equal), `<>` or `!=` (not equal).\n- Example: `SELECT * FROM employees WHERE department_id = 10;`\n\n## 2. Filtering Text & Dates (Case-Sensitivity)\n- Text and date values must always be enclosed in single quotes `'...'` (e.g., `'CHICAGO'`, `'01-JAN-2024'`).\n- In Oracle, text data inside quotes is strictly **case-sensitive** (`'CHICAGO'` will not match `'Chicago'`).\n- Column names and SQL keywords remain case-insensitive.\n- Example: `SELECT emp_name, salary FROM employees WHERE city = 'CHICAGO';`\n\n## 3. Logical Operators (AND & OR)\n- **AND**: Returns rows only when all combined conditions evaluate to TRUE.\n- **OR**: Returns rows if at least one of the conditions evaluates to TRUE.\n- Example: `SELECT * FROM employees WHERE department_id = 20 AND salary < 4000;`\n\n## 4. Operator Precedence (AND before OR)\n- `AND` is evaluated before `OR` by default.\n- Without parentheses, `cond1 OR cond2 AND cond3` is processed as `cond1 OR (cond2 AND cond3)`.\n- Use parentheses `()` to enforce priority and group `OR` conditions properly:\n  `SELECT * FROM employees WHERE (job = 'CLERK' OR job = 'ANALYST') AND salary > 3000;`\n\n## 5. Range Filtering (BETWEEN ... AND ...)\n- **Syntax**: `WHERE column BETWEEN lower_val AND upper_val;`\n- Evaluates whether a value falls within a specified range.\n- Strictly **inclusive** of both boundary limits (>= lower and <= upper).\n- The lower boundary must always be specified first; reversing the order (e.g., `BETWEEN 150 AND 50`) returns 0 rows.\n- Example: `SELECT product_name, price FROM products WHERE price BETWEEN 50 AND 150;`\n\n## 6. List Matching (IN & NOT IN)\n- **Syntax**: `WHERE column IN (val1, val2, ...);`\n- Checks whether a value matches any entry in a comma-separated list (replaces multiple `OR` conditions).\n- Values must be wrapped in parentheses `(...)`.\n- Negative form: `WHERE column NOT IN (val1, val2);` excludes matching rows.\n- **NULL Trap with NOT IN**: If a literal `NULL` is present in a `NOT IN` list (e.g., `NOT IN (10, 20, NULL)`), the condition evaluates to `UNKNOWN` and returns **0 rows**.\n- Example: `SELECT * FROM employees WHERE job_id IN ('IT_PROG', 'SA_REP', 'HR_REP');`\n\n## 7. Pattern Matching (LIKE Operator)\n- **Syntax**: `WHERE column LIKE 'pattern';`\n- Searches for text patterns; strictly case-sensitive.\n- Wildcard `%`: Matches zero or more characters (e.g., `'S%'` starts with S, `'%son'` ends with son, `'%an%'` contains an).\n- Wildcard `_`: Matches exactly one single character (e.g., `'_a%'` has 'a' as second character).\n- Negative form: `WHERE column NOT LIKE 'pattern';`.\n- **ESCAPE Identifier**: Use `ESCAPE` to search for literal `%` or `_` characters (e.g., `WHERE job_id LIKE 'SA\\_%' ESCAPE '\\'`).\n- Example: `SELECT first_name FROM employees WHERE first_name LIKE '_a%';`\n\n## 8. Filtering for NULLs (IS NULL & IS NOT NULL)\n- `NULL` represents an unknown/missing value and cannot be compared using `=` or `!=`.\n- Comparing with `= NULL` or `!= NULL` silently evaluates to `UNKNOWN` (treated as FALSE) and returns 0 rows.\n- Use `IS NULL` to find missing values: `WHERE column IS NULL;`\n- Use `IS NOT NULL` to find populated values: `WHERE column IS NOT NULL;`\n- Example: `SELECT * FROM tasks WHERE completion_date IS NOT NULL;`\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: Equality filter (=) returns rows matching the criteria\nSELECT first_name, last_name, department_id\nFROM employees\nWHERE department_id = 10;",
          "output": "FIRST_NAME  LAST_NAME  DEPARTMENT_ID\n----------  ---------  -------------\nJennifer    Whalen                10"
        },
        {
          "sql": "-- Relational: Comparison operators (<, >, <=, >=, <>, !=)\nSELECT first_name, salary\nFROM employees\nWHERE salary >= 17000 AND department_id <> 90;",
          "output": "FIRST_NAME  SALARY\n----------  ------\nNeena        17000\nLex          17000"
        }
      ],
      "2": [
        {
          "sql": "-- Standard: Text in quotes is strictly case-sensitive ('King' vs 'KING')\nSELECT employee_id, last_name FROM employees WHERE last_name = 'King';",
          "output": "EMPLOYEE_ID  LAST_NAME\n-----------  ---------\n        100  King\n        156  King"
        },
        {
          "sql": "-- Gotcha: Mismatched case returns 0 rows without raising an error\nSELECT employee_id, last_name FROM employees WHERE last_name = 'KING';",
          "output": "no rows selected"
        },
        {
          "sql": "-- Standard: Date literal filtering using default Oracle format DD-MON-RR\nSELECT first_name, hire_date\nFROM employees\nWHERE hire_date >= '01-JAN-2005' AND department_id = 90;",
          "output": "FIRST_NAME  HIRE_DATE\n----------  ---------\nNeena       21-SEP-05"
        }
      ],
      "3": [
        {
          "sql": "-- Standard: AND requires both conditions to be TRUE\nSELECT first_name, department_id, salary\nFROM employees\nWHERE department_id = 90 AND salary > 20000;",
          "output": "FIRST_NAME  DEPARTMENT_ID  SALARY\n----------  -------------  ------\nSteven                 90   24000"
        },
        {
          "sql": "-- Standard: OR returns rows where at least one condition is TRUE\nSELECT first_name, department_id, salary\nFROM employees\nWHERE department_id = 10 OR salary > 20000;",
          "output": "FIRST_NAME  DEPARTMENT_ID  SALARY\n----------  -------------  ------\nSteven                 90   24000\nJennifer               10    4400"
        }
      ],
      "4": [
        {
          "sql": "-- Exam Trap: AND has higher precedence than OR; cond1 OR cond2 AND cond3\n-- Evaluates as: department_id = 10 OR (department_id = 90 AND salary > 20000)\nSELECT first_name, department_id, salary\nFROM employees\nWHERE department_id = 10 OR department_id = 90 AND salary > 20000;",
          "output": "FIRST_NAME  DEPARTMENT_ID  SALARY\n----------  -------------  ------\nSteven                 90   24000\nJennifer               10    4400"
        },
        {
          "sql": "-- Proper Practice: Parentheses override precedence to evaluate OR first\nSELECT first_name, department_id, salary\nFROM employees\nWHERE (department_id = 10 OR department_id = 90) AND salary > 20000;",
          "output": "FIRST_NAME  DEPARTMENT_ID  SALARY\n----------  -------------  ------\nSteven                 90   24000"
        }
      ],
      "5": [
        {
          "sql": "-- Standard: BETWEEN is inclusive of both boundary values (>= lower AND <= upper)\nSELECT first_name, salary\nFROM employees\nWHERE salary BETWEEN 17000 AND 24000\nORDER BY salary;",
          "output": "FIRST_NAME  SALARY\n----------  ------\nNeena        17000\nLex          17000\nSteven       24000"
        },
        {
          "sql": "-- Exam Trap: Specifying higher boundary first returns 0 rows (val >= 24000 AND val <= 17000 is impossible)\nSELECT first_name, salary\nFROM employees\nWHERE salary BETWEEN 24000 AND 17000;",
          "output": "no rows selected"
        },
        {
          "sql": "-- Date Range: BETWEEN works identically on date boundaries\nSELECT first_name, hire_date\nFROM employees\nWHERE hire_date BETWEEN '01-JAN-2003' AND '31-DEC-2003';",
          "output": "FIRST_NAME  HIRE_DATE\n----------  ---------\nSteven      17-JUN-03"
        }
      ],
      "6": [
        {
          "sql": "-- Standard: IN tests matching against a discrete set of values\nSELECT first_name, department_id\nFROM employees\nWHERE department_id IN (10, 20)\nORDER BY department_id;",
          "output": "FIRST_NAME  DEPARTMENT_ID\n----------  -------------\nJennifer               10\nMichael                20\nPat                    20"
        },
        {
          "sql": "-- Standard: NOT IN excludes matching values from the result set\nSELECT first_name, department_id\nFROM employees\nWHERE department_id NOT IN (20, 50, 60, 80, 90, 100, 110);",
          "output": "FIRST_NAME  DEPARTMENT_ID\n----------  -------------\nJennifer               10"
        },
        {
          "sql": "-- Exam Trap: Literal NULL inside NOT IN causes condition to evaluate to UNKNOWN, returning 0 rows!\nSELECT first_name, department_id\nFROM employees\nWHERE department_id NOT IN (10, 20, NULL);",
          "output": "no rows selected\nNote: dept != 10 AND dept != 20 AND dept != NULL -> TRUE AND TRUE AND UNKNOWN evaluates to UNKNOWN."
        }
      ],
      "7": [
        {
          "sql": "-- Standard: % wildcard matches 0 or more characters; _ matches exactly 1 character\nSELECT first_name\nFROM employees\nWHERE first_name LIKE 'S%n';  -- Starts with S, ends with n",
          "output": "FIRST_NAME\n----------\nSteven"
        },
        {
          "sql": "-- Single Character: _a% matches names having 'a' as their second letter\nSELECT first_name\nFROM employees\nWHERE first_name LIKE '_a%'\nORDER BY first_name;",
          "output": "FIRST_NAME\n----------\nDaniel\nDavid\nPat"
        },
        {
          "sql": "-- Exam Gotcha: ESCAPE clause escapes literal wildcards in searches\nSELECT job_id FROM jobs WHERE job_id LIKE 'SA\\_%' ESCAPE '\\';",
          "output": "JOB_ID\n------\nSA_MAN\nSA_REP"
        }
      ],
      "8": [
        {
          "sql": "-- Standard: NULL values cannot be matched with =; must use IS NULL / IS NOT NULL\nSELECT first_name, commission_pct\nFROM employees\nWHERE department_id = 90 AND commission_pct IS NULL;",
          "output": "FIRST_NAME  COMMISSION_PCT\n----------  --------------\nSteven              <NULL>\nNeena               <NULL>\nLex                 <NULL>"
        },
        {
          "sql": "-- Exam Trap: Using = NULL or != NULL compiles but always returns 0 rows\nSELECT first_name, commission_pct\nFROM employees\nWHERE commission_pct = NULL;",
          "output": "no rows selected\nCause: Comparison with NULL using '=' produces UNKNOWN (treated as FALSE by WHERE)."
        }
      ]
    }
  },
  {
    "id": "order_by_clause",
    "title": "3. ORDER BY Clause",
    "folder": "order_by_clause",
    "track": "SQL",
    "content": "# ORDER BY Clause - Notes\n\n## 1. Basic Sorting (ASC vs DESC)\n- **Syntax**: `SELECT col1, col2 FROM table_name ORDER BY column [ASC | DESC];`\n- Sorts query output; always placed as the very last clause of the query.\n- `ASC` (default): Ascending order (1-10, A-Z, oldest date to newest).\n- `DESC`: Descending order (10-1, Z-A, newest date to oldest).\n- Example: `SELECT * FROM employees ORDER BY hire_date DESC;`\n\n## 2. Multi-Column Sorting\n- **Syntax**: `ORDER BY col1 [ASC|DESC], col2 [ASC|DESC];`\n- Sorts primarily by the first column; subsequent columns are evaluated only when ties (identical values) occur in preceding columns.\n- Each column can have its own independent sort direction (`ASC` or `DESC`).\n- Example: `SELECT * FROM students ORDER BY grade ASC, score DESC;`\n\n## 3. Sorting by Aliases & Positional Numbers\n- **Aliases in ORDER BY**: Because `ORDER BY` executes after the `SELECT` clause, it can legally sort using column aliases (`ORDER BY annual_salary DESC;`).\n- **Aliases in WHERE (Invalid)**: `WHERE` executes before `SELECT`, so using an alias in `WHERE` fails with: `\"ALIAS_NAME\": invalid identifier`.\n- **Positional Numbers**: Columns can be sorted by their 1-based index in the `SELECT` list (`ORDER BY 2 DESC;` sorts by the 2nd column selected).\n\n## 4. Sorting with NULLs (NULLS FIRST / NULLS LAST)\n- In Oracle, `NULL` is treated as the greatest/highest value when sorting.\n- **Default Behavior**:\n  - `ASC` orders default to **`NULLS LAST`** (bottom of the list).\n  - `DESC` orders default to **`NULLS FIRST`** (top of the list).\n- **Manual Override**: Append `NULLS FIRST` or `NULLS LAST` to control placement explicitly:\n  `SELECT emp_name, salary FROM employees ORDER BY salary DESC NULLS LAST;`\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: Default sort is ascending (ASC); sorts numbers low-to-high, dates past-to-future\nSELECT first_name, salary\nFROM employees\nWHERE department_id = 90\nORDER BY salary;  -- Default ASC",
          "output": "FIRST_NAME  SALARY\n----------  ------\nNeena        17000\nLex          17000\nSteven       24000"
        },
        {
          "sql": "-- Explicit: DESC sorts from highest to lowest\nSELECT first_name, salary\nFROM employees\nWHERE department_id = 90\nORDER BY salary DESC;",
          "output": "FIRST_NAME  SALARY\n----------  ------\nSteven       24000\nNeena        17000\nLex          17000"
        }
      ],
      "2": [
        {
          "sql": "-- Multi-Column: Primary sort by department ASC; ties broken by salary DESC\nSELECT department_id, first_name, salary\nFROM employees\nWHERE department_id IN (20, 90)\nORDER BY department_id ASC, salary DESC;",
          "output": "DEPARTMENT_ID  FIRST_NAME  SALARY\n-------------  ----------  ------\n           20  Michael      13000\n           20  Pat           6000\n           90  Steven       24000\n           90  Neena        17000\n           90  Lex          17000"
        },
        {
          "sql": "-- Practical: Multi-column sorting with independent directions on text and numbers\nSELECT department_id, job_id, salary\nFROM employees\nWHERE department_id = 80\nORDER BY job_id ASC, salary DESC;",
          "output": "DEPARTMENT_ID  JOB_ID      SALARY\n-------------  ----------  ------\n           80  SA_MAN       14000\n           80  SA_MAN       13500\n           80  SA_REP       11500\n           80  SA_REP       10000"
        }
      ],
      "3": [
        {
          "sql": "-- Standard: ORDER BY executes after SELECT, so using column aliases is valid\nSELECT first_name, salary * 12 AS annual_comp\nFROM employees\nWHERE department_id = 90\nORDER BY annual_comp DESC;",
          "output": "FIRST_NAME  ANNUAL_COMP\n----------  -----------\nSteven           288000\nNeena            204000\nLex              204000"
        },
        {
          "sql": "-- Positional: Ordering by 1-based column position in the SELECT list\nSELECT first_name, salary\nFROM employees\nWHERE department_id = 90\nORDER BY 2 DESC;  -- 2 refers to salary",
          "output": "FIRST_NAME  SALARY\n----------  ------\nSteven       24000\nNeena        17000\nLex          17000"
        },
        {
          "sql": "-- Exam Trap: Using alias in WHERE clause raises error (WHERE runs before SELECT!)\nSELECT first_name, salary * 12 AS annual_sal\nFROM employees\nWHERE annual_sal > 200000;\n-- Error: \"ANNUAL_SAL\": invalid identifier",
          "output": "Error: \"ANNUAL_SAL\": invalid identifier\nCause: Execution order is FROM -> WHERE -> SELECT -> ORDER BY. Alias does not exist during WHERE filtering."
        }
      ],
      "4": [
        {
          "sql": "-- Default Behavior: In Oracle, NULL is treated as highest value (ASC -> NULLS LAST, DESC -> NULLS FIRST)\nSELECT first_name, commission_pct\nFROM employees\nWHERE department_id IN (80, 90)\nORDER BY commission_pct DESC;",
          "output": "FIRST_NAME  COMMISSION_PCT\n----------  --------------\nSteven              <NULL>  (NULLs placed at top by default in DESC)\nNeena               <NULL>\nRussell                 .4\nPartners                .3"
        },
        {
          "sql": "-- Manual Override: Force NULLs to bottom in descending sort using NULLS LAST\nSELECT first_name, commission_pct\nFROM employees\nWHERE department_id IN (80, 90)\nORDER BY commission_pct DESC NULLS LAST;",
          "output": "FIRST_NAME  COMMISSION_PCT\n----------  --------------\nRussell                 .4\nPartners                .3\nSteven              <NULL>  (Forced to bottom)\nNeena               <NULL>"
        },
        {
          "sql": "-- Manual Override: Force NULLs to top in ascending sort using NULLS FIRST\nSELECT first_name, commission_pct\nFROM employees\nWHERE department_id IN (80, 90)\nORDER BY commission_pct ASC NULLS FIRST;",
          "output": "FIRST_NAME  COMMISSION_PCT\n----------  --------------\nSteven              <NULL>  (Forced to top)\nNeena               <NULL>\nPartners                .3\nRussell                 .4"
        }
      ]
    }
  },
  {
    "id": "character_functions",
    "title": "4. Character Functions",
    "folder": "character_functions",
    "track": "SQL",
    "content": "# Character Functions - Notes\n\n## 1. Case Conversion Functions\n- **UPPER(str)**: Converts all letters to uppercase (`UPPER('sql')` → `'SQL'`).\n- **LOWER(str)**: Converts all letters to lowercase (`LOWER('SQL')` → `'sql'`).\n- **INITCAP(str)**: Capitalizes the first letter of each word and sets the rest to lowercase (`INITCAP('stage gate')` → `'Stage Gate'`).\n- **Case-Insensitive Search Pattern**: Use `UPPER()` or `LOWER()` in the `WHERE` clause to bypass Oracle's strict case sensitivity:\n  `SELECT * FROM users WHERE LOWER(email) = 'admin@deloitte.com';`\n\n## 2. String Length (LENGTH)\n- **Syntax**: `LENGTH(string)`\n- Returns the total count of characters as an integer (spaces are included).\n- `LENGTH(NULL)` returns `NULL` (not 0).\n- Example: `SELECT * FROM user_accounts WHERE LENGTH(password) < 8;`\n\n## 3. Substring Extraction (SUBSTR)\n- **Syntax**: `SUBSTR(string, start_position [, length])`\n- `start_position`: 1-based index (1 is the first character).\n- `length` (optional): Count of characters to extract; if omitted, extracts to the end of the string.\n- **Negative Index**: Counts backwards from the end of the string (`-1` is the last character).\n- **Start Position 0**: Oracle treats a start position of `0` as `1` (e.g., `SUBSTR('Oracle', 0, 3)` returns `'Ora'`).\n- Character case is preserved from the original string.\n- **Dynamic Delimiter Extraction (`SUBSTR` + `INSTR`)**:\n  - To extract text *after* a delimiter (like `'@'` or `'-'`), use `INSTR` to find the delimiter and add `+ 1` so the delimiter itself is excluded:\n    `SUBSTR(email, INSTR(email, '@') + 1)`\n  - Omission of the `length` parameter automatically grabs everything to the end of the string.\n- Example: `SUBSTR('Database', -3, 2)` starts 3 characters from the end ('a') and takes 2 characters → `'as'`.\n\n## 4. Finding String Positions (INSTR)\n- **Syntax**: `INSTR(string, substring [, start_position [, occurrence]])`\n- Returns the numeric 1-based index where the substring is located.\n- Returns `0` if the substring is not found (not NULL, not an error).\n- `start_position` (default 1): Index where the search begins.\n- `occurrence` (default 1): Which instance to find (e.g., `2` for second appearance).\n- Example: `SELECT INSTR('Stage Gate Exam', 'a', 1, 2) FROM DUAL;` returns `8` (2nd 'a' is at index 8).\n\n## 5. String Padding (LPAD & RPAD)\n- **Syntax**: `LPAD(string, total_length, pad_char)` and `RPAD(string, total_length, pad_char)`\n- `LPAD`: Fills the left side with `pad_char` until the string reaches `total_length`.\n- `RPAD`: Fills the right side with `pad_char` until the string reaches `total_length`.\n- **Truncation Behavior**: If `total_length` is less than the string's actual length, Oracle truncates the string to that length without error (e.g., `LPAD('Deloitte', 4, '*')` → `'Delo'`).\n- Example: `SELECT RPAD('Oracle', 8, '-') FROM DUAL;` returns `'Oracle--'`.\n\n## 6. Trimming Characters (TRIM)\n- **Syntax**: `TRIM([LEADING | TRAILING | BOTH] [trim_char FROM] string)`\n- Default `TRIM(str)` removes leading and trailing whitespace.\n- Can remove a specific character from the front (`LEADING`), back (`TRAILING`), or `BOTH`.\n- **Strict Constraint**: `TRIM` can only accept **one single character**. Passing multiple characters (e.g., `TRIM('12' FROM ...)`) raises: `trim set should have only one character`.\n- Example: `SELECT TRIM(LEADING '0' FROM '00045') FROM DUAL;` returns `'45'`.\n\n## 7. Substring Replacement (REPLACE)\n- **Syntax**: `REPLACE(source_string, search_string [, replacement_string])`\n- Searches the entire string and replaces all occurrences of `search_string`.\n- Can handle multi-character patterns.\n- If `replacement_string` is omitted, all occurrences of `search_string` are deleted.\n- Example: `SELECT REPLACE('Stage Gate Exam', ' ', '_') FROM DUAL;` returns `'Stage_Gate_Exam'`.\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: Case conversion functions (UPPER, LOWER, INITCAP)\nSELECT UPPER('stage gate') AS u_val,\n       LOWER('STAGE GATE') AS l_val,\n       INITCAP('stage gate exam') AS init_val\nFROM dual;",
          "output": "U_VAL       L_VAL       INIT_VAL\n----------  ----------  ---------------\nSTAGE GATE  stage gate  Stage Gate Exam"
        },
        {
          "sql": "-- Practical Pattern: Case-insensitive search using UPPER() in WHERE clause\nSELECT first_name, last_name, email\nFROM employees\nWHERE UPPER(last_name) = 'KING';",
          "output": "FIRST_NAME  LAST_NAME  EMAIL\n----------  ---------  --------\nSteven      King       SKING\nJanette     King       JKING"
        }
      ],
      "2": [
        {
          "sql": "-- Standard: LENGTH counts total characters including spaces\nSELECT LENGTH('Oracle SQL') AS len_with_space,\n       LENGTH('Database') AS len_word\nFROM dual;",
          "output": "LEN_WITH_SPACE  LEN_WORD\n--------------  --------\n            10         8"
        },
        {
          "sql": "-- Exam Trap: LENGTH(NULL) returns NULL (not zero!)\nSELECT LENGTH(NULL) AS null_len FROM dual;",
          "output": "NULL_LEN\n--------\n  <NULL>"
        }
      ],
      "3": [
        {
          "sql": "-- Standard: SUBSTR(str, start_pos, length) with 1-based indexing\nSELECT SUBSTR('Database', 1, 4) AS extract_val FROM dual;",
          "output": "EXTRACT_VAL\n-----------\nData"
        },
        {
          "sql": "-- Feature: Omitted length parameter extracts from start position through the end\nSELECT SUBSTR('Database', 5) AS tail_val FROM dual;",
          "output": "TAIL_VAL\n--------\nbase"
        },
        {
          "sql": "-- Feature: Negative start position counts backwards from the end of the string\nSELECT SUBSTR('Database', -3, 2) AS neg_extract FROM dual;\n-- Starts 3 from end ('a') and takes 2 characters",
          "output": "NEG_EXTRACT\n-----------\nas"
        },
        {
          "sql": "-- Oracle Edge Case: Start position 0 is treated as 1\nSELECT SUBSTR('Oracle', 0, 3) AS zero_start FROM dual;",
          "output": "ZERO_START\n----------\nOra"
        },
        {
          "sql": "-- Edge Case: Start position greater than string length returns NULL (no error)\nSELECT SUBSTR('Oracle', 10, 2) AS out_of_bounds FROM dual;",
          "output": "OUT_OF_BOUNDS\n-------------\n       <NULL>"
        }
      ],
      "4": [
        {
          "sql": "-- Standard: INSTR returns 1-based numeric position of first occurrence\nSELECT INSTR('Corporate Floor', 'or') AS first_pos FROM dual;",
          "output": "FIRST_POS\n---------\n        2"
        },
        {
          "sql": "-- Parameter: Occurrence parameter finds the N-th instance\nSELECT INSTR('Corporate Floor', 'or', 1, 2) AS second_pos FROM dual;",
          "output": "SECOND_POS\n----------\n         5"
        },
        {
          "sql": "-- Parameter: Custom start position controls where search begins\nSELECT INSTR('Corporate Floor', 'or', 3) AS from_pos_three FROM dual;",
          "output": "FROM_POS_THREE\n--------------\n             5"
        },
        {
          "sql": "-- Exam Trap: Substring not found returns 0 (not NULL, not an error!)\nSELECT INSTR('Oracle', 'xyz') AS missing_pos FROM dual;",
          "output": "MISSING_POS\n-----------\n          0"
        }
      ],
      "5": [
        {
          "sql": "-- Standard: LPAD and RPAD pad string up to total target length\nSELECT LPAD('123', 6, '0') AS left_padded,\n       RPAD('Oracle', 10, '*') AS right_padded\nFROM dual;",
          "output": "LEFT_PADDED  RIGHT_PADDED\n-----------  ------------\n000123       Oracle****  "
        },
        {
          "sql": "-- Exam Trap: When total length is shorter than original string, Oracle truncates without error\nSELECT LPAD('Deloitte', 4, '*') AS trunc_lpad,\n       RPAD('Deloitte', 4, '*') AS trunc_rpad\nFROM dual;",
          "output": "TRUNC_LPAD  TRUNC_RPAD\n----------  ----------\nDelo        Delo      "
        }
      ],
      "6": [
        {
          "sql": "-- Standard: Default TRIM removes leading and trailing spaces\nSELECT '[' || TRIM('   Stage Gate   ') || ']' AS clean_str FROM dual;",
          "output": "CLEAN_STR\n------------\n[Stage Gate]"
        },
        {
          "sql": "-- Feature: Targeted trim removes specified character from LEADING, TRAILING, or BOTH\nSELECT TRIM(LEADING '0' FROM '00045') AS no_lead_zero,\n       TRIM(BOTH '*' FROM '***Exam***') AS no_stars\nFROM dual;",
          "output": "NO_LEAD_ZERO  NO_STARS\n------------  --------\n45            Exam    "
        },
        {
          "sql": "-- Exam Trap: TRIM strictly accepts only ONE single character; multi-character raises error\nSELECT TRIM('12' FROM '1212Apple12') FROM dual;\n-- Error: trim set should have only one character",
          "output": "Error: trim set should have only one character\nCause: The trim character argument must be a single character literal. (Use REPLACE for multi-character)."
        }
      ],
      "7": [
        {
          "sql": "-- Standard: REPLACE substitutes all occurrences of search pattern\nSELECT REPLACE('Stage Gate Exam', ' ', '_') AS underscore_str FROM dual;",
          "output": "UNDERSCORE_STR\n---------------\nStage_Gate_Exam"
        },
        {
          "sql": "-- Feature: Omitting replacement string deletes all occurrences of search pattern\nSELECT REPLACE('2024-Q1-REPORT-FINAL', '-') AS stripped_str FROM dual;",
          "output": "STRIPPED_STR\n------------------\n2024Q1REPORTFINAL"
        },
        {
          "sql": "-- Multi-Character: Replaces multi-character words throughout the string\nSELECT REPLACE('Red Car, Red House, Red Light', 'Red', 'Blue') AS swapped_str FROM dual;",
          "output": "SWAPPED_STR\n--------------------------------\nBlue Car, Blue House, Blue Light"
        }
      ]
    }
  },
  {
    "id": "numeric_functions",
    "title": "5. Numeric Functions",
    "folder": "numeric_functions",
    "track": "SQL",
    "content": "# Numeric Functions - Notes\n\n## 1. Rounding Numbers (ROUND)\n- **Syntax**: `ROUND(number [, decimal_places])`\n- Uses standard mathematical rounding (>= 5 rounds up, < 5 rounds down).\n- `decimal_places = 0` (or omitted): Rounds to the nearest whole integer (e.g., `ROUND(45.6)` → `46`).\n- `decimal_places > 0`: Rounds to decimal places to the right (e.g., `ROUND(45.926, 2)` → `45.93`).\n- `decimal_places < 0`: Rounds left of the decimal point to whole place values:\n  - `-1` = nearest 10 (e.g., `ROUND(67, -1)` → `70`).\n  - `-2` = nearest 100 (e.g., `ROUND(768.45, -2)` → `800`).\n\n## 2. Truncating Numbers (TRUNC)\n- **Syntax**: `TRUNC(number [, decimal_places])`\n- Chops off digits without any rounding.\n- `decimal_places = 0` (or omitted): Discards all decimal values (e.g., `TRUNC(45.9)` → `45`).\n- `decimal_places > 0`: Cuts off digits right of the specified position (e.g., `TRUNC(45.926, 2)` → `45.92`).\n- `decimal_places < 0`: Replaces whole number places with zeros without rounding up (e.g., `TRUNC(159.85, -1)` → `150`).\n\n## 3. Modulo Function (MOD)\n- **Syntax**: `MOD(m, n)`\n- Returns the remainder of `m` divided by `n`.\n- **Sign of Result**: In Oracle, `MOD(m, n)` takes the mathematical sign of the first parameter `m` (dividend) (e.g., `MOD(-11, 4)` → `-3`, `MOD(11, -4)` → `3`).\n- **Even/Odd Filter Pattern**:\n  - Even: `MOD(column, 2) = 0`\n  - Odd: `MOD(column, 2) = 1`\n- Example: `SELECT transaction_id FROM transactions WHERE MOD(transaction_id, 2) = 1;`\n\n## 4. Integer Boundaries (CEIL & FLOOR)\n- **CEIL(n)**: Rounds UP to the nearest integer greater than or equal to `n` (e.g., `CEIL(4.2)` → `5`).\n  - With negative numbers: `CEIL(-7.2)` → `-7` (pushes towards zero/positive).\n- **FLOOR(n)**: Rounds DOWN to the nearest integer less than or equal to `n` (e.g., `FLOOR(7.9)` → `7`).\n  - With negative numbers: `FLOOR(-7.2)` → `-8` (pushes towards more negative).\n- Example: `SELECT CEIL(-7.2), FLOOR(7.9) FROM DUAL;` returns `-7` and `7`.\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: Positive decimal places round to specified precision (>= 5 rounds up)\nSELECT ROUND(45.923, 2) AS r_down,\n       ROUND(45.926, 2) AS r_up\nFROM dual;",
          "output": "    R_DOWN      R_UP\n----------  --------\n     45.92     45.93"
        },
        {
          "sql": "-- Standard: 0 or omitted decimal places rounds to nearest whole integer\nSELECT ROUND(45.4) AS r_int_down,\n       ROUND(45.5) AS r_int_up\nFROM dual;",
          "output": "R_INT_DOWN  R_INT_UP\n----------  --------\n        45        46"
        },
        {
          "sql": "-- Feature: Negative places round left of decimal to tens (-1) or hundreds (-2)\nSELECT ROUND(67, -1) AS near_ten,\n       ROUND(768.45, -2) AS near_hundred\nFROM dual;",
          "output": "  NEAR_TEN  NEAR_HUNDRED\n----------  ------------\n        70           800"
        }
      ],
      "2": [
        {
          "sql": "-- Standard: Positive decimal places chop off digits without rounding\nSELECT TRUNC(45.923, 2) AS t_down,\n       TRUNC(45.929, 2) AS t_still_down\nFROM dual;",
          "output": "    T_DOWN  T_STILL_DOWN\n----------  ------------\n     45.92         45.92"
        },
        {
          "sql": "-- Standard: 0 or omitted decimal places discards all decimal portions\nSELECT TRUNC(45.99) AS t_int FROM dual;",
          "output": "     T_INT\n----------\n        45"
        },
        {
          "sql": "-- Feature: Negative places replace whole place values with zero without rounding up\nSELECT TRUNC(159.85, -1) AS trunc_ten,\n       TRUNC(768.45, -2) AS trunc_hundred\nFROM dual;",
          "output": " TRUNC_TEN  TRUNC_HUNDRED\n----------  -------------\n       150            700"
        }
      ],
      "3": [
        {
          "sql": "-- Standard: MOD(m, n) returns remainder; common for even/odd testing\nSELECT MOD(11, 4) AS remainder,\n       MOD(10, 2) AS even_check,\n       MOD(11, 2) AS odd_check\nFROM dual;",
          "output": " REMAINDER  EVEN_CHECK  ODD_CHECK\n----------  ----------  ---------\n         3           0          1"
        },
        {
          "sql": "-- Exam Trap: In Oracle, MOD(m, n) takes the mathematical sign of the dividend (m)\nSELECT MOD(-11, 4) AS neg_dividend,\n       MOD(11, -4) AS neg_divisor\nFROM dual;",
          "output": "NEG_DIVIDEND  NEG_DIVISOR\n------------  -----------\n          -3            3"
        }
      ],
      "4": [
        {
          "sql": "-- Standard: CEIL rounds up to next integer; FLOOR rounds down to previous integer\nSELECT CEIL(4.2) AS ceil_pos,\n       FLOOR(7.9) AS floor_pos\nFROM dual;",
          "output": "  CEIL_POS  FLOOR_POS\n----------  ---------\n         5          7"
        },
        {
          "sql": "-- Exam Trap: Negative numbers (CEIL pushes toward zero; FLOOR pushes toward negative infinity)\nSELECT CEIL(-7.2) AS ceil_neg,\n       FLOOR(-7.2) AS floor_neg\nFROM dual;",
          "output": "  CEIL_NEG  FLOOR_NEG\n----------  ---------\n        -7         -8"
        }
      ]
    }
  },
  {
    "id": "date_functions",
    "title": "6. Date Functions",
    "folder": "date_functions",
    "track": "SQL",
    "content": "# Date Functions - Notes\n\n## 1. Date Arithmetic\n- Oracle `DATE` datatype internally stores century, year, month, day, hours, minutes, and seconds.\n- The unit `1` represents **1 whole day** (24 hours).\n- `date + n`: Adds `n` days to the date (returns a Date).\n- `date - n`: Subtracts `n` days from the date (returns a Date).\n- `date1 - date2`: Calculates difference between dates (returns **number of days** as a numeric value).\n  - **Sign Rule**: Put the later date first (`later_date - earlier_date` is positive; `earlier_date - later_date` is negative).\n  - **Converting Difference to Hours/Minutes**: Because `date1 - date2` returns **days**, multiply to convert into smaller units: `(later_date - earlier_date) * 24` gives **hours**, and `(later_date - earlier_date) * (24*60)` gives **minutes**.\n- Adding/subtracting fractional time on a date: 1 hour = `1/24`, 1 minute = `1/(24*60)` (e.g., `created_at + 6/24` adds 6 hours).\n- Example: `SELECT SYSDATE - hire_date AS \"TOTAL DAYS\" FROM employees;`\n\n## 2. Calculating Months (MONTHS_BETWEEN)\n- **Syntax**: `MONTHS_BETWEEN(date1, date2)`\n- Returns the number of months between two dates.\n- **Sign Rule**:\n  - Positive if `date1` is later than `date2`.\n  - Negative if `date1` is earlier than `date2`.\n- Returns an exact whole integer if both dates share the same day of the month or are both month-end dates; otherwise returns a decimal.\n- Example: `SELECT MONTHS_BETWEEN('01-JAN-2024', '01-JUL-2024') FROM DUAL;` returns `-6`.\n\n## 3. Adding / Subtracting Months (ADD_MONTHS)\n- **Syntax**: `ADD_MONTHS(start_date, n)`\n- Moves a date forward (if `n > 0`) or backward (if `n < 0`) by `n` calendar months.\n- **Month-End Rules**:\n  - If `start_date` is on the last day of the month, the result is automatically the last day of the target month (e.g., `ADD_MONTHS('28-FEB-2023', 1)` → `'31-MAR-2023'`).\n  - If the target month has fewer days than the starting day, it adjusts to that month's final day (e.g., `ADD_MONTHS('31-AUG-2024', 1)` → `'30-SEP-2024'`).\n\n## 4. Key Date Finders (NEXT_DAY & LAST_DAY)\n- **NEXT_DAY(date, 'day_of_week')**: Returns the date of the next specified weekday after the given date (e.g., `'FRIDAY'`, or number `1-7` where 1 = Sunday).\n- **LAST_DAY(date)**: Returns the date of the last day of the month containing `date` (handles leap years automatically).\n- Remaining days in current month formula: `LAST_DAY(SYSDATE) - SYSDATE`.\n- Example: `SELECT LAST_DAY('05-FEB-2023') FROM DUAL;` returns `'28-FEB-2023'`.\n\n## 5. Date Rounding & Truncation (ROUND & TRUNC)\n- Applied to dates using format models such as `'MONTH'` or `'YEAR'`.\n- **Default to Day**: `ROUND(date)` without format model rounds to nearest day (cutoff is 12:00 PM / noon).\n- **With `'MONTH'`**:\n  - `ROUND`: Days 1-15 round down to 1st of current month; days 16-31 round up to 1st of next month.\n  - `TRUNC`: Always chops down to the 1st of the current month.\n- **With `'YEAR'`**:\n  - `ROUND`: Jan-Jun rounds down to 01-JAN current year; Jul-Dec rounds up to 01-JAN next year.\n  - `TRUNC`: Always chops down to 01-JAN of current year.\n- Example:\n  - `ROUND('25-OCT-2024', 'MONTH')` → `'01-NOV-2024'`\n  - `TRUNC('25-OCT-2024', 'MONTH')` → `'01-OCT-2024'`\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: Date arithmetic operates in units of whole days (24 hours)\nSELECT TO_DATE('15-NOV-2026') + 7 AS plus_seven_days,\n       TO_DATE('15-NOV-2026') - 10 AS minus_ten_days\nFROM dual;",
          "output": "PLUS_SEVEN_DAYS  MINUS_TEN_DAYS\n---------------  --------------\n22-NOV-26        05-NOV-26     "
        },
        {
          "sql": "-- Standard: Date minus Date returns total number of days (later - earlier = positive; earlier - later = negative)\nSELECT TO_DATE('25-DEC-2026') - TO_DATE('15-NOV-2026') AS day_diff,\n       TO_DATE('15-NOV-2026') - TO_DATE('25-DEC-2026') AS neg_diff\nFROM dual;",
          "output": "  DAY_DIFF    NEG_DIFF\n----------  ----------\n        40         -40"
        },
        {
          "sql": "-- Converting Date Difference to Hours/Minutes: Multiply days by 24 (hours) or 24*60 (minutes)\nSELECT (TO_DATE('15-NOV-2026 13:30', 'DD-MON-YYYY HH24:MI') - TO_DATE('15-NOV-2026 10:00', 'DD-MON-YYYY HH24:MI')) * 24 AS hrs_diff,\n       (TO_DATE('15-NOV-2026 10:45', 'DD-MON-YYYY HH24:MI') - TO_DATE('15-NOV-2026 10:00', 'DD-MON-YYYY HH24:MI')) * (24*60) AS mins_diff\nFROM dual;",
          "output": "  HRS_DIFF   MINS_DIFF\n----------  ----------\n       3.5          45"
        },
        {
          "sql": "-- Feature: Adding fractional time to a date (1 hour = 1/24; 1 minute = 1/(24*60))\nSELECT TO_CHAR(TO_DATE('15-NOV-2026 10:00', 'DD-MON-YYYY HH24:MI') + (4/24), 'DD-MON-YYYY HH24:MI') AS plus_4_hrs,\n       TO_CHAR(TO_DATE('15-NOV-2026 10:00', 'DD-MON-YYYY HH24:MI') + (30/(24*60)), 'DD-MON-YYYY HH24:MI') AS plus_30_mins\nFROM dual;",
          "output": "PLUS_4_HRS         PLUS_30_MINS    \n-----------------  ----------------\n15-NOV-2026 14:00  15-NOV-2026 10:30"
        }
      ],
      "2": [
        {
          "sql": "-- Standard: MONTHS_BETWEEN(dt1, dt2) returns exact integer if both dates have same day of month\nSELECT MONTHS_BETWEEN(TO_DATE('01-JUL-2026'), TO_DATE('01-JAN-2026')) AS mths_pos FROM dual;",
          "output": "  MTHS_POS\n----------\n         6"
        },
        {
          "sql": "-- Rule: Sign rule: Positive if dt1 > dt2; Negative if dt1 < dt2\nSELECT MONTHS_BETWEEN(TO_DATE('01-JAN-2026'), TO_DATE('01-JUL-2026')) AS mths_neg FROM dual;",
          "output": "  MTHS_NEG\n----------\n        -6"
        },
        {
          "sql": "-- Exam Trap: Month-end rule: If BOTH dates are month-end dates, Oracle yields an exact whole integer\nSELECT MONTHS_BETWEEN(TO_DATE('31-MAR-2023'), TO_DATE('28-FEB-2023')) AS mths_month_end FROM dual;",
          "output": "MTHS_MONTH_END\n--------------\n             1"
        },
        {
          "sql": "-- Fractional: If day numbers differ and are not month-ends, Oracle calculates fraction based on a 31-day month\nSELECT ROUND(MONTHS_BETWEEN(TO_DATE('15-FEB-2026'), TO_DATE('01-JAN-2026')), 4) AS mths_frac FROM dual;\n-- Calculation: 1 month + (14 days / 31) = 1.4516",
          "output": " MTHS_FRAC\n----------\n    1.4516"
        }
      ],
      "3": [
        {
          "sql": "-- Standard: ADD_MONTHS moves date forward (>0) or backward (<0) by calendar months\nSELECT ADD_MONTHS(TO_DATE('15-JAN-2026'), 3) AS fwd_3_mths,\n       ADD_MONTHS(TO_DATE('15-JAN-2026'), -2) AS back_2_mths\nFROM dual;",
          "output": "FWD_3_MTHS  BACK_2_MTHS\n----------  -----------\n15-APR-26   15-NOV-25  "
        },
        {
          "sql": "-- Exam Trap: If starting date is the last day of the month, result is strictly the last day of target month\nSELECT ADD_MONTHS(TO_DATE('28-FEB-2023'), 1) AS eom_target FROM dual;",
          "output": "EOM_TARGET\n----------\n31-MAR-23 "
        },
        {
          "sql": "-- Rule: If target month has fewer days than starting day, Oracle adjusts to target month's final day\nSELECT ADD_MONTHS(TO_DATE('31-AUG-2026'), 1) AS adjusted_sept FROM dual;",
          "output": "ADJUSTED_SEPT\n-------------\n30-SEP-26    "
        }
      ],
      "4": [
        {
          "sql": "-- Standard: NEXT_DAY returns next specified weekday (accepts day name or day number 1-7 where 1=Sunday)\nSELECT NEXT_DAY(TO_DATE('13-NOV-2026'), 'FRIDAY') AS next_fri_named,\n       NEXT_DAY(TO_DATE('13-NOV-2026'), 6) AS next_fri_num\nFROM dual;",
          "output": "NEXT_FRI_NAMED  NEXT_FRI_NUM\n--------------  ------------\n20-NOV-26       20-NOV-26   "
        },
        {
          "sql": "-- Standard: LAST_DAY returns the final date of the month (automatically handles leap years)\nSELECT LAST_DAY(TO_DATE('15-FEB-2024')) AS leap_feb,\n       LAST_DAY(TO_DATE('15-FEB-2023')) AS normal_feb\nFROM dual;",
          "output": "LEAP_FEB   NORMAL_FEB\n---------  ----------\n29-FEB-24  28-FEB-23 "
        },
        {
          "sql": "-- Practical Formula: Calculating remaining days in the month\nSELECT LAST_DAY(TO_DATE('13-NOV-2026')) - TO_DATE('13-NOV-2026') AS days_left FROM dual;",
          "output": " DAYS_LEFT\n----------\n        17"
        }
      ],
      "5": [
        {
          "sql": "-- Standard: TRUNC rolls date back to the start of the specified period (01 of month or 01-JAN of year)\nSELECT TRUNC(TO_DATE('25-DEC-2026'), 'MONTH') AS trunc_mth,\n       TRUNC(TO_DATE('25-DEC-2026'), 'YEAR') AS trunc_yr\nFROM dual;",
          "output": "TRUNC_MTH  TRUNC_YR \n---------  ---------\n01-DEC-26  01-JAN-26"
        },
        {
          "sql": "-- Exam Trap: ROUND to 'MONTH': Days 1-15 round DOWN to 1st of month; Days 16+ round UP to 1st of next month\nSELECT ROUND(TO_DATE('15-SEP-2026'), 'MONTH') AS r_mth_down,\n       ROUND(TO_DATE('16-SEP-2026'), 'MONTH') AS r_mth_up\nFROM dual;",
          "output": "R_MTH_DOWN  R_MTH_UP \n----------  ---------\n01-SEP-26   01-OCT-26"
        },
        {
          "sql": "-- Exam Trap: ROUND to 'YEAR': Months 1-6 round DOWN to 01-JAN; Months 7-12 round UP to next 01-JAN\nSELECT ROUND(TO_DATE('15-JUN-2026'), 'YEAR') AS r_yr_down,\n       ROUND(TO_DATE('01-JUL-2026'), 'YEAR') AS r_yr_up\nFROM dual;",
          "output": "R_YR_DOWN  R_YR_UP  \n---------  ---------\n01-JAN-26  01-JAN-27"
        },
        {
          "sql": "-- Feature: Default ROUND without format model rounds to nearest day based on 12:00 PM (noon) cutoff\nSELECT ROUND(TO_DATE('15-NOV-2026 11:59', 'DD-MON-YYYY HH24:MI')) AS r_morn,\n       ROUND(TO_DATE('15-NOV-2026 12:01', 'DD-MON-YYYY HH24:MI')) AS r_aft\nFROM dual;",
          "output": "R_MORN     R_AFT    \n---------  ---------\n15-NOV-26  16-NOV-26"
        }
      ]
    }
  },
  {
    "id": "conversion_functions",
    "title": "7. Conversion Functions",
    "folder": "conversion_functions",
    "track": "SQL",
    "content": "# Conversion Functions - Notes\n\n## 1. Implicit vs. Explicit Conversion\n- **Implicit Conversion**: Oracle automatically converts types behind the scenes. Avoid because it can degrade performance (disables indexes) and break across different server NLS settings.\n- **Explicit Conversion**: Controlled, reliable conversion using Oracle functions.\n- **Destination Principle**: The function name tells you the *resulting* data type:\n  - `TO_CHAR(value, [format])`: Converts Date or Number → Character string (text formatting).\n  - `TO_DATE(string, [format])`: Converts Character string → Date.\n  - `TO_NUMBER(string, [format])`: Converts Character string → Number.\n\n## 2. Date Formatting (TO_CHAR with Dates)\n- **Syntax**: `TO_CHAR(date, 'format_model')`\n- Converts a Date to a formatted character string.\n- Format Elements:\n  - Year: `YYYY` (4-digit), `YY` (2-digit).\n  - Month: `MM` (2-digit number), `MON` (3-letter name), `MONTH` (full name).\n  - Day: `DD` (day of month), `DY` (3-letter day), `DAY` (full weekday name).\n  - Time: `HH24` (24-hour), `MI` (Minutes - not MM!), `SS` (Seconds).\n  - Suffix Modifiers (appended to date numbers):\n    - `th` / `TH`: Appends ordinal suffix (e.g., `DDth` → `15th`, `DDTH` → `15TH`).\n    - `sp` / `SP`: Spells out the number (e.g., `DDsp` → `FIFTEEN`).\n    - `spth` / `thsp`: Spells out ordinal number (e.g., `DDspth` → `FIFTEENTH`).\n- Punctuation (slashes `/`, dashes `-`, spaces) in the format model appears literally in the output.\n- **Case Sensitivity of Elements**: The casing of format elements controls output capitalization (e.g., `'MONTH'` → `'JUNE'`, `'Month'` → `'June'`, `'month'` → `'june'`).\n- **Literal Text in Double Quotes**: Custom words or characters embedded inside format masks must be enclosed in double quotes `\"\"` (e.g., `'FMDDth \"of\" Month, YYYY'`).\n- **Fill Mode (FM) Modifier**: Prefix format models with `FM` to suppress padded trailing blanks in month/day names and leading zeros (e.g., `'FMMonth DD, YYYY'`).\n- Example: `SELECT TO_CHAR(hire_date, 'YYYY/MM/DD') FROM employees;`\n\n## 3. Number Formatting (TO_CHAR with Numbers)\n- **Syntax**: `TO_CHAR(number, 'format_model')`\n- Elements:\n  - `9`: Numeric position (suppresses leading zeros).\n  - `0`: Forces leading zero.\n  - `$`: Prefixes dollar sign.\n  - `L`: Prefixes local currency symbol.\n  - `,`: Comma separator.\n  - `.`: Decimal point.\n- **Overflow Trap (`###`)**: If format model has fewer integer digits than the number, Oracle outputs hash marks (e.g., `TO_CHAR(12345, '999')` → `####`).\n- Example: `SELECT TO_CHAR(8450, '$9,999') FROM DUAL;` returns `'$8,450'`.\n\n## 4. Converting Strings to Dates (TO_DATE & RR vs YY)\n- **Syntax**: `TO_DATE('date_string', 'format_model')`\n- Converts a text string into an internal Oracle `DATE` object.\n- **Client Display Note**: `TO_DATE` returns an internal binary date storing both date and time. However, clients display it using the session's default `NLS_DATE_FORMAT` (`DD-MON-RR`), hiding the time unless `TO_CHAR()` is explicitly used.\n- **YY vs RR Century Resolution**:\n  - `YY`: Strictly assumes the current century (`'95'` with `YY` → `2095`).\n  - `RR` (50-year sliding window): When queried in the current century (years 00-49):\n    - Year `00-49` → Current century (2000s).\n    - Year `50-99` → Previous century (1900s, e.g., `'85'` with `RR` → `1985`).\n- Example: `SELECT TO_DATE('20-OCT-85', 'DD-MON-RR') FROM DUAL;` returns `20-OCT-1985`.\n\n## 5. Converting Strings to Numbers (TO_NUMBER)\n- **Syntax**: `TO_NUMBER('string' [, 'format_model'])`\n- Converts a formatted text string into a true database Number.\n- If the text has currency signs, commas, or spaces, a matching format model must be supplied.\n- Missing or mismatched format on formatted text raises: `invalid number`.\n- Example: `SELECT TO_NUMBER('$2,500', '$9,999') FROM DUAL;` returns `2500`.\n\n## 6. General Functions (COALESCE)\n- **Syntax**: `COALESCE(expr1, expr2, ... expr_n)`\n- Evaluates expressions from left to right and returns the first non-null expression.\n- Short-circuits: stops evaluation as soon as the first non-null value is encountered.\n- Returns NULL only if all expressions in the list evaluate to NULL.\n- All expressions must have compatible data types; datatype mismatch raises: `inconsistent datatypes`.\n- Example: `SELECT COALESCE(NULL, NULL, 50, 100) FROM DUAL;` returns `50`.\n\n## 7. General Functions (NULLIF)\n- **Syntax**: `NULLIF(expr1, expr2)`\n- Compares two expressions:\n  - If `expr1 = expr2`, returns `NULL`.\n  - If `expr1 != expr2`, returns `expr1`.\n- **Division by Zero Protection**: `total_sales / NULLIF(total_units, 0)` safely turns 0 into NULL to avoid the error: `divisor is equal to zero`.\n- Example: `SELECT NULLIF(100, 100)` → `NULL`; `SELECT NULLIF('Apple', 'Orange')` → `'Apple'`.\n\n## 8. Conditional Logic (CASE Expressions)\n- **Syntax**:\n  ```sql\n  CASE \n      WHEN condition1 THEN result1\n      WHEN condition2 THEN result2\n      ELSE default_result\n  END\n  ```\n- Evaluates conditions from top to bottom; returns result for first `TRUE` condition.\n- If no conditions match and `ELSE` is omitted, returns `NULL`.\n- Strictly requires the `END` keyword to close the block.\n- **Datatype Consistency**: All return expressions in `THEN` and `ELSE` branches must have compatible data types. Returning mismatched datatypes (e.g., Number in THEN and Text in ELSE) raises: `inconsistent datatypes: expected NUMBER got CHAR`.\n- **Searched vs. Simple CASE**:\n  - **Searched CASE**: Evaluates boolean conditions with relational operators (`CASE WHEN salary >= 10000 THEN ...`).\n  - **Simple CASE**: Matches an expression against discrete values (`CASE dept_id WHEN 10 THEN 'Admin' ...`).\n- Example: `CASE WHEN score >= 50 THEN 'Pass' ELSE 'Fail' END AS result_status`.\n\n## 9. Oracle Proprietary DECODE\n- **Syntax**: `DECODE(column, search1, result1 [, search2, result2, ... , default])`\n- Compact Oracle-specific conditional function operating like a switch statement.\n- Returns `default` if no search matches (or `NULL` if default is omitted).\n- **DECODE vs CASE Distinction**:\n  - `DECODE` strictly checks for **equality (`=`)** only; it cannot handle relational operators or ranges (`<`, `>`, `BETWEEN`).\n  - For ranges, you **must use `CASE`**.\n  - `DECODE` evaluates two `NULL` values as equal (`DECODE(col, NULL, 'None')` works).\n- Example: `SELECT DECODE(dept_id, 10, 'Admin', 20, 'Sales', 'Other') FROM employees;`\n",
    "examples": {
      "1": [
        {
          "sql": "-- Best Practice: Explicit conversion functions (TO_CHAR, TO_DATE, TO_NUMBER)\nSELECT TO_CHAR(salary) AS sal_char,\n       TO_NUMBER('4500') AS bonus_num,\n       TO_DATE('2026-01-01', 'YYYY-MM-DD') AS start_dt\nFROM employees\nWHERE employee_id = 100;",
          "output": "SAL_CHAR   BONUS_NUM  START_DT \n---------  ---------  ---------\n24000           4500  01-JAN-26"
        },
        {
          "sql": "-- Exam Trap: Implicit conversion risks: Comparing number with string relies on silent type coercion\nSELECT employee_id, first_name\nFROM employees\nWHERE department_id = '10';  -- Oracle implicitly coerces '10' to 10",
          "output": "EMPLOYEE_ID  FIRST_NAME\n-----------  ----------\n        200  Jennifer  \nNote: Best practice is explicit datatype matching to avoid index suppression and subtle conversion bugs."
        }
      ],
      "2": [
        {
          "sql": "-- Standard: Formatting dates into readable strings with YYYY, MM, DD, and HH24:MI:SS\nSELECT TO_CHAR(hire_date, 'YYYY-MM-DD') AS iso_dt,\n       TO_CHAR(hire_date, 'HH24:MI:SS') AS hire_time\nFROM employees\nWHERE employee_id = 100;",
          "output": "ISO_DT      HIRE_TIME\n----------  ---------\n2003-06-17  00:00:00 "
        },
        {
          "sql": "-- Feature: Case sensitivity of format models (Month preserves capitalized case; MONTH is uppercase)\nSELECT TO_CHAR(hire_date, 'Month DD, YYYY') AS title_fmt,\n       TO_CHAR(hire_date, 'MONTH DD, YYYY') AS upper_fmt\nFROM employees\nWHERE employee_id = 100;",
          "output": "TITLE_FMT           UPPER_FMT          \n------------------  -------------------\nJune      17, 2003  JUNE      17, 2003 "
        },
        {
          "sql": "-- Feature: FM (Fill Mode) modifier suppresses padded blanks and leading zeros\nSELECT TO_CHAR(hire_date, 'Month DD, YYYY') AS padded_fmt,\n       TO_CHAR(hire_date, 'FMMonth DD, YYYY') AS stripped_fmt\nFROM employees\nWHERE employee_id = 100;",
          "output": "PADDED_FMT          STRIPPED_FMT \n------------------  -------------\nJune      17, 2003  June 17, 2003"
        },
        {
          "sql": "-- Syntax Rule: Embedding literal text in date format model requires double quotes (\"...\")\nSELECT TO_CHAR(hire_date, 'FMDDth \"of\" Month, YYYY') AS prose_dt\nFROM employees\nWHERE employee_id = 100;",
          "output": "PROSE_DT             \n---------------------\n17th of June, 2003   "
        }
      ],
      "3": [
        {
          "sql": "-- Standard: Number formatting with commas (,), decimals (.), and currency ($)\nSELECT salary,\n       TO_CHAR(salary, '$999,999.00') AS formatted_sal\nFROM employees\nWHERE employee_id = 100;",
          "output": "    SALARY  FORMATTED_SAL\n----------  -------------\n     24000     $24,000.00"
        },
        {
          "sql": "-- Feature: 0 forces leading zeros; 9 suppresses leading zeros\nSELECT TO_CHAR(45, '0099') AS forced_zeros,\n       TO_CHAR(45, '9999') AS no_lead_zeros\nFROM dual;",
          "output": "FORCED_ZEROS  NO_LEAD_ZEROS\n------------  -------------\n 0045            45        "
        },
        {
          "sql": "-- Exam Trap: If integer digits exceed the format mask, Oracle outputs hash marks (###)\nSELECT TO_CHAR(12345, '999') AS overflow_val FROM dual;",
          "output": "OVERFLOW_VAL\n------------\n####        \nCause: The format model '999' only accommodates up to 3 integer digits, but the number has 5 digits."
        }
      ],
      "4": [
        {
          "sql": "-- Standard & Display Note: TO_DATE stores time internally, but client displays default DD-MON-RR unless formatted\nSELECT TO_DATE('2026-10-25 14:30', 'YYYY-MM-DD HH24:MI') AS default_nls_display,\n       TO_CHAR(TO_DATE('2026-10-25 14:30', 'YYYY-MM-DD HH24:MI'), 'YYYY-MM-DD HH24:MI') AS full_display\nFROM dual;",
          "output": "DEFAULT_NLS_DISPLAY  FULL_DISPLAY    \n-------------------  ----------------\n25-OCT-26            2026-10-25 14:30"
        },
        {
          "sql": "-- Exam Trap: YY format strictly assumes the current century ('95' with YY -> 2095!)\nSELECT TO_CHAR(TO_DATE('95', 'YY'), 'YYYY') AS yr_yy FROM dual;",
          "output": "YR_YY\n-----\n2095 "
        },
        {
          "sql": "-- RR 50-Year Sliding Window: 50-99 resolves to previous century (1995); 00-49 resolves to current century (2015)\nSELECT TO_CHAR(TO_DATE('95', 'RR'), 'YYYY') AS past_century,\n       TO_CHAR(TO_DATE('15', 'RR'), 'YYYY') AS current_century\nFROM dual;",
          "output": "PAST_CENTURY  CURRENT_CENTURY\n------------  ---------------\n1995          2015           "
        }
      ],
      "5": [
        {
          "sql": "-- Standard: TO_NUMBER converts clean numeric strings to database numbers\nSELECT TO_NUMBER('12345') + 500 AS calc_num FROM dual;",
          "output": "  CALC_NUM\n----------\n     12845"
        },
        {
          "sql": "-- Feature: Formatted strings with currency or commas require matching format mask\nSELECT TO_NUMBER('$2,500.75', '$9,999.99') AS parsed_amount FROM dual;",
          "output": "PARSED_AMOUNT\n-------------\n      2500.75"
        },
        {
          "sql": "-- Exam Trap: Omitting format mask on formatted strings raises error\nSELECT TO_NUMBER('$2,500') FROM dual;\n-- Error: invalid number",
          "output": "Error: invalid number\nCause: The string contains currency and comma characters without a matching format model."
        }
      ],
      "6": [
        {
          "sql": "-- Standard: COALESCE returns the first non-null expression from left to right\nSELECT employee_id,\n       COALESCE(commission_pct, 0) AS safe_comm\nFROM employees\nWHERE employee_id IN (100, 145);",
          "output": "EMPLOYEE_ID  SAFE_COMM\n-----------  ---------\n        100          0\n        145         .4"
        },
        {
          "sql": "-- Feature: Multi-tier fallback short-circuits on the first non-null value\nSELECT COALESCE(NULL, NULL, 50, 100) AS first_val FROM dual;",
          "output": " FIRST_VAL\n----------\n        50"
        },
        {
          "sql": "-- Feature: If all expressions evaluate to NULL, COALESCE returns NULL\nSELECT COALESCE(NULL, NULL, NULL) AS all_null FROM dual;",
          "output": "ALL_NULL\n--------\n  <NULL>"
        },
        {
          "sql": "-- Exam Trap: All arguments in COALESCE must share compatible datatypes\nSELECT COALESCE(salary, 'None') FROM employees;\n-- Error: inconsistent datatypes: expected NUMBER got CHAR",
          "output": "Error: inconsistent datatypes: expected NUMBER got CHAR\nCause: salary is a NUMBER but 'None' is a VARCHAR2."
        }
      ],
      "7": [
        {
          "sql": "-- Standard: NULLIF(a, b) returns NULL if a = b; returns a if a != b\nSELECT NULLIF(100, 100) AS match_res,\n       NULLIF('Apple', 'Orange') AS diff_res\nFROM dual;",
          "output": "MATCH_RES  DIFF_RES\n---------  --------\n   <NULL>  Apple   "
        },
        {
          "sql": "-- Practical Pattern: Protecting against Error division-by-zero errors\nSELECT 5000 / NULLIF(0, 0) AS safe_division FROM dual;",
          "output": "SAFE_DIVISION\n-------------\n       <NULL>\nNote: NULLIF(0, 0) yields NULL; any number divided by NULL safely evaluates to NULL instead of throwing an error."
        }
      ],
      "8": [
        {
          "sql": "-- Standard: Searched CASE evaluates conditions from top to bottom; returns first match\nSELECT first_name, salary,\n       CASE \n         WHEN salary >= 20000 THEN 'Executive Tier'\n         WHEN salary >= 10000 THEN 'Senior Tier'\n         ELSE 'Standard Tier'\n       END AS salary_grade\nFROM employees\nWHERE department_id = 90;",
          "output": "FIRST_NAME  SALARY  SALARY_GRADE  \n----------  ------  --------------\nSteven       24000  Executive Tier\nNeena        17000  Senior Tier   \nLex          17000  Senior Tier   "
        },
        {
          "sql": "-- Standard: Simple CASE matches an expression against discrete values\nSELECT department_id,\n       CASE department_id\n         WHEN 10 THEN 'Administration'\n         WHEN 20 THEN 'Marketing'\n         ELSE 'Other Department'\n       END AS dept_name\nFROM departments\nWHERE department_id IN (10, 20, 50);",
          "output": "DEPARTMENT_ID  DEPT_NAME       \n-------------  ----------------\n           10  Administration  \n           20  Marketing       \n           50  Other Department"
        },
        {
          "sql": "-- Feature: If no conditions match and ELSE is omitted, CASE returns NULL\nSELECT CASE WHEN 1 = 2 THEN 'Match' END AS no_else FROM dual;",
          "output": "NO_ELSE\n-------\n <NULL>"
        },
        {
          "sql": "-- Exam Trap: All return values (THEN/ELSE) must share compatible datatypes\nSELECT CASE WHEN salary > 10000 THEN salary ELSE 'Low' END FROM employees;\n-- Error: inconsistent datatypes: expected NUMBER got CHAR",
          "output": "Error: inconsistent datatypes: expected NUMBER got CHAR\nCause: The THEN branch returns NUMBER, but the ELSE branch returns CHAR."
        }
      ],
      "9": [
        {
          "sql": "-- Standard: Oracle DECODE functions like a switch statement (col, search1, result1, ..., default)\nSELECT department_id,\n       DECODE(department_id,\n              10, 'Administration',\n              20, 'Marketing',\n              'Other') AS dept_label\nFROM departments\nWHERE department_id IN (10, 20, 50);",
          "output": "DEPARTMENT_ID  DEPT_LABEL    \n-------------  --------------\n           10  Administration\n           20  Marketing     \n           50  Other         "
        },
        {
          "sql": "-- Oracle Feature: DECODE treats two NULL values as equal (unlike standard = operator)\nSELECT employee_id,\n       DECODE(commission_pct, NULL, 'No Commission', 'Has Commission') AS comm_status\nFROM employees\nWHERE employee_id IN (100, 145);",
          "output": "EMPLOYEE_ID  COMM_STATUS   \n-----------  --------------\n        100  No Commission \n        145  Has Commission"
        },
        {
          "sql": "-- Exam Trap: DECODE only supports equality; relational (<, >) comparisons are invalid syntax\n-- Must use CASE expression when evaluating ranges or inequalities\nSELECT first_name,\n       CASE WHEN salary > 15000 THEN 'High' ELSE 'Normal' END AS sal_cat\nFROM employees\nWHERE employee_id = 100;",
          "output": "FIRST_NAME  SAL_CAT\n----------  -------\nSteven      High   "
        }
      ]
    }
  },
  {
    "id": "group_functions",
    "title": "8. Group Functions & Aggregations",
    "folder": "group_functions",
    "track": "SQL",
    "content": "# Group Functions - Notes\n\n## 1. Standard Group Functions\n- Group (aggregate) functions operate on sets of rows to return one single summary result per group.\n- **AVG(col)**: Calculates the average (numbers only).\n- **SUM(col)**: Calculates the total sum (numbers only).\n- **MIN(col)**: Returns the smallest/minimum value across numbers (lowest number), characters (alphabetically first, `A → Z`), and dates (oldest/earliest date).\n- **MAX(col)**: Returns the largest/maximum value across numbers (highest number), characters (alphabetically last, `Z → A`), and dates (newest/latest date).\n- **COUNT(col) / COUNT(*)**: `COUNT(col)` counts all non-`NULL` values (including duplicates); `COUNT(*)` counts every row (including `NULL`s and duplicates).\n- Example: `SELECT MAX(salary), MAX(hire_date) FROM employees;`\n\n## 2. Group Functions & NULL Handling\n- Group functions automatically **ignore NULL values** (except `COUNT(*)`).\n- `COUNT(*)`: Counts every row in the table, including rows with NULLs and duplicates.\n- `COUNT(col)`: Counts only rows where `col` is NOT NULL.\n- `AVG(col)`: Divides the sum only by the count of non-null rows (`SUM(col) / COUNT(col)`).\n- To include NULLs as zeros in an average, wrap the column in `NVL`: `AVG(NVL(col, 0))`.\n- Example: For 10 rows with 3 NULL ratings, `COUNT(*)` returns `10`, and `COUNT(rating)` returns `7`.\n\n## 3. DISTINCT with Group Functions\n- **Syntax**: `COUNT(DISTINCT col)`, `AVG(DISTINCT col)`, `SUM(DISTINCT col)`\n- Forces the aggregate function to evaluate only unique values, ignoring duplicate values.\n- Example: `SELECT COUNT(DISTINCT customer_id) FROM orders;` counts the unique customers who placed orders.\n\n## 4. Grouping Data (GROUP BY)\n- **Syntax**: `SELECT col1, AVG(col2) FROM table_name GROUP BY col1;`\n- Divides rows into distinct groups to compute aggregates per group.\n- **The Golden Rule**: Every unaggregated column in the `SELECT` list **must** be listed in the `GROUP BY` clause.\n- Omitting a selected column from `GROUP BY` raises: `not a GROUP BY expression` (or `not a single-group group function`).\n- **Aliases Prohibited**: Column aliases cannot be used in `GROUP BY` because `GROUP BY` executes before `SELECT` (raises: `\"ALIAS_NAME\": invalid identifier`).\n- Example: `SELECT department_id, job_id, SUM(salary) FROM employees GROUP BY department_id, job_id;`\n\n## 5. Filtering Groups (HAVING vs WHERE)\n- **Syntax**: `SELECT col, COUNT(*) FROM table GROUP BY col HAVING COUNT(*) > n;`\n- **WHERE**: Filters individual rows *before* grouping occurs; placing a group function in `WHERE` raises: `group function is not allowed here`.\n- **HAVING**: Filters aggregated groups *after* grouping occurs; designed specifically for conditions with aggregate functions.\n- Example: `SELECT department_id, COUNT(*) FROM employees GROUP BY department_id HAVING COUNT(*) > 5;`\n\n## 6. Nesting Group Functions\n- Group functions can be nested up to a **maximum of 2 levels** (e.g., `MAX(AVG(salary))`).\n- **Prohibition on Individual Columns**: When group functions are nested, the `GROUP BY` column **cannot** appear in the `SELECT` list because the nested function collapses the result into a single scalar value.\n- Violating this raises: `not a single-group group function`.\n- Example:\n  - Valid: `SELECT MIN(SUM(salary)) FROM employees GROUP BY department_id;`\n  - Invalid: `SELECT department_id, MIN(SUM(salary)) FROM employees GROUP BY department_id;`\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: Numeric aggregates (AVG, SUM, MIN, MAX, COUNT)\nSELECT ROUND(AVG(salary), 2) AS avg_sal,\n       SUM(salary) AS total_sal,\n       COUNT(*) AS total_emps\nFROM employees\nWHERE department_id = 90;",
          "output": "   AVG_SAL  TOTAL_SAL  TOTAL_EMPS\n----------  ---------  ----------\n  19333.33      58000           3"
        },
        {
          "sql": "-- Feature: MIN and MAX operate on dates and character strings in addition to numbers\nSELECT MIN(hire_date) AS earliest_hire,\n       MAX(hire_date) AS latest_hire,\n       MIN(last_name) AS first_alpha_name\nFROM employees\nWHERE department_id = 90;",
          "output": "EARLIEST_HIRE  LATEST_HIRE  FIRST_ALPHA_NAME\n-------------  -----------  ----------------\n17-JUN-03      21-SEP-05    King            "
        }
      ],
      "2": [
        {
          "sql": "-- Rule: Aggregate functions ignore NULLs, except COUNT(*) which counts all physical rows\nSELECT COUNT(*) AS total_rows,\n       COUNT(commission_pct) AS non_null_comm,\n       ROUND(AVG(commission_pct), 2) AS avg_comm_ignores_nulls\nFROM employees\nWHERE department_id = 80;",
          "output": "TOTAL_ROWS  NON_NULL_COMM  AVG_COMM_IGNORES_NULLS\n----------  -------------  ----------------------\n        34             34                     .22"
        },
        {
          "sql": "-- Practice: Using NVL inside AVG to include NULLs as zeros in calculation\nSELECT ROUND(AVG(commission_pct), 2) AS avg_ignoring_nulls,\n       ROUND(AVG(NVL(commission_pct, 0)), 2) AS avg_including_nulls\nFROM employees;",
          "output": "AVG_IGNORING_NULLS  AVG_INCLUDING_NULLS\n------------------  -------------------\n               .22                  .07\nNote: First divides by count of employees with commission; second divides by all employees."
        }
      ],
      "3": [
        {
          "sql": "-- Standard: COUNT(DISTINCT col) counts only unique values, ignoring duplicates\nSELECT COUNT(department_id) AS all_dept_rows,\n       COUNT(DISTINCT department_id) AS unique_depts\nFROM employees;",
          "output": "ALL_DEPT_ROWS  UNIQUE_DEPTS\n-------------  ------------\n          106            11"
        },
        {
          "sql": "-- Feature: SUM(DISTINCT col) sums only unique salary values\nSELECT SUM(salary) AS normal_sum,\n       SUM(DISTINCT salary) AS unique_salary_sum\nFROM employees\nWHERE department_id = 90;",
          "output": "NORMAL_SUM  UNIQUE_SALARY_SUM\n----------  -----------------\n     58000              41000\nNote: Normal sum includes Steven (24k) + Neena (17k) + Lex (17k) = 58k. Distinct sum counts 17k once (41k)."
        }
      ],
      "4": [
        {
          "sql": "-- Standard: GROUP BY divides rows into distinct groups to compute aggregates per group\nSELECT department_id, COUNT(*) AS emp_count, ROUND(AVG(salary), 2) AS avg_sal\nFROM employees\nWHERE department_id IN (10, 20, 90)\nGROUP BY department_id\nORDER BY department_id;",
          "output": "DEPARTMENT_ID  EMP_COUNT   AVG_SAL\n-------------  ---------  --------\n           10          1      4400\n           20          2      9500\n           90          3  19333.33"
        },
        {
          "sql": "-- Multi-Column: Grouping by multiple columns calculates aggregates for each combination\nSELECT department_id, job_id, COUNT(*) AS count\nFROM employees\nWHERE department_id = 20\nGROUP BY department_id, job_id;",
          "output": "DEPARTMENT_ID  JOB_ID      COUNT\n-------------  ----------  -----\n           20  MK_MAN          1\n           20  MK_REP          1"
        },
        {
          "sql": "-- Exam Trap: Selecting unaggregated column missing from GROUP BY raises error\nSELECT department_id, last_name, AVG(salary)\nFROM employees\nGROUP BY department_id;\n-- Error: not a GROUP BY expression",
          "output": "Error: not a GROUP BY expression\nCause: last_name is in the SELECT list but is neither wrapped in an aggregate function nor present in the GROUP BY clause."
        },
        {
          "sql": "-- Exam Trap: Column aliases cannot be used in GROUP BY in Oracle (GROUP BY runs before SELECT!)\nSELECT department_id AS dept, COUNT(*)\nFROM employees\nGROUP BY dept;\n-- Error: \"DEPT\": invalid identifier",
          "output": "Error: \"DEPT\": invalid identifier\nCause: GROUP BY executes before the SELECT clause; the alias 'dept' does not exist yet."
        }
      ],
      "5": [
        {
          "sql": "-- Standard: WHERE filters rows BEFORE grouping; HAVING filters aggregated groups AFTER grouping\nSELECT department_id, COUNT(*) AS emp_count\nFROM employees\nWHERE salary > 5000\nGROUP BY department_id\nHAVING COUNT(*) >= 2\nORDER BY department_id;",
          "output": "DEPARTMENT_ID  EMP_COUNT\n-------------  ---------\n           20          2\n           90          3"
        },
        {
          "sql": "-- Exam Trap: Group functions are illegal inside the WHERE clause; raises error\nSELECT department_id, AVG(salary)\nFROM employees\nWHERE AVG(salary) > 8000\nGROUP BY department_id;\n-- Error: group function is not allowed here",
          "output": "Error: group function is not allowed here\nCause: Aggregate conditions must be placed in the HAVING clause, never in the WHERE clause."
        },
        {
          "sql": "-- Proper Syntax: Aggregate filtering in HAVING clause\nSELECT department_id, ROUND(AVG(salary), 2) AS dept_avg\nFROM employees\nGROUP BY department_id\nHAVING AVG(salary) > 10000\nORDER BY dept_avg DESC;",
          "output": "DEPARTMENT_ID  DEPT_AVG\n-------------  --------\n           90  19333.33\n          110     10154"
        }
      ],
      "6": [
        {
          "sql": "-- Standard: Group functions can be nested up to a maximum of 2 levels\nSELECT MAX(AVG(salary)) AS highest_dept_average\nFROM employees\nGROUP BY department_id;",
          "output": "HIGHEST_DEPT_AVERAGE\n--------------------\n            19333.33"
        },
        {
          "sql": "-- Exam Trap: Selecting individual column with nested group function raises error\nSELECT department_id, MAX(AVG(salary))\nFROM employees\nGROUP BY department_id;\n-- Error: not a single-group group function",
          "output": "Error: not a single-group group function\nCause: Nested group functions collapse the result into one single scalar value, so no individual group columns can be displayed."
        }
      ]
    }
  },
  {
    "id": "joins",
    "title": "9. Joins & Relationships",
    "folder": "joins",
    "track": "SQL",
    "content": "# Joins - Notes\n\n## 1. Cartesian Product & CROSS JOIN\n- **Syntax**: `SELECT * FROM table1 CROSS JOIN table2;` (or `FROM table1, table2;`).\n- Created when two tables are joined without any matching condition.\n- Every row in the first table pairs with every row in the second table.\n- **Row Count Formula**: Rows(Table 1) × Rows(Table 2).\n- Example: 5 colors × 4 sizes = 20 total combinations.\n\n## 2. NATURAL JOIN\n- **Syntax**: `SELECT col1, shared_col FROM table1 NATURAL JOIN table2;`\n- Automatically matches rows on all columns sharing identical names and datatypes.\n- **Qualifier Prohibition**: Columns used in a `NATURAL JOIN` **must not** have a table prefix or alias in the query (e.g., `c.customer_id` is illegal; write `customer_id`).\n- Adding a qualifier raises: `column used in NATURAL join cannot have qualifier`.\n- Example: `SELECT c.customer_name, customer_id FROM customers c NATURAL JOIN orders o;`\n\n## 3. The USING Clause\n- **Syntax**: `SELECT col1, shared_col FROM table1 JOIN table2 USING (shared_col);`\n- Joins on an explicitly specified shared column (enclosed in parentheses).\n- **Qualifier Restriction**: Just like `NATURAL JOIN`, any column listed in the `USING` clause **must not** have a table qualifier or alias anywhere in the query.\n- Adding a qualifier raises: `column part of USING clause cannot have qualifier`.\n- Example: `SELECT e.emp_name, department_id FROM employees e JOIN departments d USING (department_id);`\n\n## 4. The JOIN ... ON Syntax (Inner Join)\n- **Syntax**: `SELECT e.col, d.col FROM table1 e JOIN table2 d ON e.id = d.id;`\n- Most flexible join; works with different column names and complex conditions.\n- **Chaining 3+ Tables**: Add sequential `JOIN ... ON` clauses one after another (`FROM t1 a JOIN t2 b ON a.k1 = b.k1 JOIN t3 c ON b.k2 = c.k2`).\n- **Disambiguation Rule**: In `JOIN ... ON`, any shared column referenced in `SELECT` **must be qualified** with a table alias (e.g., `c.customer_id`).\n- Omitting the table qualifier on a shared column raises: `column ambiguously defined`.\n- Example (2 tables): `SELECT c.customer_name, c.customer_id, o.order_total FROM customers c JOIN orders o ON c.customer_id = o.customer_id;`\n- Example (3 tables): `SELECT c.customer_name, o.order_id, oi.qty FROM customers c JOIN orders o ON c.customer_id = o.customer_id JOIN order_items oi ON o.order_id = oi.order_id;`\n\n## 5. Self Joins\n- **Syntax**: `SELECT e.col, m.col FROM table e JOIN table m ON e.parent_id = m.id;`\n- Joins a table to itself to model relationships within the same dataset (such as employee and manager hierarchies).\n- Requires using the table twice with **two distinct aliases** so Oracle treats them as independent tables.\n- Example: `SELECT e.emp_name, m.salary FROM employees e JOIN employees m ON e.manager_id = m.emp_id;`\n\n## 6. Non-Equijoins\n- **Syntax**: `SELECT e.col, g.col FROM table1 e JOIN table2 g ON e.val BETWEEN g.low AND g.high;`\n- A join condition using comparison operators other than `=` (such as `BETWEEN`, `<`, `>`, `<=`, `>=`).\n- Used when tables relate through numerical ranges or grade bands rather than identical primary/foreign keys.\n- Example: `SELECT s.student_name, g.grade_letter FROM students s JOIN grading_scale g ON s.score BETWEEN g.min_score AND g.max_score;`\n\n## 7. LEFT OUTER JOIN\n- **Syntax**: `SELECT e.col, d.col FROM table1 e LEFT OUTER JOIN table2 d ON e.id = d.id;`\n- Keyword `OUTER` is optional (`LEFT JOIN` is identical).\n- Returns all matching rows, PLUS all unmatched rows from the **LEFT table** (the first table listed).\n- Columns from the right table are filled with `NULL` for unmatched left rows.\n- Example: `SELECT c.customer_name, o.order_id FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id;` preserves all customers even if they have 0 orders.\n\n## 8. RIGHT & FULL OUTER JOIN\n- **RIGHT OUTER JOIN**: Returns all matching rows, PLUS all unmatched rows from the **right table** (columns from unmatched left table become `NULL`).\n  - Any `RIGHT JOIN` can be inverted into a `LEFT JOIN` by switching table positions in the `FROM` clause.\n- **FULL OUTER JOIN**: Returns all matching rows, PLUS unmatched rows from **both the left and right tables**.\n- Example: `SELECT e.emp_name, d.department_name FROM employees e FULL OUTER JOIN departments d ON e.department_id = d.department_id;`\n\n## 9. Oracle Proprietary (+) Outer Join Operator\n- Legacy Oracle outer join syntax placed in the `WHERE` clause.\n- **Placement Rule**: Place `(+)` on the **deficient side** (the side lacking matching data that needs to supply `NULL`s):\n  - `table1.col = table2.col (+)` ≡ `table1 LEFT JOIN table2`\n  - `table1.col (+) = table2.col` ≡ `table1 RIGHT JOIN table2`\n- **Prohibitions**:\n  - Cannot perform a Full Outer Join by placing `(+)` on both sides (raises: `a predicate may reference only one outer-joined table`).\n  - Cannot be used with the `IN` operator or combined using `OR` (raises: `outer join operator (+) not allowed in operand of OR or IN`).\n- Example: `SELECT c.customer_name, o.order_total FROM customers c, orders o WHERE c.customer_id = o.customer_id (+);`\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: CROSS JOIN produces a Cartesian product (Table 1 rows * Table 2 rows)\nSELECT r.region_name, c.country_id\nFROM regions r\nCROSS JOIN countries c\nWHERE r.region_id = 1 AND c.region_id = 1;",
          "output": "REGION_NAME  COUNTRY_ID\n-----------  ----------\nEurope       BE        \nEurope       CH        \nEurope       DE        "
        },
        {
          "sql": "-- Accidental Trap: Comma-separated tables in FROM without a WHERE condition creates an accidental Cartesian product\nSELECT e.last_name, d.department_name\nFROM employees e, departments d\nWHERE e.employee_id = 100;",
          "output": "LAST_NAME  DEPARTMENT_NAME\n---------  ---------------\nKing       Administration \nKing       Marketing      \nKing       Purchasing     \n(Repeats King for every single department in the table!)"
        }
      ],
      "2": [
        {
          "sql": "-- Standard: NATURAL JOIN automatically matches on all columns with identical names and datatypes\nSELECT department_id, department_name, manager_id\nFROM departments\nNATURAL JOIN locations\nWHERE department_id IN (10, 20);",
          "output": "DEPARTMENT_ID  DEPARTMENT_NAME  MANAGER_ID\n-------------  ---------------  ----------\n           10  Administration          200\n           20  Marketing               201"
        },
        {
          "sql": "-- Exam Trap: In NATURAL JOIN, common join columns MUST NOT have table qualifiers (raises error)\nSELECT d.department_id, d.department_name\nFROM departments d\nNATURAL JOIN locations l;\n-- Error: column used in NATURAL join cannot have qualifier",
          "output": "Error: column used in NATURAL join cannot have qualifier\nCause: Common columns in NATURAL JOIN belong to both tables and must be written unqualified (e.g. department_id, not d.department_id)."
        }
      ],
      "3": [
        {
          "sql": "-- Standard: JOIN ... USING specifies exactly which common column to join on (enclosed in parentheses)\nSELECT e.first_name, d.department_name, department_id\nFROM employees e\nJOIN departments d USING (department_id)\nWHERE department_id = 10;",
          "output": "FIRST_NAME  DEPARTMENT_NAME  DEPARTMENT_ID\n----------  ---------------  -------------\nJennifer    Administration              10"
        },
        {
          "sql": "-- Exam Trap: Columns in the USING clause MUST NOT have table qualifiers anywhere in the query (raises error)\nSELECT e.first_name, e.department_id\nFROM employees e\nJOIN departments d USING (department_id);\n-- Error: column part of USING clause cannot have qualifier",
          "output": "Error: column part of USING clause cannot have qualifier\nCause: Columns referenced in the USING clause cannot be prefixed with any table alias."
        }
      ],
      "4": [
        {
          "sql": "-- Standard: JOIN ... ON provides maximum flexibility and explicit join condition\nSELECT e.first_name, d.department_name, e.department_id\nFROM employees e\nJOIN departments d ON e.department_id = d.department_id\nWHERE e.department_id = 10;",
          "output": "FIRST_NAME  DEPARTMENT_NAME  DEPARTMENT_ID\n----------  ---------------  -------------\nJennifer    Administration              10"
        },
        {
          "sql": "-- Exam Trap: In JOIN ... ON, common column names in SELECT MUST be qualified with a table alias\nSELECT first_name, department_id\nFROM employees e\nJOIN departments d ON e.department_id = d.department_id;\n-- Error: column ambiguously defined",
          "output": "Error: column ambiguously defined\nCause: department_id exists in both employees and departments. In ON syntax, it must be qualified (e.g. e.department_id)."
        },
        {
          "sql": "-- Multi-Condition: ON clause supporting multiple conditions combining foreign key and additional criteria\nSELECT e.first_name, d.department_name\nFROM employees e\nJOIN departments d \n  ON e.department_id = d.department_id \n AND e.manager_id = d.manager_id\nWHERE e.department_id = 10;",
          "output": "FIRST_NAME  DEPARTMENT_NAME\n----------  ---------------\nJennifer    Administration "
        }
      ],
      "5": [
        {
          "sql": "-- Standard: Self Join links a table to itself using two distinct aliases (hierarchical employee-manager relationship)\nSELECT e.last_name AS employee,\n       m.last_name AS manager\nFROM employees e\nJOIN employees m ON e.manager_id = m.employee_id\nWHERE e.department_id = 90\nORDER BY e.last_name;",
          "output": "EMPLOYEE   MANAGER\n---------  -------\nLex        King   \nNeena      King   "
        },
        {
          "sql": "-- Feature: Combining Self Join with LEFT OUTER JOIN ensures top executive (manager_id is NULL) is not omitted\nSELECT e.last_name AS employee,\n       NVL(m.last_name, 'TOP BOSS') AS manager\nFROM employees e\nLEFT JOIN employees m ON e.manager_id = m.employee_id\nWHERE e.employee_id IN (100, 101)\nORDER BY e.employee_id;",
          "output": "EMPLOYEE  MANAGER \n--------  --------\nKing      TOP BOSS\nKochhar   King    "
        }
      ],
      "6": [
        {
          "sql": "-- Standard: Non-Equijoin joins tables on a condition other than equality (e.g., BETWEEN ... AND ...)\nSELECT e.last_name, e.salary, j.grade_level\nFROM employees e\nJOIN job_grades j ON e.salary BETWEEN j.lowest_sal AND j.highest_sal\nWHERE e.employee_id = 100;",
          "output": "LAST_NAME  SALARY  GRADE_LEVEL\n---------  ------  -----------\nKing        24000  E          "
        },
        {
          "sql": "-- Feature: Non-Equijoin using relational comparison operators (<, >)\nSELECT e.last_name, e.salary, d.department_name\nFROM employees e\nJOIN departments d ON e.department_id = d.department_id AND e.salary > 20000;",
          "output": "LAST_NAME  SALARY  DEPARTMENT_NAME\n---------  ------  ---------------\nSteven      24000  Executive      "
        }
      ],
      "7": [
        {
          "sql": "-- Standard: LEFT OUTER JOIN returns all matching rows PLUS unmatched rows from the left table\nSELECT d.department_name, e.last_name\nFROM departments d\nLEFT OUTER JOIN employees e ON d.department_id = e.department_id\nWHERE d.department_id IN (10, 190);  -- Dept 190 has 0 employees",
          "output": "DEPARTMENT_NAME  LAST_NAME\n---------------  ---------\nAdministration   Whalen   \nContracting         <NULL>"
        },
        {
          "sql": "-- Practical Pattern: Finding left table rows that have NO match in right table using WHERE right.col IS NULL\nSELECT d.department_id, d.department_name\nFROM departments d\nLEFT JOIN employees e ON d.department_id = e.department_id\nWHERE e.employee_id IS NULL AND d.department_id = 190;",
          "output": "DEPARTMENT_ID  DEPARTMENT_NAME\n-------------  ---------------\n          190  Contracting    "
        }
      ],
      "8": [
        {
          "sql": "-- Standard: RIGHT OUTER JOIN preserves all rows from the right table\nSELECT e.last_name, d.department_name\nFROM employees e\nRIGHT OUTER JOIN departments d ON e.department_id = d.department_id\nWHERE d.department_id IN (10, 190);",
          "output": "LAST_NAME  DEPARTMENT_NAME\n---------  ---------------\nWhalen     Administration \n   <NULL>  Contracting    "
        },
        {
          "sql": "-- Standard: FULL OUTER JOIN returns all matching rows PLUS unmatched rows from BOTH left and right tables\nSELECT e.last_name, d.department_name\nFROM employees e\nFULL OUTER JOIN departments d ON e.department_id = d.department_id\nWHERE e.employee_id = 178 OR d.department_id = 190;",
          "output": "LAST_NAME  DEPARTMENT_NAME\n---------  ---------------\nGrant               <NULL>  (Employee without department)\n   <NULL>  Contracting      (Department without employees)"
        }
      ],
      "9": [
        {
          "sql": "-- Standard: Oracle (+) operator placed on the deficient side (the side that needs to supply NULLs)\nSELECT d.department_name, e.last_name\nFROM departments d, employees e\nWHERE d.department_id = e.department_id (+)\n  AND d.department_id IN (10, 190);",
          "output": "DEPARTMENT_NAME  LAST_NAME\n---------------  ---------\nAdministration   Whalen   \nContracting         <NULL>"
        },
        {
          "sql": "-- Exam Trap: Cannot create a FULL OUTER JOIN by placing (+) on both sides (raises error)\nSELECT d.department_name, e.last_name\nFROM departments d, employees e\nWHERE d.department_id (+) = e.department_id (+);\n-- Error: a predicate may reference only one outer-joined table",
          "output": "Error: a predicate may reference only one outer-joined table\nCause: (+) cannot appear on both sides of a predicate simultaneously."
        },
        {
          "sql": "-- Exam Trap: The (+) operator cannot be used with the IN operator or combined using OR\nSELECT d.department_name, e.last_name\nFROM departments d, employees e\nWHERE e.department_id (+) IN (10, 20);\n-- Error: outer join operator (+) not allowed in operand of OR or IN",
          "output": "Error: outer join operator (+) not allowed in operand of OR or IN\nCause: The (+) operator is strictly restricted to simple comparison conditions."
        }
      ]
    }
  },
  {
    "id": "subqueries",
    "title": "10. Subqueries & EXISTS",
    "folder": "subqueries",
    "track": "SQL",
    "content": "# Subqueries - Notes\n\n## 1. Single-Row Subqueries\n- An inner query nested inside an outer statement that returns **exactly one row (single value)**.\n- Must be enclosed in parentheses `(...)`.\n- Uses standard comparison operators: `=`, `>`, `<`, `>=`, `<=`, `<>`.\n- Inner query executes first, and its single output is supplied to the outer query condition.\n- Example: `SELECT emp_name FROM employees WHERE salary > (SELECT salary FROM employees WHERE emp_name = 'Abel');`\n\n## 2. The Single-Row Subquery Error Trap\n- Using a single-row operator (`=`, `>`, `<`, etc.) with a subquery that yields multiple rows causes a query failure.\n- Error message: `single-row subquery returns more than one row`.\n- Single-row operators strictly demand a subquery guaranteed to return at most 1 row (such as queries on unique keys or using aggregate functions like `MIN`, `MAX`).\n- Example: `WHERE department_id = (SELECT department_id FROM employees WHERE job_id = 'IT_PROG');` fails if multiple IT programmers exist.\n\n## 3. Multiple-Row Subqueries (IN Operator)\n- **Syntax**: `SELECT col FROM table1 WHERE col IN (SELECT col FROM table2 WHERE condition);`\n- Used when an inner subquery returns multiple rows.\n- Evaluates to true if the outer column matches any value returned by the inner query.\n- Example: `SELECT order_id FROM orders WHERE customer_id IN (SELECT customer_id FROM customers WHERE city = 'CHICAGO');`\n\n## 4. Multiple-Row Operators (ANY & ALL)\n- Pairs with relational comparison operators (`>`, `<`, `=`, `<>`) against multi-row subquery results.\n- **ANY (At least one)**:\n  - `> ANY`: Greater than the minimum value in the list (> MIN).\n  - `< ANY`: Less than the maximum value in the list (< MAX).\n  - `= ANY`: Equivalent to `IN`.\n- **ALL (Every single one)**:\n  - `> ALL`: Greater than the maximum value in the list (> MAX).\n  - `< ALL`: Less than the minimum value in the list (< MIN).\n  - `<> ALL`: Equivalent to `NOT IN`.\n- Example: `WHERE salary > ALL (2500, 3000, 4000)` requires `salary > 4000`.\n\n## 5. The NOT IN with NULL Trap\n- **The Boolean Mechanism**:\n  - `IN` uses `OR` logic: `(x=1 OR x=NULL)`. Since `TRUE OR UNKNOWN = TRUE`, `IN` is safe from NULL poisoning.\n  - `NOT IN` uses `AND` logic: `(x!=1 AND x!=NULL)`. Since `TRUE AND UNKNOWN = UNKNOWN`, a single `NULL` poisons the entire chain, causing every row to evaluate to UNKNOWN/FALSE.\n- Result: If the subquery yields even one `NULL`, `NOT IN` returns **0 rows**.\n- **Fix**: Filter out `NULL`s explicitly in the subquery:\n  `WHERE col NOT IN (SELECT col FROM table WHERE col IS NOT NULL);`\n- Example: `WHERE product_id NOT IN (1, 2, NULL)` returns `0 rows`.\n\n## 6. Multiple-Column Subqueries (Pairwise Comparison)\n- **Syntax**: `WHERE (col1, col2) IN (SELECT col1, aggregate(col2) FROM table GROUP BY col1);`\n- Evaluates multiple columns simultaneously as an atomic pair (tuple).\n- **The Problem It Solves**: Prevents false matches where separate single-column conditions match across different groups.\n- Can alternatively be written using an `INNER JOIN` against an aggregated inline view.\n- Example: `WHERE (category_id, price) IN (SELECT category_id, MAX(price) FROM products GROUP BY category_id);`\n\n## 7. Correlated Subqueries & EXISTS / NOT EXISTS\n- **Correlated Subquery**: An inner query that references a column from the outer query table, executing once per candidate row of the outer query.\n- **EXISTS**: Tests whether the inner query returns at least one row (returns TRUE on first match and short-circuits).\n- **NOT EXISTS**: Tests for the absence of any matching rows.\n- **NULL Immunity**: Unlike `NOT IN`, `NOT EXISTS` is completely unaffected by NULL values in the child table.\n- Standard practice uses `SELECT 1` or `SELECT *` inside the subquery.\n- Example: `SELECT c.customer_name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE c.customer_id = o.customer_id);`\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: Single-row subquery returns exactly one scalar value; evaluates inner first\nSELECT first_name, salary\nFROM employees\nWHERE salary > (SELECT AVG(salary) FROM employees)\nORDER BY salary DESC;",
          "output": "FIRST_NAME  SALARY\n----------  ------\nSteven       24000\nNeena        17000\nLex          17000"
        },
        {
          "sql": "-- Standard: Single-row comparison matching the minimum or maximum value\nSELECT first_name, salary\nFROM employees\nWHERE salary = (SELECT MAX(salary) FROM employees);",
          "output": "FIRST_NAME  SALARY\n----------  ------\nSteven       24000"
        },
        {
          "sql": "-- Projection: Scalar subquery embedded directly in SELECT list\nSELECT first_name, salary,\n       salary - (SELECT ROUND(AVG(salary), 0) FROM employees) AS diff_from_avg\nFROM employees\nWHERE department_id = 90;",
          "output": "FIRST_NAME  SALARY  DIFF_FROM_AVG\n----------  ------  -------------\nSteven       24000          17540\nNeena        17000          10540\nLex          17000          10540"
        }
      ],
      "2": [
        {
          "sql": "-- Exam Trap: Using a single-row operator (=, >, <) with a subquery returning multiple rows raises error\nSELECT first_name, department_id\nFROM employees\nWHERE department_id = (SELECT department_id FROM employees WHERE job_id = 'IT_PROG');\n-- Error: single-row subquery returns more than one row",
          "output": "Error: single-row subquery returns more than one row\nCause: Single-row operators strictly require the inner subquery to produce at most 1 row."
        },
        {
          "sql": "-- Fix: Replace single-row operator with multiple-row operator (IN)\nSELECT first_name, department_id\nFROM employees\nWHERE department_id IN (SELECT department_id FROM employees WHERE job_id = 'IT_PROG')\n  AND employee_id = 103;",
          "output": "FIRST_NAME  DEPARTMENT_ID\n----------  -------------\nAlexander              60"
        }
      ],
      "3": [
        {
          "sql": "-- Standard: IN operator matches against any value returned by the multi-row subquery\nSELECT first_name, department_id\nFROM employees\nWHERE department_id IN (SELECT department_id FROM departments WHERE location_id = 1700)\n  AND department_id = 10;",
          "output": "FIRST_NAME  DEPARTMENT_ID\n----------  -------------\nJennifer               10"
        },
        {
          "sql": "-- Standard: NOT IN excludes all values returned by the subquery (when subquery has no NULLs)\nSELECT department_id, department_name\nFROM departments\nWHERE department_id NOT IN (SELECT department_id FROM employees WHERE department_id IS NOT NULL)\n  AND department_id = 190;",
          "output": "DEPARTMENT_ID  DEPARTMENT_NAME\n-------------  ---------------\n          190  Contracting    "
        }
      ],
      "4": [
        {
          "sql": "-- Standard: > ANY means greater than the MINIMUM value; < ANY means less than the MAXIMUM value\nSELECT first_name, salary\nFROM employees\nWHERE salary < ANY (SELECT salary FROM employees WHERE department_id = 90)\n  AND department_id = 20;",
          "output": "FIRST_NAME  SALARY\n----------  ------\nMichael      13000\nPat           6000\nNote: Subquery returns (17000, 24000). Salary < 24000 (< MAX) evaluates to TRUE for both."
        },
        {
          "sql": "-- Standard: > ALL means greater than the MAXIMUM value; < ALL means less than the MINIMUM value\nSELECT first_name, salary\nFROM employees\nWHERE salary > ALL (SELECT salary FROM employees WHERE department_id = 60)\n  AND department_id = 90;",
          "output": "FIRST_NAME  SALARY\n----------  ------\nSteven       24000\nNeena        17000\nLex          17000\nNote: Dept 60 salaries max at 9000. All Dept 90 salaries (> 9000) qualify."
        },
        {
          "sql": "-- Equivalence Rule: = ANY is identical to IN; <> ALL is identical to NOT IN\nSELECT first_name, department_id\nFROM employees\nWHERE department_id = ANY (SELECT department_id FROM departments WHERE department_id IN (10, 20))\n  AND employee_id = 200;",
          "output": "FIRST_NAME  DEPARTMENT_ID\n----------  -------------\nJennifer               10"
        }
      ],
      "5": [
        {
          "sql": "-- Exam Trap: If a multi-row subquery returns even ONE NULL, NOT IN evaluates to UNKNOWN and returns 0 rows!\nSELECT employee_id, first_name\nFROM employees\nWHERE employee_id NOT IN (SELECT manager_id FROM employees);",
          "output": "no rows selected\nCause: manager_id column contains a NULL (Steven King has no manager). The AND chain evaluates to UNKNOWN!"
        },
        {
          "sql": "-- Fix: Filter out NULLs explicitly in the subquery using WHERE col IS NOT NULL\nSELECT employee_id, first_name\nFROM employees\nWHERE employee_id NOT IN (SELECT manager_id FROM employees WHERE manager_id IS NOT NULL)\n  AND department_id = 90;",
          "output": "no rows selected (All employees in Dept 90 are managers)\nNote: Adding IS NOT NULL allows non-managers in other departments to be correctly retrieved."
        }
      ],
      "6": [
        {
          "sql": "-- Standard: Pairwise subquery compares multiple columns simultaneously as an atomic tuple\nSELECT employee_id, department_id, salary\nFROM employees\nWHERE (department_id, salary) IN (\n  SELECT department_id, MAX(salary)\n  FROM employees\n  WHERE department_id IN (10, 20)\n  GROUP BY department_id\n)\nORDER BY department_id;",
          "output": "EMPLOYEE_ID  DEPARTMENT_ID  SALARY\n-----------  -------------  ------\n        200             10    4400\n        201             20   13000"
        },
        {
          "sql": "-- Contrast: Non-pairwise subquery matches columns independently and can yield false combinations\nSELECT employee_id, department_id, salary\nFROM employees\nWHERE department_id IN (10, 20)\n  AND salary IN (SELECT MAX(salary) FROM employees WHERE department_id IN (10, 20) GROUP BY department_id);",
          "output": "Note: Non-pairwise evaluates dept and salary independently, which could incorrectly match an employee in Dept 10 earning Dept 20's max salary."
        }
      ],
      "7": [
        {
          "sql": "-- Standard: Correlated subquery references outer table column; evaluates once per outer row\nSELECT e.first_name, e.salary, e.department_id\nFROM employees e\nWHERE e.salary > (\n  SELECT AVG(salary)\n  FROM employees\n  WHERE department_id = e.department_id\n)\nAND e.department_id = 90;",
          "output": "FIRST_NAME  SALARY  DEPARTMENT_ID\n----------  ------  -------------\nSteven       24000             90"
        },
        {
          "sql": "-- Feature: EXISTS tests for the presence of matching rows and short-circuits on first hit\nSELECT department_id, department_name\nFROM departments d\nWHERE EXISTS (\n  SELECT 1 FROM employees e WHERE e.department_id = d.department_id\n)\nAND department_id IN (10, 20);",
          "output": "DEPARTMENT_ID  DEPARTMENT_NAME\n-------------  ---------------\n           10  Administration \n           20  Marketing      "
        },
        {
          "sql": "-- Exam Trap: NOT EXISTS is completely immune to NULL poisoning in the inner subquery (unlike NOT IN!)\nSELECT employee_id, first_name\nFROM employees e\nWHERE NOT EXISTS (\n  SELECT 1 FROM employees WHERE manager_id = e.employee_id\n)\nAND department_id = 90;",
          "output": "no rows selected (All Dept 90 staff are managers)\nNote: NOT EXISTS safely works even when manager_id contains NULLs."
        }
      ]
    }
  },
  {
    "id": "set_operators",
    "title": "11. Set Operators",
    "folder": "set_operators",
    "track": "SQL",
    "content": "# Set Operators - Notes\n\n## 1. Set Operator Compatibility Rules\n- Combines multiple query results vertically into a single output.\n- **Rule 1 (Column Count)**: Both query blocks must select the exact same number of columns. Mismatch raises: `query block has incorrect number of result columns`.\n- **Rule 2 (Datatypes)**: Corresponding columns must have compatible data types; column names do not need to match. Mismatch raises: `expression must have same datatype as corresponding expression`.\n- **Rule 3 (Column Headers)**: The column headers in the final result are taken from the first `SELECT` query.\n\n## 2. UNION vs. UNION ALL\n- **UNION**:\n  - Merges rows and **eliminates duplicates**.\n  - Automatically sorts output in ascending order on the first column to identify and remove duplicates (higher performance cost).\n- **UNION ALL**:\n  - Merges rows and **preserves all duplicate rows**.\n  - Does not sort the output; faster execution.\n- Example: Combining `(Apple, Banana)` and `(Banana, Cherry)` with `UNION ALL` yields 4 total rows: `Apple, Banana, Banana, Cherry`.\n\n## 3. INTERSECT and MINUS\n- **INTERSECT**: Returns only rows common to both query results (the overlap); automatically deduplicates and sorts in ascending order.\n- **MINUS**: Returns rows from the first query that do not exist in the second query (set subtraction); automatically deduplicates and sorts.\n  - Order strictly matters: `A MINUS B` != `B MINUS A`.\n  - Exclusively called `MINUS` in Oracle (never `EXCEPT`).\n- Example:\n  - `(10, 20, 30) INTERSECT (20, 30, 40)` → `20, 30`\n  - `(10, 20, 30) MINUS (20, 30, 40)` → `10`\n\n## 4. The ORDER BY Placement Rule\n- **Strict Placement**: An `ORDER BY` clause can **only appear once**, at the **very end** of the entire compound query statement.\n- Placing `ORDER BY` on an individual sub-query raises: `SQL command not properly ended`.\n- **Naming Rule**: Can only sort by column names or aliases declared in the **first query block**, or by positional indices (`1, 2, 3...`).\n- Example:\n  ```sql\n  SELECT product_id, product_name FROM active_products\n  UNION ALL\n  SELECT product_id, product_name FROM archived_products\n  ORDER BY product_name;\n  ```\n",
    "examples": {
      "1": [
        {
          "sql": "-- Exam Trap: Set operators require matching column counts; mismatch raises error\nSELECT employee_id, first_name FROM employees WHERE department_id = 10\nUNION\nSELECT department_id FROM departments WHERE department_id = 10;\n-- Error: query block has incorrect number of result columns",
          "output": "Error: query block has incorrect number of result columns\nCause: First query selects 2 columns; second query selects only 1 column."
        },
        {
          "sql": "-- Exam Trap: Corresponding columns must share compatible datatypes; mismatch raises error\nSELECT employee_id FROM employees WHERE department_id = 10\nUNION\nSELECT department_name FROM departments WHERE department_id = 10;\n-- Error: expression must have same datatype as corresponding expression",
          "output": "Error: expression must have same datatype as corresponding expression\nCause: Column 1 in first block is NUMBER; column 1 in second block is VARCHAR2."
        },
        {
          "sql": "-- Core Rule: Output column headers and aliases are strictly determined by the FIRST query block\nSELECT employee_id AS staff_id, first_name AS staff_name FROM employees WHERE department_id = 10\nUNION\nSELECT department_id AS dept_num, department_name AS dept_title FROM departments WHERE department_id = 10;",
          "output": "  STAFF_ID  STAFF_NAME    \n----------  --------------\n        10  Administration\n       200  Jennifer      \nNote: Headers are STAFF_ID and STAFF_NAME (aliases from 2nd block are ignored)."
        }
      ],
      "2": [
        {
          "sql": "-- Standard: UNION combines results, eliminates duplicates, and automatically sorts ascending\nSELECT department_id FROM employees WHERE department_id IN (10, 20)\nUNION\nSELECT department_id FROM departments WHERE department_id IN (20, 50);",
          "output": "DEPARTMENT_ID\n-------------\n           10\n           20\n           50\nNote: 20 is deduplicated; output is sorted in ascending order."
        },
        {
          "sql": "-- Standard: UNION ALL preserves all duplicate rows and does NOT sort (significantly faster)\nSELECT department_id FROM employees WHERE department_id IN (10, 20)\nUNION ALL\nSELECT department_id FROM departments WHERE department_id IN (20, 50);",
          "output": "DEPARTMENT_ID\n-------------\n           10\n           20\n           20\n           20\n           50\nNote: Preserves all occurrences without sorting overhead."
        }
      ],
      "3": [
        {
          "sql": "-- Standard: INTERSECT returns only rows common to both query results (the overlap)\nSELECT department_id FROM employees\nINTERSECT\nSELECT department_id FROM departments\nWHERE department_id IN (10, 20, 190);",
          "output": "DEPARTMENT_ID\n-------------\n           10\n           20\nNote: Dept 190 has no employees, so it is omitted from INTERSECT."
        },
        {
          "sql": "-- Standard: MINUS returns rows from the first query that do NOT exist in the second query\nSELECT department_id FROM departments WHERE department_id IN (10, 20, 190)\nMINUS\nSELECT department_id FROM employees;",
          "output": "DEPARTMENT_ID\n-------------\n          190\nNote: Returns departments that have 0 employees."
        },
        {
          "sql": "-- Exam Trap: MINUS is order-sensitive: (A MINUS B) != (B MINUS A)\nSELECT department_id FROM employees WHERE department_id IN (10, 20)\nMINUS\nSELECT department_id FROM departments WHERE department_id = 20;",
          "output": "DEPARTMENT_ID\n-------------\n           10\nNote: Inverting the order (Departments MINUS Employees) would yield no rows."
        }
      ],
      "4": [
        {
          "sql": "-- Standard: An ORDER BY clause can only appear ONCE, at the very end of the compound statement\nSELECT employee_id, first_name FROM employees WHERE department_id = 10\nUNION\nSELECT employee_id, first_name FROM employees WHERE department_id = 20\nORDER BY first_name;",
          "output": "EMPLOYEE_ID  FIRST_NAME\n-----------  ----------\n        200  Jennifer  \n        201  Michael   \n        202  Pat       "
        },
        {
          "sql": "-- Exam Trap: Placing ORDER BY on an individual inner query block raises error\nSELECT employee_id, first_name FROM employees WHERE department_id = 10 ORDER BY first_name\nUNION\nSELECT employee_id, first_name FROM employees WHERE department_id = 20;\n-- Error: SQL command not properly ended",
          "output": "Error: SQL command not properly ended\nCause: ORDER BY cannot be attached to individual query components within a set operation."
        },
        {
          "sql": "-- Feature: ORDER BY in set queries can reference positional 1-based column indices\nSELECT employee_id, first_name FROM employees WHERE department_id IN (10, 20)\nUNION ALL\nSELECT department_id, department_name FROM departments WHERE department_id = 10\nORDER BY 2 DESC;",
          "output": "EMPLOYEE_ID  FIRST_NAME    \n-----------  --------------\n        202  Pat           \n        201  Michael       \n        200  Jennifer      \n         10  Administration"
        }
      ]
    }
  },
  {
    "id": "dml_and_transactions",
    "title": "12. DML & Transactions",
    "folder": "dml_and_transactions",
    "track": "SQL",
    "content": "# DML and Transactions - Notes\n\n## 1. The INSERT Statement\n- **Purpose**: Adds new rows to an existing database table.\n- **Explicit Column List (Best Practice)**:\n  - Syntax: `INSERT INTO table_name (col1, col2) VALUES (val1, val2);`\n  - Values match the specified column order.\n  - Any column omitted automatically receives `NULL` (or its defined `DEFAULT` value).\n- **Omitted Column List**:\n  - Syntax: `INSERT INTO table_name VALUES (val1, val2, ...);`\n  - Strict requirement: Must supply a value for **every single column** in the exact definition order of the table.\n- **Common Oracle Error Traps**:\n  - `not enough values`: Raised when the number of values in `VALUES(...)` is less than the columns specified (or less than total columns when column list is omitted).\n  - `too many values`: Raised when the number of values in `VALUES(...)` exceeds the specified or available columns.\n\n## 2. The UPDATE Statement\n- **Purpose**: Modifies existing records in a table.\n- **Syntax**:\n  ```sql\n  UPDATE table_name\n  SET column1 = value1,\n      column2 = value2\n  WHERE condition;\n  ```\n- **Multiple Columns Syntax Trap**:\n  - Multiple column assignments in the `SET` clause **must be separated by commas (`,`)**.\n  - Using `AND` (e.g., `SET col1 = val1 AND col2 = val2`) is invalid SQL and raises:\n    `SQL command not properly ended`.\n- **The Missing WHERE Trap**:\n  - If the `WHERE` clause is omitted, Oracle will silently update **every single row** across the entire table.\n\n## 3. The DELETE Statement vs. TRUNCATE\n- **The DELETE Statement**:\n  - Purpose: Deletes specific rows matching a `WHERE` condition.\n  - Syntax: `DELETE FROM table_name WHERE condition;` (`FROM` is optional in Oracle).\n  - Missing `WHERE`: Deletes all rows in the table.\n- **Comparison Table**:\n  | Property | `DELETE` | `TRUNCATE` |\n  | :--- | :--- | :--- |\n  | **Language Category** | **DML** | **DDL** |\n  | **Filtering** | Supports `WHERE` clause | No `WHERE` clause allowed (attempting `WHERE` raises `SQL command not properly ended`) |\n  | **Transaction Control** | Can be rolled back via `ROLLBACK` | **Cannot** be rolled back (issues implicit `COMMIT`) |\n  | **High Water Mark (HWM)**| Retains allocated extents; HWM unchanged | Deallocates extents; resets HWM to 0 |\n  | **Triggers** | Fires `DELETE` triggers | Does **not** fire triggers |\n  | **Speed** | Slower (logs row-by-row in undo) | Much faster (deallocates storage blocks directly) |\n\n## 4. The MERGE Statement (UPSERT)\n- **Purpose**: Combines conditional `INSERT` and `UPDATE` (and optionally `DELETE`) operations into a single atomic SQL statement based on match criteria.\n- **Syntax**:\n  ```sql\n  MERGE INTO target_table t\n  USING source_table s\n  ON (t.id = s.id)\n  WHEN MATCHED THEN\n    UPDATE SET t.col1 = s.col1,\n               t.col2 = s.col2\n  WHEN NOT MATCHED THEN\n    INSERT (id, col1, col2)\n    VALUES (s.id, s.col1, s.col2);\n  ```\n- **Strict Oracle Restriction & Trap**:\n  - **Cannot update match columns**: Any column referenced in the `ON (...)` condition cannot appear in the `UPDATE SET` clause.\n  - Violation error:\n    `Columns referenced in the ON Clause cannot be updated`.\n\n## 5. Transaction Control Language (TCL)\n- **Transaction Lifecycle in Oracle**:\n  - **Begins**: Automatically with the first executable DML statement (`INSERT`, `UPDATE`, `DELETE`, `MERGE`).\n  - **Explicit Ending**:\n    - `COMMIT;`: Persists all pending DML changes permanently and releases row locks.\n    - `ROLLBACK;`: Undoes all pending DML changes and releases row locks.\n  - **Implicit Ending**:\n    - Any DDL statement (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`) or DCL statement (`GRANT`, `REVOKE`) executes an **implicit COMMIT** immediately before and after execution.\n    - Normal disconnection / SQL*Plus exit executes an automatic `COMMIT`.\n    - Session crash or abnormal disconnect causes an automatic `ROLLBACK`.\n- **SAVEPOINT (Partial Rollback)**:\n  - Syntax: `SAVEPOINT savepoint_name;`\n  - Rollback to marker: `ROLLBACK TO savepoint_name;`\n  - **Crucial Rule**: `ROLLBACK TO savepoint` does **not** terminate the transaction; the transaction remains active until a final `COMMIT` or complete `ROLLBACK` is issued.\n\n## 6. Row-Level Locking and SELECT ... FOR UPDATE\n- **Automatic Row Locks**: Oracle automatically places exclusive row locks whenever an `UPDATE` or `DELETE` executes. Readers never block writers, and writers never block readers (MVCC via Undo).\n- **Explicit Row Locking (`FOR UPDATE`)**:\n  - Syntax: `SELECT col1, col2 FROM table_name WHERE condition FOR UPDATE;`\n  - Acquires exclusive locks on matching rows to prevent other sessions from updating or deleting them until the locking transaction ends.\n- **Contention Clauses**:\n  - **Default**: Session waits indefinitely until the other session commits or rolls back.\n  - **`NOWAIT`**: Does not wait; immediately raises:\n    `resource busy and acquire with NOWAIT specified or timeout expired`.\n  - **`WAIT <n>`**: Waits up to `<n>` seconds before raising:\n    `resource busy; acquire with WAIT timeout expired`.\n- **Lock Release Rule**:\n  - All acquired locks are retained throughout the transaction and are **strictly released only upon `COMMIT` or `ROLLBACK`** (or abnormal session termination).\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: INSERT with explicit column list (omitted nullable columns receive NULL or DEFAULT)\nINSERT INTO departments (department_id, department_name)\nVALUES (280, 'Stage Gate Prep');",
          "output": "1 row created."
        },
        {
          "sql": "-- Exam Trap: Error raised when VALUES list contains fewer items than column list\nINSERT INTO departments (department_id, department_name, manager_id)\nVALUES (290, 'Data Science');\n-- Error: not enough values",
          "output": "Error: not enough values\nCause: 3 columns specified, but only 2 values supplied in VALUES clause."
        },
        {
          "sql": "-- Exam Trap: Error raised when VALUES list contains more items than column list\nINSERT INTO departments (department_id, department_name)\nVALUES (300, 'AI Research', 200, 1700);\n-- Error: too many values",
          "output": "Error: too many values\nCause: 2 columns specified, but 4 values supplied in VALUES clause."
        },
        {
          "sql": "-- Feature: Inserting multiple rows using a subquery (no VALUES keyword)\nINSERT INTO bonus_archive (emp_id, bonus_amt)\nSELECT employee_id, salary * 0.10 FROM employees WHERE department_id = 90;",
          "output": "3 rows created."
        }
      ],
      "2": [
        {
          "sql": "-- Standard: Modifying multiple columns separated by commas in SET clause\nUPDATE employees\nSET salary = salary * 1.10,\n    commission_pct = 0.15\nWHERE employee_id = 103;",
          "output": "1 row updated."
        },
        {
          "sql": "-- Exam Trap: Using AND instead of commas in SET clause raises error\nUPDATE employees\nSET salary = 5000 AND commission_pct = 0.2\nWHERE employee_id = 103;\n-- Error: SQL command not properly ended",
          "output": "Error: SQL command not properly ended\nCause: Multiple column assignments in SET must be comma-separated, never separated with AND."
        },
        {
          "sql": "-- Warning Trap: Omitting the WHERE clause silently updates every single row in the table\nUPDATE employees\nSET salary = 5000;\n-- 107 rows updated (Entire company salary overwritten!)",
          "output": "107 rows updated.\nNote: Always verify WHERE clause before executing UPDATE statements."
        }
      ],
      "3": [
        {
          "sql": "-- Standard: Filtered DELETE removes specific matching rows (DML: can be rolled back)\nDELETE FROM employees\nWHERE employee_id = 999;",
          "output": "1 row deleted."
        },
        {
          "sql": "-- Architecture: TRUNCATE TABLE is DDL (cannot rollback, resets HWM to 0, does not fire triggers)\nTRUNCATE TABLE audit_log;",
          "output": "Table truncated.\nNote: Deallocates extents immediately; issues an implicit COMMIT before and after execution."
        },
        {
          "sql": "-- Exam Trap: TRUNCATE does NOT support a WHERE clause; raises error\nTRUNCATE TABLE audit_log WHERE log_date < SYSDATE - 30;\n-- Error: SQL command not properly ended",
          "output": "Error: SQL command not properly ended\nCause: TRUNCATE is DDL that wipes the whole table segment; row-level filtering requires DELETE."
        }
      ],
      "4": [
        {
          "sql": "-- Standard: MERGE performs conditional UPSERT (UPDATE if matched, INSERT if not matched)\nMERGE INTO emp_summary t\nUSING emp_staging s\nON (t.emp_id = s.emp_id)\nWHEN MATCHED THEN\n  UPDATE SET t.salary = s.salary, t.status = s.status\nWHEN NOT MATCHED THEN\n  INSERT (emp_id, salary, status)\n  VALUES (s.emp_id, s.salary, s.status);",
          "output": "5 rows merged."
        },
        {
          "sql": "-- Exam Trap: Cannot update columns referenced in the ON (...) condition; raises error\nMERGE INTO emp_summary t\nUSING emp_staging s\nON (t.emp_id = s.emp_id)\nWHEN MATCHED THEN\n  UPDATE SET t.emp_id = s.emp_id, t.salary = s.salary;\n-- Error: Columns referenced in the ON Clause cannot be updated",
          "output": "Error: Columns referenced in the ON Clause cannot be updated\nCause: t.emp_id is the join key in the ON clause and cannot be modified in the UPDATE branch."
        }
      ],
      "5": [
        {
          "sql": "-- Standard: Transaction lifecycle begins with first DML and persists with COMMIT\nUPDATE employees SET salary = salary + 100 WHERE employee_id = 100;\nCOMMIT;",
          "output": "1 row updated.\nCommit complete."
        },
        {
          "sql": "-- Feature: Partial rollback to a SAVEPOINT (transaction remains active!)\nUPDATE accounts SET balance = balance - 500 WHERE acct_id = 1;\nSAVEPOINT sp_debit;\nUPDATE accounts SET balance = balance + 500 WHERE acct_id = 2;\nROLLBACK TO sp_debit;\nCOMMIT;  -- Only the debit is committed",
          "output": "1 row updated.\nSavepoint created.\n1 row updated.\nRollback complete.\nCommit complete."
        },
        {
          "sql": "-- Exam Trap: Any DDL statement (CREATE, ALTER, TRUNCATE) issues an IMPLICIT COMMIT\nUPDATE employees SET salary = 9000 WHERE employee_id = 100;\nCREATE TABLE temp_flag (id NUMBER);\nROLLBACK;  -- Cannot rollback the update! DDL already committed it.",
          "output": "1 row updated.\nTable created.\nRollback complete (Has no effect on update; DDL issued implicit commit)."
        }
      ],
      "6": [
        {
          "sql": "-- Standard: SELECT ... FOR UPDATE acquires exclusive row-level locks on matching records\nSELECT employee_id, salary\nFROM employees\nWHERE department_id = 10\nFOR UPDATE;",
          "output": "EMPLOYEE_ID  SALARY\n-----------  ------\n        200    4400\nNote: Row is locked until this session issues COMMIT or ROLLBACK."
        },
        {
          "sql": "-- Feature: NOWAIT raises error immediately if rows are locked by another session\nSELECT employee_id, salary\nFROM employees\nWHERE department_id = 10\nFOR UPDATE NOWAIT;\n-- Error: resource busy and acquire with NOWAIT specified or timeout expired",
          "output": "Error: resource busy and acquire with NOWAIT specified or timeout expired\nCause: Another active transaction holds locks on the requested rows."
        },
        {
          "sql": "-- Feature: WAIT <n> specifies seconds to wait for locks before timing out with Error\nSELECT employee_id, salary\nFROM employees\nWHERE department_id = 10\nFOR UPDATE WAIT 5;",
          "output": "Error: resource busy; acquire with WAIT timeout expired\nCause: Lock could not be obtained within the specified 5-second interval."
        }
      ]
    }
  },
  {
    "id": "ddl_and_constraints",
    "title": "13. DDL & Integrity Constraints",
    "folder": "ddl_and_constraints",
    "track": "SQL",
    "content": "# DDL and Integrity Constraints - Notes\n\n## 1. Oracle Built-in Datatypes & the NUMBER(p, s) Rule\n- **Core Datatypes**:\n  - `VARCHAR2(size)`: Variable-length character string (up to 4,000 bytes). Only consumes bytes for characters actually stored.\n  - `CHAR(size)`: Fixed-length character string (up to 2,000 bytes). Pads unused space with trailing blanks.\n  - `DATE`: Stores century, year, month, day, hour, minute, second.\n  - `TIMESTAMP`: Stores date components plus fractional seconds (up to 9 digits, default 6).\n  - `CLOB` / `BLOB`: Large object storage (Character / Binary up to 128 TB).\n- **The `NUMBER(p, s)` Precision and Scale Rules**:\n  - `p` (Precision): Total number of significant digits (1 to 38).\n  - `s` (Scale): Number of digits to the right of the decimal point.\n  - Maximum allowed integer digits = `p - s`.\n  - **Fractional Digits**: Excess decimal places are **automatically rounded** to `s` places without error.\n  - **Integer Digits**: If the integer part exceeds `p - s` digits, Oracle raises:\n    `value larger than specified precision allowed for this column`.\n  - **Omitted Scale (`NUMBER(p)`)**: Defaults to `NUMBER(p, 0)` (pure integer). Decimal inputs are silently rounded to the nearest whole integer.\n  - **Omitted Both (`NUMBER`)**: Defaults to floating-point number storing up to 38 digits of precision with no fixed scale.\n\n## 2. PRIMARY KEY, UNIQUE, and NOT NULL Constraints\n- **Constraint Declaration Levels**:\n  - **Column-Level (Inline)**: Declared alongside the column definition. `NOT NULL` must always be declared at column level.\n  - **Table-Level (Out-of-line)**: Declared after all columns are listed. Required for **composite keys** (multi-column constraints).\n- **Composite Primary Keys (Multi-Column Keys)**:\n  - **Definition**: A primary key formed by combining two or more columns to uniquely identify a row (crucial for many-to-many junction tables like `order_items (order_id, item_id)` or `student_courses (student_id, course_id)`).\n  - **Mandatory Table-Level Syntax**: Composite keys **must** be declared at table level:\n    ```sql\n    CREATE TABLE order_items (\n        order_id NUMBER,\n        item_id  NUMBER,\n        quantity NUMBER,\n        CONSTRAINT pk_order_items PRIMARY KEY (order_id, item_id)\n    );\n    ```\n  - **Exam Trap (Column-Level Syntax Failure)**: Attempting to specify `PRIMARY KEY` inline on multiple columns fails immediately:\n    ```sql\n    order_id NUMBER PRIMARY KEY,\n    item_id  NUMBER PRIMARY KEY\n    ```\n    Raises: `ORA-02260: table can have only one primary key`.\n  - **Duplicate Values Rule**: Individual columns *can repeat freely* (e.g., `order_id = 101` can appear 50 times, `item_id = 1` can appear 100 times). Only the composite pair `(order_id, item_id)` must be unique.\n  - **Nullability**: Oracle automatically enforces `NOT NULL` on **all columns** participating in a composite primary key. None of the columns can contain `NULL`.\n  - **Foreign Key Referencing**: Any child table referencing a composite primary key must also declare a composite foreign key matching the exact column count and compatible datatypes in identical order:\n    `FOREIGN KEY (order_id, item_id) REFERENCES order_items(order_id, item_id)`.\n  - **Limit**: An Oracle composite key can span up to a maximum of **32 columns**.\n- **PRIMARY KEY vs. UNIQUE**:\n  | Feature | `PRIMARY KEY` | `UNIQUE` |\n  | :--- | :--- | :--- |\n  | **Count per Table** | Maximum of **one** | **Multiple** allowed |\n  | **Nullability** | Never allows `NULL` (Strictly unique + NOT NULL) | **Allows `NULL`** |\n  | **Underlying Index** | Automatically creates a unique index | Automatically creates a unique index |\n- **The Multiple NULL Rule in UNIQUE**:\n  - In Oracle SQL, two `NULL`s are not considered equal.\n  - Therefore, a `UNIQUE` column permits **multiple rows to contain `NULL`** without triggering a constraint violation error (unless `NOT NULL` is also explicitly specified).\n- **Duplicate Key Violation**: Attempting to insert a duplicate value into a `PRIMARY KEY` or `UNIQUE` column raises: `unique constraint violated`.\n\n## 3. The CHECK Constraint & Prohibited Expressions\n- **Purpose**: Defines conditions that every row must satisfy. A row is allowed if the condition evaluates to `TRUE` or `UNKNOWN` (`NULL`), and rejected only if it evaluates to `FALSE`.\n- **Strict Prohibitions in Oracle**:\n  - **No Subqueries**: Cannot query tables (`subquery not allowed here`).\n  - **No Non-Deterministic / Dynamic Functions**: Cannot reference `SYSDATE`, `CURRENT_DATE`, `SYSTIMESTAMP`, `USER`, `UID`, or `USERENV`.\n    - Violation raises: `date or system variable wrongly specified in CHECK constraint`.\n  - **No Pseudocolumns**: Cannot use `ROWNUM`, `ROWID`, `CURRVAL`, or `NEXTVAL`.\n  - **Single Table Scope**: Can only evaluate columns within the same row of the table where the constraint is defined.\n\n## 4. FOREIGN KEY & Referential Integrity Rules\n- **Purpose**: Links a column in a child table to a `PRIMARY KEY` or `UNIQUE` key column in a parent table.\n- **Child Insert/Update Rule (The Two Legal States)**:\n  - **State 1 (Match Existing Parent Key)**: If a non-null value is inserted or updated, it must already exist in the referenced parent primary/unique key. Inserting an unlisted value (e.g., adding `dept_id = 40` when only `10, 20, 30` exist in parent) raises:\n    `integrity constraint violated - parent key not found`.\n  - **State 2 (NULL Permitted by Default)**: Foreign key columns allow `NULL` values by default (indicating an unassigned or unlinked state, such as a newly hired employee without a department).\n  - **Mandatory Parent Requirement**: To prohibit `NULL` entries in child records, `NOT NULL` must be explicitly declared on the foreign key column (`REFERENCES dept(dept_id) NOT NULL`). Inserting `NULL` then raises: `cannot insert NULL into...`.\n- **Parent Deletion Behaviors**:\n  - **Default (No Action)**: Deletion is blocked if child records exist.\n    - Violation raises: `integrity constraint violated - child record found`.\n  - **`ON DELETE CASCADE`**: Deleting the parent row automatically deletes all matching child rows.\n  - **`ON DELETE SET NULL`**: Deleting the parent row sets the child foreign key column to `NULL` (requires child column to be nullable).\n\n## 5. Modifying Tables & Constraints (ALTER TABLE)\n- **Column Modifications**:\n  - `ADD`: Adds new columns (`ALTER TABLE emp ADD (city VARCHAR2(30));`).\n  - `MODIFY`: Changes column definition (`ALTER TABLE emp MODIFY (city VARCHAR2(50));`).\n    - **Width rule**: Can increase width anytime. Can only decrease width or change datatype if the column is entirely `NULL` across all rows.\n  - **Adding `NOT NULL`**: Because it is a column attribute, it requires `MODIFY` syntax:\n    `ALTER TABLE emp MODIFY (email NOT NULL);`\n  - `DROP COLUMN`: Removes a column permanently (`ALTER TABLE emp DROP COLUMN city;`).\n- **Constraint States & Bulk Loading**:\n  - **`DISABLE CONSTRAINT`**: Temporarily turns off constraint checking.\n    - *Why use it (Bulk Loading)?* When importing millions of rows (batch inserts/migrations), checking constraints row-by-row causes huge performance overhead. Disabling constraints speeds up ingestion and allows parent/child tables to load in any order.\n  - **`ENABLE CONSTRAINT`**: Re-enables the constraint and verifies all existing table data against the rule.\n- **Dropping Referenced Primary Keys**:\n  - Dropping a primary/unique key referenced by active child foreign keys fails with:\n    `this unique/primary key is referenced by some foreign keys`.\n  - Adding **`CASCADE`** (`ALTER TABLE dept DROP PRIMARY KEY CASCADE;`) forces Oracle to drop the primary key and simultaneously drop all dependent child foreign keys.\n\n## 6. Dropping Tables & The Oracle Recycle Bin (DROP TABLE)\n- **Recycle Bin Behavior**:\n  - `DROP TABLE table_name;`: Does not permanently delete data; moves the table to the Oracle Recycle Bin under an internal system name (`BIN$...`).\n  - **Restoring**: Can be restored at any time via:\n    `FLASHBACK TABLE table_name TO BEFORE DROP;`\n  - **Permanent Deletion (`PURGE`)**:\n    - Bypasses the Recycle Bin and immediately releases storage space:\n      `DROP TABLE table_name PURGE;`\n    - To empty the current user's Recycle Bin:\n      `PURGE RECYCLEBIN;`\n- **Dropping Referenced Parent Tables**:\n  - Dropping a table that is referenced by active foreign key constraints in other tables fails with:\n    `unique/primary keys in table referenced by foreign keys`.\n  - **Resolution**: Append **`CASCADE CONSTRAINTS`**:\n    `DROP TABLE table_name CASCADE CONSTRAINTS;`\n    This drops the parent table and automatically deletes all dependent foreign key constraints defined on child tables.\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: Character storage: VARCHAR2(size) vs CHAR(size) with blank padding\nSELECT 'ABC' AS var_val, LENGTH('ABC') AS var_len,\n       CAST('ABC' AS CHAR(10)) AS char_val, LENGTH(CAST('ABC' AS CHAR(10))) AS char_len\nFROM dual;",
          "output": "VAR_VAL  VAR_LEN  CHAR_VAL    CHAR_LEN\n-------  -------  ----------  --------\nABC            3  ABC               10\nNote: CHAR(10) pads trailing spaces up to 10 characters."
        },
        {
          "sql": "-- Standard: NUMBER(p, s): Excess fractional digits are automatically rounded to scale (s)\nCREATE TABLE num_demo (amount NUMBER(5, 2));\nINSERT INTO num_demo VALUES (123.456);\nSELECT * FROM num_demo;",
          "output": "Table created.\n1 row created.\n\n    AMOUNT\n----------\n    123.46  (Rounded from 123.456 to 2 decimal places)"
        },
        {
          "sql": "-- Exam Trap: Integer digits exceed (p - s) places; raises error\nINSERT INTO num_demo VALUES (1234.5);\n-- Error: value larger than specified precision allowed for this column",
          "output": "Error: value larger than specified precision allowed for this column\nCause: NUMBER(5, 2) allows max 5 - 2 = 3 integer digits, but 1234 has 4 integer digits."
        }
      ],
      "2": [
        {
          "sql": "-- Standard: PRIMARY KEY and composite key defined at table level (out-of-line)\nCREATE TABLE project_members (\n  project_id  NUMBER(6),\n  employee_id NUMBER(6),\n  role_desc   VARCHAR2(30) NOT NULL,\n  CONSTRAINT pk_proj_member PRIMARY KEY (project_id, employee_id)\n);",
          "output": "Table created.\nNote: Composite keys must be declared at the table level."
        },
        {
          "sql": "-- Exam Trap: Attempting inline PRIMARY KEY on multiple columns fails\nCREATE TABLE order_items (\n  order_id NUMBER PRIMARY KEY,\n  item_id  NUMBER PRIMARY KEY\n);\n-- Error: table can have only one primary key",
          "output": "Error: table can have only one primary key (ORA-02260)\nCause: A table can have only one PRIMARY KEY. Multi-column composite keys must be declared at the table level."
        },
        {
          "sql": "-- Core Rule: UNIQUE permits multiple rows to contain NULL without constraint violation\nCREATE TABLE vendor (\n  vendor_id NUMBER PRIMARY KEY,\n  tax_id    VARCHAR2(20) UNIQUE\n);\nINSERT INTO vendor VALUES (1, NULL);\nINSERT INTO vendor VALUES (2, NULL);  -- Succeeds!",
          "output": "Table created.\n1 row created.\n1 row created.\nNote: In Oracle, two NULLs are not equal, so UNIQUE allows multiple NULL entries."
        },
        {
          "sql": "-- Exam Trap: Duplicate primary key value raises error\nINSERT INTO vendor VALUES (1, 'TAX-999');\n-- Error: unique constraint violated",
          "output": "Error: unique constraint (HR.SYS_C001122) violated\nCause: vendor_id = 1 already exists in the table."
        }
      ],
      "3": [
        {
          "sql": "-- Standard: CHECK constraint validates row criteria (allows TRUE and NULL; rejects FALSE)\nCREATE TABLE staff (\n  staff_id NUMBER PRIMARY KEY,\n  salary   NUMBER CHECK (salary > 0)\n);",
          "output": "Table created."
        },
        {
          "sql": "-- Exam Trap: Subqueries are strictly prohibited in CHECK constraints (raises error)\nALTER TABLE staff ADD CONSTRAINT chk_subq CHECK (salary > (SELECT AVG(salary) FROM employees));\n-- Error: subquery not allowed here",
          "output": "Error: subquery not allowed here\nCause: CHECK constraints can only reference columns within the same row of the current table."
        },
        {
          "sql": "-- Exam Trap: Non-deterministic/system functions like SYSDATE are prohibited in CHECK constraints (raises error)\nALTER TABLE staff ADD CONSTRAINT chk_dt CHECK (hire_date <= SYSDATE);\n-- Error: date or system variable wrongly specified in CHECK constraint",
          "output": "Error: date or system variable wrongly specified in CHECK constraint\nCause: SYSDATE changes continuously, violating the deterministic rule for CHECK constraints."
        }
      ],
      "4": [
        {
          "sql": "-- Exam Trap: Inserting child record without corresponding parent key raises error\nINSERT INTO employees (employee_id, last_name, department_id)\nVALUES (999, 'Test', 9999);\n-- Error: integrity constraint violated - parent key not found",
          "output": "Error: integrity constraint (HR.EMP_DEPT_FK) violated - parent key not found\nCause: department_id = 9999 does not exist in the parent DEPARTMENTS table."
        },
        {
          "sql": "-- Exam Trap: Deleting parent row when active child records exist raises error (default restrict)\nDELETE FROM departments WHERE department_id = 10;\n-- Error: integrity constraint violated - child record found",
          "output": "Error: integrity constraint (HR.EMP_DEPT_FK) violated - child record found\nCause: Employees currently exist assigned to Department 10."
        },
        {
          "sql": "-- Feature: ON DELETE CASCADE automatically removes child records when parent is deleted\nCREATE TABLE order_items (\n  item_id  NUMBER PRIMARY KEY,\n  order_id NUMBER REFERENCES orders(order_id) ON DELETE CASCADE\n);",
          "output": "Table created.\nNote: Deleting an order automatically purges all corresponding order items."
        }
      ],
      "5": [
        {
          "sql": "-- Standard: Adding new columns and modifying existing column widths using ALTER TABLE\nALTER TABLE departments ADD (status VARCHAR2(10));\nALTER TABLE departments MODIFY (status VARCHAR2(25));",
          "output": "Table altered.\nTable altered."
        },
        {
          "sql": "-- Syntax Rule: Adding NOT NULL requires MODIFY clause (NOT NULL is a column-level attribute)\nALTER TABLE departments MODIFY (status NOT NULL);",
          "output": "Table altered."
        },
        {
          "sql": "-- Architecture: Disabling constraints speeds up bulk data loading; ENABLE verifies integrity afterward\nALTER TABLE employees DISABLE CONSTRAINT emp_dept_fk;\n-- (Perform high-speed batch data ingestion here)\nALTER TABLE employees ENABLE CONSTRAINT emp_dept_fk;",
          "output": "Table altered.\nTable altered."
        },
        {
          "sql": "-- Exam Trap: Dropping referenced primary key fails unless CASCADE is specified\nALTER TABLE departments DROP PRIMARY KEY CASCADE;",
          "output": "Table altered.\nNote: CASCADE drops the primary key and simultaneously drops all dependent foreign keys in child tables."
        }
      ],
      "6": [
        {
          "sql": "-- Standard: DROP TABLE moves table to the Oracle Recycle Bin (prefixed with BIN$...)\nDROP TABLE audit_temp;\nSELECT object_name, original_name, type FROM user_recyclebin;",
          "output": "Table dropped.\n\nOBJECT_NAME                    ORIGINAL_NAME  TYPE \n-----------------------------  -------------  -----\nBIN$d9sF3k+8Tg==$0            AUDIT_TEMP     TABLE"
        },
        {
          "sql": "-- Feature: Restoring accidentally dropped table from Recycle Bin\nFLASHBACK TABLE audit_temp TO BEFORE DROP;",
          "output": "Flashback complete."
        },
        {
          "sql": "-- Exam Trap: Dropping parent table referenced by child FKs requires CASCADE CONSTRAINTS; PURGE bypasses bin\nDROP TABLE departments CASCADE CONSTRAINTS PURGE;",
          "output": "Table dropped.\nNote: CASCADE CONSTRAINTS drops foreign key dependencies; PURGE permanently releases disk space."
        }
      ]
    }
  },
  {
    "id": "views_and_other_objects",
    "title": "14. Views & Schema Objects",
    "folder": "views_and_other_objects",
    "track": "SQL",
    "content": "# Views and Other Database Objects - Notes\n\n## 1. Simple vs. Complex Views & DML Restrictions\n- **Definition of View**: A virtual or logical table based on an underlying `SELECT` query. It does not store physical data blocks; data is queried dynamically from underlying base tables.\n- **Classification**:\n  | Feature | Simple View | Complex View |\n  | :--- | :--- | :--- |\n  | **Base Tables** | Exactly 1 table | 1 or more tables (joins) |\n  | **Group Functions** | None | Contains `SUM`, `AVG`, `MAX`, `MIN`, `COUNT`, etc. |\n  | **`GROUP BY` / `DISTINCT`** | None | Allowed |\n  | **DML Operations** | Permitted (directly modifies base table) | Heavily restricted or forbidden |\n- **Strict DML Prohibition**:\n  - DML (`INSERT`, `UPDATE`, `DELETE`) is **strictly forbidden** on views containing:\n    1. Group functions\n    2. `GROUP BY` clause\n    3. `DISTINCT` keyword\n  - Violation error:\n    `data manipulation operation not legal on this view`.\n\n## 2. View Integrity Clauses (WITH READ ONLY & WITH CHECK OPTION)\n- **`WITH READ ONLY`**:\n  - Enforces strict read-only access.\n  - Any attempt to run `INSERT`, `UPDATE`, or `DELETE` through the view fails with:\n    `cannot perform a DML operation on a read-only view`.\n- **`WITH CHECK OPTION`**:\n  - Permits DML but ensures that all inserted or modified rows **satisfy the view's WHERE clause condition**.\n  - Prevents rows from falling outside the scope of the view after an update/insert.\n  - Attempting to insert or update a row that violates the view's `WHERE` clause fails with:\n    `view WITH CHECK OPTION where-clause violation`.\n\n## 3. Database Sequences\n- **Purpose**: Independent database object used to automatically generate unique integer numbers (typically surrogate primary keys).\n- **Key Parameters**:\n  - `START WITH <n>`: Initial value to generate.\n  - `INCREMENT BY <n>`: Step interval.\n  - `CACHE <n>` vs. `NOCACHE`: Pre-loads `<n>` values in memory for high-speed retrieval. Default is 20.\n  - `NOCYCLE` vs. `CYCLE`: Halts at `MAXVALUE` (default, throws error) vs. wraps around to `MINVALUE`.\n- **Pseudocolumns**:\n  - `NEXTVAL`: Advances the sequence and returns the next value.\n  - `CURRVAL`: Returns the current value generated by `NEXTVAL` in the **active session**.\n- **The Session Initialization Trap**:\n  - In a new session, referencing `CURRVAL` before invoking `NEXTVAL` at least once raises:\n    `sequence CURRVAL is not yet defined in this session`.\n- **Why Gaps Occur (Sequences are not contiguous)**:\n  - Sequences guarantee uniqueness, never gap-free consecutive numbers.\n  - Common gap causes:\n    1. **Rollback**: Fetching `NEXTVAL` and rolling back does not return the number to the sequence.\n    2. **Database Restart / Crash**: Unused sequence numbers cached in memory (`CACHE`) are lost.\n    3. **Multiple Tables**: Using the same sequence across different tables.\n\n## 4. Database Indexes & Index Suppression\n- **Purpose**: Schema objects that speed up data retrieval by providing direct pointers to row locations (ROWID), reducing disk I/O.\n- **Index Types**:\n  - **B-Tree Index (Default)**:\n    - Ideal for **high-cardinality** columns (columns with many unique values, e.g., `employee_id`, `email`, `last_name`).\n    - Standard tree structure (Root, Branches, Leaves).\n  - **Bitmap Index**:\n    - Ideal for **low-cardinality** columns (columns with few distinct values, e.g., `gender`, `marital_status`, `status`).\n    - Great for read-heavy Data Warehouses; strictly avoided in OLTP because row updates lock the whole bitmap index segment.\n- **Index Suppression by Functions (Exam Trap)**:\n  - If a function or calculation is applied to an indexed column in the `WHERE` clause (e.g., `WHERE TO_CHAR(hire_date, 'YYYY') = '2020'` or `WHERE UPPER(col) = 'VAL'`), Oracle **cannot use the standard B-Tree index** and falls back to a **Full Table Scan (FTS)**.\n  - **Remedy**: Create a **Function-Based Index** matching the exact expression:\n    `CREATE INDEX idx_emp_hire_yr ON employees(TO_CHAR(hire_date, 'YYYY'));`\n\n## 5. Database Synonyms & Name Resolution Order\n- **Purpose**: An alias or alternate name for an underlying database object (table, view, sequence, procedure, package).\n  - Masks physical location and schema owner.\n  - Simplifies query statements by removing schema qualifiers (`hr.`).\n  - **Security Rule**: Synonyms do **not** grant permissions; privileges must still be explicitly granted on the underlying object.\n- **Types**:\n  - **Private Synonym**: Visible and accessible strictly within the creator's schema (`CREATE SYNONYM syn_name FOR schema.object;`).\n  - **Public Synonym**: Accessible to all database users (`CREATE PUBLIC SYNONYM syn_name FOR schema.object;`).\n- **Oracle Object Name Resolution Order**:\n  When an unqualified object name is queried (e.g., `SELECT * FROM table_name`), Oracle searches in this exact order:\n  1. **Local Object**: An object directly owned by the querying user in their schema.\n  2. **Private Synonym**: A private synonym defined in the user's schema.\n  3. **Public Synonym**: A database-wide public synonym.\n  4. If not resolved: `table or view does not exist`.\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: Simple view (1 table, no group functions, no GROUP BY) permits DML\nCREATE VIEW emp_v10 AS\nSELECT employee_id, first_name, salary, department_id\nFROM employees\nWHERE department_id = 10;\nUPDATE emp_v10 SET salary = salary + 100 WHERE employee_id = 200;",
          "output": "View created.\n1 row updated.\nNote: Simple view DML directly modifies the underlying EMPLOYEES base table."
        },
        {
          "sql": "-- Exam Trap: DML is strictly prohibited on views containing GROUP BY, aggregates, or DISTINCT (raises error)\nCREATE VIEW dept_sal_summary AS\nSELECT department_id, AVG(salary) AS avg_sal\nFROM employees\nGROUP BY department_id;\nDELETE FROM dept_sal_summary WHERE department_id = 10;\n-- Error: data manipulation operation not legal on this view",
          "output": "View created.\nError: data manipulation operation not legal on this view\nCause: Views containing GROUP BY or aggregate functions cannot undergo DML."
        }
      ],
      "2": [
        {
          "sql": "-- Feature: WITH READ ONLY blocks all DML through the view (raises error)\nCREATE VIEW v_secure_emp AS\nSELECT employee_id, last_name, salary FROM employees\nWITH READ ONLY;\nDELETE FROM v_secure_emp WHERE employee_id = 100;\n-- Error: cannot perform a DML operation on a read-only view",
          "output": "View created.\nError: cannot perform a DML operation on a read-only view\nCause: WITH READ ONLY prevents any INSERT, UPDATE, or DELETE through the view."
        },
        {
          "sql": "-- Exam Trap: WITH CHECK OPTION prevents DML from violating the view's WHERE clause (raises error)\nCREATE VIEW v_dept20 AS\nSELECT employee_id, last_name, department_id FROM employees WHERE department_id = 20\nWITH CHECK OPTION;\nUPDATE v_dept20 SET department_id = 30 WHERE employee_id = 201;\n-- Error: view WITH CHECK OPTION where-clause violation",
          "output": "View created.\nError: view WITH CHECK OPTION where-clause violation\nCause: Attempting to move the employee to Dept 30 would remove the row from the view's scope."
        }
      ],
      "3": [
        {
          "sql": "-- Standard: Sequences generate unique integers for surrogate primary keys\nCREATE SEQUENCE order_seq START WITH 1000 INCREMENT BY 1;\nSELECT order_seq.NEXTVAL, order_seq.CURRVAL FROM dual;",
          "output": "Sequence created.\n\n   NEXTVAL    CURRVAL\n----------  ---------\n      1000       1000"
        },
        {
          "sql": "-- Exam Trap: Referencing CURRVAL before NEXTVAL in a new session raises error\nSELECT order_seq.CURRVAL FROM dual;\n-- Error: sequence ORDER_SEQ.CURRVAL is not yet defined in this session",
          "output": "Error: sequence ORDER_SEQ.CURRVAL is not yet defined in this session\nCause: CURRVAL is session-specific and cannot be read until NEXTVAL is invoked in that session."
        },
        {
          "sql": "-- Architecture: Sequences guarantee uniqueness, NOT contiguous numbers (gaps occur on rollback)\nINSERT INTO orders (order_id) VALUES (order_seq.NEXTVAL);  -- Takes 1001\nROLLBACK;  -- 1001 is lost forever; next insert gets 1002!",
          "output": "1 row created.\nRollback complete.\nNote: Rolling back a transaction never rolls back a sequence generator."
        }
      ],
      "4": [
        {
          "sql": "-- Standard: B-Tree index speeds up equality and range lookups on high-cardinality columns\nCREATE INDEX idx_emp_lname ON employees(last_name);\nSELECT * FROM employees WHERE last_name = 'King';",
          "output": "Index created.\n(Oracle optimizer uses INDEX RANGE SCAN via ROWID instead of Full Table Scan)"
        },
        {
          "sql": "-- Exam Trap: Applying a function or calculation to an indexed column suppresses the B-Tree index\nSELECT * FROM employees WHERE UPPER(last_name) = 'KING';  -- Suppresses idx_emp_lname!",
          "output": "Note: B-Tree index is ignored; Oracle falls back to Full Table Scan (FTS)."
        },
        {
          "sql": "-- Remedy: Create a Function-Based Index matching the exact expression\nCREATE INDEX idx_emp_upper_lname ON employees(UPPER(last_name));\nSELECT * FROM employees WHERE UPPER(last_name) = 'KING';",
          "output": "Index created.\n(Oracle optimizer now successfully uses Function-Based Index SCAN)"
        }
      ],
      "5": [
        {
          "sql": "-- Standard: Synonyms provide aliases for objects to mask ownership and simplify SQL\nCREATE SYNONYM emp FOR hr.employees;\nSELECT employee_id, last_name FROM emp WHERE employee_id = 100;",
          "output": "Synonym created.\n\nEMPLOYEE_ID  LAST_NAME\n-----------  ---------\n        100  King     "
        },
        {
          "sql": "-- Architecture: 4-Step Name Resolution Order (Local Object -> Private Synonym -> Public Synonym -> Error)\nSELECT * FROM non_existent_table;\n-- Error: table or view does not exist",
          "output": "Error: table or view does not exist\nOrder: 1. User Schema Object -> 2. Private Synonym -> 3. Public Synonym -> 4. Error."
        }
      ]
    }
  },
  {
    "id": "advanced_sql",
    "title": "15. Advanced SQL (Window Functions)",
    "folder": "advanced_sql",
    "track": "SQL",
    "content": "# Advanced SQL & Analytic Functions - Notes\n\n## 1. Ranking Functions: ROW_NUMBER vs. RANK vs. DENSE_RANK\n- **Analytic Function Behavior**: Computes an aggregate, rank, or offset over a window of rows while **retaining every individual record in the result set** (unlike `GROUP BY` which collapses rows).\n- **Core Syntax**:\n  ```sql\n  RANK() OVER (ORDER BY salary DESC)\n  ```\n- **Comparison Table**:\n  | Function | Behavior on Ties | Subsequent Numbering (Gaps) | Example Output for (10k, 8k, 8k, 6k) |\n  | :--- | :--- | :--- | :--- |\n  | **`ROW_NUMBER()`**| Sequential (arbitrary on ties) | No duplicates, strictly no gaps | `1, 2, 3, 4` |\n  | **`RANK()`** | Same rank for identical values | **Skips ranks (Leaves gaps)** | `1, 2, 2, 4` |\n  | **`DENSE_RANK()`**| Same rank for identical values | **No skipping (No gaps)** | `1, 2, 2, 3` |\n- **Exam Classic (N-th Highest Value)**:\n  - When finding the N-th highest salary, **`DENSE_RANK()`** is standard because it handles ties without skipping rank numbers.\n\n## 2. PARTITION BY & The SQL Execution Order Filter Trap\n- **`PARTITION BY`**:\n  - Divides the window into independent subsets (e.g., department, job category).\n  - The function calculation resets to its starting value for each partition.\n  - Syntax: `DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC)`.\n- **The SQL Execution Order**:\n  1. `FROM`\n  2. `WHERE`\n  3. `GROUP BY`\n  4. `HAVING`\n  5. `SELECT` *(Analytic functions and column aliases are evaluated here)*\n  6. `ORDER BY`\n- **Why Window Functions Fail in WHERE**:\n  - Because `WHERE` executes (Step 2) before `SELECT` (Step 5), window functions and aliases do not exist yet when `WHERE` is filtering.\n  - Placing window functions directly in `WHERE` raises:\n    `window functions are not allowed here`.\n  - Using a `SELECT` alias in `WHERE` raises:\n    `\"ALIAS_NAME\": invalid identifier`.\n- **The Standard Solution (Inline View / Subquery)**:\n  - Evaluate the window function in an inner query `FROM (...)`, then filter against the assigned alias in the outer `WHERE` clause.\n\n## 3. Positional Navigation Functions: LEAD & LAG\n- **Purpose**: Access values from preceding (`LAG`) or succeeding (`LEAD`) rows within the same result set without self-joins.\n- **Syntax**:\n  ```sql\n  LAG(column, [offset], [default]) OVER ([PARTITION BY ...] ORDER BY ...)\n  LEAD(column, [offset], [default]) OVER ([PARTITION BY ...] ORDER BY ...)\n  ```\n- **Parameter Rules**:\n  - `offset` *(optional, default = 1)*: Number of rows forward or backward.\n  - `default` *(optional, default = NULL)*: Fallback value when offset reaches outside the partition/table boundary.\n  - Example: First row with `LAG(..., 1, 0)` returns `0`. Last row with `LEAD(..., 1)` returns `NULL`.\n- **Primary Use Cases**:\n  - Month-over-month comparisons (e.g., current month revenue vs. previous month revenue).\n  - Difference calculations between consecutive records.\n\n## 4. Aggregate Window Functions & Framing (Grand vs. Running Totals)\n- **Concept**: Turning standard aggregates (`SUM`, `AVG`, `COUNT`, `MIN`, `MAX`) into analytic window functions using `OVER (...)` (they are not limited to ranking functions).\n- **Default Framing Rules**:\n  - **`OVER ()` (No ORDER BY clause)**:\n    - Default Window Frame: `RANGE BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`.\n    - Computes the **Grand Total** across the entire table.\n    - Every row shows its individual value alongside the identical overall sum.\n  - **`OVER (PARTITION BY ...)` (Group Total Without Collapsing Rows)**:\n    - Computes the aggregate per partition/group (e.g., `SUM(salary) OVER (PARTITION BY dept_id)`), keeping every individual row.\n  - **`OVER (ORDER BY ...)`**:\n    - Default Window Frame: `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`.\n    - Automatically computes a **Cumulative Running Total** from the first row up to the current row (or per partition with `OVER (PARTITION BY ... ORDER BY ...)`).\n- **Combining with Math & Single-Row Functions (`ROUND`, `% Share`)**:\n  - Window functions can be used directly inside arithmetic and scalar functions like `ROUND((amount / SUM(amount) OVER (PARTITION BY dept_id)) * 100, 2)`.\n  - **Sibling Alias Rule**: You cannot reference a column alias defined in the same `SELECT` list inside another `SELECT` expression (repeat the `OVER (...)` expression instead).\n- **Example Comparison (Row 2 of salaries 1000, 2000, 3000)**:\n  - `SUM(salary) OVER ()` → `6000` (Grand total).\n  - `SUM(salary) OVER (PARTITION BY dept_id)` → Department total for that row's `dept_id`.\n  - `SUM(salary) OVER (ORDER BY salary)` → `3000` (Running total: 1000 + 2000).\n",
    "examples": {
      "1": [
        {
          "sql": "-- Core Comparison: ROW_NUMBER vs RANK vs DENSE_RANK on identical salaries\n-- Test data: King (24k), Kochhar (17k), De Haan (17k), Russell (14k)\nSELECT last_name, salary,\n       ROW_NUMBER() OVER (ORDER BY salary DESC) AS row_num,\n       RANK()       OVER (ORDER BY salary DESC) AS rnk,\n       DENSE_RANK() OVER (ORDER BY salary DESC) AS dense_rnk\nFROM employees\nWHERE employee_id IN (100, 101, 102, 145);",
          "output": "LAST_NAME      SALARY  ROW_NUM  RNK  DENSE_RNK\n------------  -------  -------  ---  ---------\nKing            24000        1    1          1\nKochhar         17000        2    2          2  (Tie)\nDe Haan         17000        3    2          2  (Tie)\nRussell         14000        4    4          3  (RANK skips 3; DENSE_RANK does not)"
        },
        {
          "sql": "-- Exam Classic: Finding the N-th highest salary requires DENSE_RANK to handle ties properly\nSELECT salary FROM (\n  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk\n  FROM employees\n) WHERE rnk = 2 AND ROWNUM = 1;",
          "output": "    SALARY\n----------\n     17000\nNote: 2nd highest distinct salary is 17000 (even though 2 employees share it)."
        },
        {
          "sql": "-- Feature: ROW_NUMBER strictly generates sequential integers without ties or gaps\nSELECT employee_id, salary,\n       ROW_NUMBER() OVER (ORDER BY salary DESC) AS seq_id\nFROM employees\nWHERE department_id = 90;",
          "output": "EMPLOYEE_ID  SALARY  SEQ_ID\n-----------  ------  ------\n        100   24000       1\n        101   17000       2\n        102   17000       3"
        }
      ],
      "2": [
        {
          "sql": "-- Standard: PARTITION BY divides window into independent subsets; rank resets per group\nSELECT department_id, last_name, salary,\n       DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS dept_rank\nFROM employees\nWHERE department_id IN (10, 20, 90)\nORDER BY department_id, dept_rank;",
          "output": "DEPARTMENT_ID  LAST_NAME  SALARY  DEPT_RANK\n-------------  ---------  ------  ---------\n           10  Whalen       4400          1\n           20  Hartstein   13000          1\n           20  Fay          6000          2\n           90  King        24000          1\n           90  Kochhar     17000          2\n           90  De Haan     17000          2"
        },
        {
          "sql": "-- Exam Trap: Analytic functions directly inside WHERE clause raise Error (WHERE runs before SELECT!)\nSELECT last_name, salary\nFROM employees\nWHERE DENSE_RANK() OVER (ORDER BY salary DESC) = 1;\n-- Error: window functions are not allowed here",
          "output": "Error: window functions are not allowed here\nCause: Execution order is FROM -> WHERE -> GROUP BY -> HAVING -> SELECT (Analytics evaluated in SELECT)."
        },
        {
          "sql": "-- Solution: Wrap analytic calculation inside an Inline View and filter in the outer WHERE clause\nSELECT last_name, salary, dept_rank\nFROM (\n  SELECT last_name, salary,\n         DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS dept_rank\n  FROM employees\n  WHERE department_id = 90\n)\nWHERE dept_rank = 1;",
          "output": "LAST_NAME  SALARY  DEPT_RANK\n---------  ------  ---------\nKing        24000          1"
        }
      ],
      "3": [
        {
          "sql": "-- Standard: LAG retrieves preceding row value; LEAD retrieves succeeding row value (default offset = 1)\nSELECT employee_id, salary,\n       LAG(salary, 1)  OVER (ORDER BY salary) AS prev_sal,\n       LEAD(salary, 1) OVER (ORDER BY salary) AS next_sal\nFROM employees\nWHERE department_id = 90\nORDER BY salary;",
          "output": "EMPLOYEE_ID  SALARY  PREV_SAL  NEXT_SAL\n-----------  ------  --------  --------\n        101   17000    <NULL>     17000\n        102   17000     17000     24000\n        100   24000     17000    <NULL>"
        },
        {
          "sql": "-- Feature: Custom offset and default fallback value when reaching table/partition boundaries\nSELECT employee_id, salary,\n       LAG(salary, 1, 0) OVER (ORDER BY salary) AS safe_prev_sal\nFROM employees\nWHERE department_id = 90\nORDER BY salary;",
          "output": "EMPLOYEE_ID  SALARY  SAFE_PREV_SAL\n-----------  ------  -------------\n        101   17000              0  (Fallback 0 instead of NULL)\n        102   17000          17000\n        100   24000          17000"
        },
        {
          "sql": "-- Practical Pattern: Calculating difference between current row and preceding row\nSELECT employee_id, salary,\n       salary - LAG(salary, 1, salary) OVER (ORDER BY salary) AS sal_step\nFROM employees\nWHERE department_id = 90\nORDER BY salary;",
          "output": "EMPLOYEE_ID  SALARY  SAL_STEP\n-----------  ------  --------\n        101   17000         0\n        102   17000         0\n        100   24000      7000"
        }
      ],
      "4": [
        {
          "sql": "-- Core Comparison: OVER () computes Grand Total; OVER (ORDER BY ...) computes Cumulative Running Total\nSELECT last_name, salary,\n       SUM(salary) OVER () AS grand_total,\n       SUM(salary) OVER (ORDER BY salary) AS running_total\nFROM employees\nWHERE department_id = 90\nORDER BY salary;",
          "output": "LAST_NAME  SALARY  GRAND_TOTAL  RUNNING_TOTAL\n---------  ------  -----------  -------------\nKochhar     17000        58000          34000  (17k + 17k tie computed together)\nDe Haan     17000        58000          34000\nKing        24000        58000          58000  (34k + 24k = 58k)"
        },
        {
          "sql": "-- Practical Pattern: Computing an employee's percentage contribution to the grand total\nSELECT last_name, salary,\n       ROUND((salary / SUM(salary) OVER ()) * 100, 2) AS pct_of_dept\nFROM employees\nWHERE department_id = 90\nORDER BY salary DESC;",
          "output": "LAST_NAME  SALARY  PCT_OF_DEPT\n---------  ------  -----------\nSteven      24000        41.38\nNeena       17000        29.31\nLex         17000        29.31"
        },
        {
          "sql": "-- Partition Running Total: Running total that restarts at each department partition\nSELECT department_id, last_name, salary,\n       SUM(salary) OVER (PARTITION BY department_id ORDER BY salary) AS dept_running_total\nFROM employees\nWHERE department_id IN (10, 20)\nORDER BY department_id, salary;",
          "output": "DEPARTMENT_ID  LAST_NAME  SALARY  DEPT_RUNNING_TOTAL\n-------------  ---------  ------  ------------------\n           10  Whalen       4400                4400\n           20  Fay          6000                6000\n           20  Hartstein   13000               19000"
        }
      ]
    }
  },
  {
    "id": "plsql_blocks_architecture",
    "title": "1. PL/SQL Architecture & Blocks",
    "folder": "plsql_blocks_architecture",
    "track": "PLSQL",
    "content": "# PL/SQL Architecture & Block Structure - Notes\n\n## 1. PL/SQL vs. SQL Engines & Context Switching\n- **What is PL/SQL?**: Oracle's **Procedural Language** extension to SQL. Plainly, SQL asks *what* data you want, while PL/SQL adds programming logic around SQL—variables, `IF/ELSE` branching, loops, functions, and error handling.\n- **How the Two Engines Work Together**:\n  - **PL/SQL Engine**: Runs programming logic (`IF`, loops, `:=` variable assignments, exception handling).\n  - **SQL Engine**: Executes database statements (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, `MERGE`).\n- **Context Switching (The Performance Trap)**:\n  - Every time a PL/SQL block hits a SQL statement, the PL/SQL engine pauses, hands that SQL query over to the SQL engine, waits for it to finish, and gets the result back. That handoff is called a **Context Switch**.\n  - **Example Trap**: Putting an `UPDATE` inside a 10,000-row loop forces **10,000 separate trips** between engines—very slow! Using one bulk SQL statement or `BULK COLLECT`/`FORALL` drops it to **1 trip**.\n- **SQL vs. PL/SQL Quick Comparison**:\n  | Feature | SQL | PL/SQL |\n  | :--- | :--- | :--- |\n  | **Style** | Tells Oracle *what* result you want | Tells Oracle *how* step-by-step (variables, loops, `IF`) |\n  | **Execution** | Runs one query at a time | Sends an entire block to the DB in one call |\n  | **Logic & Error Catching** | No loops or `TRY/CATCH` | Full `IF`, loops, and `EXCEPTION` handlers |\n  | **Direct DDL / DCL** | Allowed (`CREATE`, `TRUNCATE`, `GRANT`) | **Not allowed directly** (must wrap in `EXECUTE IMMEDIATE`) |\n\n## 2. Anonymous Block Structure (DECLARE, BEGIN, EXCEPTION, END)\n- **What is an Anonymous Block?**: An unnamed, one-time PL/SQL script that you run right away (not saved inside the database).\n- **Block Sections**:\n  ```sql\n  DECLARE          -- Optional: create variables, constants, cursors, custom exceptions\n    v_message VARCHAR2(50) := 'Hello PL/SQL';\n  BEGIN            -- Mandatory: main code that actually executes\n    DBMS_OUTPUT.PUT_LINE(v_message);\n  EXCEPTION        -- Optional: catches runtime errors so the block doesn't crash\n    WHEN OTHERS THEN\n      DBMS_OUTPUT.PUT_LINE(SQLERRM);\n  END;             -- Mandatory: ends the block\n  /                -- Tells SQL*Plus / SQL Developer to compile and run the block\n  ```\n- **Section Rules**:\n  - Only `BEGIN ... END;` is **mandatory**; `DECLARE` and `EXCEPTION` are **optional**.\n  - **Empty Block Trap**: You must put **at least one executable statement** inside `BEGIN ... END;`. Leaving `BEGIN END;` empty fails compilation with:\n    `PLS-00103: Encountered the symbol \"END\" when expecting one of the following...`.\n  - **Fix (`NULL;`)**: Write `BEGIN NULL; END;` when you intentionally want a placeholder that does nothing.\n- **Anonymous Blocks vs. Named Subprograms**:\n  - **Anonymous Blocks**: No name, not stored in the database, re-compiled from scratch every time you run them.\n  - **Named Subprograms** *(Procedures, Functions, Packages, Triggers)*: Saved and compiled once inside the database so any session/app can call them by name anytime.\n\n## 3. Basic Syntax Rules, Assignment (:=) & Terminators\n- **Assignment (`:=`) vs. Comparison (`=`) Trap**:\n  - To store a value in a variable, always use **`:=`** (`v_bonus := 500;`).\n  - To compare two values in a condition, use **`=`** (`IF v_bonus = 500 THEN`).\n  - Mistakenly writing `v_bonus = 500;` to assign a value fails compilation with `PLS-00103`.\n- **Semicolon (`;`) vs. Forward Slash (`/`)**:\n  - Every individual statement inside the block (each variable line in `DECLARE`, statements in `BEGIN`, and `END;`) ends with **`;`**.\n  - In SQL*Plus / SQL Developer, `;` after `END;` only closes the block text—you must put **`/`** on a new line to actually run the block.\n- **Variable Naming Rules (Identifiers) & Comments**:\n  - Names must start with a letter (max 30 chars before Oracle 12.2, 128 chars in 12.2+/19c) and are case-insensitive (`v_sal` = `V_SAL`) unless wrapped in double quotes (`\"MyVar\"`).\n  - Comments: `-- single-line comment` and `/* multi-line comment */`.\n- **Handling Apostrophes in Strings (`q'[...]'`)**:\n  - Strings use single quotes `'...'`. An apostrophe inside text (like `Oracle's`) breaks the string (`ORA-01756: quoted string not properly terminated`) unless you either double it (`'Oracle''s'`) or use the **`q` quote operator** (`q'[Oracle's]'`).\n\n## 4. Nested Blocks, Variable Scope & Block Labels\n- **Nested Blocks**: You can place a complete inner `DECLARE ... BEGIN ... EXCEPTION ... END;` block inside the `BEGIN` or `EXCEPTION` section of an outer block.\n- **Who Can See Whose Variables (Scope)**:\n  - **Outer → Inner (Allowed)**: Any variable declared in the outer block can be used inside nested inner blocks.\n  - **Inner → Outer (Forbidden)**: Variables declared inside an inner block **exist only while that inner block runs** and are destroyed at its `END;`. Trying to read an inner variable from the outer block fails compilation with:\n    `PLS-00201: identifier '...' must be declared`.\n- **Same-Name Shadowing & Block Labels (`<<label>>`)**:\n  - If an inner block declares a variable with the **exact same name** (`v_bonus`) as an outer block variable, the inner variable temporarily **hides (shadows)** the outer one while inside the inner block.\n  - To still read the outer block's hidden variable from inside the inner block, put a label like `<<outer_blk>>` right before the outer `DECLARE` and access it as `outer_blk.v_bonus`.\n- **Declaration Order Trap**: Always declare a variable *before* another variable tries to use it (e.g., `v_a NUMBER := v_b; v_b NUMBER := 5;` fails compilation because `v_b` isn't created yet).\n\n## 5. Printing Output, Bind Variables & User Input (&var)\n- **Printing Output (`DBMS_OUTPUT.PUT_LINE`)**:\n  - Built-in package procedure that prints text lines from PL/SQL.\n  - **Silent Output Trap**: Nothing appears on screen unless you enable `SET SERVEROUTPUT ON;` first in SQL*Plus / SQL Developer.\n  - **`PUT` vs. `PUT_LINE`**: `PUT` prints text on the *same line* without a newline and won't flush until `PUT_LINE` or `NEW_LINE` is called.\n  - **`BOOLEAN` Print Trap**: `PUT_LINE` can print text, numbers, and dates, **but PL/SQL cannot directly convert `BOOLEAN` (`TRUE`/`FALSE`) into text**. Calling `DBMS_OUTPUT.PUT_LINE(v_flag)` fails with:\n    `PLS-00306: wrong number or types of arguments in call to 'PUT_LINE'` (use an `IF` or `CASE` to print `'TRUE'`/`'FALSE'`).\n- **Bind (Host) Variables (`VARIABLE` & `:var`)**:\n  - Variables created **outside** PL/SQL (in SQL*Plus / SQL Developer) so you can hold values across multiple blocks or print results after a block ends.\n  - **How to use**: Declare outside with `VARIABLE g_total NUMBER;`, access inside PL/SQL with a colon (`:g_total := 100;`), and display outside with `PRINT g_total;`.\n- **Substitution Variables (`&var`) — Taking User Input**:\n  - Used when you want the tool (SQL*Plus / SQL Developer) to **ask/prompt the user to enter a value at runtime** before running the block.\n  - **How it works**: Before sending your code to the Oracle compiler, the client swaps `&input_name` with whatever the user typed! (`&var` asks every time; `&&var` asks once and remembers the value for the session.)\n  - **The Missing-Quotes Trap on Text Inputs**:\n    - For **numbers**, write `v_id NUMBER := &enter_emp_id;` → if user types `100`, code becomes `v_id NUMBER := 100;` (works!).\n    - For **strings/dates**, you **MUST wrap `'&var'` in single quotes**: `v_name VARCHAR2(30) := '&enter_name';`.\n    - Why? If you omit quotes (`v_name VARCHAR2(30) := &enter_name;`) and user types `Steven`, Oracle compiles `v_name VARCHAR2(30) := Steven;`—treating `Steven` as a missing variable name and crashing with `PLS-00201: identifier 'STEVEN' must be declared`!\n\n## 6. Legal vs. Illegal SQL Inside Static PL/SQL & EXECUTE IMMEDIATE\n- **What Runs Directly in Normal (Static) PL/SQL**:\n  - Single-row queries **with `INTO`**: `SELECT salary INTO v_sal FROM employees WHERE employee_id = 100;`\n  - DML statements: `INSERT`, `UPDATE`, `DELETE`, `MERGE`.\n  - Transaction Control (TCL): `COMMIT`, `ROLLBACK`, `SAVEPOINT`.\n- **What FAILS If Written Directly in Normal PL/SQL**:\n  1. **Plain `SELECT` without `INTO`**: Writing `SELECT salary FROM employees;` directly inside `BEGIN ... END;` fails compilation with:\n     `PLS-00428: an INTO clause is expected in this SELECT statement` (Oracle needs to know which variable gets the column values).\n  2. **Direct DDL (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`) & DCL (`GRANT`, `REVOKE`)**:\n     - Writing `TRUNCATE TABLE temp_audit;` directly fails compilation with:\n       `PLS-00103: Encountered the symbol \"TRUNCATE\" when expecting one of the following...`.\n     - **Why**: Normal PL/SQL checks all table and column names before running; commands that create, drop, or alter tables must run dynamically at runtime instead.\n- **How to Run DDL / Dynamic SQL (`EXECUTE IMMEDIATE`)**:\n  - Wrap the SQL command as a text string: `EXECUTE IMMEDIATE 'TRUNCATE TABLE temp_audit';`.\n  - Passing values dynamically uses bind placeholders (`:1`) + `USING`: `EXECUTE IMMEDIATE 'SELECT salary FROM employees WHERE employee_id = :1' INTO v_sal USING v_id;`.\n  - **Semicolon Trap**: Never put `;` inside the SQL text string (`'TRUNCATE TABLE t;'` raises `ORA-00911: invalid character`). Only dynamic PL/SQL blocks (`'BEGIN my_proc; END;'`) keep `;` inside the quotes.\n  - **Table/Column Bind Trap**: `:1` in `USING` only works for **data values** (`WHERE id = :1`), never table or column names (`ORA-00903: invalid table name`).\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: Single PL/SQL block minimizes network round-trips; SQL runs inside SQL engine\nDECLARE\n  v_emp_count NUMBER;\nBEGIN\n  -- Causes 1 context switch from PL/SQL engine to SQL engine\n  SELECT COUNT(*) INTO v_emp_count FROM employees;\n  DBMS_OUTPUT.PUT_LINE('Total Employees: ' || v_emp_count);\nEND;\n/",
          "output": "Total Employees: 107\n\nPL/SQL procedure successfully completed."
        },
        {
          "sql": "-- Performance Contrast: Context switching inside a loop (slow) vs single SQL UPDATE (fast)\nBEGIN\n  FOR r IN (SELECT employee_id FROM employees WHERE department_id = 60) LOOP\n    -- Each iteration triggers a separate PL/SQL -> SQL context switch\n    UPDATE employees SET salary = salary * 1.05 WHERE employee_id = r.employee_id;\n  END LOOP;\nEND;\n/",
          "output": "PL/SQL procedure successfully completed.\nNote: 5 separate SQL context switches occurred instead of 1 set-based SQL UPDATE."
        }
      ],
      "2": [
        {
          "sql": "-- Standard: Full anonymous block with DECLARE, BEGIN, EXCEPTION, and END;\nDECLARE\n  v_sal NUMBER := 5000;\n  v_pct NUMBER := 0;\n  v_res NUMBER;\nBEGIN\n  v_res := v_sal / v_pct;\nEXCEPTION\n  WHEN ZERO_DIVIDE THEN\n    DBMS_OUTPUT.PUT_LINE('Cannot divide salary by zero!');\nEND;\n/",
          "output": "Cannot divide salary by zero!\n\nPL/SQL procedure successfully completed."
        },
        {
          "sql": "-- Minimal Valid Block: DECLARE and EXCEPTION are optional, but BEGIN needs >= 1 statement\nBEGIN\n  NULL; -- Explicit no-op placeholder makes the block valid\nEND;\n/",
          "output": "PL/SQL procedure successfully completed."
        },
        {
          "sql": "-- Exam Trap: Empty BEGIN ... END; block fails compilation\nBEGIN\nEND;\n/",
          "output": "PLS-00103: Encountered the symbol \"END\" when expecting one of the following:\n( begin case declare exit for goto if loop mod null pragma raise return select update while with..."
        }
      ],
      "3": [
        {
          "sql": "-- Standard: Assignment uses ':=' while comparison uses '='; quote operator handles apostrophes\nDECLARE\n  v_dept VARCHAR2(30);\n  v_note VARCHAR2(50);\nBEGIN\n  v_dept := 'IT';\n  v_note := q'[Oracle's PL/SQL engine!]';\n  IF v_dept = 'IT' THEN\n    DBMS_OUTPUT.PUT_LINE(v_note);\n  END IF;\nEND;\n/",
          "output": "Oracle's PL/SQL engine!\n\nPL/SQL procedure successfully completed."
        },
        {
          "sql": "-- Exam Trap: Using '=' instead of ':=' for variable assignment\nDECLARE\n  v_bonus NUMBER;\nBEGIN\n  v_bonus = 1000;\nEND;\n/",
          "output": "PLS-00103: Encountered the symbol \"=\" when expecting one of the following:\n:= . ( @ % ;"
        }
      ],
      "4": [
        {
          "sql": "-- Standard: <<outer_blk>> label resolves shadowed variable names inside nested blocks\n<<outer_blk>>\nDECLARE\n  v_bonus NUMBER := 500;\nBEGIN\n  DECLARE\n    v_bonus NUMBER := 1200; -- Shadows outer v_bonus\n  BEGIN\n    DBMS_OUTPUT.PUT_LINE('Inner bonus: ' || v_bonus);\n    DBMS_OUTPUT.PUT_LINE('Outer bonus: ' || outer_blk.v_bonus);\n  END;\n  -- v_bonus refers back to outer_blk's 500 here\n  DBMS_OUTPUT.PUT_LINE('Back in outer: ' || v_bonus);\nEND;\n/",
          "output": "Inner bonus: 1200\nOuter bonus: 500\nBack in outer: 500"
        },
        {
          "sql": "-- Exam Trap: Accessing an inner block's local variable from the outer block\nBEGIN\n  DECLARE\n    v_secret NUMBER := 42;\n  BEGIN\n    NULL;\n  END;\n  DBMS_OUTPUT.PUT_LINE(v_secret); -- Out of scope!\nEND;\n/",
          "output": "PLS-00201: identifier 'V_SECRET' must be declared"
        }
      ],
      "5": [
        {
          "sql": "-- Standard: Enable SERVEROUTPUT and use bind variables to pass output back to host client\nSET SERVEROUTPUT ON;\nVARIABLE g_tax NUMBER;\nBEGIN\n  :g_tax := 450;\n  DBMS_OUTPUT.PUT('Calculated tax: ');\n  DBMS_OUTPUT.PUT_LINE(:g_tax);\nEND;\n/\nPRINT g_tax;",
          "output": "Calculated tax: 450\n\n     G_TAX\n----------\n       450"
        },
        {
          "sql": "-- Taking User Input: Substitution variables (&var) prompt the user before the block runs\n-- Notice single quotes around '&enter_name' for text, no quotes needed for numeric &enter_id\nDECLARE\n  v_id   NUMBER := &enter_emp_id;       -- User enters: 100\n  v_name VARCHAR2(30) := '&enter_name'; -- User enters: King\nBEGIN\n  DBMS_OUTPUT.PUT_LINE('Entered ID: ' || v_id || ', Name: ' || v_name);\nEND;\n/",
          "output": "Enter value for enter_emp_id: 100\nEnter value for enter_name: King\nEntered ID: 100, Name: King"
        },
        {
          "sql": "-- Exam Trap 1: Forgetting single quotes around a text substitution variable ('&var')\nDECLARE\n  v_name VARCHAR2(30) := &enter_name; -- User types King -> becomes v_name := King;\nBEGIN\n  NULL;\nEND;\n/",
          "output": "PLS-00201: identifier 'KING' must be declared\nCause: Without quotes around '&enter_name', Oracle treats the typed text as an undeclared identifier."
        },
        {
          "sql": "-- Exam Trap 2: Passing a BOOLEAN variable directly to DBMS_OUTPUT.PUT_LINE\nDECLARE\n  v_is_valid BOOLEAN := TRUE;\nBEGIN\n  DBMS_OUTPUT.PUT_LINE(v_is_valid);\nEND;\n/",
          "output": "PLS-00306: wrong number or types of arguments in call to 'PUT_LINE'\nCause: BOOLEAN has no implicit string conversion in Oracle; use a CASE expression or IF statement."
        }
      ],
      "6": [
        {
          "sql": "-- Standard: SELECT ... INTO and DML/TCL run directly; DDL uses EXECUTE IMMEDIATE without trailing ';'\nBEGIN\n  DELETE FROM temp_log WHERE log_date < SYSDATE - 30;\n  COMMIT;\n  EXECUTE IMMEDIATE 'TRUNCATE TABLE staging_cache';\nEND;\n/",
          "output": "PL/SQL procedure successfully completed."
        },
        {
          "sql": "-- Exam Trap 1: Bare SELECT statement without an INTO clause inside PL/SQL\nBEGIN\n  SELECT first_name FROM employees WHERE employee_id = 100;\nEND;\n/",
          "output": "PLS-00428: an INTO clause is expected in this SELECT statement"
        },
        {
          "sql": "-- Exam Trap 2: Trailing ';' inside dynamic SQL string raises ORA-00911\nBEGIN\n  EXECUTE IMMEDIATE 'TRUNCATE TABLE temp_copy;';\nEND;\n/",
          "output": "ORA-00911: invalid character"
        }
      ]
    }
  },
  {
    "id": "plsql_variables_datatypes",
    "title": "2. Variables, Constants & Anchored Types",
    "folder": "plsql_variables_datatypes",
    "track": "PLSQL",
    "content": "# Variables, Constants & Anchored Datatypes - Notes\n\n## 1. Scalar Datatypes & PL/SQL vs. SQL Length Limits\n- **What is a Scalar Variable?**: A variable that holds **one single value** at a time (like one number, string, or date), rather than a whole row or list.\n- **Common Scalar Datatypes**:\n  - `VARCHAR2(size)`: Variable-length text string. **Length Limit Trap**: Can hold up to **32,767 bytes** inside PL/SQL variables, whereas a database table column normally caps at **4,000 bytes** (or 32,767 only if DBA enables `MAX_STRING_SIZE = EXTENDED`). Inserting a 5,000-byte PL/SQL `VARCHAR2` into a `VARCHAR2(4000)` column fails with `ORA-01461` or `ORA-12899`.\n  - `CHAR(size)`: Fixed-length text string padded with trailing spaces (max **32,767 bytes** in PL/SQL vs **2,000 bytes** in SQL table columns). An uninitialized `CHAR` starts as `NULL`, *not* spaces.\n  - `NUMBER(p, s)`: Exact numeric where `p` = total digits allowed (1–38) and `s` = digits after the decimal point.\n    - **How `NUMBER(5, 2)` works**: Allows up to **3** integer digits (`5 - 2 = 3`, max `999.99`) and **2** decimal digits. Extra decimal digits (`12.349` → `12.35`) round silently, while too many integer digits (`1234.56`) crash with `ORA-06502: PL/SQL: numeric or value error: number precision too large`.\n  - `DATE` & `TIMESTAMP`: `DATE` stores year/month/day + hours/minutes/seconds; `TIMESTAMP` adds fractional seconds.\n\n## 2. PLS_INTEGER vs. NUMBER & BINARY_INTEGER\n- **`PLS_INTEGER`**:\n  - Fast whole-number integer datatype storing values from **`-2,147,483,648` to `+2,147,483,647`**.\n  - **Why Use It Over `NUMBER`?**: `PLS_INTEGER` uses your CPU's built-in hardware integer math instead of Oracle's decimal math library (`NUMBER`), making loop counters and heavy integer calculations noticeably faster.\n  - **Overflow Trap**: Exceeding `2,147,483,647` fails at runtime with **`ORA-01426: numeric overflow`**.\n- **`BINARY_INTEGER`**: Older legacy name that works identically to `PLS_INTEGER` in modern Oracle (10g–21c).\n\n## 3. BOOLEAN Datatype & Three-Valued Logic\n- **Valid Values**: Strictly **`TRUE`**, **`FALSE`**, or **`NULL`** (never put quotes `'TRUE'`, and never assign `1` or `0`—that causes a type error).\n- **Three-Valued Logic (How `NULL` Means \"Unknown\")**:\n  - `NOT NULL` stays **`NULL`** (the opposite of *unknown* is still *unknown*).\n  - `TRUE OR NULL` = **`TRUE`** (if one side is definitely true, `OR` succeeds regardless of the unknown side).\n  - `FALSE AND NULL` = **`FALSE`** (if one side is definitely false, `AND` fails regardless of the unknown side).\n  - `TRUE AND NULL` = **`NULL`** (since the unknown side might be false, you can't confirm both are true).\n- **SQL Compatibility Traps**:\n  - SQL table columns (prior to Oracle 23ai) have **no `BOOLEAN` column type**.\n  - Using a PL/SQL `BOOLEAN` directly inside a SQL query (`WHERE active = v_flag`) fails with `PLS-00382: expression is of wrong type` or `ORA-00902: invalid datatype`.\n  - Passing a `BOOLEAN` straight to `DBMS_OUTPUT.PUT_LINE(v_flag)` fails with `PLS-00306: wrong number or types of arguments in call to 'PUT_LINE'`.\n\n## 4. Variable Initialization, NOT NULL & CONSTANT Rules\n- **Uninitialized Variables Default to `NULL`**:\n  - Any variable declared without a value starts as **`NULL`**.\n  - **Math Trap**: Adding to an uninitialized counter (`v_total NUMBER; v_total := v_total + 1;`) produces `NULL` (`NULL + 1 = NULL`)! Always initialize counters to `0` (`v_total NUMBER := 0;`).\n- **Two Ways to Initialize**: Both `:=` and `DEFAULT` work identically in `DECLARE` (`v_tax NUMBER DEFAULT 0.05;`).\n- **`CONSTANT` Rules** *(Fixed Read-Only Value)*:\n  - Syntax: `c_rate CONSTANT NUMBER := 0.18;` — notice `CONSTANT` goes **before** the datatype.\n  - **Trap 1 (Must Give Starting Value)**: Writing `c_rate CONSTANT NUMBER;` without `:= ...` fails compilation with `PLS-00322`.\n  - **Trap 2 (Cannot Reassign Later)**: Trying to change `c_rate := 0.20;` in `BEGIN` fails compilation with `PLS-00363: expression 'C_RATE' cannot be used as an assignment target`.\n- **`NOT NULL` Variable Rules** *(Never Allowed to Be Empty)*:\n  - Syntax: `v_code VARCHAR2(10) NOT NULL := 'INIT';` — notice `NOT NULL` goes **after** the datatype.\n  - **Trap 1 (Must Give Starting Value)**: Writing `v_code VARCHAR2(10) NOT NULL;` without an initial value fails compilation with `PLS-00218: a variable declared NOT NULL must have an initialization assignment`.\n  - **Trap 2 (Setting to `NULL` Later)**: Assigning `v_code := NULL;` at runtime crashes with `ORA-06502: PL/SQL: numeric or value error`.\n\n## 5. Anchored Datatypes (%TYPE & %ROWTYPE)\n- **Why Anchor Instead of Hardcoding Sizes?**: If a table column is `VARCHAR2(20)` today and later expanded to `VARCHAR2(100)`, hardcoded PL/SQL variables start failing with truncation errors. Anchoring automatically matches the table's definition.\n- **`%TYPE` (Copies One Column or Variable's Type)**:\n  - Example: `v_sal employees.salary%TYPE;` (or copy another variable: `v_bonus v_sal%TYPE;`).\n  - Automatically copies the exact datatype and length/precision.\n- **`%ROWTYPE` (Copies All Columns of a Table/Cursor as One Record)**:\n  - Example: `v_emp_rec employees%ROWTYPE;`\n  - Creates a record variable with one field per column (`v_emp_rec.first_name`, `v_emp_rec.salary`), making `SELECT * INTO v_emp_rec FROM employees ...;` super clean.\n- **Important `NOT NULL` Inheritance Trap**:\n  - Anchoring to a **database column** (`employees.employee_id%TYPE`) copies **only the datatype and size**—it does **NOT** copy the column's `NOT NULL` constraint or `DEFAULT` value (so `v_id` still starts as `NULL`!).\n  - However, anchoring to **another PL/SQL variable** declared `NOT NULL` (`v_copy v_not_null_var%TYPE;`) **DOES copy `NOT NULL`**, so `v_copy` must also be given a starting value or compilation fails (`PLS-00218`).\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: PL/SQL VARCHAR2 holds up to 32,767 bytes (vs 4,000 byte SQL table limit)\nDECLARE\n  v_large_text VARCHAR2(32767);\n  v_fixed_code CHAR(5) := 'A1';\n  v_amount     NUMBER(6, 2) := 1234.567; -- Rounds automatically to 2 decimal places\nBEGIN\n  v_large_text := RPAD('X', 5000, 'X');\n  DBMS_OUTPUT.PUT_LINE('Text Len: ' || LENGTH(v_large_text));\n  DBMS_OUTPUT.PUT_LINE('Code Len: ' || LENGTH(v_fixed_code)); -- Blank-padded to 5\n  DBMS_OUTPUT.PUT_LINE('Amount: ' || v_amount);\nEND;\n/",
          "output": "Text Len: 5000\nCode Len: 5\nAmount: 1234.57"
        },
        {
          "sql": "-- Exam Trap: Integer overflow exceeding NUMBER(p-s) digits raises ORA-06502\nDECLARE\n  v_num NUMBER(5, 2) := 1234.56; -- Max 3 integer digits allowed (5 - 2 = 3)\nBEGIN\n  NULL;\nEND;\n/",
          "output": "ORA-06502: PL/SQL: numeric or value error: number precision too large"
        }
      ],
      "2": [
        {
          "sql": "-- Standard: PLS_INTEGER performs fast 32-bit native CPU integer math\nDECLARE\n  v_counter PLS_INTEGER := 100;\nBEGIN\n  v_counter := v_counter + 50;\n  DBMS_OUTPUT.PUT_LINE('Counter: ' || v_counter);\nEND;\n/",
          "output": "Counter: 150"
        },
        {
          "sql": "-- Exam Trap: Exceeding 32-bit signed max (2,147,483,647) raises numeric overflow\nDECLARE\n  v_big PLS_INTEGER := 2147483647;\nBEGIN\n  v_big := v_big + 1;\nEND;\n/",
          "output": "ORA-01426: numeric overflow"
        }
      ],
      "3": [
        {
          "sql": "-- Standard: BOOLEAN handles logical flags using TRUE, FALSE, or NULL\nDECLARE\n  v_is_eligible BOOLEAN := TRUE;\n  v_has_bonus   BOOLEAN := NULL;\nBEGIN\n  IF v_is_eligible AND NVL(v_has_bonus, FALSE) THEN\n    DBMS_OUTPUT.PUT_LINE('Both true');\n  ELSE\n    DBMS_OUTPUT.PUT_LINE('NULL poisoned AND condition to FALSE/UNKNOWN');\n  END IF;\nEND;\n/",
          "output": "NULL poisoned AND condition to FALSE/UNKNOWN"
        },
        {
          "sql": "-- Exam Trap: SQL queries cannot accept PL/SQL BOOLEAN variables directly\nDECLARE\n  v_active BOOLEAN := TRUE;\n  v_cnt    NUMBER;\nBEGIN\n  SELECT COUNT(*) INTO v_cnt FROM users WHERE is_active = v_active;\nEND;\n/",
          "output": "PLS-00382: expression is of wrong type"
        }
      ],
      "4": [
        {
          "sql": "-- Standard: Using DEFAULT and CONSTANT properly with mandatory initialization\nDECLARE\n  c_tax_rate CONSTANT NUMBER := 0.18;\n  v_item_qty NUMBER NOT NULL := 1;\n  v_discount NUMBER DEFAULT 0;\nBEGIN\n  DBMS_OUTPUT.PUT_LINE('Total Tax: ' || (v_item_qty * 100 * c_tax_rate - v_discount));\nEND;\n/",
          "output": "Total Tax: 18"
        },
        {
          "sql": "-- Exam Trap 1: Uninitialized NOT NULL variable fails compilation\nDECLARE\n  v_status VARCHAR2(10) NOT NULL;\nBEGIN\n  v_status := 'ACTIVE';\nEND;\n/",
          "output": "PLS-00218: a variable declared NOT NULL must have an initialization assignment"
        },
        {
          "sql": "-- Exam Trap 2: Reassigning a CONSTANT raises compilation error PLS-00363\nDECLARE\n  c_pi CONSTANT NUMBER := 3.14;\nBEGIN\n  c_pi := 3.14159;\nEND;\n/",
          "output": "PLS-00363: expression 'C_PI' cannot be used as an assignment target"
        }
      ],
      "5": [
        {
          "sql": "-- Standard: %TYPE anchors to a single column; %ROWTYPE anchors to the full table row\nDECLARE\n  v_emp_sal employees.salary%TYPE;        -- Does NOT inherit table NOT NULL constraint\n  v_emp_row employees%ROWTYPE;\nBEGIN\n  SELECT * INTO v_emp_row FROM employees WHERE employee_id = 100;\n  v_emp_sal := v_emp_row.salary;\n  DBMS_OUTPUT.PUT_LINE(v_emp_row.last_name || ': ' || v_emp_sal);\nEND;\n/",
          "output": "King: 24000"
        },
        {
          "sql": "-- Exam Trap: Anchoring to a PL/SQL NOT NULL variable DOES inherit NOT NULL!\nDECLARE\n  v_base NUMBER NOT NULL := 10;\n  v_copy v_base%TYPE; -- Inherits NOT NULL -> missing initializer fails compilation!\nBEGIN\n  NULL;\nEND;\n/",
          "output": "PLS-00218: a variable declared NOT NULL must have an initialization assignment"
        }
      ]
    }
  },
  {
    "id": "plsql_control_structures",
    "title": "3. Control Structures (IF, CASE & Loops)",
    "folder": "plsql_control_structures",
    "track": "PLSQL",
    "content": "# Control Structures (Conditionals & Loops) - Notes\n\n## 1. IF-THEN-ELSIF-ELSE Branching & NULL Evaluation\n- **Syntax**:\n  ```sql\n  IF condition1 THEN\n    ...\n  ELSIF condition2 THEN\n    ...\n  ELSE\n    ...\n  END IF;\n  ```\n- **Classic Spelling Traps**:\n  - Always spell it **`ELSIF`** (one word, no second `E`). Writing `ELSEIF` fails compilation (`PLS-00103`).\n  - Writing two words `ELSE IF` actually starts a *second nested* `IF` inside `ELSE`, forcing you to add an extra `END IF;`!\n  - Closing keyword is always **`END IF;`** (with a space).\n- **The `NULL` Condition Trap**:\n  - An `IF` or `ELSIF` branch runs **only when its condition is strictly `TRUE`**.\n  - If a variable is `NULL`, comparisons like `v_x = NULL`, `v_x <> NULL`, or `v_x > 10` evaluate to **unknown (`NULL`)**—never `TRUE`! So Oracle skips `THEN` and falls straight into `ELSE`.\n  - Always check emptiness using **`IS NULL`** or **`IS NOT NULL`**.\n\n## 2. CASE Statement vs. CASE Expression (The ORA-06592 Trap)\n- **Two Ways to Use `CASE` in PL/SQL**:\n  - **CASE Expression**: Computes and **returns a value** to store in a variable (`v_disc := CASE v_tier WHEN 'GOLD' THEN 20 END;`).\n  - **CASE Statement**: Chooses which **action/statements** to run (`CASE v_tier WHEN 'GOLD' THEN apply_discount(); END CASE;`).\n- **Key Differences Comparison**:\n  | Feature | `CASE` Expression (Returns a Value) | `CASE` Statement (Runs Code) |\n  | :--- | :--- | :--- |\n  | **How It Ends** | **`END;`** (no `CASE` word) | **`END CASE;`** (`CASE` is required) |\n  | **Inside `WHEN`** | Single value/expression only | Full statements ending with `;` |\n  | **When No `WHEN` Matches & No `ELSE`** | Quietly returns **`NULL`** (no crash) | Crashes with **`ORA-06592: CASE not found while executing CASE statement`** |\n- **Simple `CASE NULL` Trap**:\n  - Writing `CASE v_status WHEN NULL THEN ...` compares `v_status = NULL` behind the scenes, which is **never true** even when `v_status` is `NULL`! Use searched syntax instead: `CASE WHEN v_status IS NULL THEN ...`.\n\n## 3. Basic LOOP, EXIT & EXIT WHEN\n- **Syntax**:\n  ```sql\n  LOOP\n    v_cnt := v_cnt + 1;\n    EXIT WHEN v_cnt > 5;\n  END LOOP;\n  ```\n- **How It Runs**: Checks the exit rule *inside* the loop, so the body always executes **at least 1 time** (just like `do-while` in other languages).\n- **Best Practice**: Prefer clean `EXIT WHEN condition;` over `IF condition THEN EXIT; END IF;`.\n- **Infinite Loop Trap**: Forgetting `EXIT WHEN`, or having a variable stay `NULL` so `v_cnt > 5` is never `TRUE`, makes the loop run forever.\n\n## 4. WHILE Loops\n- **Syntax**:\n  ```sql\n  WHILE condition LOOP\n    ...\n  END LOOP;\n  ```\n- **How It Runs (Pre-Test)**: Checks the condition **before** entering the loop every time.\n- If the condition starts out as `FALSE` or **`NULL`**, the loop body runs **0 times**.\n\n## 5. Numeric FOR Loops & Iterator Traps\n- **Syntax**:\n  ```sql\n  FOR i IN [REVERSE] lower_bound..upper_bound LOOP\n    ...\n  END LOOP;\n  ```\n- **5 Classic Exam Traps**:\n  1. **Auto-Declared Loop Counter**: You do **NOT** declare `i` in `DECLARE`. Oracle creates `i` automatically as a `PLS_INTEGER` only for that loop and deletes it at `END LOOP;` (referencing `i` after `END LOOP;` fails with `PLS-00201`).\n  2. **Read-Only Counter**: You cannot modify `i` inside the loop (`i := i + 2;`)—doing so fails compilation with `PLS-00363: expression 'I' cannot be used as an assignment target`.\n  3. **`REVERSE` Bound Order Trap**: Even with `REVERSE`, you **must still write `lower..upper`** (`FOR i IN REVERSE 1..5 LOOP` counts `5, 4, 3, 2, 1`). Writing `FOR i IN REVERSE 5..1` causes `5 > 1`, so Oracle runs the loop **0 times** with zero error!\n  4. **Fixed Step of 1**: Standard numeric `FOR` loops always step by `+1` (or `-1` with `REVERSE`).\n  5. **Bounds Evaluated Once**: In `FOR i IN 1..v_limit`, Oracle reads `v_limit` **once** before the loop begins; changing `v_limit` inside the loop will not shorten or extend the loop.\n\n## 6. CONTINUE, Loop Labels & NULL Placeholder\n- **`CONTINUE` & `CONTINUE WHEN`** *(Oracle 11g+)*: Immediately skips the rest of the current loop iteration and jumps to the next iteration.\n- **Labeling Nested Loops (`<<outer_loop>>`)**: Put `<<outer_loop>>` right above an outer loop so an inner loop can directly jump out of or advance the outer one (`EXIT outer_loop WHEN ...;` or `CONTINUE outer_loop;`).\n- **`NULL;` Statement**: Explicit \"do nothing\" placeholder required whenever a block (`BEGIN NULL; END;`) or an `ELSE`/`WHEN` branch needs a valid statement with no action.\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: Correct ELSIF syntax and explicit IS NULL check\nDECLARE\n  v_score NUMBER := NULL;\nBEGIN\n  IF v_score >= 90 THEN\n    DBMS_OUTPUT.PUT_LINE('Grade A');\n  ELSIF v_score >= 60 THEN\n    DBMS_OUTPUT.PUT_LINE('Pass');\n  ELSIF v_score IS NULL THEN\n    DBMS_OUTPUT.PUT_LINE('Absent / Missing Score');\n  ELSE\n    DBMS_OUTPUT.PUT_LINE('Fail');\n  END IF;\nEND;\n/",
          "output": "Absent / Missing Score"
        },
        {
          "sql": "-- Exam Trap: Writing ELSEIF instead of ELSIF fails compilation\nBEGIN\n  IF 1 = 2 THEN NULL;\n  ELSEIF 1 = 1 THEN NULL;\n  END IF;\nEND;\n/",
          "output": "PLS-00103: Encountered the symbol \"1\" when expecting one of the following:\n:= . ( @ % ;"
        }
      ],
      "2": [
        {
          "sql": "-- Standard: CASE Expression (ends with END, returns NULL if unmatched)\nDECLARE\n  v_tier VARCHAR2(10) := 'BRONZE';\n  v_disc NUMBER;\nBEGIN\n  v_disc := CASE v_tier\n              WHEN 'GOLD'   THEN 20\n              WHEN 'SILVER' THEN 10\n            END; -- Unmatched 'BRONZE' returns NULL without error\n  DBMS_OUTPUT.PUT_LINE('Discount: ' || NVL(TO_CHAR(v_disc), 'NULL'));\nEND;\n/",
          "output": "Discount: NULL"
        },
        {
          "sql": "-- Exam Trap: CASE Statement (ends with END CASE;) without ELSE raises ORA-06592 when unmatched\nDECLARE\n  v_tier VARCHAR2(10) := 'BRONZE';\nBEGIN\n  CASE v_tier\n    WHEN 'GOLD'   THEN DBMS_OUTPUT.PUT_LINE('20%');\n    WHEN 'SILVER' THEN DBMS_OUTPUT.PUT_LINE('10%');\n  END CASE;\nEND;\n/",
          "output": "ORA-06592: CASE not found while executing CASE statement"
        }
      ],
      "3": [
        {
          "sql": "-- Standard: Basic LOOP always runs at least once before evaluating EXIT WHEN\nDECLARE\n  v_step NUMBER := 1;\nBEGIN\n  LOOP\n    DBMS_OUTPUT.PUT_LINE('Step ' || v_step);\n    v_step := v_step + 1;\n    EXIT WHEN v_step > 3;\n  END LOOP;\nEND;\n/",
          "output": "Step 1\nStep 2\nStep 3"
        }
      ],
      "4": [
        {
          "sql": "-- Standard: WHILE loop checks condition upfront; if FALSE/NULL, runs 0 times\nDECLARE\n  v_num NUMBER := 10;\nBEGIN\n  WHILE v_num < 5 LOOP\n    DBMS_OUTPUT.PUT_LINE('Will not print');\n    v_num := v_num + 1;\n  END LOOP;\n  DBMS_OUTPUT.PUT_LINE('Loop finished immediately');\nEND;\n/",
          "output": "Loop finished immediately"
        }
      ],
      "5": [
        {
          "sql": "-- Standard: REVERSE still requires lower..upper bounds (1..3 counts 3, 2, 1)\nBEGIN\n  FOR i IN REVERSE 1..3 LOOP\n    DBMS_OUTPUT.PUT_LINE('Countdown: ' || i);\n  END LOOP;\nEND;\n/",
          "output": "Countdown: 3\nCountdown: 2\nCountdown: 1"
        },
        {
          "sql": "-- Exam Trap 1: Writing REVERSE 3..1 executes 0 times (lower bound > upper bound)\nBEGIN\n  FOR i IN REVERSE 3..1 LOOP\n    DBMS_OUTPUT.PUT_LINE('Never executes!');\n  END LOOP;\nEND;\n/",
          "output": "PL/SQL procedure successfully completed. (0 lines printed)"
        },
        {
          "sql": "-- Exam Trap 2: Assigning to the FOR loop counter fails compilation\nBEGIN\n  FOR i IN 1..5 LOOP\n    i := i + 1;\n  END LOOP;\nEND;\n/",
          "output": "PLS-00363: expression 'I' cannot be used as an assignment target"
        }
      ],
      "6": [
        {
          "sql": "-- Standard: CONTINUE skips iteration; <<outer>> label exits nested loop cleanly\nBEGIN\n  <<outer_loop>>\n  FOR i IN 1..3 LOOP\n    FOR j IN 1..3 LOOP\n      CONTINUE WHEN j = 2; -- Skips j=2\n      EXIT outer_loop WHEN i = 2 AND j = 3;\n      DBMS_OUTPUT.PUT_LINE('i=' || i || ', j=' || j);\n    END LOOP;\n  END LOOP;\nEND;\n/",
          "output": "i=1, j=1\ni=1, j=3\ni=2, j=1"
        }
      ]
    }
  },
  {
    "id": "plsql_sql_and_implicit_cursors",
    "title": "4. SQL in PL/SQL & Implicit Cursors",
    "folder": "plsql_sql_and_implicit_cursors",
    "track": "PLSQL",
    "content": "# SQL Inside PL/SQL & Implicit Cursors - Notes\n\n## 1. Single-Row SELECT ... INTO Syntax & Rules\n- **Purpose**: Pulls column values from **exactly one row** of a query and stores them into PL/SQL variables (or a `%ROWTYPE` record).\n- **Syntax**:\n  ```sql\n  SELECT first_name, salary\n  INTO v_fname, v_sal\n  FROM employees\n  WHERE employee_id = 100;\n  ```\n- **Strict Mapping Rules**:\n  - The number of columns in `SELECT` must **match** the number of variables in `INTO` (too few raises `ORA-00947: not enough values` or `PLS-00394`; mismatched types raise `ORA-06502` or `PLS-00386`).\n  - Leaving out `INTO` in a PL/SQL `SELECT` fails compilation with `PLS-00428: an INTO clause is expected in this SELECT statement`.\n\n## 2. The Classic SELECT INTO Exceptions (NO_DATA_FOUND & TOO_MANY_ROWS)\n- **`NO_DATA_FOUND` (`ORA-01403: no data found`)**:\n  - Automatically raised when `SELECT ... INTO` finds **0 matching rows**.\n- **`TOO_MANY_ROWS` (`ORA-01422: exact fetch returns more than requested number of rows`)**:\n  - Automatically raised when `SELECT ... INTO` finds **2 or more rows** (variables can hold only 1 row!).\n- **The Aggregate (`COUNT`, `MAX`, `SUM`) Exception Trap**:\n  - Aggregate queries *without* `GROUP BY` (`SELECT COUNT(*) INTO v_cnt FROM ...` or `SELECT MAX(salary) INTO v_max FROM ...`) **always return 1 row**—even if no table rows match!\n  - Therefore, `SELECT COUNT(*) INTO v_cnt` **never raises `NO_DATA_FOUND`** (`v_cnt` becomes `0`; `MAX`/`SUM`/`AVG` become `NULL`).\n  - *Watch out*: If you add `GROUP BY`, then 0 matching rows *does* return 0 rows and raises `NO_DATA_FOUND`.\n\n## 3. Variable-Column Naming Collision Trap\n- **Rule**: Inside a SQL query written inside PL/SQL (`SELECT`, `UPDATE`, `DELETE`), if a PL/SQL variable has the **exact same name** as a table column, Oracle assumes you mean the **table column first**!\n- **Dangerous Bug Example**:\n  ```sql\n  DECLARE\n    employee_id NUMBER := 105;\n  BEGIN\n    DELETE FROM employees WHERE employee_id = employee_id; -- Wipes the ENTIRE table!!\n  END;\n  ```\n  - Why? Oracle reads both sides of `employee_id = employee_id` as the **column**, which is true for every employee whose ID is not null—deleting every row!\n- **Safe Fix**: Always prefix variables with `v_` (`v_employee_id`), parameters with `p_`, constants with `c_`, or label the block (`<<main>>`) and write `main.employee_id`.\n\n## 4. DML Statements & Transaction Control Inside PL/SQL\n- **Direct DML**: `INSERT`, `UPDATE`, `DELETE`, and `MERGE` run directly inside PL/SQL using your variables as filter/update values (`WHERE department_id = v_dept_id`).\n- **Zero-Row DML Does NOT Crash**:\n  - Unlike `SELECT ... INTO`, if an `UPDATE` or `DELETE` matches **0 rows**, Oracle raises **NO error** (`NO_DATA_FOUND` is NOT raised)—execution simply continues (`SQL%ROWCOUNT` is `0`).\n- **TCL (`COMMIT` / `ROLLBACK` / `SAVEPOINT`)**: Allowed directly inside PL/SQL blocks, though forbidden inside triggers and SQL-called functions.\n\n## 5. Implicit Cursor Attributes (SQL%FOUND, SQL%NOTFOUND, SQL%ROWCOUNT, SQL%ISOPEN)\n- **What is the Implicit `SQL` Cursor?**: You don't declare or open it yourself—every time you run a `SELECT ... INTO`, `INSERT`, `UPDATE`, `DELETE`, or `MERGE` inside PL/SQL, Oracle quietly creates an automatic cursor named **`SQL`** behind the scenes to track what happened, then immediately closes it.\n- **4 Attributes You Can Check Right After a Query/DML**:\n  | Attribute | Type | Value After DML or `SELECT ... INTO` |\n  | :--- | :--- | :--- |\n  | **`SQL%ROWCOUNT`** | `NUMBER` | How many rows were touched/fetched (`0` if none; `1` after valid `SELECT INTO`; `NULL` if no SQL has run yet) |\n  | **`SQL%FOUND`** | `BOOLEAN` | `TRUE` if >= 1 row affected; `FALSE` if 0 rows affected; `NULL` before any SQL |\n  | **`SQL%NOTFOUND`** | `BOOLEAN` | `TRUE` if 0 rows affected; `FALSE` if >= 1 row affected; `NULL` before any SQL |\n  | **`SQL%ISOPEN`** | `BOOLEAN` | **Always `FALSE`** (because Oracle closes the implicit cursor immediately after the statement finishes) |\n- **The Overwrite Trap**:\n  - Every new SQL statement or `COMMIT` immediately overwrites all `SQL%` attributes!\n  - Always save `v_rows := SQL%ROWCOUNT;` on the **very next line** after your `UPDATE`/`DELETE`—before running `COMMIT` or logging to another table.\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: SELECT ... INTO retrieves single row directly into variables or %ROWTYPE\nDECLARE\n  v_name employees.last_name%TYPE;\n  v_sal  employees.salary%TYPE;\nBEGIN\n  SELECT last_name, salary\n  INTO v_name, v_sal\n  FROM employees\n  WHERE employee_id = 100;\n  DBMS_OUTPUT.PUT_LINE(v_name || ' earns ' || v_sal);\nEND;\n/",
          "output": "King earns 24000"
        },
        {
          "sql": "-- Exam Trap: Mismatching column count vs INTO variable count fails compilation\nDECLARE\n  v_name employees.last_name%TYPE;\nBEGIN\n  SELECT last_name, salary INTO v_name FROM employees WHERE employee_id = 100;\nEND;\n/",
          "output": "PL/SQL: ORA-00947: not enough values"
        }
      ],
      "2": [
        {
          "sql": "-- Exam Trap 1: 0 rows returned by SELECT INTO raises NO_DATA_FOUND (ORA-01403)\nDECLARE\n  v_name employees.last_name%TYPE;\nBEGIN\n  SELECT last_name INTO v_name FROM employees WHERE employee_id = 99999;\nEXCEPTION\n  WHEN NO_DATA_FOUND THEN\n    DBMS_OUTPUT.PUT_LINE('ORA-01403 Caught: Employee does not exist');\nEND;\n/",
          "output": "ORA-01403 Caught: Employee does not exist"
        },
        {
          "sql": "-- Exam Trap 2: 2+ rows returned by SELECT INTO raises TOO_MANY_ROWS (ORA-01422)\nDECLARE\n  v_name employees.last_name%TYPE;\nBEGIN\n  SELECT last_name INTO v_name FROM employees WHERE department_id = 90;\nEXCEPTION\n  WHEN TOO_MANY_ROWS THEN\n    DBMS_OUTPUT.PUT_LINE('ORA-01422 Caught: Multiple employees in dept 90');\nEND;\n/",
          "output": "ORA-01422 Caught: Multiple employees in dept 90"
        },
        {
          "sql": "-- Aggregate Gotcha: COUNT(*) on non-existent rows returns 0 and NEVER raises NO_DATA_FOUND\nDECLARE\n  v_cnt NUMBER;\nBEGIN\n  SELECT COUNT(*) INTO v_cnt FROM employees WHERE employee_id = 99999;\n  DBMS_OUTPUT.PUT_LINE('Count is: ' || v_cnt);\nEND;\n/",
          "output": "Count is: 0"
        }
      ],
      "3": [
        {
          "sql": "-- Exam Trap: Local variable named identical to table column causes column=column self-match!\n<<demo_blk>>\nDECLARE\n  employee_id NUMBER := 100;\n  v_count     NUMBER;\nBEGIN\n  -- BAD: DELETE FROM employees WHERE employee_id = employee_id; (Deletes ALL rows!)\n  -- SAFE: Qualify with block label or use v_ prefix\n  SELECT COUNT(*) INTO v_count FROM employees e WHERE e.employee_id = demo_blk.employee_id;\n  DBMS_OUTPUT.PUT_LINE('Matched Safely: ' || v_count);\nEND;\n/",
          "output": "Matched Safely: 1"
        }
      ],
      "4": [
        {
          "sql": "-- Standard: DML matching 0 rows does NOT raise NO_DATA_FOUND; check SQL%ROWCOUNT\nDECLARE\n  v_dept_id NUMBER := 999;\nBEGIN\n  UPDATE employees SET salary = salary * 1.1 WHERE department_id = v_dept_id;\n  DBMS_OUTPUT.PUT_LINE('No error raised; rows updated = ' || SQL%ROWCOUNT);\n  ROLLBACK;\nEND;\n/",
          "output": "No error raised; rows updated = 0"
        }
      ],
      "5": [
        {
          "sql": "-- Standard: Capturing SQL%ROWCOUNT immediately before any other SQL overwrites it\nDECLARE\n  v_updated NUMBER;\nBEGIN\n  UPDATE employees SET salary = salary + 100 WHERE department_id = 90;\n  v_updated := SQL%ROWCOUNT; -- Must capture BEFORE COMMIT/another SQL!\n  IF SQL%FOUND THEN\n    DBMS_OUTPUT.PUT_LINE('Updated ' || v_updated || ' rows.');\n  END IF;\n  IF NOT SQL%ISOPEN THEN\n    DBMS_OUTPUT.PUT_LINE('SQL%ISOPEN is always FALSE for implicit cursors.');\n  END IF;\n  ROLLBACK;\nEND;\n/",
          "output": "Updated 3 rows.\nSQL%ISOPEN is always FALSE for implicit cursors."
        }
      ]
    }
  },
  {
    "id": "plsql_records_and_collections",
    "title": "5. Records, Collections & Bulk SQL",
    "folder": "plsql_records_and_collections",
    "track": "PLSQL",
    "content": "# Records, Collections & Bulk Processing - Notes\n\n## 1. PL/SQL Records (%ROWTYPE vs. User-Defined TYPE IS RECORD)\n- **What is a Record?**: One variable holding **multiple related fields** together as a single unit (just like one row from a table, e.g. ID + Name + Salary together).\n- **Two Ways to Create a Record**:\n  1. **`%ROWTYPE`**: Automatically creates fields matching every column of a table or cursor (`v_emp employees%ROWTYPE;`).\n  2. **User-Defined Record (`TYPE ... IS RECORD`)**: Lets you pick only specific custom fields, add `NOT NULL` or `DEFAULT`, or nest another record inside:\n     ```sql\n     TYPE t_emp_summary IS RECORD (\n       emp_id    employees.employee_id%TYPE,\n       full_name VARCHAR2(60) NOT NULL := 'N/A'\n     );\n     ```\n- **Rules & Traps**:\n  - `SELECT col1, col2 INTO v_rec FROM ...;` fills the record fields in order.\n  - You can copy a whole record (`v_rec1 := v_rec2;`) **only if** both variables were created from the exact same `TYPE` (or same table's `%ROWTYPE`).\n  - **Cannot Compare Directly**: Writing `IF v_rec1 = v_rec2` or `IF v_rec1 IS NULL` fails compilation (`PLS-00306`). Always compare individual fields (`v_rec1.emp_id = v_rec2.emp_id`).\n\n## 2. Collection Types Comparison & Initialization Traps\n- **What Are PL/SQL Collections?**: List/array variables that hold **multiple rows or values** in memory (3 types in Oracle):\n  1. **Associative Array (`INDEX BY`)**: Key-value map (like a HashMap/Dictionary in Java/Python)—ready immediately with **zero initialization**, PL/SQL memory only (cannot store as a table column).\n  2. **Nested Table (`TYPE t IS TABLE OF ...`)**: Unlimited resizable list/array (numbered `1, 2, 3...`). Starts **`NULL`**, so you **must initialize** with `t()` and grow with `.EXTEND` before assigning!\n  3. **`VARRAY` (`VARRAY(N)`)**: Fixed maximum-size array (e.g., max 10 items). Starts **`NULL`**, must initialize with `t()` and grow with `.EXTEND`, and you cannot delete middle elements.\n- **Dense vs. Sparse**: **Dense** = all numbers packed `1, 2, 3` with no missing holes. **Sparse** = gaps allowed (e.g., indices `1, 3` after `.DELETE(2)`, or string keys `'IT'`, `'HR'`).\n- **Comparison Table**:\n  | Feature | Associative Array (`INDEX BY`) | Nested Table | `VARRAY` (Variable-Size Array) |\n  | :--- | :--- | :--- | :--- |\n  | **Max Capacity** | Unlimited | Unlimited | **Fixed max limit** (`VARRAY(10)`) |\n  | **Gaps (Sparsity)** | **Sparse** (gaps & string keys OK) | Starts dense; **becomes sparse** after `.DELETE(i)` | Always **dense** (no single-item `.DELETE(i)`) |\n  | **Index Type** | Integer (`PLS_INTEGER`) or Text (`VARCHAR2`) | Integer only (1-based) | Integer only (1-based) |\n  | **Needs Constructor (`t()`)?** | **No** (ready immediately) | **Yes** (starts `NULL`) | **Yes** (starts `NULL`) |\n  | **Needs `.EXTEND`?** | **No** (error if called) | **Yes** | **Yes** (up to max limit) |\n  | **Store in DB Table Column?** | **No** (PL/SQL only) | **Yes** | **Yes** |\n- **Key Runtime Exceptions**:\n  - **`COLLECTION_IS_NULL` (`ORA-06531`)**: Using or extending a Nested Table or `VARRAY` before initializing it (`v_list := t_id_list();` was forgotten).\n  - **`SUBSCRIPT_BEYOND_COUNT` (`ORA-06533`)**: Reading/writing index 5 when `.EXTEND` only made 3 slots.\n  - **`SUBSCRIPT_OUTSIDE_LIMIT` (`ORA-06532`)**: Trying to `.EXTEND` a `VARRAY` past its declared max size.\n  - **`NO_DATA_FOUND` (`ORA-01403`)**: Reading an unassigned key in an Associative Array or a `.DELETE(i)`'d gap in a Nested Table.\n\n## 3. Essential Collection Methods & Sparse Traversal\n- **Core Methods**:\n  - `COUNT`: Total **populated** items currently stored (skips deleted gaps).\n  - `LIMIT`: Max allowed items (`NULL` for Associative Arrays & Nested Tables; returns max cap for `VARRAY`).\n  - `FIRST` / `LAST` / `NEXT(i)`: Lowest index, highest index, and next existing index (jumps right over deleted gaps!).\n  - `EXISTS(i)`: Safely returns `TRUE`/`FALSE` to check if index `i` has data without crashing.\n  - `EXTEND(n)`: Adds `n` empty slots at the end (Nested Tables & `VARRAY`s only).\n  - `DELETE` / `DELETE(i)`: Wipes everything or removes specific index `i` (`VARRAY` supports only full `.DELETE`, not `.DELETE(i)`).\n- **The Sparse `FOR 1..COUNT` Crash Trap**:\n  - Suppose you have indices `1, 2, 3` and call `.DELETE(2)`. Now only `1` and `3` exist, and `.COUNT` becomes `2`.\n  - A loop `FOR i IN 1..v_tab.COUNT` checks index `1` (OK), then index `2` (**CRASH! `ORA-01403: NO_DATA_FOUND`**) and never even reaches index `3`!\n  - **Safe Loop**: Always start at `v_idx := v_tab.FIRST` and step forward with `v_idx := v_tab.NEXT(v_idx)` using `WHILE v_idx IS NOT NULL`.\n\n## 4. Bulk Processing Essentials (BULK COLLECT & FORALL)\n- **Why Bulk Processing Exists**: Instead of making 1,000 slow trips between PL/SQL and SQL inside a row-by-row loop, pull/push entire arrays in **one single trip (context switch)**:\n- **`BULK COLLECT` (SQL → PL/SQL in 1 Trip)**:\n  - Loads multiple query rows straight into a collection: `SELECT emp_id BULK COLLECT INTO v_ids FROM employees;`.\n  - **Auto-Initializes**: Even Nested Tables do **not** need `t()` or `.EXTEND` with `BULK COLLECT`—and if 0 rows match, it **never raises `NO_DATA_FOUND`** (`v_ids.COUNT` is simply `0`).\n  - **Batching Trap (`LIMIT 100` + `EXIT WHEN`)**: When reading millions of rows in chunks (`FETCH c BULK COLLECT INTO v_ids LIMIT 100;`), exit using **`EXIT WHEN v_ids.COUNT = 0;`**, **NOT** `EXIT WHEN c%NOTFOUND;` at the top! Why? If the final batch has 30 rows (`< 100`), `c%NOTFOUND` turns `TRUE` immediately—putting `EXIT WHEN c%NOTFOUND` before your loop work would accidentally throw away those final 30 rows!\n- **`FORALL` (PL/SQL → SQL in 1 Trip)**:\n  - Sends an array of DML operations in **1 trip** (not a PL/SQL `LOOP`—notice no `LOOP`/`END LOOP;` keywords!):\n    ```sql\n    FORALL i IN 1..v_ids.COUNT\n      UPDATE employees SET salary = salary * 1.1 WHERE employee_id = v_ids(i);\n    ```\n  - **Single-Statement Rule**: Only **one single SQL DML statement** (`INSERT`/`UPDATE`/`DELETE`/`MERGE`) is allowed inside `FORALL`—no `IF`, no `BEGIN...END`, no `DBMS_OUTPUT`.\n",
    "examples": {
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
          "sql": "-- 1. Associative Array (INDEX BY): Ready immediately, no constructor or EXTEND needed\nDECLARE\n  TYPE t_budget_map IS TABLE OF NUMBER INDEX BY VARCHAR2(20);\n  v_map t_budget_map;\nBEGIN\n  v_map('IT') := 500000;\n  v_map('HR') := 250000;\n  DBMS_OUTPUT.PUT_LINE('IT Budget = ' || v_map('IT') || ', Keys = ' || v_map.COUNT);\nEND;\n/",
          "output": "IT Budget = 500000, Keys = 2"
        },
        {
          "sql": "-- 2. Nested Table: Starts NULL, so MUST initialize with constructor + call EXTEND\nDECLARE\n  TYPE t_num_tab IS TABLE OF NUMBER;\n  v_nums t_num_tab := t_num_tab(10, 20); -- Constructor initializes 2 elements\nBEGIN\n  v_nums.EXTEND;       -- Adds 3rd slot\n  v_nums(3) := 30;\n  v_nums.DELETE(2);    -- Nested Table becomes sparse (indices 1 and 3 remain)\n  DBMS_OUTPUT.PUT_LINE('Count=' || v_nums.COUNT || ', Last=' || v_nums(v_nums.LAST));\nEND;\n/",
          "output": "Count=2, Last=30"
        },
        {
          "sql": "-- 3. VARRAY: Fixed max size, MUST initialize with constructor + call EXTEND, always dense\nDECLARE\n  TYPE t_phones IS VARRAY(3) OF VARCHAR2(15);\n  v_phones t_phones := t_phones('9876543210');\nBEGIN\n  v_phones.EXTEND(2);\n  v_phones(2) := '9123456780';\n  v_phones(3) := '9988776655';\n  DBMS_OUTPUT.PUT_LINE('Count=' || v_phones.COUNT || ', Max Limit=' || v_phones.LIMIT);\nEND;\n/",
          "output": "Count=3, Max Limit=3"
        },
        {
          "sql": "-- Exam Trap 1: Accessing uninitialized Nested Table or VARRAY\nDECLARE\n  TYPE t_nums IS TABLE OF NUMBER;\n  v_nums t_nums; -- NULL by default\nBEGIN\n  v_nums.EXTEND;\nEND;\n/",
          "output": "ORA-06531: Reference to uninitialized collection"
        },
        {
          "sql": "-- Exam Trap 2: Extending a VARRAY beyond its declared upper limit\nDECLARE\n  TYPE t_pair IS VARRAY(2) OF NUMBER;\n  v_pair t_pair := t_pair(10, 20);\nBEGIN\n  v_pair.EXTEND;\nEND;\n/",
          "output": "ORA-06532: Subscript outside of limit"
        }
      ],
      "3": [
        {
          "sql": "-- Standard: Safe sparse traversal using FIRST / NEXT after DELETE(2)\nDECLARE\n  TYPE t_nums IS TABLE OF NUMBER;\n  v_list t_nums := t_nums(10, 20, 30);\n  v_idx  PLS_INTEGER;\nBEGIN\n  v_list.DELETE(2); -- Leaves indices 1 and 3 (sparse!)\n  v_idx := v_list.FIRST;\n  WHILE v_idx IS NOT NULL LOOP\n    DBMS_OUTPUT.PUT_LINE('Index ' || v_idx || ' = ' || v_list(v_idx));\n    v_idx := v_list.NEXT(v_idx);\n  END LOOP;\nEND;\n/",
          "output": "Index 1 = 10\nIndex 3 = 30"
        },
        {
          "sql": "-- Exam Trap: Looping 1..COUNT on a sparse collection crashes with NO_DATA_FOUND\nDECLARE\n  TYPE t_nums IS TABLE OF NUMBER;\n  v_list t_nums := t_nums(10, 20, 30);\nBEGIN\n  v_list.DELETE(2); -- COUNT becomes 2, but index 2 is gone!\n  FOR i IN 1..v_list.COUNT LOOP\n    DBMS_OUTPUT.PUT_LINE(v_list(i)); -- Crashes at i = 2!\n  END LOOP;\nEND;\n/",
          "output": "10\nORA-01403: no data found"
        }
      ],
      "4": [
        {
          "sql": "-- Standard: Simple BULK COLLECT + FORALL (1 SQL->PL/SQL switch + 1 PL/SQL->SQL switch)\nDECLARE\n  TYPE t_id_tab IS TABLE OF employees.employee_id%TYPE;\n  v_ids t_id_tab;\nBEGIN\n  SELECT employee_id BULK COLLECT INTO v_ids FROM employees WHERE department_id = 90;\n  FORALL i IN 1..v_ids.COUNT\n    UPDATE employees SET salary = salary * 1.05 WHERE employee_id = v_ids(i);\n  DBMS_OUTPUT.PUT_LINE('Updated ' || SQL%ROWCOUNT || ' rows in 1 FORALL!');\n  ROLLBACK;\nEND;\n/",
          "output": "Updated 3 rows in 1 FORALL!"
        },
        {
          "sql": "-- Batched Pattern: BULK COLLECT with LIMIT + EXIT WHEN v_ids.COUNT = 0 (never c%NOTFOUND at top!)\nDECLARE\n  CURSOR c_emps IS SELECT employee_id FROM employees WHERE department_id = 50;\n  TYPE t_id_tab IS TABLE OF employees.employee_id%TYPE;\n  v_ids t_id_tab;\nBEGIN\n  OPEN c_emps;\n  LOOP\n    FETCH c_emps BULK COLLECT INTO v_ids LIMIT 20;\n    EXIT WHEN v_ids.COUNT = 0;\n    FORALL i IN 1..v_ids.COUNT\n      UPDATE employees SET salary = salary * 1.02 WHERE employee_id = v_ids(i);\n  END LOOP;\n  CLOSE c_emps;\n  ROLLBACK;\nEND;\n/",
          "output": "PL/SQL procedure successfully completed."
        }
      ]
    }
  },
  {
    "id": "plsql_explicit_cursors",
    "title": "6. Explicit Cursors & SYS_REFCURSOR",
    "folder": "plsql_explicit_cursors",
    "track": "PLSQL",
    "content": "# Explicit Cursors & SYS_REFCURSOR - Notes\n\n## 1. Explicit Cursor Lifecycle (DECLARE, OPEN, FETCH, CLOSE)\n- **Why Do We Need Explicit Cursors?**: `SELECT ... INTO` crashes (`ORA-01422`) whenever a query returns more than 1 row. An **explicit cursor** lets you open a multi-row query and process its rows **one by one** inside a loop.\n- **4-Stage Lifecycle**:\n  ```sql\n  DECLARE\n    CURSOR c_emp IS SELECT employee_id, last_name FROM employees WHERE department_id = 90;\n    v_id   employees.employee_id%TYPE;\n    v_name employees.last_name%TYPE;\n  BEGIN\n    OPEN c_emp;                              -- 1. Runs the SELECT query and finds matching rows\n    LOOP\n      FETCH c_emp INTO v_id, v_name;         -- 2. Pulls next row into variables & moves pointer forward\n      EXIT WHEN c_emp%NOTFOUND;              -- 3. Stop if no more rows left\n      DBMS_OUTPUT.PUT_LINE(v_id || ': ' || v_name);\n    END LOOP;\n    CLOSE c_emp;                             -- 4. Frees memory held by the cursor\n  END;\n  ```\n- **Common Cursor Lifecycle Errors**:\n  - **`CURSOR_ALREADY_OPEN` (`ORA-06511`)**: Trying to `OPEN` a cursor that is already open (must `CLOSE` first).\n  - **`INVALID_CURSOR` (`ORA-01001`)**: Calling `FETCH` or `CLOSE` before opening the cursor, or after it has already been closed.\n  - **Cursor Leak**: Forgetting `CLOSE` leaves cursors stuck open in memory until you hit the database limit (`ORA-01000: maximum open cursors exceeded`).\n\n## 2. Explicit Cursor Attributes & The %NOTFOUND Placement Trap\n- **4 Status Attributes**:\n  | Attribute | Before `OPEN` | Open (Before 1st `FETCH`) | Open (1st `FETCH` gets a row) | Open (`FETCH` runs out of rows) | After `CLOSE` |\n  | :--- | :--- | :--- | :--- | :--- | :--- |\n  | **`%ISOPEN`** | `FALSE` | **`TRUE`** | `TRUE` | `TRUE` | `FALSE` |\n  | **`%FOUND`** | `INVALID_CURSOR` | `NULL` | `TRUE` | `FALSE` | `INVALID_CURSOR` |\n  | **`%NOTFOUND`** | `INVALID_CURSOR` | `NULL` | `FALSE` | `TRUE` | `INVALID_CURSOR` |\n  | **`%ROWCOUNT`** | `INVALID_CURSOR` | **`0`** | `1` (total rows fetched so far) | Keeps final count | `INVALID_CURSOR` |\n- **The Duplicate Last-Row Trap (CRITICAL)**:\n  - When `FETCH` hits the end and finds no more rows, it sets `%NOTFOUND := TRUE`, **but it leaves your variables holding the previous (last) row's values!**\n  - Therefore, **`EXIT WHEN c_emp%NOTFOUND;` MUST sit right after `FETCH`** and *before* your `DBMS_OUTPUT`/processing code. Putting `EXIT WHEN` at the bottom of the loop prints/processes the last row **twice**!\n\n## 3. Cursor FOR Loops (Implicit Automation)\n- **Syntax**:\n  ```sql\n  FOR r_emp IN c_emp LOOP\n    DBMS_OUTPUT.PUT_LINE(r_emp.employee_id || ': ' || r_emp.last_name);\n  END LOOP;\n  ```\n- **Shortcut Inline Query**: You don't even need `DECLARE`—just write `FOR r_emp IN (SELECT employee_id, last_name FROM employees) LOOP ... END LOOP;`.\n- **Why It's Easier**: Oracle automatically creates the row record `r_emp`, runs `OPEN`, `FETCH`es each row, stops at the end, and automatically runs `CLOSE` when the loop finishes (even if an error occurs inside!).\n- **Two Traps**:\n  1. Never manually write `OPEN`, `FETCH`, or `CLOSE` for a cursor used in a Cursor `FOR` loop (`ORA-06511: cursor already open`).\n  2. `r_emp` exists only *inside* the loop—trying to use `r_emp` after `END LOOP;` fails compilation (`PLS-00201`).\n\n## 4. Parameterized Cursors & SYS_REFCURSOR\n- **Parameterized Cursors (Reusable Filter Inputs)**:\n  ```sql\n  CURSOR c_dept_emp (p_dept_id NUMBER, p_min_sal NUMBER DEFAULT 5000) IS\n    SELECT last_name, salary FROM employees WHERE department_id = p_dept_id AND salary >= p_min_sal;\n  ```\n  - Lets you reuse one cursor query with different inputs (`FOR r IN c_dept_emp(90) LOOP ...`).\n  - **Parameter Length Trap**: Never specify a size on cursor parameters (`NUMBER`, `VARCHAR2` only—writing `p_job VARCHAR2(10)` fails with `PLS-00103`).\n- **`SYS_REFCURSOR` & Weak vs. Strong `REF CURSOR` (Cursor Variables)**:\n  - **What Is a `REF CURSOR`?**: A normal `CURSOR` is locked to one fixed `SELECT` query inside one block. A **`REF CURSOR`** is a **cursor variable** that you can point to *different* `SELECT` queries at runtime (`OPEN v_rc FOR SELECT ...;`) and pass out of stored procedures (`OUT`) to Java, Python, or another PL/SQL block!\n  - **Strong vs. Weak `REF CURSOR` Comparison (Exam Classic)**:\n    | Feature | Strong `REF CURSOR` | Weak `REF CURSOR` (`SYS_REFCURSOR`) |\n    | :--- | :--- | :--- |\n    | **Declaration** | Has a **`RETURN` clause**: `TYPE t_emp_rc IS REF CURSOR RETURN employees%ROWTYPE;` | **No `RETURN` clause**: `TYPE t_weak_rc IS REF CURSOR;` (or built-in **`SYS_REFCURSOR`**) |\n    | **Flexibility** | **Strict**: Every `OPEN ... FOR` query must return the exact same column structure | **Flexible**: Can open *any* `SELECT` query with any number/type of columns |\n    | **Error Checking** | Catches column mismatches at **compile time** (`PLS-00382`) | No compile check—mismatch fails at **runtime** (`ROWTYPE_MISMATCH` / `ORA-06504`) |\n  - **Trap**: Neither Strong nor Weak `REF CURSOR` can be used in a Cursor `FOR` loop (`FOR r IN v_rc LOOP`)—you must use `OPEN` / `FETCH` / `CLOSE`.\n\n## 5. Locking Rows with FOR UPDATE & WHERE CURRENT OF\n- **`FOR UPDATE` Clause (Prevent Concurrent Edits)**:\n  ```sql\n  CURSOR c_lock IS\n    SELECT employee_id, salary FROM employees WHERE department_id = 60\n    FOR UPDATE OF salary NOWAIT;\n  ```\n  - Immediately **locks** all matching rows as soon as `OPEN` runs, stopping other users from modifying them until your transaction finishes (`NOWAIT` fails right away with `ORA-00054` if someone else already holds a lock; `WAIT 5` waits 5 seconds).\n- **`WHERE CURRENT OF <cursor_name>`**:\n  - Clean shortcut inside `UPDATE` or `DELETE` meaning *\"update/delete the exact row my cursor is sitting on right now\"*:\n    `UPDATE employees SET salary = salary * 1.1 WHERE CURRENT OF c_lock;`\n- **The `COMMIT` Inside `FOR UPDATE` Loop Trap (`ORA-01002`)**:\n  - Running `COMMIT` (or `ROLLBACK`) *inside* a `FOR UPDATE` loop unlocks all rows and **breaks the open cursor**!\n  - The very next `FETCH` crashes with **`ORA-01002: fetch out of sequence`**. Always put `COMMIT;` *after* the cursor closes.\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: Full 4-stage explicit cursor lifecycle (DECLARE, OPEN, FETCH, CLOSE)\nDECLARE\n  CURSOR c_dept90 IS SELECT last_name, salary FROM employees WHERE department_id = 90;\n  v_name employees.last_name%TYPE;\n  v_sal  employees.salary%TYPE;\nBEGIN\n  OPEN c_dept90;\n  LOOP\n    FETCH c_dept90 INTO v_name, v_sal;\n    EXIT WHEN c_dept90%NOTFOUND;\n    DBMS_OUTPUT.PUT_LINE(v_name || ': ' || v_sal);\n  END LOOP;\n  CLOSE c_dept90;\nEND;\n/",
          "output": "King: 24000\nKochhar: 17000\nDe Haan: 17000"
        },
        {
          "sql": "-- Exam Trap: Calling OPEN twice without closing raises CURSOR_ALREADY_OPEN (ORA-06511)\nDECLARE\n  CURSOR c_emp IS SELECT employee_id FROM employees;\nBEGIN\n  OPEN c_emp;\n  OPEN c_emp;\nEXCEPTION\n  WHEN CURSOR_ALREADY_OPEN THEN\n    DBMS_OUTPUT.PUT_LINE('ORA-06511 Caught: Cursor already open!');\n    CLOSE c_emp;\nEND;\n/",
          "output": "ORA-06511 Caught: Cursor already open!"
        }
      ],
      "2": [
        {
          "sql": "-- Standard: Checking %NOTFOUND immediately after FETCH and tracking %ROWCOUNT\nDECLARE\n  CURSOR c_it IS SELECT last_name FROM employees WHERE department_id = 60;\n  v_name employees.last_name%TYPE;\nBEGIN\n  OPEN c_it;\n  DBMS_OUTPUT.PUT_LINE('Before 1st fetch ROWCOUNT = ' || c_it%ROWCOUNT);\n  LOOP\n    FETCH c_it INTO v_name;\n    EXIT WHEN c_it%NOTFOUND; -- Placed BEFORE processing to avoid duplicate last row!\n    DBMS_OUTPUT.PUT_LINE('Row ' || c_it%ROWCOUNT || ': ' || v_name);\n  END LOOP;\n  CLOSE c_it;\nEND;\n/",
          "output": "Before 1st fetch ROWCOUNT = 0\nRow 1: Hunold\nRow 2: Ernst"
        },
        {
          "sql": "-- Exam Trap: Checking %ROWCOUNT or FETCHing after CLOSE raises INVALID_CURSOR (ORA-01001)\nDECLARE\n  CURSOR c_emp IS SELECT last_name FROM employees;\n  v_name employees.last_name%TYPE;\nBEGIN\n  OPEN c_emp;\n  CLOSE c_emp;\n  FETCH c_emp INTO v_name; -- Cursor is already closed!\nEXCEPTION\n  WHEN INVALID_CURSOR THEN\n    DBMS_OUTPUT.PUT_LINE('ORA-01001 Caught: Cursor is not open!');\nEND;\n/",
          "output": "ORA-01001 Caught: Cursor is not open!"
        }
      ],
      "3": [
        {
          "sql": "-- Standard: Inline Cursor FOR loop handles record declaration, OPEN, FETCH, EXIT, and CLOSE\nBEGIN\n  FOR r_dept IN (SELECT department_id, department_name FROM departments WHERE department_id <= 20) LOOP\n    DBMS_OUTPUT.PUT_LINE(r_dept.department_id || ' - ' || r_dept.department_name);\n  END LOOP;\nEND;\n/",
          "output": "10 - Administration\n20 - Marketing"
        },
        {
          "sql": "-- Exam Trap: Manually calling OPEN on a cursor used in a Cursor FOR loop\nDECLARE\n  CURSOR c_depts IS SELECT department_id FROM departments;\nBEGIN\n  OPEN c_depts; -- FOR loop also tries to OPEN it!\n  FOR r IN c_depts LOOP\n    NULL;\n  END LOOP;\nEND;\n/",
          "output": "ORA-06511: PL/SQL: cursor already open"
        }
      ],
      "4": [
        {
          "sql": "-- Standard: Parameterized cursor reused with different inputs\nDECLARE\n  CURSOR c_sal (p_dept NUMBER, p_min NUMBER DEFAULT 15000) IS\n    SELECT last_name, salary FROM employees WHERE department_id = p_dept AND salary >= p_min;\nBEGIN\n  FOR r IN c_sal(90, 20000) LOOP\n    DBMS_OUTPUT.PUT_LINE('High: ' || r.last_name);\n  END LOOP;\n  FOR r IN c_sal(20, 10000) LOOP\n    DBMS_OUTPUT.PUT_LINE('Dept 20: ' || r.last_name);\n  END LOOP;\nEND;\n/",
          "output": "High: King\nDept 20: Hartstein"
        },
        {
          "sql": "-- Weak REF CURSOR (No RETURN clause): Same variable can open completely different queries\nDECLARE\n  TYPE emp_cur_type IS REF CURSOR;\n  c_emp emp_cur_type;\nBEGIN\n  OPEN c_emp FOR\n    SELECT * FROM employees;\n  CLOSE c_emp;\n\n  OPEN c_emp FOR\n    SELECT department_id FROM departments;\n  CLOSE c_emp;\nEND;\n/",
          "output": "PL/SQL procedure successfully completed.\nNote: SYS_REFCURSOR is Oracle's predefined weak REF CURSOR (can also be returned via OUT parameter)."
        },
        {
          "sql": "-- Strong REF CURSOR (With RETURN clause): Locked to employees%ROWTYPE at compile time\nDECLARE\n  TYPE emp_cur_type IS REF CURSOR\n    RETURN employees%ROWTYPE;\n  c_emp emp_cur_type;\nBEGIN\n  OPEN c_emp FOR\n    SELECT * FROM employees;\n  CLOSE c_emp;\nEND;\n/",
          "output": "PL/SQL procedure successfully completed.\nNote: Opening c_emp for SELECT department_id FROM departments fails compilation (PLS-00382)."
        }
      ],
      "5": [
        {
          "sql": "-- Standard: Locking rows with FOR UPDATE NOWAIT and updating via WHERE CURRENT OF\nDECLARE\n  CURSOR c_upd IS\n    SELECT employee_id, salary FROM employees WHERE department_id = 90 FOR UPDATE OF salary NOWAIT;\nBEGIN\n  FOR r IN c_upd LOOP\n    UPDATE employees SET salary = salary + 500 WHERE CURRENT OF c_upd;\n  END LOOP;\n  COMMIT; -- Committed strictly AFTER cursor loop finishes!\nEND;\n/",
          "output": "PL/SQL procedure successfully completed.\nNote: Committing INSIDE a FOR UPDATE loop triggers ORA-01002: fetch out of sequence on next iteration."
        }
      ]
    }
  },
  {
    "id": "plsql_exception_handling",
    "title": "7. Exception Handling & Propagation",
    "folder": "plsql_exception_handling",
    "track": "PLSQL",
    "content": "# Exception Handling & Propagation - Notes\n\n## 1. Exception Section Anatomy & Predefined Exceptions\n- **Purpose**: Catches runtime errors cleanly inside the `EXCEPTION` section instead of letting the whole program crash.\n- **Syntax**:\n  ```sql\n  EXCEPTION\n    WHEN exception_name1 OR exception_name2 THEN\n      ...\n    WHEN OTHERS THEN\n      ...\n  ```\n- **Essential Built-In (Predefined) Exceptions**:\n  | Exception Name | Error Code | When It Happens |\n  | :--- | :--- | :--- |\n  | **`NO_DATA_FOUND`** | `ORA-01403` (`SQLCODE = +100`) | `SELECT ... INTO` gets 0 rows, or reading a deleted/missing collection index |\n  | **`TOO_MANY_ROWS`** | `ORA-01422` (`-1422`) | `SELECT ... INTO` gets 2 or more rows |\n  | **`ZERO_DIVIDE`** | `ORA-01476` (`-1476`) | Dividing by zero (`x / 0`) |\n  | **`VALUE_ERROR`** | `ORA-06502` (`-6502`) | Bad number/string conversion, text too long for variable, or `NULL` assigned to `NOT NULL` in **PL/SQL code** |\n  | **`INVALID_NUMBER`** | `ORA-01722` (`-1722`) | Failed text-to-number conversion inside a **SQL statement** |\n  | **`DUP_VAL_ON_INDEX`** | `ORA-00001` (`-1`) | Inserting/updating a duplicate value into a `PRIMARY KEY` or `UNIQUE` column |\n  | **`CURSOR_ALREADY_OPEN`** | `ORA-06511` (`-6511`) | Opening an already open cursor |\n  | **`INVALID_CURSOR`** | `ORA-01001` (`-1001`) | `FETCH` or `CLOSE` on an unopened/closed cursor |\n  | **`CASE_NOT_FOUND`** | `ORA-06592` (`-6592`) | `CASE` statement finds no matching `WHEN` and has no `ELSE` |\n- **Exam Classic (`VALUE_ERROR` vs. `INVALID_NUMBER`)**:\n  - `v_n := TO_NUMBER('abc');` (inside PL/SQL) → raises **`VALUE_ERROR`** (`ORA-06502`).\n  - `SELECT TO_NUMBER('abc') INTO v_n FROM DUAL;` (inside SQL) → raises **`INVALID_NUMBER`** (`ORA-01722`).\n  - *Note*: `NO_DATA_FOUND` is the **only** error with a positive `SQLCODE` (`+100`); all other Oracle errors return negative codes.\n\n## 2. Non-Predefined Oracle Exceptions (PRAGMA EXCEPTION_INIT)\n- **What Is This For?**: Oracle has thousands of `ORA-` error numbers (like `ORA-02292: child record found` when deleting a department that still has employees, or `ORA-01400: cannot insert NULL`) that do **not** have built-in names like `NO_DATA_FOUND`.\n- **How to Give One a Catchable Name**: Declare your own `EXCEPTION` variable in `DECLARE`, then link it to that Oracle error number using `PRAGMA EXCEPTION_INIT(name, -number);`:\n  ```sql\n  DECLARE\n    e_child_exists EXCEPTION;\n    PRAGMA EXCEPTION_INIT(e_child_exists, -2292); -- Links e_child_exists to ORA-02292\n  BEGIN\n    DELETE FROM departments WHERE department_id = 90;\n  EXCEPTION\n    WHEN e_child_exists THEN\n      DBMS_OUTPUT.PUT_LINE('Cannot delete department while employees still belong to it.');\n  END;\n  ```\n- **Rule**: `PRAGMA EXCEPTION_INIT` must appear in `DECLARE` right after your `EXCEPTION` declaration.\n\n## 3. User-Defined Exceptions & RAISE_APPLICATION_ERROR\n- **Two Ways to Trigger Your Own Business Rules** *(e.g. rejecting negative salary or out-of-stock order)*:\n  1. **User-Defined `EXCEPTION` (`RAISE e_name;`)**:\n     - Declare `e_invalid_sal EXCEPTION;` in `DECLARE`, trigger manually with **`RAISE e_invalid_sal;`**, and catch it in `EXCEPTION` with `WHEN e_invalid_sal THEN`.\n     - If you forget to catch it, the caller just sees a generic error: `ORA-06510: PL/SQL: unhandled user-defined exception`.\n  2. **`RAISE_APPLICATION_ERROR(error_num, message [, keep_errors])`**:\n     - Built-in procedure that immediately stops execution and sends **both a custom error code AND your custom error message** back to the caller/app (no `DECLARE` needed!).\n     - **Valid Code Range Trap**: Your `error_num` **MUST be between `-20000` and `-20999`**. Using `-25000` or `-1` crashes with:\n       `ORA-21000: error number argument to raise_application_error of ... is out of range`.\n     - Optional 3rd argument (`TRUE`/`FALSE`, default `FALSE`): `TRUE` keeps earlier errors stacked underneath; `FALSE` replaces the stack with just your message.\n\n## 4. WHEN OTHERS, SQLCODE & SQLERRM\n- **`WHEN OTHERS` (Catch-All Safety Net)**:\n  - Catches any unexpected error not matched by earlier `WHEN` clauses.\n  - **Must Be Last Trap**: `WHEN OTHERS` **must always be the final handler** at the bottom of `EXCEPTION`. Putting another `WHEN` after `WHEN OTHERS` fails compilation with:\n    `PLS-00370: OTHERS handler must be last among the exception handlers of a block`.\n- **Inspecting Error Details (`SQLCODE` & `SQLERRM`)**:\n  - `SQLCODE`: Gives the numeric error code (e.g., `-1422`, `+100` for `NO_DATA_FOUND`, or `0` when no error happened).\n  - `SQLERRM`: Gives the readable text error message (`SQLERRM(-1403)` looks up the message for code `-1403`).\n- **Direct SQL Logging Trap**:\n  - You **cannot** put `SQLCODE` or `SQLERRM` directly inside an `INSERT INTO error_log VALUES (SQLCODE, SQLERRM);` SQL statement (`ORA-00904` / `PLS-00231`).\n  - **Fix**: Copy them into local variables first (`v_code := SQLCODE; v_msg := SUBSTR(SQLERRM, 1, 200);`), then `INSERT` those variables!\n\n## 5. Exception Propagation & The Declaration Trap\n- **How Uncaught Errors Travel (Propagation)**:\n  - Suppose an error happens inside a nested **inner** block:\n    1. If the inner block **catches and handles** it, PL/SQL finishes the inner handler and **continues running normally** on the very next line of the outer block!\n    2. If the inner block does **not** catch it, the error **bubbles upward** to the outer block's `EXCEPTION` section.\n    3. If **no** block catches it at all, PL/SQL automatically rolls back uncommitted changes from that failed block and returns the error to the caller.\n- **The Declaration Section Trap (Exam Classic)**:\n  - If an error happens while initializing a variable inside **`DECLARE`** (e.g., `v_code VARCHAR2(2) := 'TOOLONG';`), **that block's own `EXCEPTION` section CANNOT catch it!**\n  - Why? `EXCEPTION` only protects code between `BEGIN` and `EXCEPTION`. A `DECLARE` crash immediately bubbles outward to the enclosing outer block (or caller).\n- **Errors Inside Handlers & Re-Raising (`RAISE;`)**:\n  - Calling bare **`RAISE;`** inside an `EXCEPTION` handler re-throws the exact same error outward to the caller (commonly used after logging the error to a table so the caller still knows it failed).\n",
    "examples": {
      "1": [
        {
          "sql": "-- Exam Distinction: String conversion error in PL/SQL raises VALUE_ERROR; in SQL raises INVALID_NUMBER\nDECLARE\n  v_num NUMBER;\nBEGIN\n  v_num := TO_NUMBER('ABC'); -- Procedural conversion\nEXCEPTION\n  WHEN VALUE_ERROR THEN\n    DBMS_OUTPUT.PUT_LINE('Caught VALUE_ERROR (ORA-06502) in PL/SQL');\n  WHEN INVALID_NUMBER THEN\n    DBMS_OUTPUT.PUT_LINE('Caught INVALID_NUMBER (ORA-01722)');\nEND;\n/",
          "output": "Caught VALUE_ERROR (ORA-06502) in PL/SQL"
        },
        {
          "sql": "-- Standard: Catching DUP_VAL_ON_INDEX (ORA-00001) on primary/unique key violation\nBEGIN\n  INSERT INTO departments (department_id, department_name) VALUES (10, 'Duplicate Dept');\nEXCEPTION\n  WHEN DUP_VAL_ON_INDEX THEN\n    DBMS_OUTPUT.PUT_LINE('ORA-00001 Caught: Department ID 10 already exists!');\nEND;\n/",
          "output": "ORA-00001 Caught: Department ID 10 already exists!"
        }
      ],
      "2": [
        {
          "sql": "-- Standard: Associating a non-predefined ORA error (-2292) via PRAGMA EXCEPTION_INIT\nDECLARE\n  e_child_found EXCEPTION;\n  PRAGMA EXCEPTION_INIT(e_child_found, -2292);\nBEGIN\n  DELETE FROM departments WHERE department_id = 90;\nEXCEPTION\n  WHEN e_child_found THEN\n    DBMS_OUTPUT.PUT_LINE('ORA-02292 Caught: Child employee records exist!');\nEND;\n/",
          "output": "ORA-02292 Caught: Child employee records exist!"
        }
      ],
      "3": [
        {
          "sql": "-- Pattern 1: User-defined EXCEPTION declared, manually raised with RAISE, and caught locally\nDECLARE\n  e_invalid_sal EXCEPTION;\n  v_sal         NUMBER := -500;\nBEGIN\n  IF v_sal < 0 THEN\n    RAISE e_invalid_sal;\n  END IF;\nEXCEPTION\n  WHEN e_invalid_sal THEN\n    DBMS_OUTPUT.PUT_LINE('Caught custom rule: Salary must be positive!');\nEND;\n/",
          "output": "Caught custom rule: Salary must be positive!"
        },
        {
          "sql": "-- Pattern 2: RAISE_APPLICATION_ERROR sends custom code (-20000..-20999) + message to caller\nDECLARE\n  v_sal NUMBER := -500;\nBEGIN\n  IF v_sal < 0 THEN\n    RAISE_APPLICATION_ERROR(-20001, 'Salary cannot be negative!');\n  END IF;\nEND;\n/",
          "output": "ORA-20001: Salary cannot be negative!"
        },
        {
          "sql": "-- Exam Trap: Using error number outside -20000..-20999 raises ORA-21000\nBEGIN\n  RAISE_APPLICATION_ERROR(-25000, 'Out of range');\nEND;\n/",
          "output": "ORA-21000: error number argument to raise_application_error of -25000 is out of range"
        }
      ],
      "4": [
        {
          "sql": "-- Standard: Assign SQLCODE and SQLERRM to variables before logging into SQL table\nDECLARE\n  v_err_code NUMBER;\n  v_err_msg  VARCHAR2(200);\n  v_res      NUMBER;\nBEGIN\n  v_res := 10 / 0;\nEXCEPTION\n  WHEN OTHERS THEN\n    v_err_code := SQLCODE;\n    v_err_msg  := SUBSTR(SQLERRM, 1, 200);\n    DBMS_OUTPUT.PUT_LINE('Code: ' || v_err_code || ' | Msg: ' || v_err_msg);\nEND;\n/",
          "output": "Code: -1476 | Msg: ORA-01476: divisor is equal to zero"
        },
        {
          "sql": "-- Exam Trap: Placing another WHEN handler after WHEN OTHERS fails compilation\nBEGIN\n  NULL;\nEXCEPTION\n  WHEN OTHERS THEN NULL;\n  WHEN NO_DATA_FOUND THEN NULL;\nEND;\n/",
          "output": "PLS-00370: OTHERS handler must be last among the exception handlers of a block"
        }
      ],
      "5": [
        {
          "sql": "-- Exam Trap: Error in DECLARE section bypasses the same block's EXCEPTION handler!\nBEGIN\n  DECLARE\n    v_code VARCHAR2(2) := 'TOOLONG'; -- Fails in DECLARE!\n  BEGIN\n    NULL;\n  EXCEPTION\n    WHEN VALUE_ERROR THEN\n      DBMS_OUTPUT.PUT_LINE('Inner handler NEVER runs!');\n  END;\nEXCEPTION\n  WHEN VALUE_ERROR THEN\n    DBMS_OUTPUT.PUT_LINE('Caught only by the OUTER block handler!');\nEND;\n/",
          "output": "Caught only by the OUTER block handler!"
        },
        {
          "sql": "-- Standard: Logging an error and using bare RAISE; to re-throw the exact exception outward\nBEGIN\n  DECLARE\n    v_res NUMBER;\n  BEGIN\n    v_res := 10 / 0;\n  EXCEPTION\n    WHEN ZERO_DIVIDE THEN\n      DBMS_OUTPUT.PUT_LINE('Step 1: Logged divide-by-zero locally...');\n      RAISE; -- Re-throws the exact same ZERO_DIVIDE outward\n  END;\nEXCEPTION\n  WHEN ZERO_DIVIDE THEN\n    DBMS_OUTPUT.PUT_LINE('Step 2: Outer block also notified via RAISE!');\nEND;\n/",
          "output": "Step 1: Logged divide-by-zero locally...\nStep 2: Outer block also notified via RAISE!"
        }
      ]
    }
  },
  {
    "id": "plsql_procedures",
    "title": "8. Stored Procedures & Parameters",
    "folder": "plsql_procedures",
    "track": "PLSQL",
    "content": "# Stored Procedures & Parameter Modes - Notes\n\n## 1. Creating, Compiling & Invoking Stored Procedures\n- **What Is a Stored Procedure?**: A named PL/SQL block **saved permanently in the database** to perform an action (like giving raises, inserting logs, or running business steps).\n- **Syntax**:\n  ```sql\n  CREATE OR REPLACE PROCEDURE raise_salary (\n    p_emp_id IN NUMBER,\n    p_amount IN NUMBER DEFAULT 500\n  ) IS\n    v_old_sal employees.salary%TYPE; -- Uses IS/AS instead of DECLARE!\n  BEGIN\n    UPDATE employees SET salary = salary + p_amount WHERE employee_id = p_emp_id;\n  END raise_salary;\n  /\n  ```\n- **Syntax Rules**:\n  - Always uses **`IS` or `AS`** before local variables—**never `DECLARE`**.\n  - `OR REPLACE` updates the procedure cleanly without erasing existing `GRANT EXECUTE` permissions given to other users.\n- **How to Run (Call) It**:\n  - From inside another PL/SQL block: `raise_salary(100, 1000);` (no `EXEC`).\n  - From SQL*Plus / SQL Developer prompt: `EXECUTE raise_salary(100, 1000);` or `EXEC raise_salary(100);`.\n  - Using SQL `CALL`: `CALL raise_salary(100, 1000);` (must include `()` even if there are zero arguments!).\n- **Debugging & Deleting**: Run `SHOW ERRORS PROCEDURE raise_salary;` (or query `USER_ERRORS`) to see compilation mistakes; remove with `DROP PROCEDURE proc_name;`.\n\n## 2. Parameter Modes: IN, OUT, IN OUT\n- **Plain-English Meaning**:\n  - **`IN`** *(Default)*: Caller passes data **into** the procedure. The procedure can read it like a constant, **never change it**.\n  - **`OUT`**: Procedure sends a result **back out** into the caller's variable. Whatever value the caller's variable had before calling gets **wiped to `NULL`** when the procedure starts!\n  - **`IN OUT`**: Caller passes an initial value **in**, the procedure updates it, and sends the modified value **back out** in that same variable.\n- **Comparison Table**:\n  | Mode | Default? | What Caller Must Pass | Inside Procedure | Caller Sees New Value? |\n  | :--- | :--- | :--- | :--- | :--- |\n  | **`IN`** | **Yes** | Value, `'abc'`, `10+5`, constant, or variable | **Read-only** (cannot assign to it) | N/A |\n  | **`OUT`** | No | **Must be a variable** (cannot pass `'abc'` or `10`) | Starts as `NULL`; assign result to it | Yes (only if no crash/exception) |\n  | **`IN OUT`** | No | **Must be a variable** | Reads initial value AND overwrites it | Yes (only if no crash/exception) |\n- **4 Classic Parameter Traps**:\n  1. **No Sizes Allowed in Parameter Types**: Parameter headers must omit widths (`p_name VARCHAR2`, `p_id NUMBER`). Writing `p_name VARCHAR2(30)` fails compilation (`PLS-00103`).\n  2. **Trying to Modify an `IN` Parameter**: Writing `p_emp_id := 200;` inside the procedure fails with `PLS-00363: expression 'P_EMP_ID' cannot be used as an assignment target`.\n  3. **Passing Literal to `OUT` / `IN OUT`**: Calling `get_dept(10, 'SALES')` when the 2nd param is `OUT` fails with `PLS-00363: expression 'SALES' cannot be used as an assignment target` (must pass a writable variable like `v_dept`).\n  4. **Crash Leaves Caller Variable Unchanged**: If an unhandled exception aborts the procedure partway through, `OUT`/`IN OUT` changes are **not** copied back to the caller's variable.\n\n## 3. Parameter Passing Notations & DEFAULT\n- **Three Ways to Pass Arguments**:\n  1. **Positional**: `adjust_pay(100, 500, 0.1);` — matched strictly in left-to-right order.\n  2. **Named (`=>`)**: `adjust_pay(p_pct => 0.1, p_emp_id => 100);` — any order is fine; lets you skip middle parameters that have `DEFAULT` values!\n  3. **Mixed**: Positional arguments **first**, named (`=>`) arguments **after** (`adjust_pay(100, p_pct => 0.1);`).\n- **Order Trap (`PLS-00312`)**: Putting a positional value *after* a named argument (`adjust_pay(p_emp_id => 100, 500);`) fails compilation with:\n  `PLS-00312: a positional parameter association may not follow a named association`.\n- **`DEFAULT` Rule**: Only `IN` parameters can have `DEFAULT` (or `:=`). Putting `DEFAULT` on `OUT` or `IN OUT` raises `PLS-00230: OUT and IN OUT formal parameters may not have default expressions`.\n",
    "examples": {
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
    }
  },
  {
    "id": "plsql_functions",
    "title": "9. Stored Functions & SQL Callability",
    "folder": "plsql_functions",
    "track": "PLSQL",
    "content": "# Stored Functions & SQL Callability - Notes\n\n## 1. Creating Functions & The Mandatory RETURN Rules\n- **Purpose**: A named PL/SQL block specifically built to **calculate and send back (`RETURN`) a single value**—just like built-in SQL functions (`UPPER`, `ROUND`, `NVL`).\n- **Syntax**:\n  ```sql\n  CREATE OR REPLACE FUNCTION get_annual_sal (p_emp_id IN NUMBER)\n    RETURN NUMBER\n  IS\n    v_sal employees.salary%TYPE;\n  BEGIN\n    SELECT salary * 12 INTO v_sal FROM employees WHERE employee_id = p_emp_id;\n    RETURN v_sal;\n  END get_annual_sal;\n  /\n  ```\n- **Two Strict `RETURN` Traps**:\n  1. **Header Return Clause**: Must say `RETURN datatype` **without** length/size (`RETURN VARCHAR2`, never `RETURN VARCHAR2(20)`).\n  2. **The `ORA-06503` Runtime Trap**: Every reachable branch (`IF`/`ELSIF`/`ELSE`) must run a `RETURN value;`! Notice Oracle lets the function **compile** even if you forget `ELSE`, and only crashes **at runtime** when that missing branch hits `END;` without returning:\n     `ORA-06503: PL/SQL: Function returned without value`.\n- **Immediate Exit**: Running `RETURN value;` immediately exits the function back to the caller (any lines written after `RETURN` in that branch are skipped).\n\n## 2. Stored Procedures vs. Stored Functions Comparison\n- | Feature | Stored Procedure | Stored Function |\n  | :--- | :--- | :--- |\n  | **Main Job** | Perform an action (updates, inserts, logs) | Calculate and return a single answer |\n  | **`RETURN` in Header** | Not allowed | **Mandatory** |\n  | **`RETURN` Statement** | Optional (`RETURN;` just exits early with no value) | **Mandatory** (`RETURN val;` sends back the answer) |\n  | **Usable in `SELECT` / `WHERE`?** | **No** (never allowed inside SQL queries) | **Yes** (as long as purity rules are followed) |\n  | **How to Call** | Standalone statement: `proc_name(args);` | Part of an expression: `v_x := fn_name(args);` or `SELECT fn_name(col) ...` |\n- **Standalone Call Trap**: Calling a function as a standalone command (`get_annual_sal(100);` or `EXEC get_annual_sal(100);`) without saving/using its return value fails with:\n  `PLS-00221: 'GET_ANNUAL_SAL' is not a procedure or is undefined`.\n\n## 3. Calling PL/SQL Functions from SQL Statements (Purity & Restrictions)\n- You can use your custom PL/SQL functions right inside `SELECT`, `WHERE`, `GROUP BY`, `ORDER BY`, `VALUES`, and `SET` (e.g., `SELECT last_name, get_tax(salary) FROM employees;`).\n- **Why SQL Restricts Functions**: When a `SELECT` query reads rows, Oracle promises it is only *reading* data cleanly without changing the database halfway through. So Oracle bans side-effects inside SQL-called functions:\n- **6 Mandatory Rules for Calling a Function Inside SQL**:\n  1. **Must Return a SQL Type**: Return value must be a valid SQL column type (`NUMBER`, `VARCHAR2`, `DATE`). Returning PL/SQL-only types (`BOOLEAN`, `RECORD`, Associative Array) crashes SQL with `ORA-00902: invalid datatype` or `PLS-00382`.\n  2. **`IN` Parameters Only**: Functions with `OUT` or `IN OUT` parameters **cannot** run inside SQL (`ORA-06572: Function ... has out arguments`).\n  3. **No DML Inside `SELECT` (`ORA-14551`)**: A function called from `SELECT` cannot execute `INSERT`, `UPDATE`, `DELETE`, or `MERGE` (unless marked autonomous):\n     `ORA-14551: cannot perform a DML operation inside a query`.\n  4. **No `COMMIT` / `ROLLBACK` or DDL**: Trying to `COMMIT`, `ROLLBACK`, or alter tables inside a SQL-called function fails with `ORA-14552: cannot perform a DDL, commit or rollback inside a query or DML`.\n  5. **Cannot Read/Edit the Same Table Being Updated**: A function called inside `UPDATE employees` or `DELETE FROM employees` cannot query or edit `employees` (`ORA-04091`).\n  6. **`DETERMINISTIC` Keyword**: Required in the header (`RETURN NUMBER DETERMINISTIC IS`) if you want to build a **Function-Based Index** on that function (raises `ORA-30553` if missing).\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: Function with header RETURN type and guaranteed RETURN on all paths\nCREATE OR REPLACE FUNCTION get_bonus (p_sal IN NUMBER) RETURN NUMBER IS\nBEGIN\n  IF p_sal > 10000 THEN\n    RETURN p_sal * 0.15;\n  ELSE\n    RETURN p_sal * 0.10;\n  END IF;\nEND;\n/\nSELECT get_bonus(20000) AS bonus FROM DUAL;",
          "output": "     BONUS\n----------\n      3000"
        },
        {
          "sql": "-- Exam Trap: Missing RETURN on a reachable path triggers ORA-06503 at runtime\nCREATE OR REPLACE FUNCTION bad_bonus (p_sal IN NUMBER) RETURN NUMBER IS\nBEGIN\n  IF p_sal > 10000 THEN\n    RETURN p_sal * 0.15;\n  END IF;\nEND;\n/\nSELECT bad_bonus(5000) FROM DUAL;",
          "output": "ORA-06503: PL/SQL: Function returned without value"
        }
      ],
      "2": [
        {
          "sql": "-- Standard: Calling a function inside PL/SQL expression vs inside SQL SELECT\nDECLARE\n  v_bonus NUMBER;\nBEGIN\n  v_bonus := get_bonus(12000);\n  DBMS_OUTPUT.PUT_LINE('PL/SQL Bonus: ' || v_bonus);\nEND;\n/\nSELECT last_name, get_bonus(salary) AS bonus FROM employees WHERE employee_id = 100;",
          "output": "PL/SQL Bonus: 1800\n\nLAST_NAME   BONUS\n--------- -------\nKing         3600"
        },
        {
          "sql": "-- Exam Trap: Calling a function as a standalone procedure statement fails\nBEGIN\n  get_bonus(5000); -- Return value ignored!\nEND;\n/",
          "output": "PLS-00221: 'GET_BONUS' is not a procedure or is undefined"
        }
      ],
      "3": [
        {
          "sql": "-- Exam Trap 1: Calling a function that performs DML from inside a SELECT query\nCREATE OR REPLACE FUNCTION log_and_get (p_id NUMBER) RETURN NUMBER IS\nBEGIN\n  INSERT INTO audit_log VALUES (p_id, SYSDATE);\n  RETURN p_id * 2;\nEND;\n/\nSELECT log_and_get(employee_id) FROM employees WHERE employee_id = 100;",
          "output": "ORA-14551: cannot perform a DML operation inside a query"
        },
        {
          "sql": "-- Exam Trap 2: Calling a function returning BOOLEAN inside a SQL query\nCREATE OR REPLACE FUNCTION is_high_paid (p_sal NUMBER) RETURN BOOLEAN IS\nBEGIN\n  RETURN p_sal > 15000;\nEND;\n/\nSELECT last_name FROM employees WHERE is_high_paid(salary);",
          "output": "ORA-00902: invalid datatype"
        }
      ]
    }
  },
  {
    "id": "plsql_packages",
    "title": "10. Packages (Spec, Body & State)",
    "folder": "plsql_packages",
    "track": "PLSQL",
    "content": "# Packages (Spec, Body & State) - Notes\n\n## 1. Package Specification vs. Package Body\n- **What is a Package?**: A named folder/container in the database that groups related variables, constants, cursors, exceptions, procedures, and functions together in one organized unit.\n- **Two Separate Parts**:\n  1. **Package Specification (Spec — The Public Menu)**: Lists **what outsiders are allowed to see and call** (procedure/function headers, public variables/constants). Must be compiled **first**:\n     ```sql\n     CREATE OR REPLACE PACKAGE emp_pkg IS\n       c_min_sal CONSTANT NUMBER := 3000;\n       PROCEDURE raise_pay (p_emp_id NUMBER, p_amt NUMBER);\n     END emp_pkg;\n     /\n     ```\n  2. **Package Body (The Private Kitchen)**: Contains the **actual code** for everything promised in the Spec, plus any **private** helper variables/procedures that external code cannot see or call directly:\n     ```sql\n     CREATE OR REPLACE PACKAGE BODY emp_pkg IS\n       v_private_counter NUMBER := 0; -- Hidden from callers outside the package!\n       PROCEDURE raise_pay (p_emp_id NUMBER, p_amt NUMBER) IS\n       BEGIN\n         UPDATE employees SET salary = salary + p_amt WHERE employee_id = p_emp_id;\n       END;\n     END emp_pkg;\n     /\n     ```\n- **How to Call Package Items (Always Use Dot Notation: `package_name.item_name`)**:\n  - **Call a Procedure**: `emp_pkg.raise_pay(100, 500);` inside PL/SQL (or `EXEC emp_pkg.raise_pay(100, 500);` / `CALL emp_pkg.raise_pay(100, 500);` from SQL*Plus / SQL Developer).\n  - **Call a Function**: `v_tax := emp_pkg.get_tax(5000);` or inside SQL: `SELECT emp_pkg.get_tax(salary) FROM employees;`.\n  - **Read a Public Constant/Variable**: `DBMS_OUTPUT.PUT_LINE(emp_pkg.c_min_sal);` (trying to access private Body variables like `emp_pkg.v_private_counter` fails with `PLS-00302`).\n  - **Trap**: You can never run `EXEC emp_pkg;` on the package name alone—you must specify `package_name.procedure_name`!\n- **Recompilation Benefit**:\n  - Fixing a bug inside **only the Package Body** does **NOT break or invalidate** other procedures/triggers that call the package (because the public Spec headers didn't change!).\n  - Changing the **Package Spec** invalidates its Body and dependent external callers.\n\n## 2. Bodiless Packages & Session State\n- **Bodiless Packages (Spec Only)**:\n  - If a Package Spec holds *only* shared constants, variables, types, or exceptions (and **zero** procedures/functions/cursors needing code), you don't create a Body at all! Great for storing shared app constants (`app_constants.c_gst_rate`).\n- **Package Session State (Variables Remember Values Between Calls!)**:\n  - Normal variables inside a procedure disappear when the procedure finishes.\n  - **Package-level variables** stay alive in memory for **your entire login session** until you disconnect (keeping their latest value across multiple calls!). Each connected user gets their own private copy.\n  - **`COMMIT` / `ROLLBACK` Trap**: Committing or rolling back SQL changes does **NOT** reset package variables!\n- **One-Time Initialization Block**: Adding an anonymous `BEGIN ... END pkg_name;` section at the very bottom of the Package Body runs **automatically once per session** the first time anyone touches the package (perfect for loading lookup config once).\n\n## 3. Subprogram Overloading Rules & Ambiguity Traps\n- **What is Overloading?**: Creating two or more procedures or functions with the **exact same name** inside the same package that accept different inputs (e.g., `find_emp(100)` looks up by ID, while `find_emp('King')` looks up by name).\n- **3 Classic Overloading Traps**:\n  1. **Return Type Only Trap**: Two functions with identical parameter lists differing *only* in their `RETURN` datatype fail compilation.\n  2. **Parameter Name or Mode Only Trap**: Differing only by parameter names (`p_a` vs `p_b`) or modes (`IN` vs `OUT`) is illegal!\n  3. **Same Datatype Family Trap (`PLS-00307`)**: Overloading with types from the **same family** (`NUMBER` vs `INTEGER` vs `PLS_INTEGER`, or `CHAR` vs `VARCHAR2`) compiles without error in the Spec—but crashes when someone calls it because Oracle can't decide which one to run:\n     `PLS-00307: too many declarations of '...' match this call`!\n",
    "examples": {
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
    }
  },
  {
    "id": "plsql_triggers",
    "title": "11. Database Triggers & Mutating Tables",
    "folder": "plsql_triggers",
    "track": "PLSQL",
    "content": "# Database Triggers - Notes\n\n## 1. DML Trigger Anatomy & Execution Sequence\n- **What is a Trigger?**: PL/SQL code attached to a table or view that Oracle fires **automatically** whenever someone runs `INSERT`, `UPDATE`, or `DELETE`—you never call a trigger directly.\n- **Syntax**:\n  ```sql\n  CREATE OR REPLACE TRIGGER trg_emp_sal_guard\n  BEFORE INSERT OR UPDATE OF salary ON employees\n  FOR EACH ROW\n  WHEN (NEW.salary > 50000) -- Notice: NO ':' colon inside WHEN clause!\n  BEGIN\n    DBMS_OUTPUT.PUT_LINE('High salary audit triggered');\n  END;\n  /\n  ```\n- **Statement-Level vs. Row-Level (CRITICAL)**:\n  - **Statement-Level** *(Default when you omit `FOR EACH ROW`)*: Fires **exactly once** per DML command, whether the `UPDATE` touches 100 rows or **0 rows**!\n  - **Row-Level** *(`FOR EACH ROW`)*: Fires **once for every matching row** (e.g., 3 matching rows = fires 3 times; 0 matching rows = fires 0 times).\n- **The `WHEN` Clause Colon Trap**:\n  - Inside `WHEN (...)`, write `NEW` and `OLD` **WITHOUT** a colon (`WHEN (NEW.salary > 50000)`). Putting `:NEW` in `WHEN` crashes with `ORA-04076: invalid NEW or OLD specification`.\n  - Inside `BEGIN ... END;`, the colon (`:NEW.salary`) is **mandatory**!\n- **Multi-Row Trigger Firing Order**:\n  1. `BEFORE STATEMENT` triggers fire once.\n  2. For each touched row: `BEFORE EACH ROW` → SQL change applied → `AFTER EACH ROW`.\n  3. `AFTER STATEMENT` triggers fire once.\n\n## 2. Correlation Identifiers (:NEW vs. :OLD) & Traps\n- **What Are `:OLD` and `:NEW`?**: Only available in `FOR EACH ROW` triggers—`:OLD` holds the column's value **before** the DML change, and `:NEW` holds the incoming value **after** the change.\n- **Value Table Across DML Events**:\n  | DML Event | `:OLD` Value | `:NEW` Value |\n  | :--- | :--- | :--- |\n  | **`INSERT`** | All columns are **`NULL`** (no old row existed) | New values being inserted |\n  | **`UPDATE`** | Original values before update | Proposed new values |\n  | **`DELETE`** | Original values being deleted | All columns are **`NULL`** (no new row after delete) |\n- **Two Classic Exam Traps**:\n  1. **Missing `FOR EACH ROW` Trap (`ORA-04082`)**: Using `:NEW` or `:OLD` inside a statement-level trigger (where there is no single current row) fails compilation with:\n     `ORA-04082: NEW or OLD references not allowed in table level triggers`.\n  2. **Editing `:NEW` in `AFTER` Triggers (`ORA-04084`)**: Changing a column before saving (e.g., `:NEW.email := UPPER(:NEW.email);`) is **ONLY allowed in `BEFORE EACH ROW`** triggers! Once `AFTER` runs, the row is already written—modifying `:NEW` raises:\n     `ORA-04084: cannot change NEW values for this trigger type`.\n\n## 3. Conditional Predicates (INSERTING, UPDATING, DELETING)\n- **What Are They For?**: When one combined trigger handles multiple events (`BEFORE INSERT OR UPDATE OR DELETE`), these boolean flags tell you **which** operation fired the trigger right now:\n  ```sql\n  IF INSERTING THEN\n    ...\n  ELSIF UPDATING('SALARY') THEN -- Optional specific column check (case-insensitive)\n    ...\n  ELSIF DELETING THEN\n    ...\n  END IF;\n  ```\n- **`UPDATING` vs. `UPDATING('COLUMN')` Rule**:\n  - `UPDATING` (with no column name) returns **`TRUE`** for *any* `UPDATE` on the table.\n  - `UPDATING('SALARY')` (case-insensitive column name) returns **`TRUE` only if `SALARY` is included in the `UPDATE`'s `SET` clause**—if someone runs `UPDATE employees SET department_id = 50;`, `UPDATING` is `TRUE` while `UPDATING('SALARY')` returns **`FALSE`**.\n\n## 4. Transaction Control Restriction (ORA-04092) & Autonomous Transactions\n- **Why Triggers Ban `COMMIT` and `ROLLBACK` (`ORA-04092`)**: Triggers run as part of the user's SQL transaction. If a trigger ran `COMMIT`, it would prematurely lock in changes even if the user later wanted to `ROLLBACK`! So Oracle strictly blocks `COMMIT`/`ROLLBACK`/`SAVEPOINT` inside normal triggers with:\n  `ORA-04092: cannot COMMIT in a trigger` (or `cannot ROLLBACK in a trigger`).\n- **`PRAGMA AUTONOMOUS_TRANSACTION` (Audit Log Exception)**:\n  - Adding `PRAGMA AUTONOMOUS_TRANSACTION;` in the trigger's `DECLARE` section pauses the main transaction and opens an **independent mini-transaction**—allowing you to `INSERT` and `COMMIT` an audit record permanently even if the main DML later rolls back!\n  - **Mandatory `COMMIT`/`ROLLBACK` Rule**: Inside an autonomous trigger, you **must** run explicit `COMMIT;` or `ROLLBACK;` before exiting, or Oracle crashes with `ORA-06519: active autonomous transaction detected and rolled back`.\n\n## 5. The Mutating Table Trap (ORA-04091) & INSTEAD OF Triggers\n- **What is a Mutating Table? (`ORA-04091`)**:\n  - A table that is right in the middle of being changed by `UPDATE`, `DELETE`, `INSERT ... SELECT`, or `ON DELETE CASCADE`—its data is mid-transition and temporarily inconsistent!\n  - **The Error Trap**: Inside a **row-level (`FOR EACH ROW`) trigger**, you **CANNOT run a `SELECT`, `INSERT`, `UPDATE`, or `DELETE` against that same table**! Oracle blocks it with:\n    `ORA-04091: table ... is mutating, trigger/function may not see it`.\n  - **Famous Exception**: A simple single-row `INSERT INTO tbl VALUES (...)` does **not** trigger `ORA-04091`.\n  - **How to Fix It**: Don't query the table row-by-row—save changed IDs in `BEFORE`/`AFTER EACH ROW` and run your table query/validation once in an `AFTER STATEMENT` phase (or use a **Compound Trigger**).\n- **`INSTEAD OF` Triggers (Strictly for Views)**:\n  - Oracle won't let you run normal `INSERT`/`UPDATE`/`DELETE` on complex Views built from `JOIN` or `GROUP BY`.\n  - Attaching an **`INSTEAD OF` trigger** to that View intercepts the DML and lets you run the actual `INSERT`/`UPDATE` into the real underlying tables!\n  - **View Rules**: Always works at row-level (`FOR EACH ROW`); standard `BEFORE`/`AFTER` triggers **cannot** be placed on Views (`ORA-25001: cannot create this trigger type on views`).\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: Row-level trigger uses ':NEW' in body, NO colon inside WHEN clause\nCREATE OR REPLACE TRIGGER trg_cap_check\nBEFORE INSERT OR UPDATE OF salary ON employees\nFOR EACH ROW\nWHEN (NEW.salary > 50000)\nBEGIN\n  RAISE_APPLICATION_ERROR(-20050, 'Salary exceeds company cap of 50000');\nEND;\n/",
          "output": "Trigger created."
        },
        {
          "sql": "-- Exam Trap: Using ':NEW' with a colon inside WHEN clause fails compilation\nCREATE OR REPLACE TRIGGER trg_bad_when\nBEFORE INSERT ON employees\nFOR EACH ROW\nWHEN (:NEW.salary > 50000)\nBEGIN\n  NULL;\nEND;\n/",
          "output": "ORA-04076: invalid NEW or OLD specification"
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
          "sql": "-- Standard: INSTEAD OF trigger makes a read-only join view support INSERT\nCREATE OR REPLACE TRIGGER trg_v_emp_dept_ins\nINSTEAD OF INSERT ON v_emp_dept\nFOR EACH ROW\nBEGIN\n  INSERT INTO employees (employee_id, last_name, department_id)\n  VALUES (:NEW.employee_id, :NEW.last_name, :NEW.department_id);\nEND;\n/",
          "output": "Trigger created."
        }
      ]
    }
  },
  {
    "id": "bip_catalog_folders_archive",
    "title": "1. BI Catalog, Folders & Archive",
    "folder": "bip_catalog_folders_archive",
    "track": "BIP",
    "content": "# BI Catalog, Folders, Archive & Unarchive - Notes\n\n## 1. Reports & Analytics & BI Catalog Basics (`/xmlpserver`)\n- **What is Oracle BI Publisher (BIP)?**: Oracle Fusion's pixel-perfect reporting tool used to extract data via SQL (**Data Model**) and display/deliver it in formatted layouts (**Reports**: PDF, Excel, CSV, RTF, eText).\n- **How to Open It in Oracle Fusion**:\n  - **Quick Panel**: **Navigator -> Tools -> Reports and Analytics** (good for viewing/running existing reports).\n  - **Full Builder Workspace**: Click **Browse Catalog** inside Reports and Analytics (or open `/xmlpserver` / `/analytics`) to create Data Models, design Reports, Archive/Unarchive, and manage Schedules.\n- **Core Catalog File Extensions (High-Yield MCQ)**:\n  | Object Type | Extension (Individual / Archived) | Purpose |\n  | :--- | :--- | :--- |\n  | **Data Model** | **`.xdm`** / **`.xdmz`** | Holds SQL queries, Parameters, LOVs, Event Triggers, and Bursting logic |\n  | **Report** | **`.xdo`** / **`.xdoz`** | Points to a Data Model and holds Layout templates (RTF, XPT, Excel, eText) + properties |\n  | **Folder Archive** | **`.xdrz`** / `.catalog` | Packaged folder backup containing multiple Data Models/Reports |\n\n## 2. Shared Folders vs. My Folders & The Custom Folder Rule\n- **Two Top-Level Areas in BI Catalog**:\n  - **My Folders** *(Local / Personal Folder)*:\n    - Private workspace visible **only to you** (other users, schedules shared with teams, and **ESS Jobs cannot reliably access** someone's private `My Folders`!).\n    - Best used only for personal drafts or quick testing before publishing.\n  - **Shared Folders**:\n    - Central workspace visible across users based on role permissions.\n    - Contains Oracle's out-of-the-box seeded folders (e.g., `/Shared Folders/Financials`, `Supply Chain Management`, `Human Capital Management`).\n- **The Golden `/Shared Folders/Custom` Rule (MCQ Classic)**:\n  - **Never directly edit a seeded Oracle report** inside `/Shared Folders/Financials/...` (or any seeded folder)—future Oracle Fusion patches/upgrades **overwrite** standard folders and wipe your changes!\n  - **Correct Practice**: Click **More -> Customize** on a seeded report (which automatically copies it into `/Shared Folders/Custom/...`), OR copy/save your own custom Data Models & Reports inside **`/Shared Folders/Custom/...`**.\n- **Folder Permissions**: Controlled via **More -> Permissions** on any folder/object to grant **Read**, **Run**, **Write**, or **Full Control** to specific Fusion roles/users.\n\n## 3. Archive & Unarchive (Migrating Reports Between Environments)\n- **What Are Archive and Unarchive?**: Built-in BI Catalog export/import actions used to back up or move Data Models, Reports, and entire folders from one pod/environment to another (e.g., **DEV -> TEST -> PROD**).\n- **How Archive Works**:\n  - Select a Data Model, Report, or Folder -> click **More -> Archive**.\n  - Downloads a single compressed catalog file (`.xdmz` for Data Model, `.xdoz` for Report, or folder archive `.xdrz` / `.catalog`) containing the object metadata and permissions/timestamps if checked (`Keep Permissions`, `Keep Timestamps`).\n- **How Unarchive Works**:\n  - Open the destination folder (e.g., `/Shared Folders/Custom/Finance`) -> click **Tasks -> Unarchive**.\n  - Choose the downloaded archive file and set the **Replace** conflict option:\n    - **`All`**: Overwrites all existing objects with the same name.\n    - **`Old`**: Overwrites only if the existing object is older than the archived one.\n    - **`None`**: Skips objects that already exist in the target folder.\n- **The Broken-Link Migration Trap (CRITICAL MCQ)**:\n  - A Report (`.xdo`) only stores a **path reference** to its Data Model (`.xdm`), NOT the Data Model itself!\n  - If you **Archive** and **Unarchive** *only* the Report (`.xdoz`) into another environment without migrating its Data Model to the exact expected folder path, running the report fails with **`Data model not found`** (you must migrate **both**, or archive the shared folder holding both!).\n\n## 4. Oracle BI / BIP Application Roles\n- **Hierarchy**: **`BI Consumer`** → **`BI Author`** → **`BI Administrator`** *(each higher role inherits everything below it)*.\n  | Role | What It Can Do |\n  | :--- | :--- |\n  | **BI Consumer** | **Run, view, and schedule** existing reports only *(cannot create or edit)* |\n  | **BI Author** | Inherits Consumer + **create/edit reports & layout templates** *(cannot edit Data Models or admin settings)* |\n  | **BI Publisher Data Model Developer** | **Create/edit Data Models** (SQL queries, XML datasets, parameters, bursting) |\n  | **BI Administrator** | **Superuser** — inherits all roles + manages **catalog permissions/ACLs, data sources, delivery channels, & server config** |\n",
    "examples": {}
  },
  {
    "id": "bip_data_model_datasets",
    "title": "2. Data Model: Data Sets & Sample XML",
    "folder": "bip_data_model_datasets",
    "track": "BIP",
    "content": "# Data Model: Data Sets, Links & Sample XML - Notes\n\n## 1. Data Model Overview & Data Sources\n- **What is a Data Model (`.xdm`)?**: The backend data engine of a BI Publisher report. It defines *where* to fetch data, *how* to structure the XML hierarchy, and what inputs (**Parameters / LOVs**) or automation (**Triggers / Bursting**) run with it.\n- **6 Sections Visible Inside the Data Model Editor (Left Pane)**:\n  1. **Data Sets**: SQL queries or external sources returning raw columns/rows.\n  2. **Event Triggers**: PL/SQL functions run `Before Data`, `After Data`, or on `Schedule`.\n  3. **Flexfields**: Pulls dynamic Oracle Key/Descriptive Flexfield segments.\n  4. **List of Values (LOVs)**: Reusable dropdown/menu value lists for parameters.\n  5. **Parameters**: Runtime user filters (`:p_name`) passed into queries.\n  6. **Bursting**: Splits one output XML into individual documents and delivers each to separate recipients.\n- **Fusion Data Sources (Database Connections)**:\n  - **`ApplicationDB_FSCM`**: Financials, Procurement, Projects, & Supply Chain tables.\n  - **`ApplicationDB_HCM`**: Human Capital Management (HR / Payroll / Absence) tables.\n  - **`ApplicationDB_CRM`**: Sales / CX / Customer Engagement tables.\n  - **`ORACLE_BI_EE`**: OTBI Subject Area logical SQL queries.\n\n## 2. Creating SQL Query Data Sets & Query Builder\n- **Supported Data Set Types**: While BI Publisher supports `SQL Query`, `XML File`, `Web Service`, `HTTP`, `LDAP`, and `Oracle BI Analysis`, **SQL Query** is the primary source used in Fusion BIP.\n- **SQL Query Types**:\n  - **Standard SQL**: Normal `SELECT ... FROM ...` query (must start with `SELECT` or `WITH`).\n  - **Procedure Call**: Calls a stored PL/SQL procedure returning a `REF CURSOR`.\n  - **Non-Standard SQL**: Allows special database-specific syntax when Standard SQL parser rejects valid SQL.\n- **Query Builder**: Visual drag-and-drop tool inside the SQL Data Set dialog that lets you pick tables, drag joins between columns, add conditions, and auto-generate SQL without typing table names from memory.\n- **Column Alias Rule**: Every expression (`SUM(amount)`, `COUNT(*)`, `TO_CHAR(...)`) **should have a clean alias** (`AS total_amt`). BI Publisher converts column aliases directly into XML tag names (`<TOTAL_AMT>`) used by your report layout!\n\n## 3. Parent-Child Data Sets, Group Links & Properties\n- **Multiple Data Sets & Parent-Child Linking**:\n  - When a report needs a nested hierarchy (e.g., **Department** header rows containing **Employees** underneath each department), you can create two SQL Data Sets (`G_DEPT` and `G_EMP`).\n  - Click the gear/arrow on a key column (`DEPARTMENT_ID`) in the **Diagram** view and drag a **Create Link** to the matching column in the child Data Set—forming a nested parent-child XML structure!\n- **Group & Element Properties**:\n  - You can rename the Group (`G_1` -> `G_DEPT`), add **Group Filters**, set **XML Tag Name** vs **Display Name**, and control **Value If Null** (e.g., display `'0'` or blank when a numeric XML element is `NULL`).\n- **Summary Column & Global-Level Functions (Diagram View)**:\n  - **Summary Column (Group-Level)**: Computes **`Sum`, `Average`, `Count`, `Minimum`, `Maximum`, `First`, or `Last`** on a child element *per group* (e.g., total salary inside `G_DEPT`) without needing `GROUP BY` in SQL—keeping all detail rows + subtotals in XML.\n  - **Global-Level Functions**: Computes a **grand total** across the entire Data Model.\n\n## 4. Viewing Data & Mandatory \"Save As Sample Data\" Rule\n- **Testing via the `Data` Tab**:\n  - Click **Data** -> pick **Rows** to preview (`5`, `10`, `50`, `100`, `200` — default is `5` rows!) -> click **View**.\n  - **View Formats**:\n    - **Tree View**: Visual expandable hierarchy showing raw `<XML>` structure.\n    - **Table View**: Spreadsheet-like preview to quickly verify rows/columns visually.\n- **Save As Sample Data (CRITICAL EXAM RULE)**:\n  - Clicking **Save As Sample Data** saves the preview XML output directly inside the `.xdm` Data Model file.\n  - **Why It Matters**: Both **Create Report (Layout Editor)** and **Export XML** (for MS Word RTF template testing) rely on this saved Sample Data! Without Sample Data saved, the online Layout Editor (`.xpt`) cannot display fields or preview your design.\n",
    "examples": {
      "2": [
        {
          "sql": "-- Standard SQL Data Set in BIP Data Model (Notice clean aliases -> become XML tag names!)\nSELECT d.department_id   AS dept_id,\n       d.department_name AS dept_name,\n       e.employee_id     AS emp_id,\n       e.last_name       AS emp_name,\n       e.salary          AS emp_sal\nFROM   departments d\nJOIN   employees e ON d.department_id = e.department_id\nWHERE  d.department_id = NVL(:p_dept_id, d.department_id)\nORDER BY d.department_id, e.last_name",
          "output": "<DATA_DS>\n  <G_1>\n    <DEPT_ID>90</DEPT_ID>\n    <DEPT_NAME>Executive</DEPT_NAME>\n    <EMP_ID>100</EMP_ID>\n    <EMP_NAME>King</EMP_NAME>\n    <EMP_SAL>24000</EMP_SAL>\n  </G_1>\n</DATA_DS>"
        }
      ]
    }
  },
  {
    "id": "bip_lov_and_parameters",
    "title": "3. Data Model: LOVs & Parameters",
    "folder": "bip_lov_and_parameters",
    "track": "BIP",
    "content": "# Data Model: List of Values (LOVs) & Parameters - Notes\n\n## 1. List of Values (LOVs) — SQL Query vs. Fixed Data\n- **What is an LOV?**: A dropdown/menu list defined in the Data Model so users can pick valid inputs for a Parameter instead of typing IDs from memory.\n- **Two Types of LOVs**:\n  1. **SQL Query**: Dynamic list fetched live from Fusion tables (e.g., `SELECT name, organization_id FROM hr_operating_units ORDER BY 1`).\n  2. **Fixed Data**: Hardcoded static Label/Value pairs typed manually (great for small fixed lists like Status: `'Approved'` / `'A'`, `'Draft'` / `'D'`).\n- **The 2-Column Display vs. Value Rule (CLASSIC MCQ TRAP)**:\n  - When a SQL Query LOV returns **2 columns**:\n    - **Column 1** = **Display Label** shown to the user in the dropdown (e.g., `department_name`: `'Finance'`).\n    - **Column 2** = **Passed Value** sent into the SQL Parameter (e.g., `department_id`: `3000001`).\n  - If your SQL LOV selects **only 1 column**, that single column is used as **both** the displayed text and the passed value!\n\n## 2. Parameters & SQL Binding (`:p_name`)\n- **What is a Parameter?**: A runtime input field shown above the report so users can filter data (by Date, Business Unit, Status, etc.) before running.\n- **3 Common Parameter Types**:\n  - **Text**: Free-form text/number input box (can use `%` wildcards if SQL uses `LIKE`).\n  - **Menu**: Dropdown/list of values attached to an **LOV** defined in the Data Model.\n  - **Date**: Calendar date picker with a specified **Date Format String** (e.g., `yyyy-MM-dd` or `MM-dd-yyyy`).\n- **How to Bind a Parameter in Your Data Set Query**:\n  - Prefix the exact Parameter **`Name`** with a **colon `:`** inside your SQL `WHERE` clause:\n    `WHERE department_id = :p_dept_id AND hire_date >= :p_from_date`\n  - Key Parameter Settings:\n    - **Default Value**: Pre-filled starting value when the report opens (`{$SYSDATE()$}` works for current system date!).\n    - **Mandatory**: Forces the user to enter/pick a value before running.\n    - **Row Placement (`1`, `2`, ...)**: Controls which row on the parameter bar displays this prompt.\n    - **Refresh other parameters on change**: Reloads dependent/cascading LOV parameters whenever this parent parameter changes!\n\n## 3. Menu Parameter Traps (\"Multiple Selection\" & \"Can Select All\")\n- **Trap 1 — Single-Value `=` vs. `Multiple Selection`**:\n  - Checking **Multiple Selection** lets the user pick multiple values at once from the Menu dropdown.\n  - You **MUST** write **`WHERE col IN (:p_param)`** in your SQL query—writing **`WHERE col = :p_param` crashes** at runtime when more than 1 value is picked!\n- **Trap 2 — `Can select all` (`NULL Value Passed` vs. `All Values Passed`)**:\n  - Checking **Can select all** adds an `\"All\"` option in the dropdown, controlled by two modes:\n  | Option | What BIP Passes Into `:p_param` When \"All\" Is Picked | SQL Pattern Required & Gotcha |\n  | :--- | :--- | :--- |\n  | **`NULL Value Passed`** *(Recommended Default)* | Passes **`NULL`** into `:p_param` | SQL must explicitly handle `NULL`: `WHERE (dept_id IN (:p_dept) OR :p_dept IS NULL)` (otherwise `dept_id IN (NULL)` returns **0 rows**!) |\n  | **`All Values Passed`** | Passes **every single LOV value** comma-separated | Works with simple `IN (:p_dept)`, **BUT crashes (`ORA-01795`)** if your LOV has more than **1,000 items**! |\n",
    "examples": {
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
    }
  },
  {
    "id": "bip_triggers_flexfields_bursting",
    "title": "4. Event Triggers, Flexfields & Bursting",
    "folder": "bip_triggers_flexfields_bursting",
    "track": "BIP",
    "content": "# Data Model: Event Triggers, Flexfields & Bursting - Notes\n\n## 1. Event Triggers (Before Data, After Data & Schedule)\n- **What Are Event Triggers?**: Special hooks inside the Data Model that automatically run a stored PL/SQL function at specific moments during report execution.\n- **3 Event Trigger Types (MCQ)**:\n  1. **`Before Data`**: Runs **before** the SQL Data Sets execute (e.g., check preconditions, validate date range, populate a temporary/staging table).\n  2. **`After Data`**: Runs **after** XML data is pulled from SQL, right before formatting the layout (e.g., write an audit record, clean up staging rows).\n  3. **`Schedule`**: Used on scheduled jobs—decides whether a scheduled run should **actually execute** (`TRUE`) or **skip** (`FALSE`) when no qualifying rows exist!\n- **Two Classic Trigger Rules**:\n  - Must call a **PL/SQL Package Function that returns `BOOLEAN`** (`TRUE` = proceed, `FALSE` = stop/skip).\n  - Runs against an Oracle Database data source where the PL/SQL package is compiled (not written inline as raw PL/SQL blocks inside Fusion SaaS where DB package creation is restricted).\n\n## 2. Flexfields (Key & Descriptive Flexfields)\n- **What is the Flexfields Section in Data Models?**: Built-in helper in the Data Model left pane used to extract dynamic Oracle **Key Flexfield (KFF)** segments (like Accounting / GL Code Combination segments) or **Descriptive Flexfields** without hardcoding `SEGMENT1..SEGMENT30` columns manually in SQL.\n- **How It Works**: You add a Flexfield entry specifying Type (e.g., `Key Flexfield`), Application Short Name, Flexfield Code (`GL#`), and reference it in your SQL query using lexical placeholders (`&FLEX_SELECT`).\n\n## 3. Bursting (Split & Deliver to Multiple Recipients in One Run)\n- **What is Bursting?**: Takes **one single report execution**, **splits** the XML data by a key (like Customer ID, Invoice ID, or Employee ID), applies a layout template + output format to each slice, and **automatically delivers** each slice individually (Email, FTP, Content Server, Printer)!\n- **Real Example**: Run *1* Monthly Payslip job for 500 employees -> Bursting splits it into **500 individual PDFs** and emails each employee *only their own payslip*!\n- **Critical Bursting Setup Properties**:\n  - **Split By**: The XML element path where BIP breaks one big XML into separate documents (e.g., `/DATA_DS/G_1/EMPLOYEE_ID`).\n  - **Deliver By**: The XML element path used to match each split document to its delivery row (usually same key: `/DATA_DS/G_1/EMPLOYEE_ID`).\n  - **SQL Query (Delivery Query)**: Selects fixed mandatory alias names telling BIP *how & where* to send each slice:\n    | Fixed Alias | Meaning / Expected Value |\n    | :--- | :--- |\n    | **`KEY`** | Must **exactly match** the `Deliver By` element value (links data slice to recipient!) |\n    | **`TEMPLATE`** | Name of the Report Layout template to apply (e.g., `'PayslipLayout'`) |\n    | **`LOCALE`** | Language/region code (e.g., `'en-US'`) |\n    | **`OUTPUT_FORMAT`** | Output file format (`'PDF'`, `'HTML'`, `'XLSX'`, `'CSV'`, `'RTF'`) |\n    | **`DEL_CHANNEL`** | Delivery channel (`'EMAIL'`, `'FTP'`, `'PRINT'`, `'WCC'`, `'FILE'`) |\n    | **`OUTPUT_NAME`** | Custom output/attachment filename (optional) |\n    | **`PARAMETER1` .. `PARAMETER10`** | Channel details — for **`EMAIL`**: `PARAMETER1` = To email, `2` = CC, `3` = From, `4` = Subject, `5` = Body text, `6` = `'true'` (attach output!) |\n- **The #1 Bursting Exam Trap (`Enable Bursting`)**:\n  - Defining Bursting in the **Data Model** is only half the setup!\n  - Bursting **will NEVER run** unless you also open the **Report -> Properties -> Enable Bursting** checkbox (and when scheduling, check *\"Use Bursting Definition to Determine Output & Delivery Destination\"*!).\n",
    "examples": {
      "3": [
        {
          "sql": "-- Standard BIP Bursting Delivery Query (Fixed uppercase aliases REQUIRED by Oracle!)\n-- Split By: /DATA_DS/G_1/EMPLOYEE_ID | Deliver By: /DATA_DS/G_1/EMPLOYEE_ID\nSELECT DISTINCT\n       e.employee_id            AS \"KEY\",          -- Must match Deliver By element value\n       'Payslip_RTF_Layout'     AS \"TEMPLATE\",     -- Exact Layout name on Report (.xdo)\n       'en-US'                  AS \"LOCALE\",\n       'PDF'                    AS \"OUTPUT_FORMAT\",\n       'EMAIL'                  AS \"DEL_CHANNEL\",\n       e.email                  AS \"PARAMETER1\",   -- To email\n       'hr-notify@company.com'  AS \"PARAMETER3\",   -- From email\n       'Monthly Payslip'        AS \"PARAMETER4\",   -- Email Subject\n       'Please find attached.'  AS \"PARAMETER5\",   -- Email Body\n       'true'                   AS \"PARAMETER6\"    -- Attach output file? ('true'/'false')\nFROM   employees e\nWHERE  e.department_id = NVL(:p_dept_id, e.department_id)",
          "output": "Splits 1 run into individual PDFs per EMPLOYEE_ID and emails each employee separately.\nNote: Requires Report -> Properties -> Enable Bursting = Checked!"
        }
      ]
    }
  },
  {
    "id": "bip_reports_and_layouts",
    "title": "5. Creating Reports & Layout Templates",
    "folder": "bip_reports_and_layouts",
    "track": "BIP",
    "content": "# Creating Reports, Layouts & Properties - Notes\n\n## 1. Creating a Report (.xdo) & Linking a Data Model\n- **How to Create a Report**:\n  - From BI Catalog: **+ Create -> Report** (or click **Create Report** at the top-right inside a saved Data Model!).\n  - **Wizard (`Guide Me`) vs. Manual Link**: Step through the wizard, OR cancel the wizard -> click the magnifying glass next to **Data Model** -> pick your `.xdm` Data Model -> add/upload Layout(s) -> Save as `.xdo` inside `/Shared Folders/Custom/...`.\n- **1-to-Many Architecture (MCQ)**:\n  - **One Data Model (`.xdm`)** can feed **many Reports (`.xdo`)**.\n  - **One Report (`.xdo`)** can contain **multiple Layouts** inside it (e.g., a PDF invoice layout AND an Excel summary layout sharing the exact same Data Model!).\n\n## 2. Layout Template Types (RTF, eText, Excel & .xpt)\n- **4 Core BI Publisher Layout Types (High-Yield MCQ)**:\n  | Layout Type | How It Is Built | Best Use Case & Exam Traps |\n  | :--- | :--- | :--- |\n  | **RTF Template (`.rtf`)** | Built offline in **Microsoft Word** via **Oracle BI Publisher Desktop Add-in** | **Most popular in Fusion!** Pixel-perfect PDFs, Invoices, POs, Checks, Offer Letters. Uses XML tags like `<?for-each:G_1?>`, `<?EMP_NAME?>`, `<?if:SALARY>5000?>...<?end if?>` |\n  | **eText Template (`.rtf`)** | Built as a structured table in Word with **`DEFINE` / `<NEW RECORD>`** commands | **Bank EFT / ACH / SEPA payments & EDI flat files!** Generates fixed-position (`POSITION`, `LENGTH`) or delimited plain-text `.txt`/`.csv` files (never used for visual PDFs!) |\n  | **Excel Template (`.xls`/`.xlsx`)** | Built in Microsoft Excel using **`XDO_`** named cells + hidden **`XDO_METADATA`** sheet | Native multi-sheet spreadsheets (`XDO_SHEET_?`), real Excel formulas (`SUM`), and large flat exports |\n  | **BI Publisher Layout (`.xpt`)** | Built online directly inside the **browser Layout Editor** | Quick drag-and-drop charts, pivots, tables; **only layout supporting `Interactive` View Mode!** |\n- **Sample Data Requirement**: Both the online `.xpt` Layout Editor and offline RTF testing (via **Export XML** from the Data Model) require **Sample Data** to be saved on the Data Model first.\n\n## 3. Output Formats, View Modes & Report Properties\n- **Supported Output Formats**: **PDF**, **HTML**, **RTF**, **Excel (`.xlsx`)**, **PowerPoint (`.pptx`)**, **CSV**, **Data (XML)** (`Interactive` mode works with `.xpt` layouts).\n- **Critical Report Properties (Top-Right `Properties` Link)**:\n  - **Auto Run** *(Checked by default)*: Immediately runs the SQL query when a user opens the report. **Uncheck Auto Run** for heavy reports so users pick Parameters first and then click **Apply**!\n  - **Enable Bursting**: **Mandatory ON** to execute the Data Model's Bursting definition during scheduled runs.\n  - **Show Parameter Bar / Location**: Controls parameter prompt bar visibility (`Horizontal` / `Vertical`).\n  - **Default Layout & Output Formats**: Sets default landing layout/format and lets you disable unwanted formats (e.g., hide CSV on an invoice).\n",
    "examples": {}
  },
  {
    "id": "bip_scheduling_and_ess_jobs",
    "title": "6. Scheduling Reports & ESS Jobs",
    "folder": "bip_scheduling_and_ess_jobs",
    "track": "BIP",
    "content": "# Scheduling Reports & ESS Scheduled Jobs - Notes\n\n## 1. Scheduling Reports in BI Publisher (Reports & Analytics Scheduler)\n- **How to Schedule Directly in BIP**: Locate your Report (`.xdo`) in BI Catalog -> click **More -> Schedule**.\n- **The 5 Tabs Inside BIP's Schedule Screen**:\n  1. **General**: Enter or choose values for all Report Parameters.\n  2. **Output**:\n     - Set Output Name, Layout, and Format (`PDF`, `Excel`, `CSV`, etc.).\n     - Choose **Destination**: **Email**, **FTP / SFTP**, **Printer**, **Content Server (WCC)**, or **Fax**.\n     - *Bursting Toggle*: Check **\"Use Bursting Definition to Determine Output & Delivery Destination\"** when the report uses Bursting!\n  3. **Schedule**: Pick Frequency (**Once**, **Hourly/Minute**, **Daily**, **Weekly**, **Monthly**, **Specific Dates**), Start/End dates, plus optional **Schedule Trigger** (skips run if trigger returns `FALSE`).\n  4. **Notification**: Send status emails to specified addresses when the job **Completes**, **Fails**, **Skips**, or **Completes with Warning**.\n  5. **Diagnostic**: Turn on XML/SQL diagnostic logging when debugging failed jobs.\n- **Checking Scheduled Runs**: Click **More -> History** (or top menu **Open -> Report Job History**) to view status (`Success`, `Failed`, `Paused`), error logs, or download generated files.\n\n## 2. What is an ESS Job & Why Register BIP Reports There?\n- **What is ESS?**: **Enterprise Scheduler Service**—Oracle Fusion's central background job engine accessed by end-users at **Navigator -> Tools -> Scheduled Processes**.\n- **Why Register a BIP Report as an ESS Job (Instead of Only BIP Scheduler)?**:\n  - End users run everything from one familiar Fusion screen (**Scheduled Processes**), without ever needing to browse `/xmlpserver`!\n  - Works seamlessly inside **ESS Job Sets** (chaining multiple processes/reports together in sequence or parallel).\n  - Integrates directly with Fusion Roles & Privileges (`Privilege` / Security) and logs output right inside Scheduled Processes.\n\n## 3. Registering & Running a BIP Report as an ESS Job (High-Yield MCQ Flow)\n- **Where to Register**: **Setup and Maintenance** -> search task **`Manage Enterprise Scheduler Job Definitions and Job Sets`** (pick the task matching your module: Financials/SCM, HCM, or CRM).\n- **Mandatory Fields When Defining the ESS Job (`+ Create`)**:\n  | Field | Exact Value / Rule (MCQ Classic) |\n  | :--- | :--- |\n  | **Display Name** | User-friendly name shown in **Scheduled Processes** |\n  | **Name** | Unique technical internal code (no spaces, e.g. `CUST_INV_RPT`) |\n  | **Path** | Logical ESS folder path (e.g., `/financials/custom/`) |\n  | **Job Application Name** | Matches module (`FscmEss` for Financials/SCM, `EarHcmEss` for HCM, `CrmEss` for CRM) |\n  | **Job Type** | Strictly **`BIPJobType`**! |\n  | **Report ID** | Exact BI Catalog path **including `.xdo`** (e.g., `/Custom/Financials/InvoiceReport.xdo`) |\n  | **Default Output Format** | Default file type (`PDF`, `Excel`, `HTML`, `CSV`, etc.) |\n  | **Enable submission from Scheduled Processes** | Must be **checked** so users can search & run it! |\n- **Parameters Tab (CRITICAL ORDER TRAP)**:\n  - Parameters created in the ESS Job Definition **MUST match the Data Model parameter order (1st, 2nd, 3rd...)** and data types—mismatching parameter order or omitting required parameters breaks execution!\n  - **List of Values in ESS**: ESS parameters use **ESS List of Values Sources** (or View Objects / lookups), separate from the Data Model's BIP LOVs.\n- **Running It**: Go to **Navigator -> Tools -> Scheduled Processes -> Schedule New Process** -> search the **Display Name** -> enter parameters -> **Submit** -> refresh until Status = **Succeeded** -> click **Republish / Output** to view PDF/Excel!\n",
    "examples": {}
  },
  {
    "id": "otbi_architecture_navigation",
    "title": "1. OTBI Architecture & Navigation",
    "folder": "otbi_architecture_navigation",
    "track": "OTBI",
    "content": "# OTBI Architecture, Subject Areas & Navigation - Notes\n\n## 1. OTBI Overview & Key Features\n- **What Is OTBI?**: **Oracle Transactional Business Intelligence** — real-time, self-service operational reporting built directly into Oracle Fusion Cloud Applications (ERP/Financials, HCM, SCM, CX), powered by Oracle BI Enterprise Edition (OBIEE) / Analytics.\n- **4 Core Features**:\n  1. **Self-service ad-hoc analysis**: Drag-and-drop columns with **zero SQL required**.\n  2. **Access real-time data**: Queries **live Fusion transactional data** immediately (no ETL batch lag or external warehouse required).\n  3. **Value-added & cross-functional content**: Ships with pre-built subject areas, pre-seeded analyses/dashboards, and **cross-subject area** reporting across modules.\n  4. **Customizable**: Easily add formulas, filters, prompts, custom visualizations, and save custom copies safely in `/Shared Folders/Custom/`.\n- **OTBI vs. BI Publisher (BIP) vs. FRS (Exam Distinction)**:\n  | Tool | Data Engine | Best For |\n  | :--- | :--- | :--- |\n  | **OTBI** | Pre-built **Subject Areas** (ADF View Objects -> Logical SQL) | **Real-time ad-hoc operational analysis**, interactive dashboards, KPIs, drill-downs |\n  | **BI Publisher (BIP)** | Raw **SQL Queries** (`Data Models`) | **Pixel-perfect formatted documents** (invoices, checks, POs), EFT eText, high-volume bursting |\n  | **FRS / Smart View** | **GL Essbase Balances Cubes** | **Multi-dimensional financial statements** (Balance Sheet, P&L) & Excel ad-hoc cube slicing |\n\n## 2. OTBI Architecture & Security Layer\n- **4-Layer Request Flow**:\n  1. **Presentation Services (Web UI / Catalog)**: Browser interface (`/analytics`), renders Analyses, Prompts, Dashboards, Views, and holds the Web Catalog.\n  2. **Oracle BI Server (RPD Semantic Layer)**: Translates drag-and-drop Subject Area selections into **Logical SQL**, applies semantic joins/aggregations/hierarchies, then generates optimized physical queries.\n  3. **ADF Business Components / View Objects (VO Layer)**: Fusion's pre-built security-aware data access layer (`PVOs`).\n  4. **Fusion Transactional Database**: Live Oracle DB tables queried in real time.\n- **Native Fusion Security (RBAC)**:\n  - OTBI automatically enforces **Functional Security** (which Subject Areas you can see) and **Data Security** (row-level security via Fusion Roles & Data Access Sets — e.g., managers see only their BU/employees).\n  - **Catalog Security**: Object/folder access is controlled via **Permissions** (`Read` = view, `Run` = execute without editing definition, `Write` = edit, `Delete`, `Full Control` = full edit + delete + manage permissions).\n\n## 3. Subject Areas, Dimensions, Facts & Cross-Subject Area Joins\n- **Subject Area**: A pre-packaged, business-process-aligned logical star schema (e.g., *Payables Invoices - Transactions Real Time*, *Workforce Management - Worker Assignment Real Time*).\n- **Inside a Subject Area (3 Column Types)**:\n  1. **Attribute Columns** *(Descriptive text/dates/IDs, e.g. `Supplier Name`, `Department` — Blue/Folder items inside **Dimension** folders)*.\n  2. **Hierarchical Columns** *(Tree members with expand/collapse drill levels, e.g. `Time`, `Organization Tree`, `Account Hierarchy`)*.\n  3. **Measure / Fact Columns** *(Aggregatable numeric metrics, e.g. `Invoice Amount`, `Headcount` — Yellow/Ruler icon inside **Fact** folders)*.\n- **Cross-Subject Area Queries (Multiple Subject Areas in One Analysis)**:\n  - Add related Subject Areas in Criteria via **`Add/Remove Subject Areas`** (overlapping **Common / Conformed Dimensions** like `Time`, `Business Unit`, or `Worker` let you combine metrics from two modules).\n  - **The Unrelated-Dimension Null/Error Trap (`ENABLE_DIMENSIONALITY`)**: Combining facts with non-conformed dimensions can drop rows or error; fix it on the **Advanced** tab by checking **\"Show Total value for all measures on unrelated dimensions\"** (adds `SET VARIABLE ENABLE_DIMENSIONALITY = 1;` to Logical SQL).\n  - **Metric Rule**: At least **one Measure/Fact column** from each included Subject Area is required so BI Server binds the fact tables properly!\n\n## 4. Analysis Lifecycle, Catalog Window & Editor Tabs\n- **Catalog Window**: Found via **Tools -> Reports and Analytics -> Browse Catalog** (`/analytics`).\n  - **My Folders**: Private personal workspace.\n  - **Shared Folders**: Team/org workspace (`/Shared Folders/Custom/` for custom content; **never edit seeded Oracle folders directly**).\n  - **Archive / Unarchive**: Exports/imports portable `.catalog` archive files between pods (`DEV -> TEST -> PROD`).\n- **4 Tabs Inside the Analysis Editor**:\n  | Tab | What You Do Here |\n  | :--- | :--- |\n  | **Criteria** | Pick **Subject Area(s)**, add/reorder columns, set **Column Properties**, **Edit Formula**, sorting, and **Filters** (pre-aggregation) |\n  | **Results** | Preview output in **Compound Layout**, add/remove **Views** (Tables, Pivots, Charts), configure **Selection Steps**, and link **Master-Detail** views |\n  | **Prompts** | Build **Inline / Analysis Prompts** (Column, Variable, or Image Prompts) scoped specifically to that Analysis |\n  | **Advanced** | Inspect/edit **Logical SQL** & **XML**, inject **Prefix** variables (`SET VARIABLE ENABLE_DIMENSIONALITY=1;`), and **Bypass Oracle BI Presentation Services Cache** |\n- **BI Composer vs. Analysis Editor (Answers)**: **BI Composer** is a simplified step-by-step guided wizard for quick tables/graphs; the full **Analysis Editor** is required for complex formulas, Selection Steps, Master-Detail, Variables, and Advanced Logical SQL.\n",
    "examples": {}
  },
  {
    "id": "otbi_analysis_logic",
    "title": "2. Analysis Logic, Filters & Interactivity",
    "folder": "otbi_analysis_logic",
    "track": "OTBI",
    "content": "# OTBI Analysis Logic, Filtering, Variables & Interactivity - Notes\n\n## 1. Columns, Aggregation, Formulas & Column Properties\n- **Columns in Analysis (Criteria Tab)**:\n  - Drag columns from Subject Areas into **Selected Columns**. Duplicate columns can be added twice (e.g., once as raw `Salary` and once as `% of Total`).\n- **Sorting Values in Views**:\n  - Click column gear -> **Sort**: `Sort Ascending` / `Sort Descending` (**replaces** existing sorts), `Add Ascending Sort` / `Add Descending Sort` (**appends** multi-column tie-breaker sorts), or `Clear All Sorts`.\n\n![Criteria Column Sort Menu: Sort Ascending, Add Ascending Sort, Clear All Sorts](/images/otbi/real/views01.gif)\n\n  - Sorting in **Criteria** sets the default query sort; **View-level sorting** (in Table/Pivot/Graph) overrides Criteria sort only for that specific view.\n\n![View-Level Sort Column Context Menu in Results](/images/otbi/real/views02.gif)\n\n- **Edit Formula (`fx`) & Bins**:\n  - **Edit Formula**: Modify column heading/expression using SQL-style functions (`CASE WHEN`, `RANK()`, `SUM(...) BY ...`, `TIMESTAMPDIFF`, `RSUM` running sum, `RCOUNT`).\n\n![Edit Column Formula Dialog with Functions, Filter, Column and Variable Buttons](/images/otbi/real/analysis29.gif)\n  - **Bins Tab**: No-code UI inside Edit Formula to bucket values into ranges/labels (e.g., Salary `< 5000 -> 'Low'`, `>= 5000 -> 'High'`)—generates a `CASE WHEN` expression behind the scenes!\n  - **Aggregation Rule (Default vs Explicit — inside `Edit Formula` below the formula box, or Pivot Measure Gear)**:\n    - **`Default`**: Uses the RPD's built-in rule on that Measure (usually `Sum` or `Count`).\n    - **Custom (`Avg`, `Min`, `Max`, `Count Distinct`, `Report-Based Total`)**: Overrides how OTBI rolls up totals/subtotals without rewriting SQL.\n    - **Why `Report-Based Total` matters (Non-Additive Ratios)**: For `Margin % = Profit / Revenue`, if IT is `50%` (`$50/$100`) and HR is `10%` (`$10/$100`), `Sum` wrongly totals `60%`. **`Report-Based Total`** forces BI Server to re-evaluate the ratio at the total level (`$60 / $200 = 30%`).\n- **Column Properties (Gear -> Column Properties — 6 Key Tabs)**:\n\n![Criteria Column Gear Menu Highlighting Column Properties](/images/otbi/real/analysis17.gif)\n\n  1. **Style**: Font, alignment, background/cell padding, text wrapping.\n\n![Column Properties Style Tab](/images/otbi/real/obe/t_style_1113.gif)\n\n  2. **Column Format**: Hide column (`Hide` checkbox — keeps column in query for filtering/sorting/master-detail without displaying it!), **Suppress** vs **Repeat** duplicate values across rows, custom Heading/Folder text.\n\n![Column Properties Column Format Tab: Hide, Custom Headings, Value Suppression Suppress vs Repeat](/images/otbi/real/obe/t_fmt_1113.gif)\n\n  3. **Data Format**: Treat text as HTML/plain, override numeric decimals, currency symbols, percentage, or custom Date masks.\n\n![Column Properties Data Format Tab: Override Default Data Format and Currency](/images/otbi/real/obe/col_data_format.gif)\n\n  4. **Conditional Format**: Highlight cells/rows dynamically (red/green font or background) when a condition is true (`Revenue < 10000`).\n  5. **Interaction**: Set click behavior separately for **Column Heading** (`Default` = standard heading behavior / `None` = disable heading clicks) and **Value**:\n     - `Default (Drill)`: Clicking a hierarchical/dimension value drills down to the next level in the hierarchy (e.g. `Year -> Quarter -> Month`).\n     - `None`: Disables all click interaction on the values (no drill, no popup).\n     - `Action Links`: Clicking opens the configured link/menu (*Navigate to BI Content*, *Web Page*, etc.).\n     - `Send Master-Detail Events`: Clicking broadcasts the value on a named **Channel** to update linked Detail views.\n\n![Column Properties Interaction Tab Dropdown: Default (Drill), None, Drill, Action Links, Send Master-Detail Events](/images/otbi/real/obe/t_md_send.gif)\n\n![Column Properties Interaction Tab: Send Master-Detail Events and Specify Channel](/images/otbi/real/analysis68.gif)\n\n  6. **Write Back**: Allows authorized users to update values directly from a Table view back to the DB (**disabled in Fusion OTBI**, so Fusion normally shows only the 5 tabs above instead of the 6th `Write Back` tab seen in on-prem OBIEE).\n- **Analysis Properties (`Interactions` Tab)**: Controls which runtime right-click options consumers can use inside views (`Move Columns`, `Sort Columns`, `Create/Edit/Remove Groups`, `Include/Exclude Columns`).\n\n![Analysis Properties Interactions Runtime Options](/images/otbi/real/analysis23.gif)\n\n## 2. Calculated Item vs. Calculated Measure vs. New Group\n- **Exact Comparison (Exam Classic)**:\n  | Feature | Applies To | Purpose & Where Created | Key Rule / Trap |\n  | :--- | :--- | :--- | :--- |\n  | **New Group** | **Dimension Members** *(Attribute / Hierarchical rows)* | Bundles multiple existing dimension members into one custom label (`East + West -> 'Americas'`) in **Selection Steps / New Group** | Relies on underlying measure aggregation (avoids double-counting); reusable across analyses when saved to Catalog |\n  | **Calculated Item** | **Dimension Members** *(Attribute / Hierarchical rows)* | Computes math (`Sum`, `Avg`, custom expression like `$1 - $2`) **between specific members** of the same column in **Selection Steps / Calculated Item** | Computed **after aggregation**; **cannot be drilled down** into; `$1` / `$2` syntax references selected members |\n  | **Calculated Measure** | **Numeric Facts / Measures** *(Columns)* | Builds a new metric column from numeric facts (`\"Gross Amt\" - \"Discount Amt\"`) via **Edit Formula (`fx`)** or **New Calculated Measure** in Pivot/View | Evaluates across fact metrics, supports percentages/ratios |\n\n![Right-Click Context Menu: Drill, Keep Only, Remove, Create Group, Create Calculated Item](/images/otbi/real/analysis76.gif)\n\n![New Group Dialog: Display Label and Available to Selected Members](/images/otbi/real/obe/t_calc_1116.gif)\n\n![Selection Steps Showing Added Custom Group](/images/otbi/real/obe/new_group.gif)\n\n## 3. Filters vs. Selection Steps (Execution Order Trap!)\n- **Filters (Criteria Tab — SQL `WHERE` / Pre-Aggregation)**:\n  - Runs **before** aggregation (`SUM`, `AVG`, `COUNT`) and **before** any View renders, reducing the data fetched from the server.\n  - Works on both **attribute** columns and **measure** columns (`Sales > 10000`).\n  - **Filter Types**: Value (`is equal to / is in`, `is between`, `is like`, `is null`), **SQL Expression**, **Presentation/Session Variable**, **Saved Filter** (reusable catalog filter), and **Based on Results of Another Analysis**.\n\n![Criteria Filters Pane](/images/otbi/real/filtering17.gif)\n\n![Catalog Saved Filters Reuse](/images/otbi/real/filtering21.gif)\n\n  - **Protect Filter**: Check **Protect Filter** so Dashboard Prompts will NOT overwrite that mandatory filter (`AND`-ed instead).\n\n![Edit Filter Dialog with Protect Filter and Convert to SQL Checkboxes](/images/otbi/real/filtering18.gif)\n\n![New Condition Criteria Filter Dialog](/images/otbi/real/analysis39.gif)\n\n- **Selection Steps (Results Tab — Post-Aggregation Member Selection)**:\n  - Applies **after** initial query aggregation, step-by-step from top to bottom on **Attribute** and **Hierarchical** columns only (**cannot** be built on pure Measure columns directly!).\n  - **Common Actions**: `Start with all members`, `Keep only`, `Remove`, `Add` (specific members, Top/Bottom N, family hierarchy relatives like `Children`, `Siblings`, `Ancestors`, `Descendants`), **Groups & Calculated Items**, and **Override with Prompt**.\n\n![Results Tab Showing Compound Layout and Selection Steps Pane](/images/otbi/real/obe/sel_steps1.gif)\n\n![Selection Steps New Member Step Dialog with Override with Prompt](/images/otbi/real/filtering28.gif)\n- **CRITICAL Exam Difference**:\n  - Filtering `Department = 'Sales'` via a **Filter** drops all other departments *before* `Report Totals` / `% of Total` are calculated.\n  - Restricting via **Selection Steps** (`Keep Only 'Sales'`) keeps only `'Sales'` visible in that view while preserving underlying query context/calculated items & hierarchy navigation!\n  - **Important**: Selection Steps apply **only to the view/compound layout** where active (and can differ per Table/Pivot if not shared), whereas Criteria Filters filter the entire Analysis dataset.\n\n## 4. Oracle BI Variable Types & Syntax (High-Yield MCQ!)\n| Variable Type | Scope & Lifespan | Where Created | Syntax in Formulas / Filters | Syntax in Text / Titles / HTML |\n  | :--- | :--- | :--- | :--- | :--- |\n  | **Repository** *(Static / Dynamic)* | Global across **all users** on BI Server | Admin Tool (RPD) | `VALUEOF(\"VAR_NAME\")` | `@{biServer.variables['VAR_NAME']}` |\n  | **Session** *(System / Non-System)* | Per **user login session** (`USER`, `DISPLAYNAME`, roles) | RPD Init Blocks | `VALUEOF(NQ_SESSION.\"VAR\")` *(or `VALUEOF(NQ_SESSION.USER)`)* | `@{biServer.variables['NQ_SESSION.VAR']}` |\n  | **Presentation** | Dynamic value picked by user in a **Prompt** on page/dashboard | **Dashboard / Analysis Prompt** (*Set a Variable -> Presentation Variable*) | `@{pv_name}{default}` *(quotes `'@{pv}{X}'` for strings)* | `@{pv_name}{default}` |\n  | **Request** | Temporarily **overrides a Session Variable** for **1 request** | **Dashboard Prompt** (*Set a Variable -> Request Variable*) | Passed into `NQ_SESSION` during that query | Matches target Session Variable name |\n- **Presentation Variable Default Value Rule**: Always include a fallback `{default}` inside curly braces (`@{p_year}{2026}`) so the analysis doesn't break on initial load before the user clicks Apply!\n\n![Static Text View Referencing a Presentation Variable](/images/otbi/real/obe/req_var.gif)\n\n## 5. Prompts, Action Links & Master-Detail Linking\n- **Prompts Comparison**:\n  - **Inline / Analysis Prompt** (*Prompts* tab inside an Analysis): Applies **only** to that single Analysis when run standalone (overridden if placed on a Dashboard that already supplies a Dashboard Prompt!).\n  - **Dashboard Prompt** (Saved Catalog object `.prompt`): Shared across **all analyses** on the **Dashboard** or specific **Page** (*Scope = Dashboard vs Page*).\n\n![Global New Menu Highlighting Dashboard Prompt](/images/otbi/real/obe/pres_var.gif)\n  - **Prompt Types**:\n    1. **Column Prompt**: Filters a real column; supports **`is prompted`** filters inside analyses!\n    2. **Variable Prompt**: Sets a **Presentation** or **Request** variable directly without binding a column filter.\n    3. **Image Prompt**: Clickable HTML image map regions (`<AREA>`) filtering choices visually.\n    4. **Currency Prompt**: Lets users switch display currency when configured.\n  - **Cascading Prompts (`Limit values by`)**: Check **`Limit values by -> All Prompts`** (or specific parent prompt) so selecting `Country = India` narrows the `City` dropdown automatically!\n  - **`is prompted` Rule**: An analysis only responds to a Column Prompt if that column has a Filter set to **`is prompted`** (or isn't blocked by `Protect Filter`).\n\n![New Column Prompt Dialog](/images/otbi/real/prompts1c.gif)\n\n![Prompt Options: Limit Values By All Prompts and Set a Variable](/images/otbi/real/prompts1b.gif)\n\n- **Action Links & Action Link Menus**:\n  - **Action Types**:\n    1. **Navigate to BI Content** (drill to another OTBI Analysis or Dashboard Page, **passing prompted filter context**!).\n    2. **Navigate to a Web Page** (open external URL / Fusion Deep Link with dynamic parameters).\n    3. **Invoke a Web Service** / Java Method / Browser Script (rare in Fusion SaaS).\n  - **Action Link Menu**: Groups multiple related Action Links into a clean pop-up dropdown menu when clicking a value or dashboard link.\n  - **Conditional Action Links**: Show/enable an Action Link **only** when a condition is met (e.g., enable \"View Overdue Details\" only if `Days > 30`).\n\n![Column Properties Interaction Tab Configured for Action Links Menu](/images/otbi/real/obe/t_md_listen.gif)\n\n![Edit Action Dialog: Navigate to BI Content from Catalog](/images/otbi/real/actions27.gif)\n\n- **Master-Detail View Linking in Compound Layout**:\n  - Connects a **Master View** (Table, Pivot, Graph, Gauge, Funnel, Map) to one or more **Detail Views** (Table, Pivot, Graph) on the **same Analysis / Dashboard page** — clicking a data point/row in the Master dynamically filters/re-slices the Detail view with **no full page reload**.\n  - **2-Step Exact Configuration (MCQ)**:\n    1. **Master Column (Criteria -> Column Properties -> Interaction)**: Set Primary Interaction = **`Send Master-Detail Events`** and enter a **`Specify channel`** string (e.g., `ch_dept` — **case-sensitive**!).\n    2. **Detail View (Edit View -> View Properties)**: Check **`Listen to Master-Detail Events`** and enter the **exact same channel name** (`ch_dept`)! *(Common Trap: Detail view does NOT respond if channel spelling/case differs, or if the master column is not placed in an edge/prompt/section of the Master view!)*\n\n![Master-Detail Linked Detail View Responding to Master Selection](/images/otbi/real/views62.gif)\n",
    "examples": {}
  },
  {
    "id": "otbi_visualizations",
    "title": "3. OTBI Views & Visualizations",
    "folder": "otbi_visualizations",
    "track": "OTBI",
    "content": "# OTBI Views & Visualizations - Notes\n\n## 1. Compound Layout & Helper Views\n- **Compound Layout**: The canvas in the **Results** tab combining multiple Views (e.g., Title + Filters + Table + Graph) rendered together for a single Analysis.\n  - **Multiple Compound Layouts**: You can create multiple named Compound Layouts inside one Analysis (e.g., `Summary View` and `Detail View`), then pick which layout displays on a Dashboard!\n- **Essential Non-Chart Views**:\n  - **Title View**: Displays report title, logo, subtitle, timestamp, and Help URL.\n  - **Filters View**: Automatically renders active Criteria filter conditions so readers know what data scope is shown.\n  - **Narrative View**: Displays dynamic prose sentences embedding column values using `@1`, `@2` positional placeholders (e.g., `Top earner is @1 with salary @2`).\n  - **Performance Tile**: Large single-KPI card spotlighting one headline figure (e.g., `$4.2M Total Revenue`).\n  - **View Selector**: Dropdown allowing users to dynamically switch between views (e.g., swap between `Pivot Table` and `Bar Graph`) inside one container.\n  - **Column Selector**: Dropdown allowing users to dynamically swap which dimension/attribute column slices the view (e.g., switch rows between `Department`, `Location`, and `Manager`).\n  - **Static Text / Ticker**: Static formatted text/HTML or horizontally scrolling headline ticker.\n\n![Compound Layout and Helper Views](/images/otbi/helper_views.svg)\n\n## 2. Table vs. Pivot Table (Layout Zones & Capabilities)\n- **Table View**: Displays flat, detail/transactional records in standard rows and columns.\n  - Supports **Table Prompts** (drop-down page slicer above the table), **Sections** (splits into separate mini-tables per member), **Total / Subtotal** rows, and column reordering.\n\n![OTBI Flat Table View](/images/otbi/table_view.svg)\n\n- **Pivot Table View**: Cross-tabulation matrix summarizing numeric measures across both **Row** and **Column** dimensions.\n  - **6 Drop Targets in Pivot Table Layout**:\n    1. **Pivot Table Prompts**: Interactive dropdown filter above the matrix.\n    2. **Sections**: Repeats separate pivot tables per member (with optional *Show as Slider* — turns section values into an interactive slider bar instead of stacked tables!).\n    3. **Columns**: Dimension headers running horizontally across the top.\n    4. **Rows**: Dimension headers running vertically down the left side.\n    5. **Measures**: Numeric metrics in the body cells *(includes `Measure Labels` element allowing multiple metrics across columns or rows)*.\n    6. **Excluded**: Columns kept in the query (e.g. for sorting/filtering) without displaying inside that Pivot Table.\n  - **Pivot Table Exam Classics**: Supports **Show Data As -> Percent of Row / Column / Parent**, **New Calculated Item**, and **Totals** placement (`Before` / `After` / `None`).\n\n![Pivot Table Layout (6 Drop Zones) and Rendered Output](/images/otbi/pivot_table_view.svg)\n\n## 3. Comparison & Trend Graphs (Bar, Line, Area)\n- **Bar Graph**: Compares discrete categorical values or quantities across groups.\n  - Variants: **Vertical** (column bars) vs **Horizontal** (long category labels), **Clustered/Grouped** (side-by-side comparison), **Stacked** (total + sub-parts), **100% Stacked** (relative percentage share across categories).\n\n![Bar Graph Variants](/images/otbi/bar_graph.svg)\n\n- **Line Graph**: Visualizes **continuous trends over time** (e.g., monthly revenue across 12 months, multi-year headcount trends).\n  - *Line-Bar Combo*: Pairs bars and lines on dual Y-axes (e.g., Revenue as Bars + Margin % as Line).\n\n![Line Graph and Line-Bar Combo](/images/otbi/line_combo_graph.svg)\n\n- **Area Graph**: Same time-series continuity as Line Graph, **filled below the line** to emphasize **cumulative volume/magnitude** over time.\n  - **Stacked Area**: Shows how multiple parts contribute to a changing total over time (watch out: overlapping unstacked areas can hide behind each other).\n\n![Area and Stacked Area Graph](/images/otbi/area_graph.svg)\n\n## 4. Proportion & Multi-Dimensional Charts (Pie, Treemap, Trellis)\n- **Pie Chart**: Displays **proportional % breakdown of one whole** (100% composition) at a single point in time.\n  - Best for **few categories** (ideally <= 5–7 slices); poor for negative values, time trends, or many tiny slices.\n\n![Pie Chart](/images/otbi/pie_chart.svg)\n\n- **Tree Map** *(Treemap)*: Displays **hierarchical data as nested proportional rectangles** in a single compact space.\n  - Encodes **two measures simultaneously**: rectangle **Size** = primary metric (e.g., Revenue), rectangle **Color** = secondary metric (e.g., Profit % or Growth).\n  - Ideal when you have **many leaf items across hierarchy levels** (where a Pie Chart would become unreadable).\n\n![Tree Map Size and Color](/images/otbi/treemap_chart.svg)\n- **Trellis Chart / Trellis Map** *(Small Multiples)*: Displays a **grid matrix of many small, repeating sub-charts** across Rows and Columns—all sharing synchronized axes for instant side-by-side comparison (avoiding \"spaghetti\" cluttered charts).\n  - **Two Trellis Modes (Exam Classic)**:\n    - **Simple Trellis**: Every cell in the grid shows the exact same chart type (e.g., 12 mini Line Charts, one per Product x Region).\n    - **Advanced Trellis**: Embeds different micro-visualizations (e.g., sparklines, micro-bars, numbers) per metric column inside a pivot-style grid!\n\n![Simple Trellis vs Advanced Trellis](/images/otbi/trellis_modes.svg)\n\n## 5. Correlation & Pipeline Charts (Scatter & Funnel)\n- **Scatter Chart** *(Bubble / Scatter Plot)*: Plots **two (or three) numeric measures** along X and Y axes to uncover **correlations, clusters, and outliers** (e.g., Marketing Spend vs Revenue; adding a 3rd measure controls **Bubble Size**, and color/shape encodes Dimension category).\n\n![Scatter and Bubble Chart](/images/otbi/scatter_chart.svg)\n\n- **Funnel Chart**: Visualizes **sequential, multi-stage process progression and drop-off / conversion** (e.g., Sales Opportunity Stages: `Lead -> Qualified -> Proposal -> Closed Won`, or Recruitment pipeline).\n  - **Key Funnel Properties**: Compares **Actual** value vs **Target** value across stages using **Stage Width** and **Stage Color** thresholds.\n\n![Funnel Chart](/images/otbi/funnel_chart.svg)\n\n## 6. Chart Selection Cheat Sheet (Fast MCQ Mapping)\n| Exam Question Scenario | Best Visualization |\n| :--- | :--- |\n| Flat row-by-row listing of transactions | **Table** |\n| Cross-tab summary across both Row & Column headers + % of Row/Col | **Pivot Table** |\n| Compare totals across discrete categories / stacked totals | **Bar Graph** |\n| Track metric trend continuously over dates/months | **Line Graph** |\n| Show trend AND cumulative volume/contribution over time | **Area Graph** |\n| Show simple part-of-whole shares across <= 6 slices | **Pie Chart** |\n| Compare many hierarchical items using BOTH Size & Color | **Tree Map** |\n| Compare clean small-multiple mini-charts per dimension pair | **Trellis Chart (Simple / Advanced)** |\n| Find correlation/outliers between 2–3 numeric measures | **Scatter Chart** |\n| Track sequential stage conversion / pipeline drop-off | **Funnel Chart** |\n",
    "examples": {}
  },
  {
    "id": "otbi_dashboards_sharing",
    "title": "4. Dashboards, Custom Layouts & Sharing",
    "folder": "otbi_dashboards_sharing",
    "track": "OTBI",
    "content": "# OTBI Dashboards, Custom Layouts & Sharing - Notes\n\n## 1. Dashboard Architecture, Pages & Subpages\n- **What Is a Dashboard?**: A multi-page container combining **Analyses**, **Dashboard Prompts**, **Action Links**, **Text/HTML**, **Images**, and **BI Publisher Reports** into one unified operational workspace.\n- **Two Dashboard Locations**:\n  - **My Dashboard**: Personal default workspace private to the logged-in user.\n  - **Shared Dashboards**: Organization-wide dashboards saved under `/Shared Folders/Custom/.../Dashboards` (or seeded module folders) governed by role Permissions.\n- **Pages & Subpages**:\n  - **Pages**: Top-level navigation tabs across the top of a Dashboard (e.g., `Executive Overview`, `Invoices Detail`, `Supplier Aging`).\n  - **Subpages**: Secondary nested sub-tabs organized cleanly underneath a parent Page tab when a section has multiple sub-views.\n  - **Page Properties**: Lets you rename/reorder pages, **Hide Page** from casual navigation (reachable via Action Link drill!), or configure **Dashboard Prompts Scope** (`Dashboard` across all pages vs `Page` only).\n\n## 2. Dashboard Builder: Columns, Sections & Conditions\n- **Dashboard Builder Grid Model**:\n  - **Columns**: Vertical containers placed **side-by-side** across a page (width adjustable via pixel or `%`, break options).\n  - **Sections**: Horizontal blocks stacked **vertically inside a Column**, holding analyses, prompts, and objects.\n- **Key Section Properties (Exam Classics)**:\n  - **Collapsible**: Lets users expand/collapse a section dynamically on the dashboard.\n  - **Condition**: Attaches an Analysis/Condition so the **entire Section is hidden** unless the condition evaluates to True (e.g., hide \"Overdue Escalations\" section completely if overdue row count = 0!).\n  - **Horizontal Layout**: Aligns items inside one section side-by-side horizontally instead of stacked vertically.\n  - **Drill in Place vs New Window**: Controls whether drilling on an analysis replaces content inside that dashboard frame or opens separately.\n- **Dashboard Objects Palette (Left Pane)**: Includes **Column**, **Section**, **Alert Section** *(displays active BI Agent alerts)*, **Action Link**, **Action Link Menu**, **Link or Image**, **Embedded Content** (`iframe`/URL), **Text**, and **Folder** *(embeds a browsable Catalog folder list on the page)*.\n\n![Dashboard Builder Objects Palette: Column, Section, Alert Section, Action Link, Action Link Menu, Embedded Content](/images/otbi/real/obe/action_menu.gif)\n\n## 3. Action Links, Action Link Menus & Custom Layouts\n- **Dashboard Action Links & Action Link Menus**:\n  - **Action Link**: A clickable standalone navigation/execution link placed directly on a dashboard page (navigate to BI content, external URL/Fusion Deep Link, or run action).\n  - **Action Link Menu**: Bundles **multiple Action Links under one single menu button** to save space cleanly (e.g., `\"Quick Actions v\"` containing 4 sub-links).\n- **Creating Custom Print & Export Layouts**:\n  - Standard OTBI web layouts can be paired with **Custom Print Layouts** (via BI Publisher integration — click **Create Custom Print Layout** / upload custom `.rtf`/`.xpt` print templates inside the Analysis/Dashboard Print Options) when users need formatted headers/footers, custom page orientation, or pixel-perfect PDF/Excel output instead of raw screen dumps.\n  - **Report Links** (*Dashboard Page / Analysis Print & Export Options*): Configure which footer links appear (`Analyze`, `Edit`, `Refresh`, `Print`, `Export`, `Add to Briefing Book`, `Copy`).\n\n## 4. Saved Customizations, Briefing Books & Agents\n- **Saved Customizations** *(Page Options Gear -> Saved Customizations)*:\n  - Saves the **exact state of a dashboard page**—selected Prompt values, applied Filters, column sorts, and expand/collapse states.\n  - **Personal vs. Shared Customization**:\n    - **Save Current Customization**: Private to you (can mark **\"Make this my default for this page\"** so your preferred BU/Year auto-loads every time!).\n    - **Save Customization for Others**: Administrators can publish a shared default customization for specific Roles/Users.\n- **Briefing Books**:\n  - A portable **package/bundle of Dashboard Pages and individual Analyses** compiled for executive distribution or offline reading.\n  - **Adding Content**: Users click **`Add to Briefing Book`** (enabled under *Page Options / Report Links*) to add a page or view.\n  - **Content Type Modes (CRITICAL MCQ)**:\n    - **Snapshot**: Captures a **static point-in-time freeze** of the data as of when added (never changes when underlying DB updates).\n    - **Updatable**: Re-executes/refreshes with **live data** every time the Briefing Book is downloaded or delivered by an Agent!\n  - **Download / Export Formats**: Downloads as **PDF** *(with auto-generated Table of Contents & timestamps)* or **MHTML** *(Web Archive)*.\n- **Agents (BI Delivers)** & **Exporting**:\n  - **Agents**: Schedule Analyses, Dashboard Pages, or Briefing Books on a recurring timer or **conditional alert** (deliver only when an Analysis returns rows!) to email/dashboard Alerts.\n  - **Export Options**: `PDF`, `Excel (2007+)`, `PowerPoint`, `CSV` *(data only)*, `Tab delimited`, `MHTML`, `XML`.\n",
    "examples": {}
  },
  {
    "id": "oic_web_services_wsdl",
    "title": "1. Web Services, SOAP/REST & WSDL",
    "folder": "oic_web_services_wsdl",
    "track": "OIC",
    "content": "# Web Services, SOAP/REST, XML, XSD & WSDL - Notes\n\n## 1. Web Services Overview, SOAP vs. REST & Testing\n- **What Is a Web Service?**: A standardized, platform-independent software interface that lets two applications exchange structured data over a network (usually HTTP/HTTPS) regardless of programming language or OS (e.g., Java talking to Oracle Fusion Cloud).\n- **SOAP vs. REST (High-Yield Stage Gate Comparison)**:\n  | Feature | **SOAP** *(Simple Object Access Protocol)* | **REST** *(Representational State Transfer)* |\n  | :--- | :--- | :--- |\n  | **Type** | Strict **protocol** with rigid rules | Lightweight **architectural style** |\n  | **Data Format** | **XML only** (`Envelope` / `Header` / `Body` / `Fault`) | **JSON** *(most common)*, XML, plain text, HTML, binary |\n  | **Contract / Metadata** | **WSDL** *(XML contract — strictly enforced)* | **OpenAPI / Swagger** *(JSON/YAML, optional)* or **WADL** |\n  | **Transport Protocols** | **HTTP/HTTPS**, JMS, SMTP, TCP | **HTTP/HTTPS only** |\n  | **Operations / Methods** | Custom operation names inside XML body (sent via HTTP `POST`) | Standard HTTP verbs: **`GET`, `POST`, `PUT`, `PATCH`, `DELETE`** |\n  | **Security** | **WS-Security** (message-level encryption/signing) + SSL/TLS | **HTTPS/TLS**, OAuth 2.0, JWT, Basic Auth, API Keys |\n  | **Caching & Payload** | Not HTTP-cacheable; heavier XML envelope | **`GET` is cacheable**; lighter JSON payload, faster |\n  | **Statefulness** | Can be **stateless or stateful** | Strictly **stateless** (each request carries full context) |\n  | **Best For** | Enterprise/banking transactions, strict contracts, legacy ERP | Cloud/mobile apps, microservices, modern Fusion Cloud APIs |\n- **SOAP Message Structure (4 Elements)**:\n  1. **`<soap:Envelope>`** *(Mandatory root)* — identifies the XML document as a SOAP message.\n  2. **`<soap:Header>`** *(Optional)* — carries metadata such as WS-Security credentials, tokens, routing info, or transaction IDs.\n  3. **`<soap:Body>`** *(Mandatory)* — carries the actual request/response payload data.\n  4. **`<soap:Fault>`** *(Optional, inside Body)* — returns structured error details (`faultcode`, `faultstring`, `faultactor`, `detail`).\n- **REST HTTP Verbs & Idempotency**:\n  | Verb | Action | Safe? | Idempotent? |\n  | :--- | :--- | :--- | :--- |\n  | **`GET`** | Read resource(s) | Yes | **Yes** |\n  | **`POST`** | Create a new resource | No | **No** *(repeating creates duplicates)* |\n  | **`PUT`** | Replace entire resource | No | **Yes** |\n  | **`PATCH`** | Partially update resource | No | Not guaranteed |\n  | **`DELETE`** | Remove resource | No | **Yes** |\n- **Common REST HTTP Status Codes (Classic MCQ)**:\n  - **`2xx` Success**: `200 OK`, `201 Created` (`POST`), `202 Accepted` (async queued), `204 No Content` (`DELETE`/`PUT`).\n  - **`4xx` Client Error**: `400 Bad Request`, `401 Unauthorized` *(missing/invalid auth)*, `403 Forbidden` *(authenticated but lacks permission)*, `404 Not Found`, `405 Method Not Allowed`, `409 Conflict`, `429 Too Many Requests`.\n  - **`5xx` Server Error**: `500 Internal Server Error`, `502 Bad Gateway`, `503 Service Unavailable`, `504 Gateway Timeout`.\n- **Testing Web Services**:\n  - **SoapUI**: Industry-standard tool for **SOAP** (imports WSDL, auto-generates XML requests, tests WS-Security & SOAP Faults) — also supports REST.\n  - **Postman / Insomnia**: Industry-standard GUI tools for **REST** (collections, OAuth tokens, environments, status assertions, `curl` export) — also supports raw SOAP `POST`.\n  - **cURL**: Lightweight CLI tool for quick HTTP/API testing (`curl -X GET -u user:pass <url>`).\n  - **OIC Built-In Test Console**: Directly execute active Trigger endpoints (`Test` button) inside OIC and inspect request/response payloads + Activity Stream!\n\n## 2. XML & XSD Fundamentals\n- **XML (eXtensible Markup Language)**: Self-descriptive hierarchical text format for storing and transporting structured data (tags are user-defined, **case-sensitive**).\n  - **Well-Formed XML Rules** *(syntax validity — mandatory)*:\n    1. Exactly **one single root element**.\n    2. Every opening tag must have a matching closing tag (`<name>...</name>` or `<empty/>`).\n    3. Tags are **case-sensitive** (`<Emp>` ≠ `<emp>`).\n    4. Properly **nested** (no overlapping tags like `<a><b></a></b>`).\n    5. All **attribute values must be quoted** (`id=\"101\"`).\n  - **Special Escaped Entities**: `&lt;` (`<`), `&gt;` (`>`), `&amp;` (`&`), `&quot;` (`\"`), `&apos;` (`'`). Raw text blocks with symbols can be wrapped in **`<![CDATA[ ... ]]>`**.\n  - **Namespaces (`xmlns`)**: Prevent tag-name collisions when combining multiple schemas (e.g., `xmlns:emp=\"http://example.com/hr\"` → `<emp:ID>`).\n  - **Well-Formed vs. Valid XML (Classic Trap!)**:\n    - **Well-formed**: Follows XML syntax rules only.\n    - **Valid**: Well-formed **AND** conforms to an **XSD** (or DTD) schema (correct element order, data types, mandatory fields, cardinality).\n- **XSD (XML Schema Definition)**: XML-based schema language that defines the **structure, data types, element order, and constraints** of an XML document (file extension `.xsd`).\n  - **Core XSD Elements & Compositors**:\n    | Element / Attribute | Purpose |\n    | :--- | :--- |\n    | **`<xs:schema>`** | Root element; defines **`targetNamespace`** and namespace prefixes |\n    | **`<xs:element>`** | Declares an XML element (`name`, `type`, `minOccurs`, `maxOccurs=\"unbounded\"`) |\n    | **`<xs:complexType>`** | Element containing **child elements and/or attributes** |\n    | **`<xs:simpleType>`** | Leaf value with **restrictions** (e.g., `minLength`, `maxLength`, `pattern` regex, `enumeration`) |\n    | **`<xs:sequence>`** | Child elements **MUST appear in the exact specified order** |\n    | **`<xs:choice>`** | **Only ONE** of the listed child elements may appear |\n    | **`<xs:all>`** | All child elements may appear in **any order**, each at most once (`maxOccurs=\"1\"`) |\n    | **`minOccurs` / `maxOccurs`** | Default is **`1`** for both (`minOccurs=\"0\"` = optional; `maxOccurs=\"unbounded\"` = repeating array) |\n  - **Built-in XSD Data Types**: `xs:string`, `xs:integer`, `xs:decimal`, `xs:boolean`, `xs:date` (`YYYY-MM-DD`), `xs:dateTime` (`YYYY-MM-DDTHH:MM:SSZ`), `xs:time`.\n\n## 3. WSDL Introduction & Document Anatomy\n- **What Is WSDL?**: **Web Services Description Language** — XML-based machine-readable **contract** describing *what* a SOAP web service does, *where* it lives, and *how* to call it (extension `.wsdl`).\n  - **WSDL 1.1** *(most common in Oracle Fusion/SOAP Adapter)* uses **`<definitions>`** and **`<portType>`**.\n  - *(Note: WSDL 2.0 renamed `<definitions>` → `<description>` and `<portType>` → `<interface>`, `<port>` → `<endpoint>` — rare in legacy SOAP, good trivia).*\n- **Abstract vs. Concrete Sections (Critical Stage Gate Exam Concept!)**:\n  | Section | WSDL Elements | Defines |\n  | :--- | :--- | :--- |\n  | **Abstract *(What)*** | **`types`**, **`message`**, **`portType`** | Data structures, input/output messages, and logical operations (protocol-independent!) |\n  | **Concrete *(How & Where)*** | **`binding`**, **`soap:binding`**, **`port`**, **`service`** | Wire protocol (`SOAP/HTTP`), encoding (`document/literal`), and live endpoint URL |\n- **All 7+1 WSDL Elements in Exact Order**:\n  1. **`<definitions>`** *(Root Element)*: Wraps the entire WSDL; declares `name`, **`targetNamespace`**, and XML namespaces (`xmlns:soap`, `xmlns:xsd`, `xmlns:tns`).\n  2. **`<types>`**: Embeds or imports **`<xsd:schema>`** definitions specifying exact data types for request/response/fault payloads.\n  3. **`<message>`**: Abstract definition of data communicated (request, response, or fault); contains one or more **`<part>`** elements pointing to an XSD type or element.\n  4. **`<portType>`**: Defines the logical **interface** — a group of **`<operation>`** elements combining `<input>`, `<output>`, and `<fault>` messages.\n     - **4 WSDL Operation Patterns**: **One-way** (input only), **Request-Response** *(most common: input → output)*, **Solicit-Response** (output → input), **Notification** (output only).\n  5. **`<binding>`**: Links an abstract **`portType`** to a **concrete protocol** (e.g., SOAP over HTTP) and specifies how each operation's input/output is formatted.\n  6. **`<soap:binding>`**: Child inside `<binding>` specifying **`transport`** (`http://schemas.xmlsoap.org/soap/http`) and **`style`** (**`document`** vs `rpc`).\n     - **Style / Use Trap**: Modern SOAP/WS-I & Oracle Fusion use **`document` / `literal`** (clean XSD validation, wrapped payloads) — **NOT** legacy `rpc` / `encoded`.\n     - Inside each `<operation>`, **`<soap:operation soapAction=\"...\"/>`** sets the HTTP `SOAPAction` header, and `<soap:body use=\"literal\"/>` defines literal XML serialization.\n  7. **`<port>`**: Defines a **single concrete endpoint** by pairing a **`binding`** with a network address (**`<soap:address location=\"https://...\"/>`**).\n  8. **`<service>`**: Groups one or more related **`<port>`** elements into the published web service name.\n\n![SOAP vs REST and WSDL Abstract vs Concrete Anatomy](/images/oic/oic_wsdl_anatomy.svg)\n\n## 4. Annotated Sample WSDL Document\n```xml\n<definitions name=\"EmployeeService\"\n             targetNamespace=\"http://example.com/emp\"\n             xmlns:tns=\"http://example.com/emp\"\n             xmlns:xsd=\"http://www.w3.org/2001/XMLSchema\"\n             xmlns:soap=\"http://schemas.xmlsoap.org/wsdl/soap/\"\n             xmlns=\"http://schemas.xmlsoap.org/wsdl/\">\n\n  <!-- 1. ABSTRACT: Data types (XSD) -->\n  <types>\n    <xsd:schema targetNamespace=\"http://example.com/emp\">\n      <xsd:element name=\"GetEmpReq\" type=\"xsd:string\"/>\n      <xsd:element name=\"GetEmpRes\" type=\"xsd:string\"/>\n    </xsd:schema>\n  </types>\n\n  <!-- 2. ABSTRACT: Message definitions -->\n  <message name=\"GetEmpInput\"><part name=\"body\" element=\"tns:GetEmpReq\"/></message>\n  <message name=\"GetEmpOutput\"><part name=\"body\" element=\"tns:GetEmpRes\"/></message>\n\n  <!-- 3. ABSTRACT: Logical operations (interface) -->\n  <portType name=\"EmpPortType\">\n    <operation name=\"getEmployee\">\n      <input message=\"tns:GetEmpInput\"/>\n      <output message=\"tns:GetEmpOutput\"/>\n    </operation>\n  </portType>\n\n  <!-- 4. CONCRETE: Protocol & encoding binding -->\n  <binding name=\"EmpSoapBinding\" type=\"tns:EmpPortType\">\n    <soap:binding style=\"document\" transport=\"http://schemas.xmlsoap.org/soap/http\"/>\n    <operation name=\"getEmployee\">\n      <soap:operation soapAction=\"http://example.com/emp/getEmployee\"/>\n      <input><soap:body use=\"literal\"/></input>\n      <output><soap:body use=\"literal\"/></output>\n    </operation>\n  </binding>\n\n  <!-- 5. CONCRETE: Service & endpoint URL -->\n  <service name=\"EmployeeService\">\n    <port name=\"EmpSoapPort\" binding=\"tns:EmpSoapBinding\">\n      <soap:address location=\"https://host.example.com/soa/EmployeeService\"/>\n    </port>\n  </service>\n</definitions>\n```\n- **Quick Reading Cheat Rule (Top-Down)**: `types` *(shape)* → `message` *(envelope parts)* → `portType` *(operations)* → `binding` + `soap:binding` *(HTTP/SOAP rules)* → `port` *(URL)* → `service` *(published name)*.\n",
    "examples": {}
  },
  {
    "id": "oic_overview_styles",
    "title": "2. OIC Overview, Styles & Lookups",
    "folder": "oic_overview_styles",
    "track": "OIC",
    "content": "# OIC Overview, Integration Styles & Lookups - Notes\n\n## 1. Oracle Integration Cloud (OIC) Overview\n- **What Is OIC?**: Oracle's cloud-native **iPaaS (Integration Platform as a Service)** that connects SaaS apps (Fusion ERP/HCM/SCM/CX, Salesforce, Workday), PaaS services, and on-premises systems with pre-built adapters, low-code orchestration, monitoring, and built-in security.\n- **Core Pillars / Capabilities**:\n  - **Application Integration**: Connect apps, transform payloads, orchestrate workflows via **Connections, Integrations, Lookups, Libraries, Packages, Agents**.\n  - **Process Automation (PCS)**: Human-centric approval workflows, forms, and long-running tasks.\n  - **Visual Builder (VB)**: Low-code web & mobile app UI builder.\n  - **B2B for OIC**: EDI (X12, EDIFACT) trading partner management & translation.\n  - **Integration Insight**: Real-time business milestone dashboards & KPIs.\n  - **File Server**: Built-in managed **SFTP** server bundled with OIC (great for staging/partner drops!).\n- **OIC Gen 2 vs. Gen 3 (Exam Awareness)**:\n  - **Gen 2**: Classic standalone styles (`App Driven`, `Scheduled`, `File Transfer`, `Basic Routing`, `Publish`, `Subscribe`).\n  - **Gen 3**: Introduces **Projects** (unified deployment/RBAC containers), **Application** + **Schedule** styles (consolidating legacy styles like Basic Routing / File Transfer into richer flows), and **Events** replacing standalone Pub/Sub integrations!\n\n## 2. All 6 Integration Styles in OIC (High-Yield MCQ!)\n| Style | Trigger Type | Best For / Behavior | Can Have Multiple Actions / Mapping? |\n| :--- | :--- | :--- | :--- |\n| **1. App Driven Orchestration** | **External Event / API** (REST, SOAP, ERP Business Event, DB Polling) | Real-time **sync or async** end-to-end process with conditional branching, loops, fault handling, multiple target calls | **Yes** *(full orchestration)* |\n| **2. Scheduled Orchestration** | **Built-in Schedule** *(Simple frequency, iCal cron, or manual Submit Now)* | Batch/periodic jobs (e.g., hourly file pull, nightly DB sync, FBDI import) — **no external request payload** | **Yes** *(full orchestration)* |\n| **3. File Transfer** | **Schedule or API** *(Gen 2 style)* | High-volume scheduled **file move** between source & target servers (FTP/SFTP/Object Storage) with optional **PGP encrypt/decrypt, zip/unzip, minimal transform** | Limited *(focused on file transfer)* |\n| **4. Basic Routing** | **External Request** | Ultra-simple **point-to-point pass-through** (1 Trigger → Map → 1 Invoke); **NO** Switch, For Each, Scope, Assign, or multi-target orchestration! | **No** *(Map only!)* |\n| **5. Publish to OIC** | **External App / Event** | **Publisher** in OIC's internal **Pub-Sub** messaging broker; validates/maps payload and publishes to an OIC channel — **NO external Invoke needed!** | Minimal *(Map/enrich only)* |\n| **6. Subscribe to OIC** | **A `Publish to OIC` Integration** | **Subscriber** in OIC's **Pub-Sub** pattern; consumes messages published by a Publisher and pushes them to a target app (e.g., CRM, DB, Slack) | Yes *(routes to target)* |\n\n- **Key Exam Traps Across Styles**:\n  - **App Driven vs. Scheduled**: If the integration must expose a REST/SOAP URL or react immediately to an ERP Business Event → **App Driven**. If it runs *\"every night at 2 AM\"* or *\"every 15 minutes\"* → **Scheduled**.\n  - **Basic Routing Trap**: Need an `IF`/`Switch` condition, a `Logger`, or two target calls? **Basic Routing CANNOT do it** — you must use **App Driven Orchestration**. *(Also: in OIC, you cannot directly convert Basic Routing into App Driven; you recreate/clone appropriately.)*\n  - **Pub-Sub Fan-Out Rule**: **ONE** `Publish to OIC` integration can have **MANY** `Subscribe to OIC` integrations (loose coupling — e.g., 1 `NewCustomer` publisher feeds CRM, Billing, and Data Warehouse simultaneously!).\n  - **Scheduled Runs & Overlapping**: If a Scheduled run is still executing when the next cron tick arrives, OIC **skips/queues** depending on schedule settings rather than corrupting state; you can also trigger a Scheduled integration **manually (\"Submit Now\")** or via OIC **REST API**.\n\n![OIC 6 Integration Styles Matrix and Pub-Sub Fan-Out Pattern](/images/oic/oic_integration_styles.svg)\n\n## 3. Integration Development & Management Workflow\n- **End-to-End 8-Step Lifecycle**:\n  1. **Create Connections**: Configure reusable source & target adapter connections (`Trigger` / `Invoke` / `Trigger and Invoke`) and click **`Test` → `Save`** (must reach **`Configured`** status!).\n  2. **Create Integration**: Pick the **Style** (e.g., App Driven, Scheduled), enter Name, **Identifier** *(auto-generated uppercase, immutable!)*, **Version** (`01.00.0000`), and optional **Package** name.\n  3. **Design Canvas Flow**: Drop Trigger connection, add Invoke connections, Orchestration Actions (`Switch`, `For Each`, `Stage File`, `Assign`, etc.), and configure **`Map`** XSLT transformations.\n  4. **Define Tracking (Business Identifiers)**: **MANDATORY before Activation!** Select **1 primary** *(required)* and up to **2 secondary** (**max 3 total** Business Identifiers) so runtime instances are searchable in Monitoring (e.g., `OrderID`, `InvoiceNumber`, `CustomerEmail`).\n  5. **Activate Integration**: Choose **Tracing Level**:\n     - *Production* (normal monitoring, minimal payload overhead)\n     - *Audit* (wire/action audit trail)\n     - *Debug* (full payloads logged — **temporary only, impacts performance!**)\n     - *(Option: Include Payload / Enable Tracing).*\n  6. **Test & Execute**: Test active endpoint via **OIC Test Console**, Postman, SoapUI, or **Submit Now** (for Scheduled).\n  7. **Monitor & Recover**: Check **Observability → Integrations → Tracking / Instances / Errors**; inspect **Activity Stream**; **Resubmit** failed async/scheduled instances or **Abort** stuck runs.\n  8. **Manage Lifecycle**: **Deactivate** (must deactivate before editing!), **Clone** (copy), **Create New Version** *(supports minor/major versions — only one version can be active per same endpoint!)*, **Export (`.iar`) / Import**, or **Delete**.\n- **Classic State Machine Trap**:\n  - `Draft` → `Configured` *(all connections, mappings, and **Tracking ID** complete!)* → `Active` *(live & listening)* → `Deactivated` *(required to edit or delete!)*.\n  - **Cannot Edit Active Integration**: You must **Deactivate** it first (or create a **New Version** for zero-downtime replacement!).\n  - **Locking**: Active integrations **lock** their used Connections and Lookups from deletion.\n\n## 4. Lookups in OIC (Cross-Reference / DVM Tables)\n- **What Is a Lookup?**: A reusable, tabular **key-value mapping table** stored inside OIC (equivalent to SOA **DVM — Domain Value Map**) used to translate code values between systems without hardcoding `IF/ELSE` logic inside maps!\n  - *Example*: `CountryCode` Lookup maps `ERP (\"USA\")` ↔ `Salesforce (\"US\")` ↔ `LegacyDB (\"840\")`.\n- **Operations & Management**:\n  - Found under **Design → Lookups**.\n  - Can be **created manually in UI** or **imported/exported as `.csv`** files (easy bulk editing in Excel!).\n  - Columns represent **Domains / Applications** (e.g., `SourceSystem`, `TargetSystem`, `ERP_Code`, `CRM_Code`).\n  - **Update Without Redeploying!**: Editing values inside an **active** Lookup **takes effect immediately at runtime** — you do **NOT** need to deactivate, remap, or reactivate the integration! *(Note: Adding/renaming **columns** affects integrations using them.)*\n  - **Cannot Delete In-Use Lookup**: OIC blocks deletion if any integration references it.\n- **Exact Mapper Function (`lookupValue`)**:\n  ```xpath\n  dvm:lookupValue(\n    \"tenant/resources/dvms/COUNTRY_MAP\",\n    \"ERP_CODE\",\n    /ns:input/ns:country,\n    \"SFDC_CODE\",\n    \"UNKNOWN\"\n  )\n  ```\n  - **5 Mandatory Arguments (Exact Order Trap!)**:\n    1. **Lookup Name / DVM location**\n    2. **Source Column Name** *(match column)*\n    3. **Source Value** *(input XPath or literal)*\n    4. **Target Column Name** *(output column)*\n    5. **Default Value** *(returned if no match is found — prevents blank/failure!)*\n- **Lookup Traps**:\n  - **Case-sensitive matching** (`\"usa\"` ≠ `\"USA\"` unless normalized with `upper-case()` first).\n  - **Static/small reference data only**: Lookups are meant for **small code mappings** (countries, statuses, currencies, BU codes) — **NOT** transactional tables with millions of rows (use a Database/ATP table instead!).\n  - **Unique match**: Duplicate source keys return the **first match** unpredictably / cause validation errors.\n",
    "examples": {}
  },
  {
    "id": "oic_adapters",
    "title": "3. OIC Adapters & Connections",
    "folder": "oic_adapters",
    "track": "OIC",
    "content": "# OIC Adapters & Connections - Notes\n\n## 1. OIC Adapters, Advantages & Creating Connections\n- **What Is an OIC Adapter?**: A pre-built, pluggable connector component in OIC that knows how to communicate with a specific **application** (Oracle ERP Cloud, Salesforce, SAP) or **technology** (REST, SOAP, FTP, Oracle DB, ATP) — abstracting away low-level protocols, auth handshakes, pagination, and XML/JSON schema parsing.\n- **Key Advantages of OIC Adapters**:\n  1. **Zero boilerplate coding**: Auto-discovers business objects, WSDLs, OpenAPI specs, DB tables, and ERP Business Events.\n  2. **Built-in Security & Auth**: Handles OAuth 2.0, WS-Security, Wallet mTLS, SSH keys, and CSF tokens natively.\n  3. **Reusable Connections**: Configure a connection once and reuse it across multiple integrations.\n  4. **Standardized Error Handling & Retries**: Surfaces faults cleanly into OIC Scope/Global Fault Handlers.\n  5. **On-Premises Reachability**: Seamlessly pairs with the **Connectivity Agent** for private-network sources.\n- **Adapter Roles (Critical Exam Concept!)**:\n  | Role | Direction | Example Usage |\n  | :--- | :--- | :--- |\n  | **`Trigger`** | **Inbound** *(starts the integration)* | External client calls OIC REST API; ERP fires Business Event |\n  | **`Invoke`** | **Outbound** *(target call inside flow)* | OIC sends invoice to ERP Cloud; writes file to SFTP; inserts into ATP |\n  | **`Trigger and Invoke`** | **Both** *(reusable in either slot!)* | Same connection definition can trigger one flow and be invoked in another |\n  - *Note*: Some adapters are **Invoke-only** (e.g., **FTP Adapter** cannot be a Trigger!).\n- **Creating a Connection Workflow**:\n  1. Navigate to **Design → Connections → Create**.\n  2. Select **Adapter** type (e.g., REST, Oracle ERP Cloud, ATP).\n  3. Enter **Name**, **Identifier**, **Role** (`Trigger` / `Invoke` / `Trigger and Invoke`), optional Package.\n  4. Fill **Connection Properties** (URL, WSDL, Wallet, Host/Port) & **Security Policy** (Basic Auth, OAuth, SSH key, etc.) — attach **Agent Group** if on-prem/private.\n  5. Click **`Test`** (must hit **`100%` Configured**) → **`Save`**. *(Connection cannot be used in an integration until Tested & Saved at 100%!).*\n- **Connection vs. Integration (Flow Relationship)**:\n  - **Connection** = *Where & how to connect* (endpoint URL + auth + Agent Group — **reusable** across many integrations!).\n  - **Integration Flow** = *What to do with the data* (Trigger Connection → Actions/Maps/Lookups → Invoke Connection(s) → Response/Fault).\n  - **OIC Locking Rule**: Deleting a Connection is **blocked** if any integration uses it; updating credentials on a Connection used by active integrations takes effect cleanly after saving/testing (reactivate if schema changed).\n\n## 2. Types of OIC Adapters (Categories)\n- **Application / SaaS Adapters**: **Oracle ERP Cloud**, Oracle HCM Cloud, Oracle CX/Sales, Salesforce, Workday, ServiceNow, SAP, Oracle EBS, NetSuite.\n- **Technology / Protocol Adapters**: **REST**, **SOAP**, **FTP/SFTP**, **File** *(via Connectivity Agent)*, **Kafka**, **JMS**, **AS2**, **GraphQL**.\n- **Database / Cloud Data Adapters**: **Oracle Database**, **Oracle ATP** *(Autonomous Transaction Processing)*, **Oracle ADW**, MySQL, SQL Server, PostgreSQL, Snowflake.\n- **Productivity / Notification / Misc**: Microsoft Teams, Slack, Mail, Twilio, Jira, OCI Object Storage, OCI Functions, RPA.\n\n![OIC Adapter Roles (Trigger vs Invoke) and 6 Core Adapters Overview](/images/oic/oic_adapter_roles.svg)\n\n## 3. Core Technology Adapters: SOAP & REST\n- **SOAP Adapter**:\n  - Connects to any SOAP/WSDL web service (uses WSDL URL or uploaded `.wsdl` + dependent `.xsd` archive `.zip`).\n  - **As `Trigger`**: Exposes an OIC-hosted SOAP endpoint generated from your WSDL (supports **Request-Response**, **One-Way**, and **Asynchronous Callback**; validates WS-Security / Basic Auth / OAuth).\n  - **As `Invoke`**: Calls an external SOAP service (select Port & Operation from WSDL, supports **attachments/MTOM**, custom HTTP headers, **Suppress insertion of timestamp**, dynamic endpoint override if needed).\n  - *Trap*: WSDLs referencing external XSD imports must be bundled inside a **`.zip` archive** or be publicly accessible URLs!\n- **REST Adapter**:\n  - Connects to REST APIs via **OpenAPI / Swagger**, **RAML**, **JSON/XML sample payload**, or manual resource definition.\n  - **As `Trigger`**: Exposes an OIC REST endpoint (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`); defines **relative resource URI** with **template params** (`/employees/{empId}`) and **query params** (`?dept=FIN`), request/response JSON/XML payloads, and **custom HTTP headers / status codes**.\n  - **As `Invoke`**: Calls external REST APIs; supports **dynamic base/endpoint URL override** via connectivity properties, pagination, query/template/header mapping, **multipart/form-data** & binary attachments!\n  - **Template Param vs. Query Param**: `/orders/{orderId}` identifies a specific resource (**Template** — mandatory path segment); `/orders?status=OPEN&limit=50` filters/modifies the request (**Query** — optional key=value after `?`).\n  - *Trap*: `GET` and `DELETE` requests **normally do NOT carry a request body** in REST Trigger/Invoke configs!\n\n## 4. Oracle ERP Cloud Adapter\n- **Primary Role**: Deep, purpose-built integration with **Oracle Fusion Cloud ERP** (Financials, Procurement, Projects, Risk).\n- **Capabilities**:\n  - **Business Events (`Trigger`)**: Subscribe natively to real-time Fusion events (e.g., *Purchase Order Approved*, *Supplier Created*, *Invoice Validated*, *Journal Posted*) — supports **XPath filter expressions** right on the trigger!\n  - **SOAP & REST Services (`Invoke`)**: Browse and invoke **Oracle Fusion Business Objects**, SOAP web services, and REST resources without manually hunting WSDLs.\n  - **FBDI Bulk Import (`Invoke`)**: Automates **`Import Bulk Data`** — uploads `.zip` to UCM, submits `Load Interface File for Import`, submits target Import ESS job, and **delivers async Callback event** with job status & logs!\n  - **OTBI / BI Publisher Reports (`Invoke`)**: Run scheduled/sync ERP Integration Service jobs or extract data via **BICC / External Report WSS Service**.\n  - **Dynamic Role/Security**: Supports Basic Auth, OAuth 2.0, JWT User Assertion, and **CSF Key** (`OA_CSF_KEY` required for receiving signed ERP Business Event callbacks!).\n- **Restrictions & Exam Traps**:\n  - **Direct SQL Not Allowed**: You **cannot** execute raw SQL (`SELECT * FROM AP_INVOICES_ALL`) through the ERP Cloud Adapter! Use **BIP Report**, **OTBI**, **REST/SOAP API**, or **BICC** for reads.\n  - **Payload Size Limits**: Synchronous REST/SOAP calls are bounded (~**10 MB** payload limit); for high-volume bulk loads (**100k+ rows / MBs–GBs**), you **MUST use FBDI** (`Import Bulk Data`).\n  - **Trigger Role Limitation**: ERP Cloud Adapter **Trigger** is for **receiving Business Events & FBDI Callbacks** (it does NOT poll arbitrary database tables!).\n  - **Callback URL / CSF Key Requirement**: Business Event subscriptions and FBDI callbacks require the **Service URL** + **`Integration Administrator` / `SOA Operator` / CSF Key** setup in Fusion SOA Composer / Manage Applications Core!\n\n## 5. FTP Adapter\n- **Primary Role**: Connect to external **FTP, SFTP (SSH), or FTPS** servers (or OIC's built-in **File Server**) for batch file exchange.\n- **Role Trap (`Invoke`-Only!)**: In OIC, the **FTP Adapter is `Invoke`-ONLY** — it **cannot** act as a `Trigger` to poll files automatically! To poll an FTP server, use a **Scheduled Orchestration** + FTP **`List Files` / `Read File` / `Download File`**!\n- **Core Operations**: `Read File`, `Write File`, `Download File`, `List Files`, `Move a File`, `Delete a File`, `Append` (write mode).\n- **Key Capabilities**:\n  - Supports **ASCII, Binary, XML, JSON, CSV/delimited (Opaque / NXSD)** schemas.\n  - Built-in **PGP Encryption / Decryption** & **Zip / Unzip** compression.\n  - **Dynamic filename / directory override** at runtime via mapper!\n  - Supports **SSH Key Authentication** (SFTP) & Basic Auth.\n- **Restrictions & File Size Traps (High-Yield MCQ!)**:\n  - **`Read File` operation limit**: **`≤ 10 MB`** *(loads directly into integration memory — use only for small structured files!)*.\n  - **`Download File` operation**: Writes file to OIC's **local Stage File disk** — supports files up to **`1 GB`** *(pair with `Stage File -> Read File in Segments` to process huge files without Out-Of-Memory!)*.\n  - **No Trigger Role**: Cannot auto-start an integration when a file lands — **Scheduled Orchestration** is mandatory (unless using a File Server trigger pattern in newer Gen 3).\n  - **On-Prem FTP**: Requires a **Connectivity Agent** if the FTP/SFTP server sits behind a private corporate firewall (not internet-reachable).\n\n## 6. Oracle Database Adapter vs. Oracle ATP Adapter\n| Feature | **Oracle Database Adapter** | **Oracle ATP Adapter** *(Autonomous Transaction Processing)* |\n| :--- | :--- | :--- |\n| **Target DB** | **On-Premises Oracle DB**, DBCS / OCI VM DB System (IaaS/on-prem) | **Oracle Autonomous Database (ATP / ADW)** in OCI Cloud |\n| **Connectivity Agent?** | **REQUIRED** for on-premises / private-subnet DBs | **NOT required** *(cloud-accessible over TLS/mTLS Wallet!)* |\n| **Auth / Security** | DB Username/Password (+ optional SSL) | **Cloud Wallet `.zip`** (`mTLS` mutual TLS — Wallet file + DB creds) or **Walletless TLS** |\n| **Roles Supported** | **`Trigger`** *(poll table for new/updated rows)* & **`Invoke`** | **`Trigger`** *(polling)* & **`Invoke`** |\n| **Operations** | Pure **SQL query**, **Insert/Update/Merge/Delete**, **Stored Procedures / Packages / Functions**, Polling (`Logical Delete` / `Sequencing`) | Pure **SQL query**, **DML (Insert/Update/Merge/Delete)**, **Stored Procedures / Functions**, **Bulk Load from Object Storage (`COPY_DATA`)**, Polling |\n| **Classic Exam Trap** | Needs **Agent Group** to reach behind firewall | Needs **Client Credentials Wallet `.zip`** (downloaded from OCI Console!) — **no Agent needed!** |\n",
    "examples": {}
  },
  {
    "id": "oic_actions",
    "title": "4. OIC Orchestration Actions",
    "folder": "oic_actions",
    "track": "OIC",
    "content": "# OIC Orchestration Actions - Notes\n\n## 1. Quick Master Matrix (All 17 Actions at a Glance)\n| Category | Actions | Core Purpose |\n| :--- | :--- | :--- |\n| **Data & Transformation** | **`Assign`**, **`Data Stitch`**, **`Map`**, **`JavaScript`** | Create/update simple or complex variables, transform XML/JSON via XSLT, run custom JS helper functions |\n| **Flow Control & Faults** | **`Switch`**, **`For Each`**, **`While`**, **`Scope`**, **`Throw New Fault`** | Branching, loops, localized fault handling, raising custom business faults |\n| **Calls & Integrations** | **`Invoke`**, **`Integration`**, **`Process`**, **`B2B`** | Call external apps, local OIC integrations, human approval workflows, EDI/B2B partner docs |\n| **Files & Observability** | **`Stage File`**, **`Logger`**, **`Notification`**, **`Note`** | Temporary disk file ops (read/write/segment/zip/PGP), runtime logs, emails, design-time comments |\n\n![OIC 17 Orchestration Actions Grouped by Category](/images/oic/oic_actions_cheatsheet.svg)\n\n## 2. Data & Transformation Actions (`Assign`, `Data Stitch`, `Map`, `JavaScript`)\n- **`Assign`**:\n  - Creates or updates **simple scalar variables** (strings, numbers, booleans, dates — e.g., `counter`, `status`, `errorMsg`, `loopFlag`) using XPath expressions.\n  - **LIMITATION (High-Yield MCQ!)**: **`Assign` CANNOT manipulate complex XML elements or repeating arrays/lists** (e.g., appending line items to an invoice array)! For complex structures, use **`Data Stitch`**.\n- **`Data Stitch`**:\n  - Modifies **complex XML/JSON schema variables, global variables, and repeating arrays** directly inside the orchestration without building a full `Map`!\n  - **3 Operations**:\n    1. **`Assign`** — replaces the target node/value completely.\n    2. **`Append`** — adds a new item to the end of a **repeating element/array** (classic use case: aggregating items inside a `For Each` loop!).\n    3. **`Remove`** — deletes a node/element from the complex variable.\n  - *Assign vs. Data Stitch*: Simple scalar (`count = count + 1`) → **`Assign`**. Complex object / append to array (`orders.item[]`) → **`Data Stitch`**.\n- **`Map`**:\n  - Visual drag-and-drop **XSLT 2.0** transformation engine between source schema(s) and target schema.\n  - Supports **functions** (`concat`, `substring`, `sum`, `count`, `number`, `upper-case`, **`dvm:lookupValue`**), **flow control** (`for-each`, `xsl:if`, `xsl:choose/when/otherwise`), **Auto-Map**, and **Test** tab with sample XML!\n  - *Note*: Each `Invoke` / `Return` automatically gets a `Map` action, and you can also drop standalone `Map` actions inside flows.\n- **`JavaScript`**:\n  - Calls reusable custom **`.js` library functions** (uploaded under **Design → Libraries**) for complex string parsing, regex, date math, HMAC/encoding, or calculations awkward in XPath!\n  - **Strict Exam Restrictions**:\n    - Runs in a **sandboxed, stateless engine** (no DOM, no `window`, no Node.js `require`/`fs`).\n    - **NO external network/HTTP/DB calls** allowed!\n    - Input/output parameters are **simple primitive types** (string/number/boolean) + short **execution timeout** (few seconds max — not for heavy batch loops!).\n\n## 3. Flow Control & Error Handling (`Switch`, `For Each`, `While`, `Scope`, `Throw New Fault`)\n- **`Switch`**:\n  - Conditional **IF / ELSE-IF / OTHERWISE** branching using XPath boolean expressions (e.g., `$orderAmount > 10000`).\n  - Evaluates routes **top-to-bottom** and takes the **FIRST matching branch**; `Otherwise` is the default fallback.\n  - *Trap*: Only available in **Orchestration** styles (`App Driven` / `Scheduled`) — **NOT** in `Basic Routing`!\n- **`For Each`**:\n  - Iterates through a **repeating XML/JSON element (array)** — e.g., every `<InvoiceLine>` or every file returned by `List Files`.\n  - **Sequential vs. Parallel Processing (Classic Exam Trap!)**:\n    - **Sequential** *(default)*: Processes one item at a time in order; **safe** to update shared variables (`counter`, `Data Stitch` accumulator).\n    - **Parallel**: Processes multiple items **simultaneously** for speed — **NOT safe** to mutate shared global/counter variables *(causes race conditions!)* and **does NOT guarantee output order**!\n  - Always defines a **Current Element** variable scoped inside the loop body.\n- **`While`**:\n  - Condition-driven loop that checks the XPath boolean expression **BEFORE each iteration** (entry-controlled loop — executes **0 times** if initially false!).\n  - Classic use case: **REST API pagination** (`while $hasMore = 'true'`).\n  - **Infinite Loop Trap**: You **MUST update the loop condition variable** inside the loop body (e.g., via `Assign`), otherwise OIC runs until platform iteration/timeout limits terminate the instance!\n- **`Scope`**:\n  - Logical grouping container (like a **`try { ... } catch { ... }`** block in Java/PL/SQL) used to organize actions and attach **localized Fault Handling**.\n  - **Inside a Scope**:\n    - **Scope-level Fault Handler**: Catches a **Specific Fault** (e.g., `APIInvocationError` on just one target call) OR a **Default Handler** (catch-all) — allowing recovery, retries, or fallback without crashing the whole integration!\n    - If a Scope has **no matching Fault Handler**, the fault bubbles up to the parent Scope or **Global Fault Handler**.\n    - **Variables** defined inside a Scope are visible inside that Scope.\n  - *(Exam Tip: Wrap individual `Invoke` calls inside a `Scope` when calling flaky external APIs so you can log/email/continue gracefully!)*\n- **`Throw New Fault`**:\n  - Explicitly raises a **custom business or validation fault** (e.g., `\"Invalid Supplier Status\"` or `\"Amount cannot be negative\"`).\n  - Requires: **Code** *(fault identifier)*, **Reason** *(human-readable message)*, and **Details** *(optional extra XML/text context)*.\n  - Immediately stops normal execution inside the current branch/scope and jumps straight to the nearest **Fault Handler** (`Scope` or `Global`)!\n\n## 4. Calling & Connectivity Actions (`Invoke`, `Integration`, `Process`, `B2B`)\n- **`Invoke`**:\n  - Calls an **external system** through a configured **Adapter Connection** (REST, SOAP, ERP Cloud, FTP, DB, ATP, Salesforce, etc.).\n  - Automatically pairs with a Request `Map` (and Response variable/schema if request-response).\n- **`Integration` (Local Integration Invoke)**:\n  - Calls another **Active** integration **inside the SAME OIC instance** directly **in-memory** (no external HTTP round-trip, zero network latency, no separate REST connection needed!).\n  - **Use Case**: Modularization / **reusable child integrations** (e.g., a shared `ErrorNotificationFlow` or `TokenHelperFlow` called by 10 parent integrations!).\n  - *Constraint*: Target must be an **App Driven Orchestration** (co-located on the same OIC instance) and **must be Active**; calling itself recursively is restricted!\n- **`Process`**:\n  - Invokes or interacts with an **OIC Process Automation (PCS)** human workflow application (e.g., Manager Expense Approval, Invoice Exception Review).\n  - Great for **long-running asynchronous human tasks** bridging API integrations with UI approvals.\n- **`B2B`**:\n  - Translates, parses, and validates **EDI / B2B trading-partner documents** (such as **ANSI X12**, **EDIFACT**, e.g., `850 Purchase Order`, `810 Invoice`, `856 ASN`) between EDI format and XML/JSON for back-end ERP integration.\n  - Supports **inbound (receive & validate)** and **outbound (generate & send)** B2B document flows linked to **Trading Partners & Agreements**.\n\n## 5. Files & Observability Actions (`Stage File`, `Logger`, `Notification`, `Note`)\n- **`Stage File`**:\n  - Reads, writes, compresses, encrypts, and transforms files using **OIC's temporary local virtual staging filesystem** — critical for handling **large files (up to ~1 GB)** without blowing up integration RAM!\n  - **7 Operations (High-Yield MCQ!)**:\n    | Operation | Purpose & Key Limit |\n    | :--- | :--- |\n    | **`Read Entire File`** | Loads whole structured file into memory (**`≤ 10 MB` limit!**) |\n    | **`Read File in Segments`** | **Streams HUGE files (up to `1 GB`) in configurable row chunks** (default e.g., **`200` records per segment**) inside an implicit loop — **NO Out-Of-Memory error!** |\n    | **`Write File`** | Creates/appends a file on local staging disk (CSV/XML/JSON/Opaque) |\n    | **`List Files`** | Lists files inside a local stage directory |\n    | **`Zip Files`** | Bundles staged files into a `.zip` archive *(essential for preparing **FBDI `.zip`** packages!)* |\n    | **`Unzip File`** | Extracts a `.zip` archive onto local staging disk |\n    | **`Encrypt / Decrypt File`** | Applies **PGP** encryption or decryption using uploaded PGP keys |\n  - **Lifetime Trap**: Files written to `Stage File` exist **ONLY for the duration of that single integration instance run** — they are automatically deleted when the instance finishes! (For persistent storage, write to FTP/SFTP/Object Storage.)\n- **`Logger`**:\n  - Writes custom trace/diagnostic text messages (including XPath variable values) into the **Activity Stream** inside OIC Observability.\n  - **Log Levels**: Can be set to **`Always`** (logs even in Production mode) or **`Debug`** (logs only when Tracing Level = Debug!).\n- **`Notification`**:\n  - Sends **emails** (To, CC, From, Subject, Body with HTML/parameters, and **file attachments**!) directly from inside the integration (e.g., fault alerts, batch summary reports).\n  - *Best Practice / Trap*: OIC restricts `From` address to approved/configured sender domains and limits **attachment sizes** & daily email volume (not meant for marketing blasts!).\n- **`Note`**:\n  - A **pure design-time sticky note / comment** pinned on the integration canvas to document logic for other developers.\n  - **Zero runtime effect** — does NOT write to logs, does NOT slow down execution, ignored during runtime!\n",
    "examples": {}
  },
  {
    "id": "oic_agents_fbdi",
    "title": "5. Connectivity Agents & FBDI",
    "folder": "oic_agents_fbdi",
    "track": "OIC",
    "content": "# Connectivity Agents & Oracle FBDI - Notes\n\n## 1. Connectivity Agents (Bridging Cloud ↔ On-Premises)\n- **What Is a Connectivity Agent?**: A lightweight **Java application** installed on a host/VM inside your **on-premises data center** (or **private cloud subnet / VPC**) that lets **OIC Cloud** securely communicate with behind-the-firewall systems (on-prem Oracle DB, EBS, JDE, SAP, File/FTP server, private REST/SOAP) — **without opening ANY inbound firewall ports**!\n- **Exact Behavior of a Connectivity Agent (Classic Exam Concept!)**:\n  1. Uses a **polling / outbound-initiated architecture** — the agent initiates **OUTBOUND HTTPS connections on port `443`** to OIC Cloud *(zero inbound firewall rules required!)*.\n  2. Polls its assigned **Agent Group queue** in OIC for waiting requests.\n  3. Receives the request message, executes the local operation against the on-prem DB/App/File server over your LAN.\n  4. Sends the response (or fault) back to OIC Cloud over the same secure outbound TLS/HTTPS channel.\n  - **High Availability (HA) Rule**: You can install up to **2 Connectivity Agents** inside a **single Agent Group** (active-active / failover pair on separate VMs!). If Agent 1 goes down, Agent 2 seamlessly picks up work.\n- **Agent Group & Mapping Adapter Connections**:\n  - An **Agent Group** is a logical identifier created in OIC (`Design → Agents → Create`).\n  - **Mapping Relationship**:\n    - **One Adapter Connection** can be linked to **at most ONE Agent Group**.\n    - **One Agent Group** can be shared by **MANY Adapter Connections** (e.g., an on-prem Oracle DB connection, an EBS connection, and an internal FTP connection can all reuse `FINANCE_ONPREM_GRP`!).\n  - *Rule*: Do NOT attach an Agent Group to **public cloud / internet-reachable** targets (like Oracle ERP Cloud or Oracle ATP!) — it adds unnecessary hop/latency!\n- **Deployment Topology**:\n  - **Single-Agent Topology**: Dev/Test environments (1 VM running `connectivityagent.jar`).\n  - **High-Availability (HA) Topology**: Production (**2 VMs** running agents registered to the **same Agent Group** — **no load balancer required** because both agents poll OIC!).\n  - **Network / Proxy**: Supports corporate **HTTP/HTTPS forward proxy** (`proxy_HOST`, `proxy_PORT`, credentials in `InstallerProfile.cfg`).\n  - **Firewall Rule (Exam Gold!)**: **Outbound `HTTPS 443` ONLY** to OIC Cloud URL — **NO inbound ports** opened into the corporate network!\n- **End-to-End 7-Step Workflow for Using a Connectivity Agent**:\n  1. In OIC Console → **Design → Agents → Create** → create an **Agent Group** (note its **Identifier**).\n  2. **Download** the Connectivity Agent installer zip (`oic_connectivity_agent.zip`) to the on-prem Linux/Windows VM (ensure supported **JDK/Java** is installed!).\n  3. Unzip and edit **`InstallerProfile.cfg`**: set **`oic_URL`**, **`agent_GROUP_IDENTIFIER`**, and OIC credentials / proxy settings (optional OAuth client creds in newer versions).\n  4. Run **`java -jar connectivityagent.jar`** *(prompt/profile authenticates with OIC)*.\n  5. Verify in OIC Console → **Agents** that status turns green (**`Available` / Active**) with `1` (or `2`) active agent count.\n  6. Open your **Adapter Connection** (e.g., on-prem Oracle Database) → under **Agent Group**, select the created Agent Group → **`Test` → `Save`**.\n  7. Use the Connection in an Integration as usual — OIC automatically routes traffic through the Agent Group!\n\n![OIC Connectivity Agent Outbound 443 Topology and 2-Stage Oracle FBDI Pipeline](/images/oic/oic_agent_and_fbdi.svg)\n\n## 2. Oracle FBDI & External Data Integration Services (EDIS)\n- **What Is Oracle FBDI?**: **File-Based Data Import** — Oracle Fusion Cloud ERP's official, high-throughput **bulk data loading mechanism** for importing large volumes of transactional & master data (AP Invoices, GL Journals, Suppliers, Customers, Fixed Assets, Purchase Orders, Inventory) — scaling cleanly to **hundreds of thousands or millions of rows**!\n- **What Is EDIS?**: **External Data Integration Services** (`ErpIntegrationService` SOAP / REST APIs) — the underlying Oracle Fusion web service layer that accepts uploaded `.zip` files in **UCM** and triggers the background ESS import jobs (used natively by OIC's **Oracle ERP Cloud Adapter → `Import Bulk Data`**!).\n- **Key Features of Oracle FBDI**:\n  - **Pre-built Excel Templates (`.xlsm`)**: Official Oracle templates downloaded from Oracle Help Center containing data validation hints, column specs, and a **VBA macro button (\"Generate CSV File\")**.\n  - **Standardized `.zip` Bundle**: Contains one or more **CSV data files** (matching interface table layouts — e.g., `ApInvoicesInterface.csv`, `ApInvoiceLinesInterface.csv`) + *(for OIC automation)* a **`.properties` Manifest / job file** specifying target ESS job & params!\n  - **UCM (Universal Content Management) Staging**: `.zip` files are uploaded to Fusion's secure content server (`fin$/payables$/import$`, etc.) before ESS reads them.\n  - **Decoupled Asynchronous Processing**: Uses **ESS Jobs** + **Callback Events** so OIC never times out waiting for a 500k-row import!\n  - **Auditability & Error Logs**: Generates `.log` / `.out` files & rejection tables pinpointing exact failing rows (invalid supplier, closed period, unbalanced journal!).\n- **EXACT 2-Stage Load Architecture (Mandatory Stage Gate Exam Question!)**:\n  | Stage | ESS Job Name | What Happens | Tables Written |\n  | :--- | :--- | :--- | :--- |\n  | **Stage 1: Load Interface** | **`Load Interface File for Import`** | Pulls `.zip` from **UCM**, unzips & parses **CSV** files, checks syntax/data-type format, stages raw rows | **Interface Tables** (e.g., `AP_INVOICES_INTERFACE`, `AP_INVOICE_LINES_INTERFACE`, `GL_INTERFACE`) |\n  | **Stage 2: Load Product (Base)** | **Module-specific Import Job** *(e.g., `Import Payables Invoices`, `Import Journals`, `Import Suppliers`)* | Runs **business logic validations** (COA, open period, duplicate checks, tax/approval rules); moves valid rows into live production tables & flags invalid rows | **Product / Base Tables** (e.g., `AP_INVOICES_ALL`, `GL_JE_HEADERS`, `GL_JE_LINES`) + **Rejection / Error Tables** (e.g., `AP_INTERFACE_REJECTIONS`) |\n- **Critical FBDI Exam Traps**:\n  - **Stage 1 ≠ Stage 2**: If **`Load Interface File for Import`** succeeds, your data is **ONLY in the Interface Tables** — it is **NOT live in AP/GL base tables yet** until the **Stage 2 Import ESS Job** finishes cleanly!\n  - **Rejections**: Syntax/column-mismatch errors fail in **Stage 1** (`Load Interface`); business-rule errors (closed accounting period, missing supplier site, unbalanced Dr/Cr) fail in **Stage 2** and populate **rejection tables / error logs**!\n  - **Automating FBDI End-to-End via OIC ERP Cloud Adapter**:\n    1. OIC reads source file (e.g., FTP `Download File` → `Stage File -> Read File in Segments` / transform to Oracle FBDI CSV layout).\n    2. `Stage File -> Write File` (writes CSV + **`.properties` manifest**) → **`Stage File -> Zip Files`** into `.zip`.\n    3. Invoke **ERP Cloud Adapter → `Import Bulk Data`** *(automatically uploads `.zip` to UCM, runs Stage 1 + Stage 2 ESS jobs!)*.\n    4. Separate **ERP Cloud Adapter Trigger** catches the **asynchronous Callback Event** containing Job ID, overall status (`SUCCEEDED` / `WARNING` / `ERROR`), and links to `.log`/`.out` error files → sends **`Notification`** email if errors occurred!\n",
    "examples": {}
  },
  {
    "id": "oic_security_migration",
    "title": "6. OIC Security, Roles & Migration",
    "folder": "oic_security_migration",
    "track": "OIC",
    "content": "# OIC Security, Roles & Migration - Notes\n\n## 1. Configuring Security & Supported Security Policies by Adapter\n- **Security Layers in OIC**:\n  - **Transport Layer**: All OIC HTTP traffic enforces **TLS / HTTPS** encryption in transit.\n  - **Authentication / Message Layer**: Credentials, OAuth tokens, WS-Security headers, SSH keys, or Wallet mTLS configured inside each **Adapter Connection**.\n  - **Authorization (RBAC)**: Controlled via **IAM / IDCS Application Roles** (who can build, monitor, invoke, or administer OIC).\n- **Supported Security Policies Based on Adapter (High-Yield Exam Table!)**:\n  | Adapter | Supported Security Policies |\n  | :--- | :--- |\n  | **REST Adapter** | **Basic Authentication**, **OAuth 2.0** *(Client Credentials, Authorization Code, JWT User Assertion, Resource Owner Password)*, **API Key Based Authentication**, **OAuth Custom Two/Three-Legged**, **HMAC Signature**, **AWS Signature v4**, **No Security Policy** *(Trigger uses OAuth/Basic via IDCS/IAM!)* |\n  | **SOAP Adapter** | **Basic Authentication**, **Username Password Token** *(WS-Security)*, **Username Password Token with Message Protection** *(sign/encrypt)*, **OAuth 2.0**, **No Security Policy** *(Invoke)* |\n  | **Oracle ERP Cloud Adapter** | **Basic Authentication**, **OAuth 2.0** *(Authorization Code, Client Credentials, JWT User Assertion)*, **Security Policy / Username Password Token** *(plus **CSF Key** for Business Event callbacks!)* |\n  | **FTP / SFTP Adapter** | **FTP Public Key Authentication** *(SSH Key for SFTP)*, **Username / Password (Basic Auth)**, **Anonymous FTP** *(FTP only — insecure)*, **PGP Encryption/Decryption** *(payload-level!)* |\n  | **Oracle Database Adapter** | **Username Password Token** *(DB user/password)* + optional **SSL / TLS Wallet** |\n  | **Oracle ATP Adapter** | **JDBC Over SSL** (**Oracle Cloud Wallet `.zip`** — mutual TLS `mTLS` + DB creds) or **Walletless TLS** |\n- **Key Trap**: **REST Trigger** endpoints hosted by OIC are protected by **OIC's IAM / IDCS** (requiring **OAuth 2.0** or **Basic Auth** with `ServiceInvoker` / `ServiceDeveloper` / `ServiceAdministrator` role — NOT anonymous public access!).\n\n## 2. Security Certificates in OIC\n- **Where Managed**: **Settings → Certificates** (upload, download, delete, check expiration warnings!).\n- **3 Certificate Categories in OIC (Classic Stage Gate MCQ!)**:\n  | Certificate Type | Contains | Used For |\n  | :--- | :--- | :--- |\n  | **1. Trust Certificate** | **Public key only** (`.cer`, `.crt`, `.pem`) | Verifying **outbound HTTPS/TLS server identities** (e.g., self-signed / private CA certs on external REST/SOAP endpoints) |\n  | **2. Identity Certificate** | **Private key + Public certificate** (`.jks`, `.p12`, `.pfx`) | **Mutual TLS (mTLS)** client authentication, signing outbound messages, authenticating OIC to external servers |\n  | **3. Message Protection Certificate** | **Public/Private key pair** | **WS-Security message-level** encryption & digital signatures inside SOAP `<soap:Header>` |\n  | *(Plus **PGP Keys**)* | **ASCII-armored Public/Private keys** (`.asc`, `.pgp`) | Encrypting/decrypting files inside **FTP Adapter** & **Stage File** *(Public key encrypts; Private key + passphrase decrypts!)* |\n- **Certificate Hygiene Trap**: Always track **expiry dates** — an expired **Trust Certificate** immediately breaks outbound SSL calls with `PKIX path building failed` / TLS handshake errors!\n\n![OIC Security Policies, Certificates, Roles and Migration Workflows](/images/oic/oic_security_migration.svg)\n\n## 3. OIC Roles & Privileges (IDCS / IAM Application Roles)\n| Role | Primary Privileges | Can Edit / Build? | Can Administer Security/Certs? |\n| :--- | :--- | :---: | :---: |\n| **`ServiceAdministrator`** | **Full control**: manage OIC lifecycle, security/certs, user roles, agents, monitoring + all dev/invoke rights | **Yes** | **Yes** |\n| **`ServiceDeveloper`** | Create, edit, activate, deactivate, export/import **integrations, connections, lookups, libraries, agents**, monitor & invoke | **Yes** | No |\n| **`ServiceMonitor`** | View **dashboards, Activity Stream, tracked instances, errors** *(read-only monitoring; cannot edit design!)* | **No** | No |\n| **`ServiceInvoker`** | **Invoke / execute** active integration trigger endpoints (REST/SOAP) — assigned to external service accounts / apps! | **No** | No |\n| **`ServiceDeployer`** *(Gen 2)* | Deploy/import, activate/deactivate pre-built integration packages & manage configs (no authoring from scratch) | Activate/Deploy only | No |\n| **`ServiceUser`** | Access end-user **Process Automation** tasks/forms & Visual Builder apps | **No** | No |\n| **`ServiceViewer`** | **Read-only** view of integration & connection designs (cannot edit, activate, or delete) | **No** | No |\n\n- **Least-Privilege Exam Rule**:\n  - External API caller / Postman service account? → Give **`ServiceInvoker`** (NOT `ServiceAdministrator`!).\n  - Support engineer checking failed Activity Streams? → Give **`ServiceMonitor`**.\n  - Developer building & activating flows? → Give **`ServiceDeveloper`**.\n\n## 4. Migrating OIC Integrations & Processes (Two Methods!)\n\n### Method A: Export & Import Between OIC Instances (Manual / CI-CD)\n- **Archive File Formats (High-Yield MCQ!)**:\n  - **`.iar` *(Integration Archive)***: Exports **ONE single integration** (includes its mappings, references, schemas, and *metadata* of used connections/lookups).\n  - **`.par` *(Package Archive)***: Exports a **Package containing MULTIPLE integrations** bundled together in one file!\n  - **`.csv`**: Exports/imports **Lookups** independently.\n  - **`.js`**: Exports/imports custom **JavaScript Libraries**.\n  - *(Note: Process Automation apps export as **`.exp` / `.zip`** archives.)*\n- **Import Steps (`Design → Integrations → Import`)**:\n  1. Export **`.iar`** (or **`.par`**) from Source OIC *(optional: choose **\"Include Configurations\"** / metadata)*.\n  2. In Target OIC → click **`Import`** → choose **`Import`** (create/replace inactive) or **`Import and Configure`** (opens Connections immediately!).\n  3. **CRITICAL Security Rule**: **Passwords, client secrets, SSH private keys, and Wallet passwords are NEVER exported inside `.iar` / `.par` files!** You **MUST re-enter credentials**, update target endpoint URLs (`DEV → PROD`), click **`Test` → `Save`** on every Connection, verify Lookups/Certificates, and **Activate**!\n\n### Method B: Migrating OIC Integration & Process to Oracle Cloud Infrastructure (OCI Migration Workflow)\n- Used for **bulk automated migration** across cloud instances (e.g., **OIC Classic / Gen 2 → OCI OIC Gen 3** — migrating integrations, processes, connections, lookups, certificates, and agents in one coordinated plan!).\n- **Exact 3-Phase Migration Workflow**:\n  1. **Create a Source**:\n     - Register the **Source OIC instance** (source URL, admin credentials / OAuth identity, region).\n     - Discover & inventory all eligible artifacts (Integrations, Processes, Connections, Lookups, Libraries, Certificates, Packages).\n  2. **Create a Migration**:\n     - Create a **Migration definition / plan** pointing to the Source.\n     - Select which **Integrations, Processes, and dependencies** to migrate; define environment overrides, conflict policies, and inspect **pre-migration validation warnings** (unsupported legacy features, deprecated adapters).\n  3. **Configure Target Instance & Run Migration**:\n     - Register the **Target OCI OIC instance** (URL, OCI IAM credentials, compartment/service details).\n     - Run **validation / dry run**, then **execute the Migration job**.\n     - Monitor progress & download migration logs.\n- **Post-Migration Mandatory Checklist**:\n  - Re-enter **security credentials / passwords / OAuth secrets / Wallets** (never auto-transferred in clear text!).\n  - Re-upload / verify **Certificates & PGP keys** in Target.\n  - Download & point **Connectivity Agents** to the new Target OIC URL (re-verify green `Available` status!).\n  - Update **ERP Cloud Business Event / Callback URLs** & **external client caller URLs** to the Target instance endpoint.\n  - Run smoke tests & **Activate** integrations!\n",
    "examples": {}
  },
  {
    "id": "erp_basics",
    "title": "ERP Basics (5-Min Cheat Sheet)",
    "folder": "erp_basics",
    "track": "ERP",
    "content": "# ERP Basics — 5-Minute Exam Cheat Sheet\n\n## 1. Core Definition, Extended Enterprise & BI\n- **ERP Breakdown**: **Enterprise** (economic unit) + **Resource** (money, material, staff, assets) + **Planning** (goals, policies, procedures).\n- **What ERP Does**: Real-time business-process management using **integrated modules** sharing **one central relational database**—eliminating **functional silos** and manual re-entry.\n- **Extended Enterprise**: ERP modules that support a business's **external operations** (customers, suppliers, partners) and extend core ERP performance.\n- **ERP vs. BI (Business Intelligence)**: **ERP** organizes and stores transactional data; **BI** mines that ERP data and presents usable visuals/reports (BI needs ERP to function fully).\n- **Integration Challenges**: Data Silos, Slow Manual Processes, Lack of Real-Time/Accurate Data, Inability to achieve Strategic Customer Experience.\n\n## 2. Evolution of ERP (Timeline MCQs)\n| Decade | Milestone |\n| :--- | :--- |\n| **1960s** | Basic **MRP** *(Material Requirement Planning)* introduced |\n| **1970s** | First commercial MRP software providers appeared |\n| **1980s** | **MRP II** (advanced manufacturing capabilities) |\n| **1990s** | **ERP** born — inter-functional integration (accounting, logistics, inventory) |\n| **2000s** | Extended add-ons (**SCM, CRM *(Customer Relationship Management)*, BI, Advanced Reporting**) |\n| **2010s** | Real-time processing + **Machine Learning & IoT** |\n| **2015s** | **Artificial Intelligence (AI)** mixed into ERP |\n| **2020s** | **Cloud ERP**, built-in intelligence, integrated security, mobile-friendly, modular |\n\n## 3. Core Modules & Oracle Cloud Process Flows\n- **Core ERP Modules**: Finance, Sales, Purchase, HRMS, CRM *(Customer Relationship Management)*, Inventory Management, Warehouse Management, e-Commerce.\n- **Key Module Groupings (MCQ Traps)**:\n  - **SCM (Supply Chain Management)**: Product Mgmt, Order Mgmt, **Inventory**, Manufacturing, Maintenance.\n  - **GRC (Governance, Risk & Compliance)**: **Financial Compliance**, Issue & Risk Manager, Access/Transaction/Configuration Controls.\n  - **EPM (Enterprise Performance Management)**: Reconciliation, Planning & Budgeting, Profitability Analysis.\n  - **HCM**: Global HR, Workforce Lifecycle, Recruitment, Payroll, Talent Mgmt, Compensation, Benefits.\n- **Oracle Cloud Financials — 4 Process Areas**:\n  1. **Order to Cash (O2C)**: Receivables, Cash Management\n  2. **Procure to Pay (P2P)**: Payables, Payments (+ Project Management)\n  3. **Projects to Close**: Project Costing, Project Billing\n  4. **Record to Report (R2R)**: Fixed Assets, General Ledger, Accounting Hub, Sub Ledger Accounting (SLA)\n- **Financials Data Flow**:\n  | Step | Source | ESS Job / Process | Destination |\n  | :--- | :--- | :--- | :--- |\n  | **1** | Subledgers (`AP, AR, PO, FA`) → `SLA` | **Create Accounting** | `GL Interface` |\n  | **2** | `GL Interface` | **Journal Import (JI)** | `GL Journals` |\n  | **3** | `GL Journals` | **Posting** | `GL_BALANCES` & `Essbase` |\n  | **4** | `GL_BALANCES` & `Essbase` | **Info Delivery** | `SmartView (Excel)`, `GAM Dashboard`, `Inquiry & Reporting`, `FR` |\n\n## 4. Implementation Approaches, Life Cycle & Challenges\n- **ERP Life Cycle**: `Initial Planning` -> `Planning` -> `Requirements` -> `Analysis & Design` -> `Implementation` -> `Test` -> `Deployment` -> `Evaluation`.\n- **Implementation Models Comparison**:\n  | Model | Quality Control & Testing | Risk Management | Feedback / Retrospection |\n  | :--- | :--- | :--- | :--- |\n  | **Waterfall** | At the **last phase** of project (`Analysis > Design > Code > Test`) | **No risk identification**; firefighting during testing | At the **end of project** |\n  | **Iterative (Hybrid)** | Early detection/fixing in each iteration + regression testing | Risk ID & mitigation in dev/test of each iteration | At end of each iteration |\n  | **Agile** | **Early detection & fixing in every sprint followed by stabilization** | Early ID & mitigation in **every sprint** | After every sprint (**retrospection meeting**) |\n  | **Spiral Model** *(Baseline Exam)* | Iterative cycles with prototyping | **Primary focus = Risk Management** | Evaluated each spiral loop |\n- **Top ERP Challenges**: Inadequate requirements (wrong package, **unnecessary customization**), Resistance to change, Lack of top management support / org readiness, Inadequate training, Unrealistic expectations (**underestimated cost & time**, **overestimated ROI**).\n\n## 5. Project Roles & Technical Consultant Deliverables\n- **Steering Committee**: Project Sponsor(s), Engagement Partner, Business Transformation Lead, Program/Project Managers.\n- **Client vs. Vendor Roles**:\n  - **Project Sponsor**: Key decision maker; approves budget, time, resources.\n  - **SMEs / Key Users**: Domain experts; define business requirements and validate data.\n  - **Change Management Team**: Handles stakeholder communication, eliminates fear/doubts, prepares users.\n- **Technical Consultant Deliverables Across Phases (4-Step Story)**:\n  | Phase | Mental Hook | What You Actually Do (With Full Forms) |\n  | :--- | :--- | :--- |\n  | **1. Design** | **Plan what to build** | • Identify **RICEW** (**R**eports, **I**nterfaces, **C**onversions, **E**xtensions, **W**orkflows) & track in **RICEW Tracker**<br>• Build **Technical POCs** *(Proof of Concepts)*<br>• Update **RTM** *(Requirement Traceability Matrix)* |\n  | **2. Configure / Build** | **Code it & move to TEST** | • Write **Technical Specs** from **FSD** *(Functional Specification Document)*<br>• **Dev Build** in DEV<br>• Run **Unit Testing & FUT** *(Functional Unit Testing)*<br>• Prepare **Migration Checklist** & **migrate custom objects to TEST** |\n  | **3. Test** | **Fix bugs** | • Fix defects found during **SIT** *(System Integration Testing)* & **UAT** *(User Acceptance Testing)* |\n  | **4. Deploy** | **Go live & babysit** | • **Migrate to Production**<br>• **Cutover Plan / Execution** *(go-live switchover)*<br>• **Hypercare** *(post go-live support)* |\n- **Phase Trap Cheatsheet**: Tech Spec from **FSD** → **Build** | **FUT** → **Build** | **SIT & UAT fixes** → **Test** | **Cutover & Hypercare** → **Deploy**.\n\n## 6. ERP Vendors (SAP, Oracle, Microsoft, Workday)\n- **SAP**: Founded in **1972** by **5 former IBM engineers**; **#1 Tier-I** ERP market leader (>30,000 relational tables; criticized for complexity for small/medium firms); offerings include **RISE with SAP** & **Business Technology Platform (BTP)**.\n- **Oracle**: **#2 Tier-I** ERP; originally the DB for SAP since late '70s; first ERP (**Oracle Financials**) released in **1989**; major ERP competitor post-**2004**.\n- **Microsoft Dynamics**: Focused on **Tier-II** clients; known for **great ease of use**.\n- **Workday**: Cloud-native ERP; products include **Workday Financial Mgmt**, **Workday HCM**, **Workday Adaptive Planning**, **Workday Peakon Employee Voice**, **Workday Strategic Sourcing**, and Professional Services Automation.\n\n## 7. PDF Knowledge Checks (Quick Self-Test)\n1. **When did basic MRP get introduced?** -> **1960s**\n2. **Which is NOT an advantage of ERP?** -> **Helps in creating walls and barriers within a company** *(ERP breaks down walls!)*\n3. **Inventory is part of which business process?** -> **Supply Chain Management (SCM)**\n4. **Which approach has early detection & fixing in each sprint followed by stabilization?** -> **Agile**\n5. **Five former _____ engineers founded SAP in 1972.** -> **IBM**\n6. **Financial Compliance is part of which Oracle Cloud offering?** -> **Governance, Risk, and Compliance (GRC)**\n",
    "examples": {}
  },
  {
    "id": "frs_basics",
    "title": "FRS Basics (5-Min Cheat Sheet)",
    "folder": "frs_basics",
    "track": "FRS",
    "content": "# Financial Reporting Studio (FRS) — 5-Min Cheat Sheet\n\n## 1. FRS Overview, Functionality & Essbase Cube\n- **What Is FRS?**: **Financial Reporting Studio** *(now **Financial Reporting Web Studio**)* — Oracle Fusion Cloud tool for building **boardroom-ready, multi-dimensional financial statements** (Balance Sheet, Income Statement / P&L, Cash Flow).\n- **Key Functionality**:\n  - Connects directly to **GL Essbase Balances Cubes** (pre-aggregated OLAP balances — **no SQL required**, instant roll-ups/drill-downs).\n  - Supports **real-time GL balances** updated automatically when journals are **Posted**.\n  - Drag-and-drop **grids, formulas, charts, text boxes, images**, conditional formatting, and scheduled distribution (**Books & Batches**).\n- **What Financial Reporting Center Comprises (Exact Slide List)**:\n  1. **Financial Reporting Web Studio**\n  2. **Account Groups**\n  3. **Smart View**\n  4. **Sunburst**\n  5. **Oracle Transactional Business Intelligence (Analysis and Dashboards)**\n  6. **Oracle Business Intelligence Publisher**\n  7. **Business Intelligence Mobile Apps**\n- **Essbase Cube (Core Data Source)**:\n  - **Object-oriented, multidimensional OLAP database** automatically created when you create a **Chart of Accounts (COA)** in Oracle Fusion GL; automatically updates when data is modified.\n  - Dimensions correspond to COA segments (**Entity, Account, Cost Center, Product, Intercompany**) + **Ledger, Currency, Accounting Period, Scenario (`Actual`/`Budget`), Balance Amount**.\n  - **Hierarchy Roll-ups**: Fast retrieval of massive balances and parent totals (e.g., Total Assets, Total Expenses) without SQL joins.\n  - **Drill-Down Capability (FRC)**: Drill down from any parent value → child value → **detail balances, subledger transactions, and journal lines**; review in **PDF, HTML, and Microsoft Excel**.\n- **FRS vs. OTBI vs. BI Publisher (Classic Exam Trap)**:\n  | Tool | Data Source | Best For |\n  | :--- | :--- | :--- |\n  | **FRS / Web Studio** | **GL Essbase Cubes** | Formatted **financial statements** (Balance Sheet, P&L, Cash Flow) |\n  | **OTBI** | **Subject Areas** (ADF VOs) | **Real-time ad-hoc operational analytics** & interactive dashboards |\n  | **BI Publisher (BIP)** | Raw **SQL Data Models** | **Pixel-perfect documents** (checks, invoices, POs), EFT eText, bursting |\n\n![FRS vs OTBI vs BIP Data Sources and Financial Reporting Center](/images/frs/frs_architecture_comparison.svg)\n\n## 2. Workspace, Web Studio Components & User Point of View (POV)\n- **Financial Reporting Workspace** *(also called **EPM Workspace** — Enterprise Performance Management System Workspace)*:\n  - Browser window for **power users / developers / admins** to navigate BI Catalog apps, administer workspace, **create/schedule/monitor batch jobs**, and export/import (`.des`) reports.\n- **Financial Reporting Web Studio Components (Exact 9 Items)**:\n  - **`Header`** (top text/image), **`Text`** (text, functions, POV values, members), **`Image`** (header/footer/body graphic), **`Body`** (tables, graphs, charts area), **`Grid`** (rows & columns matrix), **`Chart`** (graphical data), **`Row`** (horizontal data), **`Column`** (vertical data), **`Footer`** (bottom text/image).\n  - *Launch*: EPM Workspace → **`Tools -> Launch Financial Reporting Web Studio...`** (no client installation required).\n- **User Point of View (POV)**:\n  - Dimensions placed in the **User POV** apply globally to all grids using that dimension; **if ALL dimensions are placed on the grid, the User POV bar will NOT be displayed**.\n  - **User POV Bar Displays ONLY**:\n    1. Dimensions **not** currently defined in a page, row, or column.\n    2. Dimensions in a row, column, or page **flagged for the current POV**.\n    3. Dimensions for which a member is **not selected on a Grid POV**.\n    4. **Attribute dimensions** dragged to the POV area in the **Dimension Layout** dialog box.\n  - **User POV vs Grid POV**: User POV lets end-users switch values at runtime; Grid POV can lock a single Grid independently.\n\n![Oracle FR Web Studio Design Mode: Header, Body, Grid1, Footer, Grid POV Bar (orange buttons) and Formula Bar](/images/frs/real/formula_example.jpg)\n\n![Oracle FR Runtime User POV Bar (red box: Entity: Total Entity) and Preview Prompt](/images/frs/real/pov_total_entity.jpg)\n\n## 3. Row/Column Types, Formatting & Conditional Formatting\n- **3 Core Row & Column Types in FRS Grids (High-Yield MCQ)**:\n  | Type | Purpose |\n  | :--- | :--- |\n  | **Data** | Fetches dimension members from DB connection; **defaults to top-level member**; **indicated by symbol `#`** |\n  | **Formula** | Displays values based on user-specified formula (totals, averages, computations across rows/columns) |\n  | **Text** | Static text typed in a cell or added dynamically via a **text function** |\n  - *Note*: Some Oracle docs also mention **`Separator`** as a 4th visual blank/line divider row or column for statement layout.\n- **Formatting in FR Web Studio (`Format Cells` — 6 Tabs)**:\n  - **`Number`** (prefix/suffix, negative symbols `(123)` / red, decimal places, thousands separator, scaling), **`Alignment`**, **`Font`** (style, size, family), **`Borders & Shading`**, **`Replace`** *(replace a value based on requirement)*, and **`Inherit Formatting`** *(inherit existing formatting options)*.\n  - **Suppression**: **Suppress Missing** (`#MISSING`), **Suppress Zero** (`0`), or **Suppress No Data** rows/columns.\n\n![Oracle FR Web Studio Format Cells — Font Tab](/images/frs/real/cf6.jpg)\n\n![Oracle FR Web Studio Format Cells — Borders & Shading Tab](/images/frs/real/cf5.jpg)\n- **Conditional Formatting**:\n  - Dynamically changes formatting when a condition is met (**`Allow Not`**, **`Allow Parentheses`**, `Format Cells`).\n  - **CRITICAL Rule**: **Conditional formatting takes precedence over ALL formatting defined by the user!**\n\n![Oracle FR Web Studio Conditional Format — Condition Dropdown](/images/frs/real/cf1.jpg)\n\n![Oracle FR Web Studio Conditional Format — Multi-Condition & Allow Parentheses](/images/frs/real/cf4.jpg)\n\n![FRS Web Studio Grid — POV, Row/Column Types and Dynamic Text](/images/frs/frs_grid_row_col_types.svg)\n\n## 4. Functions in FR Web Studio (Math & Text Functions)\n- **Math / Numeric Functions** *(used in **Formula** rows/columns)*:\n  - `Abs()`, `Average()`, `AverageA()`, `Cell[row, col]`, `Column[]`, `Count()`, `CountA()`, `Difference()`, `Eval()`, `IfThen()`, `Max()`, `Min()`, `Sum()`, `Rank()`, `Round()`, `PercentOfTotal` (`PctOfTotal`), **`Variance(A, B)`**, **`VariancePercent(A, B)`**.\n  - *Row/Column Syntax*: `Row[1]`, `Col[A]`, `Sum([1:5])`, `Col[A] - Col[B]`.\n- **Text / Dynamic Functions** *(used in **Text Boxes, Headers/Footers, Custom Headings** — wrapped in `<< ... >>`)*:\n  - `<<MemberAlias(...)>>` — Displays member **Alias / Description** (e.g., `Cash and Equivalents`).\n  - `<<MemberName(...)>>` — Displays raw member **Code / Name** (e.g., `10100`).\n  - `<<POVAlias(...)>>` / `<<POVDescription(...)>>` — Prints the active **POV** value (e.g., `Jun-26`, `US Primary Ledger`).\n  - `<<CellText(...)>>` — Displays account/cell annotations or comments.\n  - `<<GetHeading(...)>>`, `<<CurrDate()>>` / `<<Date()>>`, `<<Page()>>` / `<<PageNumber()>>`, `<<PageCount()>>`.\n\n## 5. Migrating & Scheduling FR Web Studio Reports\n- **Migrating Reports (DEV → TEST → PROD — Exact Steps)**:\n  1. Log in to the **Source instance** → open **EPM Workspace**.\n  2. Select the report file → **`File -> Export`** (downloads a **`.des`** file to your local machine).\n  3. Log in to the **Target instance** → open **EPM Workspace** → go to the **BI Catalog** tab → open the **custom folder** location.\n  4. **`Import`** the downloaded **`.des`** file from your machine.\n  5. **Finally, validate Database credentials** *(classic final-step MCQ trap!)*.\n  - **Folder Best Practice**: Store custom reports under `/Shared Folders/Custom/` (never modify seeded reports directly — upgrades overwrite them).\n- **Scheduling FR Web Studio Reports (Books, Batches & Scheduler)**:\n  - **Book**: Bundles multiple reports (and/or snapshots) into one single **PDF** deliverable with a Table of Contents.\n  - **Batch**: Groups one or more **Reports / Books** together to run automatically in sequence with defined **POV values** and output format (**PDF, HTML, Excel**).\n  - **Batch Scheduler** *(Workspace → Tools / Schedule)*: Schedules a Batch to run **once or recurring** (daily, monthly close, quarterly) and saves **Snapshots** in the Repository or **emails** results automatically.\n\n![FRS Report Migration Steps and Scheduling Hierarchy](/images/frs/frs_migration_and_scheduling.svg)\n",
    "examples": {}
  },
  {
    "id": "smartview_basics",
    "title": "Smart View Basics (5-Min Cheat Sheet)",
    "folder": "smartview_basics",
    "track": "SMARTVIEW",
    "content": "# Smart View for Office — 5-Min Cheat Sheet\n\n## 1. Smart View Introduction, Capabilities & Installation\n- **What Is Smart View?**: **Oracle Smart View for Office** — Microsoft Office add-in (**Word, Excel, PowerPoint, and Outlook**) for accessing and integrating **Oracle EPM** and **BI** content (designed for Oracle EPM & Fusion Financials).\n  - **View, update, import, distribute, and share** data across Office apps from **cloud and on-premises** Oracle sources; save analyses **locally or centrally** and reuse them.\n- **Key Capabilities**:\n  - **Ad-hoc & Free-Form Analysis**: Slice, dice, **Zoom In / Zoom Out**, **Pivot**, **Keep Only / Remove Only** across **HFM** *(Hyperion Financial Management)*, **Hyperion Planning**, **Essbase**, **OBIEE**, and **EPM Cloud** data sources.\n  - **Multidimensional & Relational Sources**: Pull live data from both OLAP cubes and relational BI sources; click **`Refresh`** to dynamically update numbers across Office documents.\n  - **Smart Slices**: Create reusable **data perspectives** for users.\n  - **Data Entry Forms & Write-back**: Acts as an Office-based interface for EPM on-prem/cloud **data entry forms** and **Submit Data** *(when enabled)*.\n  - **Integration with Financial Reporting Center**: Download **FR Web Studio** reports directly into Smart View for Excel slicing.\n- **Install & Verify Smart View**:\n  - **Exact Install Steps**: Log in to Oracle Fusion Cloud → **Financial Reporting Center** → **Tasks** → **`Open Workspace for Financial Reports`** → in **EPM System Workspace**, select **`Tools -> Install -> Smart View`** → download & run installer from Oracle website.\n  - **Prerequisites**: Close all Microsoft Office apps (**Excel, Word, PowerPoint, Outlook**) before running the installer.\n  - **Verify Installation**: Check that the **`Smart View`** tab appears in the menu ribbon of **Excel, Word, and PowerPoint** *(if missing: `File -> Options -> Add-ins -> COM Add-ins -> Go... -> check Oracle Smart View for Office`)*.\n\n## 2. Configure Connection (Shared vs. Private Connections)\n- **Panel Path**: `Smart View` ribbon → **`Panel`** → **`Shared Connections`** *(or `Private Connections`)*.\n- **Shared Connection URL (Classic Exam Fact!)**:\n  - Set inside **`Smart View -> Options -> Advanced -> Shared Connections URL`**:\n    `https://<fusion-host>/workspace/SmartViewProviders`\n- **Shared vs. Private Connections**:\n  - **Shared Connections**: Driven by the central **`Shared Connections URL`** pointing to Oracle Fusion server; shows **all** authorized cubes/apps after login (`Oracle Essbase` → GL Cube).\n  - **Private Connections**: Saved individually per user on their local machine (quick shortcut straight to one specific cube/URL).\n\n![Oracle Smart View Shared Connections Panel](/images/smartview/real/connections_shared_cloud_102xe95a8e43.jpg)\n\n![Oracle Smart View Private Connections Panel](/images/smartview/real/connections_private_108xe977c465.jpg)\n\n![Smart View Shared vs Private Connection Flow](/images/smartview/smartview_connection_flow.svg)\n\n## 3. Smart View Ribbon & `Options` Dialog\n- **Smart View Ribbon Buttons (Exact Slide List)**:\n  | Ribbon Button | Purpose |\n  | :--- | :--- |\n  | **Panel** | Access and manage **shared and private connections**, **task lists**, and **extensions** |\n  | **Connections** | View **active or recent connections**, reset the current connection to default |\n  | **Functions** | Create and manage functions using the **Function Builder** or **POV Manager** |\n  | **Refresh** | Refresh data in the **current or all worksheets** from the data source |\n  | **Submit Data** | Save data updates in the worksheet **back to the data source** |\n  | **Options** | Opens the 6-tab **Options** dialog below (`Member`, `Data`, `Advanced`, `Formatting`, `Cell Styles`, `Extensions`) |\n  | **Copy** | Copies selected Smart View content (**data points**, **Smart Query definitions**, **Oracle BIEE Objects**) |\n  | **Paste** | Pastes Smart View content from clipboard into the document (data points, Smart Query definitions, Oracle BIEE Objects) |\n  | **Help** | Opens **online documentation help** and **Oracle technical support** for Smart View |\n\n![Oracle Smart View Excel Ribbon: Panel, Connections, Functions, Refresh, Submit Data, Options](/images/smartview/real/smartview_ribbon.jpg)\n\n- **`Options` Dialog (6 Key Tabs)**:\n- **1. Member Options** *(Sheet-level — specific to the worksheet, can be applied to ALL worksheets in the Excel file)*:\n  - Customizes the **display of member cells**.\n  - **Zoom In Level**: Controls how deeply `Zoom In` expands hierarchies (`Next Level`, `All Levels`, `Bottom Level`, `Same Level`, `Same Generation`).\n  - **Member Name Display**: Show **`Member Name Only`** (`10100`), **`Description/Alias Only`** (`Cash`), or **`Name and Description`**.\n  - **Ancestor Position**: Place parent total **`Top`** or **`Bottom`**.\n  - **Preserve Formulas and Comments in ad hoc operations (except pivot and undo)**.\n- **2. Data Options** *(4 exact categories: **Suppress Rows**, **Suppress Columns**, **Replacement**, **Mode**)*:\n  - **Suppress Rows / Columns**: `No Data / Missing` (`#Missing`), `Zero` (`0`), `Underscore`, `Repeated Members`, `Invalid`.\n  - **Replacement Labels**: Display custom text instead of `#NoData` / `#Missing` (e.g., `0` or blank `\"\"`).\n  - **#NoAccess Label**: Text shown when user lacks Fusion Data Security for a row/cell.\n  - **Mode**: e.g., **Navigate Without Data** (design ad-hoc grid layout quickly without pulling live balances until ready).\n- **3. Advanced**:\n  - **Shared Connections URL** (`.../workspace/SmartViewProviders`) & **Most Recently Used (MRU) items** management.\n  - **Logging**: Capture **errors, warnings, information**, and diagnostics.\n  - **Display**: Display **language**, Smart View **display properties**, **Undo/Redo limits**, and **Double-click to Zoom In/Out**.\n  - **Compatibility**: Operations such as **reducing Excel file size** and **improving metadata storage**.\n- **4. Formatting**:\n  - **Thousands separator** in numeric data.\n  - **Use Cell Styles** (Smart View styling) vs **Use Excel Formatting** *(retain Excel file formatting, cell formulas, cell styles, **scaling**, and **decimal places** instead of Smart View formatting)*.\n  - **Form-level formatting**: e.g., **Repeat/retain Member Labels**, **Move Formatting on Operations**, **Adjust Column Width and Row Height**.\n- **5. Cell Styles**:\n  - Set **font size, family, color**, **background**, and **border color** for cell types: **Member**, **Data**, **Read-Only**, **Writable**, **Dirty** *(modified but not yet submitted)*, **Calculated**, **No Access**, **Linked**.\n\n![Oracle Smart View Cell Styles Configuration](/images/smartview/real/styles_two_options_applied_dropdown.jpg)\n- **6. Extensions**:\n  - Enable **dynamic query building environment** via extensions, **check for updates**, **enable logging for extension installations**, and manage optional add-ons (**Oracle BI EE** for OTBI/BIP, **Smart Query**, **Predictive Planning**, **Disclosure Management**).\n\n![Smart View Ribbon Buttons and 6 Options Dialog Tabs](/images/smartview/smartview_ribbon_and_options.svg)\n\n## 4. Understanding Metadata & Member Selection\n- **Understanding Metadata (Essbase Outline)**:\n  - **Raw & unstructured data CANNOT be used** in Smart View — data must be **well structured and organized**.\n  - Metadata refers to structured data usable in Excel: **Dimensions** (e.g., `Company`, `Account`, `Cost Center`, `Accounting Period`, `Ledger`, `Scenario`, `Currency`), **Hierarchies** (Parent → Child → Descendant rollups), **Members**, **Alias Tables**, **Attributes**, and **Generations / Levels**.\n  - **Determines POV Options** and is **available ONLY once a connection is established** in Smart View.\n  - **Generation vs. Level (Classic Essbase Distinction!)**:\n    - **Generation (`Gen 1, Gen 2...`)**: Counted **TOP-DOWN** from the root (`Gen 1` = Dimension root, e.g., `Account`).\n    - **Level (`Lev 0, Lev 1...`)**: Counted **BOTTOM-UP** from leaf posting nodes (**`Level 0`** = lowest leaf/detail level where actual data is entered/posted!).\n\n![Essbase Metadata Generations Top-Down vs Levels Bottom-Up](/images/smartview/smartview_essbase_gen_vs_level.svg)\n- **Member Selection (`Member Selection` Dialog)**:\n  - Opens from the **`Essbase` / `Ad hoc` ribbon** → **`Member Selection`** to pick specific members from a dimension (Accounts, Periods, employees, departments, months, payments) into a **row, column, or filter**.\n  - **3 Key Advantages**:\n    1. **Ad Hoc Analysis**: Defines what data is returned to the worksheet.\n    2. **Granularity and Scope**: Analyze data at **summary or detailed levels**.\n    3. **Dynamic Reporting**: Easily shift ad-hoc query focus by adjusting selected members.\n  - Filter by **Relationship** (**`Children`**, **`Descendants`**, **`Siblings`**, **`Ancestors`**, **`Parent`**, **`Level 0 Descendants`**), **Alias vs Name**, or **Wildcards** without manually typing account codes.\n- **Core Ad-Hoc Ribbon Actions**:\n  - **Zoom In** *(drill down)*, **Zoom Out** *(roll up)*, **Keep Only**, **Remove Only**, **Pivot** *(swap Row ↔ Column ↔ POV)*, **Refresh** *(reload live numbers)*.\n",
    "examples": {}
  }
];
window.STAGE_GATE_PRACTICALS = [
  {
    "slot": "01",
    "conceptId": "2.4",
    "conceptTitle": "2.4 Operator Precedence (`AND` evaluated before `OR`, overriding with parentheses)",
    "category": "WHERE Clause",
    "prompt": "Return `campaign_id`, `channel`, and `budget` for active campaigns (`'ACTIVE'`) running on either `'EMAIL'` or `'SOCIAL'` channels with a budget of at least `50000`. Sort from highest budget to lowest.",
    "schema": "`campaigns (campaign_id NUMBER, channel VARCHAR2(20), status VARCHAR2(15), budget NUMBER, region VARCHAR2(15))`",
    "solution": "SELECT campaign_id, channel, budget\n  FROM campaigns\n  WHERE (channel = 'EMAIL' OR channel = 'SOCIAL')\n    AND status = 'ACTIVE'\n    AND budget >= 50000\n  ORDER BY budget DESC;",
    "trap": "Omitting parentheses (`channel = 'EMAIL' OR channel = 'SOCIAL' AND status = 'ACTIVE' AND budget >= 50000`) lets inactive or under-budget `'EMAIL'` campaigns leak through because `AND` binds tighter than `OR`.",
    "oldSlot": "01"
  },
  {
    "slot": "02",
    "conceptId": "5.3",
    "conceptTitle": "5.3 Modulo Remainder (`MOD`)",
    "category": "Functions & Dates",
    "prompt": "Return `packet_id`, `source_node`, and `payload_bytes` for even-numbered `packet_id`s (positive integers) whose `payload_bytes` leaves a remainder of `5` when divided by `8`. Sort by `packet_id` ascending.",
    "schema": "`network_packets (packet_id NUMBER, source_node VARCHAR2(20), payload_bytes NUMBER)`",
    "solution": "SELECT packet_id, source_node, payload_bytes\n  FROM network_packets\n  WHERE MOD(packet_id, 2) = 0\n    AND MOD(payload_bytes, 8) = 5\n  ORDER BY packet_id ASC;",
    "trap": "Standard `MOD(col, 2) = 0` for even parity and `MOD(payload_bytes, 8) = 5` for remainder comparison.",
    "oldSlot": "02"
  },
  {
    "slot": "03",
    "conceptId": "2.7",
    "conceptTitle": "2.7 Pattern Matching with `LIKE` (`%`, `_`, case sensitivity, `ESCAPE`)",
    "category": "WHERE Clause",
    "prompt": "Retrieve `log_id` and `promo_code` for rows whose `promo_code` begins with any 2 characters followed immediately by a literal `%` symbol, then any remaining text, ending with exact `'26'`.",
    "schema": "`audit_logs (log_id NUMBER, promo_code VARCHAR2(30), event_note VARCHAR2(60))`",
    "solution": "SELECT log_id, promo_code\n  FROM audit_logs\n  WHERE promo_code LIKE '__!%%26' ESCAPE '!';",
    "trap": "Must use `__` (two single-char wildcards), escape only the literal `%` (`!%`), keep the trailing `%` unescaped as a wildcard, and specify `ESCAPE '!'` (or `\\`, `#`).",
    "oldSlot": "07"
  },
  {
    "slot": "04",
    "conceptId": "4.3",
    "conceptTitle": "4.3 Substring Extraction (`SUBSTR`)",
    "category": "Functions & Dates",
    "prompt": "Given customer accounts, return `account_id`, `area_code` (the 3-character area code inside the parentheses of `phone_number`, e.g., `'415'` from `'(415)555-0199'`), and `last_four` (the final 4 characters of `account_number`).",
    "schema": "`customer_accounts (account_id NUMBER, phone_number VARCHAR2(20), account_number VARCHAR2(30))`",
    "solution": "SELECT account_id,\n         SUBSTR(phone_number, 2, 3) AS area_code,\n         SUBSTR(account_number, -4) AS last_four\n  FROM customer_accounts;",
    "trap": "`SUBSTR` index is 1-based (`position 2` skips the opening parenthesis); negative `start_position` (`-4`) counts from the end, and omitting length slices through to the end.",
    "oldSlot": "03"
  },
  {
    "slot": "05",
    "conceptId": "6.5",
    "conceptTitle": "6.5 Date Rounding & Truncation (`ROUND` & `TRUNC` on dates)",
    "category": "Functions & Dates",
    "prompt": "Display `invoice_id`, `billed_on`, `month_start` (the 1st day of the billing month), and `fiscal_year_start` (the billing date rounded to the nearest calendar year start date). Return only invoices where rounding to the nearest month rolls the date forward into the following month.",
    "schema": "`subscription_invoices (invoice_id NUMBER, billed_on DATE, amount NUMBER)`",
    "solution": "SELECT invoice_id,\n         billed_on,\n         TRUNC(billed_on, 'MONTH') AS month_start,\n         ROUND(billed_on, 'YEAR') AS rounded_fiscal_year\n  FROM subscription_invoices\n  WHERE ROUND(billed_on, 'MONTH') > TRUNC(billed_on, 'MONTH');",
    "trap": "`TRUNC(d, 'MONTH')` always drops to the 1st of the current month; `ROUND(d, 'MONTH')` moves days 16–31 to the 1st of the next month; `'YEAR'` format must be single-quoted.",
    "oldSlot": "05"
  },
  {
    "slot": "06",
    "conceptId": "6.1",
    "conceptTitle": "6.1 Date Storage & Day Arithmetic",
    "category": "Functions & Dates",
    "prompt": "Each incident has a 6-hour resolution SLA from `opened_at`. For already-resolved incidents that breached that 6-hour deadline, display `incident_id`, `target_sla_time` (the exact deadline timestamp), and `resolution_hours` (positive elapsed hours taken to resolve).",
    "schema": "`sla_incidents (incident_id NUMBER, opened_at DATE, resolved_at DATE)`",
    "solution": "SELECT incident_id,\n         opened_at + 6 / 24 AS target_sla_time,\n         (resolved_at - opened_at) * 24 AS resolution_hours\n  FROM sla_incidents\n  WHERE resolved_at IS NOT NULL\n    AND resolved_at > opened_at + 6 / 24;",
    "trap": "Adding integer `6` adds 6 *days*, not hours (`6/24` required). Subtracting `earlier - later` produces negative hours; must be `(resolved_at - opened_at) * 24`.",
    "oldSlot": "04"
  },
  {
    "slot": "07",
    "conceptId": "7.2",
    "conceptTitle": "7.2 Date Formatting (`TO_CHAR` with dates)",
    "category": "Functions & Dates",
    "prompt": "Return `event_id` and `formatted_ts`, formatting `event_ts` to match the exact pattern: `'15th of August, 2026 at 14:05'`.",
    "schema": "`audit_events (event_id NUMBER, event_ts DATE, actor VARCHAR2(30))`",
    "solution": "SELECT event_id,\n         TO_CHAR(event_ts, 'FMDDth \"of\" Month, YYYY \"at\" HH24:MI') AS formatted_ts\n  FROM audit_events;",
    "trap": "Using `MM` instead of `MI` outputs the month number instead of minutes; omitting `FM` pads spaces after `August` and leading `0` on days 1–9; unquoted `of`/`at` raises date format error; uppercase `MONTH`/`TH` alters capitalization.",
    "oldSlot": "06"
  },
  {
    "slot": "08",
    "conceptId": "14.3",
    "conceptTitle": "14.3 Database Sequences",
    "category": "DDL & Views",
    "prompt": "Write two statements:\n  1. Create a sequence `seq_ticket_id` beginning at `1000`, advancing by `5` per value, caching zero values in memory, and stopping rather than wrapping around at its limit.\n  2. Insert `'Login Bug'` into `tickets` using `seq_ticket_id` to generate `ticket_id`.",
    "schema": "`tickets (ticket_id NUMBER PRIMARY KEY, title VARCHAR2(50))`",
    "solution": "CREATE SEQUENCE seq_ticket_id\n      START WITH 1000\n      INCREMENT BY 5\n      NOCACHE\n      NOCYCLE;\n\n  INSERT INTO tickets (ticket_id, title)\n  VALUES (seq_ticket_id.NEXTVAL, 'Login Bug');",
    "trap": "Using `CURRVAL` before `NEXTVAL` in a fresh session raises `sequence CURRVAL is not yet defined in this session`; omitting `NOCACHE` defaults to `CACHE 20`.",
    "oldSlot": "10"
  },
  {
    "slot": "09",
    "conceptId": "13.2",
    "conceptTitle": "13.2 `PRIMARY KEY`, `UNIQUE`, and `NOT NULL`",
    "category": "DDL & Views",
    "prompt": "Write DDL to create table `course_enrollments` with:\n  - `student_id`: whole number up to 10 digits\n  - `course_id`: whole number up to 10 digits\n  - `seat_code`: variable string up to 10 characters; must never duplicate across populated rows, while permitting multiple rows without a seat assigned\n  - `enrolled_on`: date value, mandatory on every row\n  - A named primary key `pk_enroll` uniquely identifying each `(student_id, course_id)` pair.",
    "schema": "New table `course_enrollments`",
    "solution": "CREATE TABLE course_enrollments (\n      student_id  NUMBER(10),\n      course_id   NUMBER(10),\n      seat_code   VARCHAR2(10) UNIQUE,\n      enrolled_on DATE NOT NULL,\n      CONSTRAINT pk_enroll PRIMARY KEY (student_id, course_id)\n  );",
    "trap": "Writing `PRIMARY KEY` inline on both `student_id` and `course_id` raises `ORA-02260: table can have only one primary key`; adding `NOT NULL` to `seat_code` breaks the requirement allowing `NULL`s.",
    "oldSlot": "13"
  },
  {
    "slot": "10",
    "conceptId": "13.5",
    "conceptTitle": "13.5 Modifying Tables & Constraints (`ALTER TABLE`)",
    "category": "DDL & Views",
    "prompt": "Existing table `dept_catalog` has its `dept_id` primary key referenced by an active foreign key on `staff`. Write 3 DDL statements to:\n  1. Widen `dept_desc` to allow up to 150 variable characters.\n  2. Enforce that `dept_code` can no longer be left empty.\n  3. Drop `dept_catalog`'s primary key cleanly along with any dependent foreign keys referencing it.",
    "schema": "`dept_catalog (dept_id NUMBER PRIMARY KEY, dept_code VARCHAR2(10), dept_desc VARCHAR2(50))`",
    "solution": "ALTER TABLE dept_catalog MODIFY (dept_desc VARCHAR2(150));\n  ALTER TABLE dept_catalog MODIFY (dept_code NOT NULL);\n  ALTER TABLE dept_catalog DROP PRIMARY KEY CASCADE;",
    "trap": "Using `ADD CONSTRAINT ... NOT NULL` or `ALTER COLUMN` is invalid Oracle syntax; omitting `CASCADE` on `DROP PRIMARY KEY` raises `this unique/primary key is referenced by some foreign keys`.",
    "oldSlot": "12"
  },
  {
    "slot": "11",
    "conceptId": "14.2",
    "conceptTitle": "14.2 View Integrity Clauses (`WITH READ ONLY` & `WITH CHECK OPTION`)",
    "category": "DDL & Views",
    "prompt": "Create or replace a view `v_it_high_earners` over `employees` showing `emp_id`, `emp_name`, `dept_id`, and `salary` exclusively for `dept_id = 60` earning at least `80000`. Inserts and updates through the view must still work, **except** any write that would create or move a row outside that department or salary filter must be rejected.",
    "schema": "`employees (emp_id NUMBER, emp_name VARCHAR2(40), dept_id NUMBER, salary NUMBER)`",
    "solution": "CREATE OR REPLACE VIEW v_it_high_earners AS\n  SELECT emp_id, emp_name, dept_id, salary\n  FROM employees\n  WHERE dept_id = 60\n    AND salary >= 80000\n  WITH CHECK OPTION;",
    "trap": "Adding `WITH READ ONLY` blocks all DML (violating the prompt); omitting `WITH CHECK OPTION` allows inserting/updating out-of-scope rows silently.",
    "oldSlot": "11"
  },
  {
    "slot": "12",
    "conceptId": "11.3",
    "conceptTitle": "11.3 `INTERSECT` and Oracle `MINUS`",
    "category": "Set Operators",
    "prompt": "Without using joins or subqueries, return `(acct_id, email)` pairs present in `legacy_accounts` that have not yet appeared in `cloud_accounts`. Sort by `acct_id` ascending.",
    "schema": "`legacy_accounts (acct_id NUMBER, email VARCHAR2(50), created_at DATE)`\n  `cloud_accounts (acct_id NUMBER, email VARCHAR2(50), region VARCHAR2(20))`",
    "solution": "SELECT acct_id, email FROM legacy_accounts\n  MINUS\n  SELECT acct_id, email FROM cloud_accounts\n  ORDER BY acct_id ASC;",
    "trap": "Must use `MINUS` (not `EXCEPT`); `legacy_accounts` must come first (`A MINUS B != B MINUS A`); `ORDER BY` only once at the very end; equal column count (`acct_id, email`).",
    "oldSlot": "08"
  },
  {
    "slot": "13",
    "conceptId": "12.2",
    "conceptTitle": "12.2 The `UPDATE` Statement",
    "category": "DML & MERGE",
    "prompt": "Write a single statement modifying `inventory` strictly for `'ELECTRONICS'` items with fewer than `10` units in stock: raise `unit_price` by `15%`, increase `stock_qty` by `50`, and set `last_updated` to the current database timestamp.",
    "schema": "`inventory (sku VARCHAR2(20), category VARCHAR2(20), unit_price NUMBER, stock_qty NUMBER, last_updated DATE)`",
    "solution": "UPDATE inventory\n  SET unit_price = unit_price * 1.15,\n      stock_qty = stock_qty + 50,\n      last_updated = SYSDATE\n  WHERE category = 'ELECTRONICS'\n    AND stock_qty < 10;",
    "trap": "Multiple assignments in `SET` must be comma-separated (using `AND` raises `SQL command not properly ended`); missing `WHERE` updates the entire table.",
    "oldSlot": "09"
  },
  {
    "slot": "14",
    "conceptId": "8.2",
    "conceptTitle": "8.2 Group Functions & NULL Handling",
    "category": "Aggregation",
    "prompt": "Generate a regional commission report showing one row per `region`:\n  - `region`\n  - `total_reps`: total sales reps in that region\n  - `commissioned_reps`: count of reps who actually have a recorded `commission_pct`\n  - `avg_earners_only`: average commission calculated strictly across reps who earn commission (rounded to 2 decimal places)\n  - `avg_all_reps`: average commission across every rep in the region treating missing commissions as `0` (rounded to 2 decimal places)\n  Sort alphabetically by `region`.",
    "schema": "`sales_reps (rep_id NUMBER, region VARCHAR2(20), commission_pct NUMBER)`",
    "solution": "SELECT region,\n         COUNT(*) AS total_reps,\n         COUNT(commission_pct) AS commissioned_reps,\n         ROUND(AVG(commission_pct), 2) AS avg_earners_only,\n         ROUND(AVG(NVL(commission_pct, 0)), 2) AS avg_all_reps\n  FROM sales_reps\n  GROUP BY region\n  ORDER BY region ASC;",
    "trap": "Using `COUNT(*)` for both or forgetting `NVL(commission_pct, 0)` inside `AVG`.",
    "oldSlot": "16"
  },
  {
    "slot": "15",
    "conceptId": "8.4",
    "conceptTitle": "8.4 Grouping Rows with `GROUP BY`",
    "category": "Aggregation",
    "prompt": "Summarize store sales by `store_id`, `order_year` (4-digit year of `order_date`), and `payment_mode`, showing `order_count` and `total_revenue` for each combination. Sort from highest revenue to lowest.",
    "schema": "`store_orders (order_id NUMBER, store_id NUMBER, payment_mode VARCHAR2(20), order_date DATE, total_amt NUMBER)`",
    "solution": "SELECT store_id,\n         TO_CHAR(order_date, 'YYYY') AS order_year,\n         payment_mode,\n         COUNT(*) AS order_count,\n         SUM(total_amt) AS total_revenue\n  FROM store_orders\n  GROUP BY store_id, TO_CHAR(order_date, 'YYYY'), payment_mode\n  ORDER BY total_revenue DESC;",
    "trap": "Putting `order_year` (column alias) in `GROUP BY` fails with `invalid identifier`; omitting `TO_CHAR(order_date, 'YYYY')` or `payment_mode` from `GROUP BY` fails with `not a GROUP BY expression`.",
    "oldSlot": "15"
  },
  {
    "slot": "16",
    "conceptId": "8.5",
    "conceptTitle": "8.5 Group Filtering with `HAVING` vs `WHERE` (Slot 1 of 2)",
    "category": "Aggregation",
    "prompt": "Considering only `'COMPLETED'` orders placed on or after `'01-JAN-2026'`, find `customer_id`, `completed_count`, and `total_spent` for customers with at least `3` qualifying orders whose total qualifying spend exceeds `25000`. Sort from highest spend to lowest.",
    "schema": "`orders (order_id NUMBER, customer_id NUMBER, status VARCHAR2(15), amount NUMBER, order_date DATE)`",
    "solution": "SELECT customer_id,\n         COUNT(*) AS completed_count,\n         SUM(amount) AS total_spent\n  FROM orders\n  WHERE status = 'COMPLETED'\n    AND order_date >= TO_DATE('01-JAN-2026', 'DD-MON-YYYY')\n  GROUP BY customer_id\n  HAVING COUNT(*) >= 3\n     AND SUM(amount) > 25000\n  ORDER BY total_spent DESC;",
    "trap": "Putting `COUNT(*)`/`SUM(amount)` inside `WHERE` raises `group function is not allowed here`; putting `status` in `HAVING` without `GROUP BY status` fails.",
    "oldSlot": "25"
  },
  {
    "slot": "17",
    "conceptId": "8.5",
    "conceptTitle": "8.5 Group Filtering with `HAVING` vs `WHERE` (Slot 2 of 2)",
    "category": "Aggregation",
    "prompt": "Identify suspicious accounts by looking solely at `'FAILED'` login attempts (`login_status = 'FAILED'`). Return `emp_id` and `failed_attempts` for employees who accumulated more than `2` failed attempts across more than `1` distinct operating system (`device_os`). Sort from most failed attempts to fewest.",
    "schema": "`employee_logins (login_id NUMBER, emp_id NUMBER, device_os VARCHAR2(20), login_status VARCHAR2(15))`",
    "solution": "SELECT emp_id,\n         COUNT(*) AS failed_attempts\n  FROM employee_logins\n  WHERE login_status = 'FAILED'\n  GROUP BY emp_id\n  HAVING COUNT(*) > 2\n     AND COUNT(DISTINCT device_os) > 1\n  ORDER BY failed_attempts DESC;",
    "trap": "Must filter `'FAILED'` rows in `WHERE`, group strictly by `emp_id` (not `device_os`), and enforce both `COUNT(*) > 2` and `COUNT(DISTINCT device_os) > 1` in `HAVING`.",
    "oldSlot": "26"
  },
  {
    "slot": "18",
    "conceptId": "8.6",
    "conceptTitle": "8.6 Nesting Group Functions",
    "category": "Aggregation",
    "prompt": "Return a single-row summary across all departments (`dept_id`) showing `highest_dept_avg_hours` (the largest average `hours_logged` among all departments, rounded to 2 decimal places) and `lowest_dept_total_hours` (the smallest total `hours_logged` among all departments).",
    "schema": "`project_allocations (alloc_id NUMBER, dept_id NUMBER, hours_logged NUMBER)`",
    "solution": "SELECT ROUND(MAX(AVG(hours_logged)), 2) AS highest_dept_avg_hours,\n         MIN(SUM(hours_logged)) AS lowest_dept_total_hours\n  FROM project_allocations\n  GROUP BY dept_id;",
    "trap": "Including `dept_id` in `SELECT` fails with `not a single-group group function`; `ROUND` wraps the outer 2-level aggregate cleanly without nesting 3 group functions.",
    "oldSlot": "14"
  },
  {
    "slot": "19",
    "conceptId": "7.8",
    "conceptTitle": "7.8 Conditional `CASE` Expressions",
    "category": "Functions & Dates",
    "prompt": "Produce a department-level summary returning:\n  - `dept`\n  - `total_staff`: total headcount in the department\n  - `top_performers`: count of employees with a rating of `4.5` or higher (must display `0` if none qualify)\n  - `mid_band_avg_sal`: average salary considering only employees earning between `50000` and `90000` inclusive, rounded to 2 decimal places (excluded employees must not pull the average down toward zero)\n  - `dept_tier`: `'HIGH COST'` if the department's overall average salary is at least `85000`, otherwise `'STANDARD'`\n  Sort from most top performers to fewest, breaking ties alphabetically by department.",
    "schema": "`employee_reviews (emp_id NUMBER, emp_name VARCHAR2(40), dept VARCHAR2(20), salary NUMBER, rating NUMBER)`",
    "solution": "SELECT dept,\n         COUNT(*) AS total_staff,\n         SUM(CASE WHEN rating >= 4.5 THEN 1 ELSE 0 END) AS top_performers,\n         ROUND(AVG(CASE WHEN salary BETWEEN 50000 AND 90000 THEN salary END), 2) AS mid_band_avg_sal,\n         CASE\n             WHEN AVG(salary) >= 85000 THEN 'HIGH COST'\n             ELSE 'STANDARD'\n         END AS dept_tier\n  FROM employee_reviews\n  GROUP BY dept\n  ORDER BY top_performers DESC, dept ASC;",
    "trap": "Using `COUNT(CASE WHEN rating >= 4.5 THEN 1 ELSE 0 END)` counts EVERY row because `COUNT` counts `0`! Must use `SUM(... THEN 1 ELSE 0 END)` or `COUNT(... THEN 1 END)`. Inside `AVG(CASE ...)`, omitting `ELSE` returns `NULL` so `AVG` ignores non-matching rows instead of averaging `0`. All `THEN`/`ELSE` branches must match datatypes and end with `END`.",
    "oldSlot": "41"
  },
  {
    "slot": "20",
    "conceptId": "9.5",
    "conceptTitle": "9.5 Self Joins (Slot 1 of 2)",
    "category": "Joins",
    "prompt": "Find all employees who earn strictly more than their direct manager (`manager_id` references `emp_id` in `staff`). Display `emp_name`, `emp_salary`, `manager_name`, and `manager_salary`.",
    "schema": "`staff (emp_id NUMBER, emp_name VARCHAR2(40), manager_id NUMBER, salary NUMBER, dept_id NUMBER)`",
    "solution": "SELECT e.emp_name,\n         e.salary AS emp_salary,\n         m.emp_name AS manager_name,\n         m.salary AS manager_salary\n  FROM staff e\n  JOIN staff m ON e.manager_id = m.emp_id\n  WHERE e.salary > m.salary;",
    "trap": "Must alias `staff` twice (`e` and `m`) and match `e.manager_id = m.emp_id` (not `e.emp_id = m.manager_id`, which reverses employee/manager roles!).",
    "oldSlot": "17"
  },
  {
    "slot": "21",
    "conceptId": "9.7",
    "conceptTitle": "9.7 `LEFT OUTER JOIN` (Slot 1 of 2)",
    "category": "Joins",
    "prompt": "Find `dept_id` and `dept_name` for all departments that currently have zero associated projects, **without using subqueries or set operators**. Sort by `dept_id` ascending.",
    "schema": "`departments (dept_id NUMBER, dept_name VARCHAR2(30))`\n  `projects (proj_id NUMBER, dept_id NUMBER, status VARCHAR2(15))`",
    "solution": "SELECT d.dept_id,\n         d.dept_name\n  FROM departments d\n  LEFT JOIN projects p ON d.dept_id = p.dept_id\n  WHERE p.proj_id IS NULL\n  ORDER BY d.dept_id ASC;",
    "trap": "Using `= NULL` returns 0 rows; selecting unqualified `dept_id` raises `column ambiguously defined`; filtering `p.dept_id IS NULL` or `p.proj_id IS NULL` completes the anti-join.",
    "oldSlot": "19"
  },
  {
    "slot": "22",
    "conceptId": "9.6",
    "conceptTitle": "9.6 Non-Equijoins",
    "category": "Joins",
    "prompt": "Each order belongs to the discount tier whose inclusive `[min_amt, max_amt]` range contains its `order_amount`. Summarize each matched tier with `tier_name`, `order_count`, and `discounted_revenue` (total net order revenue after deducting each tier's `discount_pct`, rounded to 2 decimal places). Sort from highest discounted revenue to lowest.",
    "schema": "`orders (order_id NUMBER, order_amount NUMBER)`\n  `discount_tiers (tier_name VARCHAR2(20), min_amt NUMBER, max_amt NUMBER, discount_pct NUMBER)`",
    "solution": "SELECT d.tier_name,\n         COUNT(o.order_id) AS order_count,\n         ROUND(SUM(o.order_amount * (1 - d.discount_pct / 100)), 2) AS discounted_revenue\n  FROM orders o\n  JOIN discount_tiers d ON o.order_amount BETWEEN d.min_amt AND d.max_amt\n  GROUP BY d.tier_name\n  ORDER BY discounted_revenue DESC;",
    "trap": "Must use `BETWEEN d.min_amt AND d.max_amt` in `ON`; no equality join column exists.",
    "oldSlot": "18"
  },
  {
    "slot": "23",
    "conceptId": "9.4",
    "conceptTitle": "9.4 The `JOIN ... ON` Syntax (Slot 1 of 2)",
    "category": "Joins",
    "prompt": "Return `emp_id`, `emp_name`, `dept_id`, `dept_name`, `salary`, and `commission_pct` for employees in `'Bengaluru'` (department locations may use mixed letter casing) earning strictly more than `75000`. Sort from highest commission percentage to lowest, keeping employees with missing commissions at the bottom, and break ties by highest salary first.",
    "schema": "`employees (emp_id NUMBER, emp_name VARCHAR2(40), dept_id NUMBER, salary NUMBER, commission_pct NUMBER, hire_date DATE)`\n  `departments (dept_id NUMBER, dept_name VARCHAR2(30), location VARCHAR2(30))`",
    "solution": "SELECT e.emp_id,\n         e.emp_name,\n         e.dept_id,\n         d.dept_name,\n         e.salary,\n         e.commission_pct\n  FROM employees e\n  JOIN departments d ON e.dept_id = d.dept_id\n  WHERE LOWER(d.location) = 'bengaluru'\n    AND e.salary > 75000\n  ORDER BY e.commission_pct DESC NULLS LAST, e.salary DESC;",
    "trap": "Selecting `dept_id` unqualified raises `column ambiguously defined`; filtering `d.location = 'Bengaluru'` misses `'BENGALURU'`/`'bengaluru'`; `ORDER BY e.commission_pct DESC` without `NULLS LAST` puts `NULL` rows at the top in Oracle.",
    "oldSlot": "27"
  },
  {
    "slot": "24",
    "conceptId": "9.5",
    "conceptTitle": "9.5 Self Joins (Slot 2 of 2)",
    "category": "Joins",
    "prompt": "List every employee in `org_employees` (`manager_id` points to their manager's `emp_id`), including top-level staff with no manager. Show `emp_name`, `hire_date`, `manager_name` (`'NO MANAGER'` if none), and `seniority_flag` (`'Hired Before Manager'` if the employee's hire date is earlier than their manager's, otherwise `'Normal'`).",
    "schema": "`org_employees (emp_id NUMBER, emp_name VARCHAR2(40), manager_id NUMBER, hire_date DATE)`",
    "solution": "SELECT e.emp_name,\n         e.hire_date,\n         NVL(m.emp_name, 'NO MANAGER') AS manager_name,\n         CASE\n             WHEN e.hire_date < m.hire_date THEN 'Hired Before Manager'\n             ELSE 'Normal'\n         END AS seniority_flag\n  FROM org_employees e\n  LEFT JOIN org_employees m ON e.manager_id = m.emp_id;",
    "trap": "Using inner `JOIN` silently drops top-level rows with `manager_id IS NULL`. Also handles `m.hire_date` being `NULL` safely (`e.hire_date < NULL` evaluates to `UNKNOWN`, falling into `ELSE 'Normal'`).",
    "oldSlot": "29"
  },
  {
    "slot": "25",
    "conceptId": "9.7",
    "conceptTitle": "9.7 `LEFT OUTER JOIN` (Slot 2 of 2)",
    "category": "Joins",
    "prompt": "Report every customer's `customer_id`, `customer_name`, `order_count`, and `total_spent`. Customers who have never placed an order must still appear with `0` for both `order_count` and `total_spent`. Sort by `total_spent` descending, then `customer_id` ascending.",
    "schema": "`customers (customer_id NUMBER, customer_name VARCHAR2(40))`\n  `orders (order_id NUMBER, customer_id NUMBER, amount NUMBER)`",
    "solution": "SELECT c.customer_id,\n         c.customer_name,\n         COUNT(o.order_id) AS order_count,\n         NVL(SUM(o.amount), 0) AS total_spent\n  FROM customers c\n  LEFT JOIN orders o ON c.customer_id = o.customer_id\n  GROUP BY c.customer_id, c.customer_name\n  ORDER BY total_spent DESC, c.customer_id ASC;",
    "trap": "Using `COUNT(*)` instead of `COUNT(o.order_id)` returns `1` for zero-order customers! Forgetting `NVL(..., 0)` around `SUM(o.amount)` leaves `NULL` on zero-order customers.",
    "oldSlot": "30"
  },
  {
    "slot": "26",
    "conceptId": "9.8",
    "conceptTitle": "9.8 `RIGHT` and `FULL OUTER JOIN`",
    "category": "Joins",
    "prompt": "Reconcile `q1_budget` against `q1_actuals` so every `dept_id` appearing in either table (or both) appears once. Display `dept_id`, `allocated_amt` (`0` if absent from budget), `spent_amt` (`0` if absent from actuals), and `variance` (allocated amount minus spent amount). Sort by `dept_id` ascending.",
    "schema": "`q1_budget (dept_id NUMBER, allocated_amt NUMBER)`\n  `q1_actuals (dept_id NUMBER, spent_amt NUMBER)`",
    "solution": "SELECT COALESCE(b.dept_id, a.dept_id) AS dept_id,\n         NVL(b.allocated_amt, 0) AS allocated_amt,\n         NVL(a.spent_amt, 0) AS spent_amt,\n         NVL(b.allocated_amt, 0) - NVL(a.spent_amt, 0) AS variance\n  FROM q1_budget b\n  FULL OUTER JOIN q1_actuals a ON b.dept_id = a.dept_id\n  ORDER BY dept_id ASC;",
    "trap": "Selecting just `b.dept_id` shows `NULL` for actual-only departments; forgetting `NVL` inside `variance` causes `NULL` subtraction (`NULL` propagation).",
    "oldSlot": "31"
  },
  {
    "slot": "27",
    "conceptId": "9.4",
    "conceptTitle": "9.4 The `JOIN ... ON` Syntax (Slot 2 of 2)",
    "category": "Joins",
    "prompt": "Find each `'Mumbai'` customer's `customer_id`, `customer_name`, and `total_order_value` (combined value of all items they ordered), keeping only customers whose total order value exceeds `50000`. Sort from highest total order value to lowest.",
    "schema": "`customers (customer_id NUMBER, customer_name VARCHAR2(40), city VARCHAR2(30))`\n  `orders (order_id NUMBER, customer_id NUMBER, order_date DATE)`\n  `order_items (order_id NUMBER, product_id NUMBER, qty NUMBER, unit_price NUMBER)`",
    "solution": "SELECT c.customer_id,\n         c.customer_name,\n         SUM(oi.qty * oi.unit_price) AS total_order_value\n  FROM customers c\n  JOIN orders o ON c.customer_id = o.customer_id\n  JOIN order_items oi ON o.order_id = oi.order_id\n  WHERE c.city = 'Mumbai'\n  GROUP BY c.customer_id, c.customer_name\n  HAVING SUM(oi.qty * oi.unit_price) > 50000\n  ORDER BY total_order_value DESC;",
    "trap": "All shared columns (`c.customer_id`, `o.order_id`) must be qualified; `c.customer_name` must appear in `GROUP BY`.",
    "oldSlot": "28"
  },
  {
    "slot": "28",
    "conceptId": "10.1",
    "conceptTitle": "10.1 Single-Row Subqueries",
    "category": "Subqueries",
    "prompt": "Find `emp_id`, `emp_name`, `dept_id`, and `salary` for employees who have completed at least 60 full calendar months (5 years) of service as of today's database date and earn strictly less than the company-wide average salary. Sort from highest salary to lowest.",
    "schema": "`employees (emp_id NUMBER, emp_name VARCHAR2(40), dept_id NUMBER, salary NUMBER, hire_date DATE)`",
    "solution": "SELECT emp_id, emp_name, dept_id, salary\n  FROM employees\n  WHERE MONTHS_BETWEEN(SYSDATE, hire_date) >= 60\n    AND salary < (SELECT AVG(salary) FROM employees)\n  ORDER BY salary DESC;",
    "trap": "Reversing arguments in `MONTHS_BETWEEN(hire_date, SYSDATE)` yields negative months; writing `WHERE salary < AVG(salary)` directly raises `group function is not allowed here`.",
    "oldSlot": "20"
  },
  {
    "slot": "29",
    "conceptId": "10.4",
    "conceptTitle": "10.4 Multi-Row Comparison with `ANY` and `ALL`",
    "category": "Subqueries",
    "prompt": "Without using aggregate functions (`MIN`, `MAX`, etc.), return `emp_id`, `emp_name`, `job_id`, and `salary` for employees whose `job_id` is neither `'IT_PROG'` nor `'SA_MAN'`, who earn strictly more than every `'IT_PROG'` employee while also earning strictly less than at least one `'SA_MAN'` employee.",
    "schema": "`employees (emp_id NUMBER, emp_name VARCHAR2(40), job_id VARCHAR2(15), salary NUMBER)`",
    "solution": "SELECT emp_id, emp_name, job_id, salary\n  FROM employees\n  WHERE job_id NOT IN ('IT_PROG', 'SA_MAN')\n    AND salary > ALL (SELECT salary FROM employees WHERE job_id = 'IT_PROG')\n    AND salary < ANY (SELECT salary FROM employees WHERE job_id = 'SA_MAN');",
    "trap": "Mixing up `> ALL` (> max) with `> ANY` (> min), or `< ANY` (< max) with `< ALL` (< min).",
    "oldSlot": "21"
  },
  {
    "slot": "30",
    "conceptId": "10.5",
    "conceptTitle": "10.5 The `NOT IN` with NULL Trap",
    "category": "Subqueries",
    "prompt": "In `employees`, `mentor_id` points to another employee's `emp_id` and may be `NULL`. Without using joins or subqueries with `EXISTS`, find `emp_id` and `emp_name` of all employees who are not anyone's mentor.",
    "schema": "`employees (emp_id NUMBER, emp_name VARCHAR2(40), mentor_id NUMBER)`",
    "solution": "SELECT emp_id, emp_name\n  FROM employees\n  WHERE emp_id NOT IN (\n      SELECT mentor_id\n      FROM employees\n      WHERE mentor_id IS NOT NULL\n  );",
    "trap": "Omitting `WHERE mentor_id IS NOT NULL` inside the subquery causes `NOT IN` to return 0 rows due to `AND ... UNKNOWN` poisoning.",
    "oldSlot": "22"
  },
  {
    "slot": "31",
    "conceptId": "10.6",
    "conceptTitle": "10.6 Multiple-Column Pairwise Subqueries",
    "category": "Subqueries",
    "prompt": "Without using joins or analytic/window functions, find `product_id`, `product_name`, `category_id`, and `price` for the lowest-priced item(s) within each product category. Sort by `category_id` ascending.",
    "schema": "`products (product_id NUMBER, product_name VARCHAR2(40), category_id NUMBER, price NUMBER)`",
    "solution": "SELECT product_id, product_name, category_id, price\n  FROM products\n  WHERE (category_id, price) IN (\n      SELECT category_id, MIN(price)\n      FROM products\n      GROUP BY category_id\n  )\n  ORDER BY category_id ASC;",
    "trap": "Grouping by `product_id` collapses per row; non-pairwise `WHERE category_id IN (...) AND price IN (...)` causes cross-category false matches. Must evaluate `(category_id, price) IN (...)` as an atomic tuple.",
    "oldSlot": "23"
  },
  {
    "slot": "32",
    "conceptId": "10.7",
    "conceptTitle": "10.7 Correlated Subqueries & `EXISTS` / `NOT EXISTS` (Slot 1 of 2)",
    "category": "Subqueries",
    "prompt": "Without using joins or analytic/window functions, return `emp_id`, `emp_name`, `dept_id`, and `salary` for employees who earn strictly more than the average salary of their own department. Sort by `dept_id` ascending, then `salary` descending.",
    "schema": "`employees (emp_id NUMBER, emp_name VARCHAR2(40), dept_id NUMBER, salary NUMBER)`",
    "solution": "SELECT e.emp_id, e.emp_name, e.dept_id, e.salary\n  FROM employees e\n  WHERE e.salary > (\n      SELECT AVG(e2.salary)\n      FROM employees e2\n      WHERE e2.dept_id = e.dept_id\n  )\n  ORDER BY e.dept_id ASC, e.salary DESC;",
    "trap": "Omitting distinct alias (`e` vs `e2`) and `WHERE e2.dept_id = e.dept_id` turns it into an un-correlated company-wide average.",
    "oldSlot": "32"
  },
  {
    "slot": "33",
    "conceptId": "10.7",
    "conceptTitle": "10.7 Correlated Subqueries & `EXISTS` / `NOT EXISTS` (Slot 2 of 2)",
    "category": "Subqueries",
    "prompt": "Without using joins or set operators, return `vendor_id` and `vendor_name` for `'ACTIVE'` vendors who have placed zero purchase orders within the past 6 full calendar months from today's database date. Sort alphabetically by `vendor_name`.",
    "schema": "`vendors (vendor_id NUMBER, vendor_name VARCHAR2(40), status VARCHAR2(15))`\n  `purchase_orders (po_id NUMBER, vendor_id NUMBER, po_date DATE, amount NUMBER)`",
    "solution": "SELECT v.vendor_id, v.vendor_name\n  FROM vendors v\n  WHERE v.status = 'ACTIVE'\n    AND NOT EXISTS (\n        SELECT 1\n        FROM purchase_orders po\n        WHERE po.vendor_id = v.vendor_id\n          AND po.po_date >= ADD_MONTHS(SYSDATE, -6)\n    )\n  ORDER BY v.vendor_name ASC;",
    "trap": "Both `po.vendor_id = v.vendor_id` AND `po.po_date >= ADD_MONTHS(SYSDATE, -6)` must live inside the `NOT EXISTS` subquery; subtracting `180` days instead of `ADD_MONTHS(SYSDATE, -6)` misses calendar month lengths; `NOT IN` fails silently if `po.vendor_id` has `NULL`.",
    "oldSlot": "33"
  },
  {
    "slot": "34",
    "conceptId": "12.4",
    "conceptTitle": "12.4 The Oracle `MERGE` Statement",
    "category": "DML & MERGE",
    "prompt": "Write a single Oracle synchronization statement to keep `employee_master` up to date from `employee_staging` based on matching `emp_id`: update `emp_name`, `salary`, and `dept_id` for existing employees, and insert new employees in full when absent from `employee_master`.",
    "schema": "`employee_master (emp_id NUMBER, emp_name VARCHAR2(40), salary NUMBER, dept_id NUMBER)`\n  `employee_staging (emp_id NUMBER, emp_name VARCHAR2(40), salary NUMBER, dept_id NUMBER)`",
    "solution": "MERGE INTO employee_master m\n  USING employee_staging s\n  ON (m.emp_id = s.emp_id)\n  WHEN MATCHED THEN\n    UPDATE SET m.emp_name = s.emp_name,\n               m.salary   = s.salary,\n               m.dept_id  = s.dept_id\n  WHEN NOT MATCHED THEN\n    INSERT (emp_id, emp_name, salary, dept_id)\n    VALUES (s.emp_id, s.emp_name, s.salary, s.dept_id);",
    "trap": "Updating `m.emp_id` inside `WHEN MATCHED` raises `Columns referenced in the ON Clause cannot be updated`; `INSERT` omits `INTO table_name`.",
    "oldSlot": "34"
  },
  {
    "slot": "35",
    "conceptId": "15.1",
    "conceptTitle": "15.1 Ranking Functions: `ROW_NUMBER` vs `RANK` vs `DENSE_RANK` (Slot 1 of 2)",
    "category": "Window Functions",
    "prompt": "Retaining every player row in `contest_scores`, output `player_name`, `score`, and three ranking columns (highest `score` = `1`):\n  - `row_pos`: strictly sequential ordering with no duplicate positions (`1, 2, 3, 4...`)\n  - `standard_rank`: ranking where tied scores share the same rank and skip subsequent numbers (`1, 2, 2, 4...`)\n  - `consecutive_rank`: ranking where tied scores share the same rank without skipping numbers (`1, 2, 2, 3...`)",
    "schema": "`contest_scores (player_id NUMBER, player_name VARCHAR2(30), score NUMBER)`",
    "solution": "SELECT player_name,\n         score,\n         ROW_NUMBER() OVER (ORDER BY score DESC) AS seq_pos,\n         RANK() OVER (ORDER BY score DESC) AS gap_rank,\n         DENSE_RANK() OVER (ORDER BY score DESC) AS dense_pos\n  FROM contest_scores;",
    "trap": "All three require `OVER (ORDER BY score DESC)`; confusing `RANK` vs `DENSE_RANK`.",
    "oldSlot": "24"
  },
  {
    "slot": "36",
    "conceptId": "15.1",
    "conceptTitle": "15.1 Ranking Functions: `ROW_NUMBER` vs `RANK` vs `DENSE_RANK` (Slot 2 of 2)",
    "category": "Window Functions",
    "prompt": "Find all employee(s) earning the **3rd highest distinct salary** across the company (`emp_id`, `emp_name`, `dept_id`, `salary`). If multiple employees share that 3rd highest salary, return all of them.",
    "schema": "`employees (emp_id NUMBER, emp_name VARCHAR2(40), dept_id NUMBER, salary NUMBER)`",
    "solution": "SELECT emp_id, emp_name, dept_id, salary\n  FROM (\n      SELECT emp_id,\n             emp_name,\n             dept_id,\n             salary,\n             DENSE_RANK() OVER (ORDER BY salary DESC) AS sal_rnk\n      FROM employees\n  )\n  WHERE sal_rnk = 3;",
    "trap": "Using `RANK()` skips rank `3` after ties at `1` or `2`; using `ROW_NUMBER()` arbitrarily drops tied earners; putting `DENSE_RANK()` in `WHERE` fails (`window functions are not allowed here`).",
    "oldSlot": "35"
  },
  {
    "slot": "37",
    "conceptId": "15.2",
    "conceptTitle": "15.2 `PARTITION BY` & SQL Execution Order Filter Trap",
    "category": "Window Functions",
    "prompt": "Return `dept_id`, `emp_name`, and `salary` for employees belonging to the **top 2 highest distinct salary tiers within their department** (if employees tie for 1st or 2nd tier in a department, include all tied employees). Sort by `dept_id` ascending, then `salary` descending.",
    "schema": "`employees (emp_id NUMBER, emp_name VARCHAR2(40), dept_id NUMBER, salary NUMBER)`",
    "solution": "SELECT dept_id, emp_name, salary\n  FROM (\n      SELECT dept_id,\n             emp_name,\n             salary,\n             DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS dept_rnk\n      FROM employees\n  )\n  WHERE dept_rnk <= 2\n  ORDER BY dept_id ASC, salary DESC;",
    "trap": "Filtering `WHERE dept_rnk <= 2` or `DENSE_RANK() ... <= 2` in the inner query fails because `WHERE` executes before `SELECT`; omitting `PARTITION BY dept_id` ranks globally instead of per department.",
    "oldSlot": "36"
  },
  {
    "slot": "38",
    "conceptId": "15.3",
    "conceptTitle": "15.3 Positional Navigation Functions: `LEAD` and `LAG` (Slot 1 of 2)",
    "category": "Window Functions",
    "prompt": "For every row in `monthly_revenue`, display `region`, `rev_month`, `revenue`, `prev_month_rev` (the prior chronological month's revenue for that same region, or `0` on a region's first month), and `mom_change` (the current month's revenue minus that prior month's revenue).",
    "schema": "`monthly_revenue (region VARCHAR2(20), rev_month DATE, revenue NUMBER)`",
    "solution": "SELECT region,\n         rev_month,\n         revenue,\n         LAG(revenue, 1, 0) OVER (PARTITION BY region ORDER BY rev_month) AS prev_month_rev,\n         revenue - LAG(revenue, 1, 0) OVER (PARTITION BY region ORDER BY rev_month) AS mom_change\n  FROM monthly_revenue;",
    "trap": "Must pass `LAG(revenue, 1, 0)` so first row isn't `NULL`; cannot reference `prev_month_rev` alias in same `SELECT` expression (`revenue - prev_month_rev` would raise `invalid identifier`); must `PARTITION BY region`!",
    "oldSlot": "37"
  },
  {
    "slot": "39",
    "conceptId": "15.3",
    "conceptTitle": "15.3 Positional Navigation Functions: `LEAD` and `LAG` (Slot 2 of 2)",
    "category": "Window Functions",
    "prompt": "For every clickstream event, display `user_id`, `page_name`, `event_time`, `next_event_time` (the timestamp of that same user's next chronological event, or blank if it is their final event), and `minutes_on_page` (elapsed minutes until that next event, or blank if no next event exists).",
    "schema": "`session_events (user_id NUMBER, event_time DATE, page_name VARCHAR2(30))`",
    "solution": "SELECT user_id,\n         page_name,\n         event_time,\n         LEAD(event_time, 1) OVER (PARTITION BY user_id ORDER BY event_time) AS next_event_time,\n         (LEAD(event_time, 1) OVER (PARTITION BY user_id ORDER BY event_time) - event_time) * 24 * 60 AS minutes_on_page\n  FROM session_events;",
    "trap": "Must `PARTITION BY user_id` and `ORDER BY event_time`; multiply date difference by `24 * 60` for minutes; cannot reference `next_event_time` sibling alias inside the same `SELECT`.",
    "oldSlot": "38"
  },
  {
    "slot": "40",
    "conceptId": "15.4",
    "conceptTitle": "15.4 Aggregate Window Functions & Default Framing (Slot 1 of 2)",
    "category": "Window Functions",
    "prompt": "Retaining every individual expense row (do not collapse rows into groups), display `expense_id`, `category`, `cost`, `category_total` (total cost for that row's category), `overall_total` (grand total cost across all rows), and `pct_of_overall` (that expense's percentage share of the overall total, rounded to 2 decimal places).",
    "schema": "`expenses (expense_id NUMBER, category VARCHAR2(20), cost NUMBER)`",
    "solution": "SELECT expense_id,\n         category,\n         cost,\n         SUM(cost) OVER (PARTITION BY category) AS category_total,\n         SUM(cost) OVER () AS overall_total,\n         ROUND((cost / SUM(cost) OVER ()) * 100, 2) AS pct_of_overall\n  FROM expenses;",
    "trap": "Adding `ORDER BY` inside `SUM(...) OVER (...)` turns it into a cumulative running sum instead of a full partition/grand total!",
    "oldSlot": "39"
  },
  {
    "slot": "41",
    "conceptId": "15.4",
    "conceptTitle": "15.4 Aggregate Window Functions & Default Framing (Slot 2 of 2)",
    "category": "Window Functions",
    "prompt": "Retaining every ledger transaction row (do not collapse rows), return `account_id`, `txn_date`, `txn_id`, `amount`, and `running_balance` (the cumulative balance for that `account_id` up through each transaction ordered chronologically by `txn_date`, breaking same-date ties by `txn_id`). Sort output by `account_id`, `txn_date`, `txn_id`.",
    "schema": "`bank_ledger (txn_id NUMBER, account_id NUMBER, txn_date DATE, amount NUMBER)`",
    "solution": "SELECT account_id,\n         txn_date,\n         txn_id,\n         amount,\n         SUM(amount) OVER (PARTITION BY account_id ORDER BY txn_date, txn_id) AS running_balance\n  FROM bank_ledger\n  ORDER BY account_id, txn_date, txn_id;",
    "trap": "Omitting `ORDER BY` inside `OVER (...)` gives the full account total on every row instead of a cumulative running balance; omitting `PARTITION BY account_id` mixes balances across accounts.",
    "oldSlot": "40"
  }
];
window.STAGE_GATE_BIP_MCQS = [
  {
    "id": 1,
    "topic": "1. Catalog & Folders",
    "question": "In Oracle Fusion Applications, which navigation path opens the full BI Publisher builder workspace where you can create Data Models, Reports, and run Archive/Unarchive?",
    "options": [
      "Setup and Maintenance -> Manage Reports",
      "Security Console -> BI Catalog Role Definitions",
      "Tools -> Reports and Analytics -> Browse Catalog",
      "Tools -> Scheduled Processes -> Schedule New Process"
    ],
    "answer": 2,
    "explanation": "Navigator -> Tools -> Reports and Analytics opens the panel, and clicking 'Browse Catalog' (or accessing /xmlpserver) opens the full BI Catalog to build Data Models, Reports, and Archive/Unarchive."
  },
  {
    "id": 2,
    "topic": "1. Catalog & Folders",
    "question": "What are the file extensions when you individually Archive a BI Publisher Data Model and a BI Publisher Report?",
    "options": [
      "Data Model: .xdrz | Report: .xptz",
      "Data Model: .xml | Report: .rtf",
      "Data Model: .xdmz | Report: .xdoz",
      "Data Model: .xdoz | Report: .xdmz"
    ],
    "answer": 2,
    "explanation": "A Data Model (.xdm) archives as .xdmz, a Report (.xdo) archives as .xdoz, and an archived folder downloads as .xdrz / .catalog."
  },
  {
    "id": 3,
    "topic": "1. Catalog & Folders",
    "question": "Why should you NEVER save production/team reports or ESS-linked reports inside 'My Folders'?",
    "options": [
      "My Folders supports RTF templates only, blocking Excel/PDF",
      "My Folders auto-deletes saved reports after 7 calendar days",
      "Data Models in My Folders cannot connect to ApplicationDB_FSCM",
      "My Folders is private and inaccessible to other users/ESS jobs"
    ],
    "answer": 3,
    "explanation": "My Folders is a local personal workspace visible only to the creator; shared team reports and ESS jobs must reside inside /Shared Folders/Custom."
  },
  {
    "id": 4,
    "topic": "1. Catalog & Folders",
    "question": "What happens if you directly customize an Oracle seeded report inside /Shared Folders/Financials/... without moving it to /Shared Folders/Custom?",
    "options": [
      "Bursting stops executing across all Fusion Financials modules",
      "Oracle Fusion patches overwrite seeded folders and wipe changes",
      "Seeded reports automatically switch to Read-Only XML format",
      "BI Publisher blocks saving inside seeded folders completely"
    ],
    "answer": 1,
    "explanation": "Oracle patches/upgrades overwrite standard seeded folders. Using More -> Customize automatically places your modified copy safely inside /Shared Folders/Custom/..."
  },
  {
    "id": 5,
    "topic": "1. Catalog & Folders",
    "question": "What does clicking 'More -> Customize' on a seeded BI Publisher report do in Oracle Fusion?",
    "options": [
      "Converts the BI Publisher report into an OTBI Analysis",
      "Deletes the seeded Oracle report and replaces it in place",
      "Downloads the report's .rtf layout template to your desktop",
      "Copies the report into /Shared Folders/Custom keeping ESS links"
    ],
    "answer": 3,
    "explanation": "'More -> Customize' copies the report safely into /Shared Folders/Custom while keeping Fusion's seeded ESS / UI links pointing to your custom layout."
  },
  {
    "id": 6,
    "topic": "1. Catalog & Folders",
    "question": "While migrating a report from DEV to PROD, you Archive and Unarchive ONLY the Report (.xdoz) file into /Shared Folders/Custom. What happens when a user runs it in PROD?",
    "options": [
      "Fails with 'Data model not found' at runtime",
      "Runs cleanly and generates an empty PDF output",
      "Prompts the user to upload Sample Data first",
      "Runs normally with Data Model embedded in .xdoz"
    ],
    "answer": 0,
    "explanation": "A Report (.xdo) only stores a reference path to its Data Model (.xdm). You must Archive & Unarchive BOTH the Data Model and the Report (or their parent folder)."
  },
  {
    "id": 7,
    "topic": "1. Catalog & Folders",
    "question": "When performing Unarchive in BI Catalog, what does selecting Replace = 'Old' do?",
    "options": [
      "Overwrites existing objects unconditionally",
      "Skips all existing objects regardless of date",
      "Overwrites only if destination object is older",
      "Archives the old objects before deleting them"
    ],
    "answer": 2,
    "explanation": "During Unarchive: 'All' overwrites everything, 'None' skips existing items, and 'Old' overwrites only if the destination copy is older than the uploaded archive."
  },
  {
    "id": 8,
    "topic": "1. Catalog & Folders",
    "question": "Which two checkboxes are available during 'Archive' in the BI Catalog to preserve access control and modification dates across pods?",
    "options": [
      "Keep Data & Keep Layouts",
      "Keep Bursting & Keep Schedules",
      "Keep Parameters & Keep LOVs",
      "Keep Permissions & Keep Timestamps"
    ],
    "answer": 3,
    "explanation": "The Archive dialog provides 'Keep Permissions' and 'Keep Timestamps' checkboxes."
  },
  {
    "id": 9,
    "topic": "1. Catalog & Folders",
    "question": "Where do you configure which Fusion roles or users can View, Run, or Edit a custom folder in BI Catalog?",
    "options": [
      "Tools -> Scheduled Processes -> Security",
      "Select Folder/Object -> More -> Permissions",
      "Data Model -> Properties -> Access List",
      "Report -> Schedule -> Notification"
    ],
    "answer": 1,
    "explanation": "In BI Catalog, folder/object permissions (Read, Run, Write, Full Control) are managed via More -> Permissions."
  },
  {
    "id": 10,
    "topic": "2. Data Model & Data Sets",
    "question": "Which of the following is the correct list of the 6 sections shown in the left navigation pane of the BI Publisher Data Model Editor?",
    "options": [
      "SQL Queries, RTF Templates, ESS Jobs, LOVs, Parameters, Properties",
      "Data Sources, Tables, Group Links, Filters, Schedules, Output",
      "Data Sets, Layouts, Parameters, Bursting, Permissions, Schedules",
      "Data Sets, Event Triggers, Flexfields, List of Values, Parameters, Bursting"
    ],
    "answer": 3,
    "explanation": "The Data Model left pane contains: Data Sets (Diagram), Event Triggers, Flexfields, List of Values, Parameters, and Bursting."
  },
  {
    "id": 11,
    "topic": "2. Data Model & Data Sets",
    "question": "In Oracle Fusion Cloud, which Data Source should you select in a SQL Query Data Set when querying Financials, Procurement, or Supply Chain tables?",
    "options": [
      "ORACLE_BI_EE",
      "ApplicationDB_FSCM",
      "ApplicationDB_CRM",
      "ApplicationDB_HCM"
    ],
    "answer": 1,
    "explanation": "ApplicationDB_FSCM serves Financials, Procurement, Projects, and Supply Chain tables (while ApplicationDB_HCM serves HR/Payroll and ApplicationDB_CRM serves CX/Sales)."
  },
  {
    "id": 12,
    "topic": "2. Data Model & Data Sets",
    "question": "Why is it best practice to provide clean aliases (like 'AS total_sal') for SQL expressions (like SUM(salary)) in a BIP Data Model query?",
    "options": [
      "Missing aliases raise ORA-00904 at schedule runtime",
      "Aliases become the XML tag names used in templates",
      "Column aliases automatically encrypt sensitive columns",
      "Query Builder disables sorting on unaliased columns"
    ],
    "answer": 1,
    "explanation": "BIP generates XML tags directly from your SQL column names/aliases (e.g., <TOTAL_SAL>), which templates like RTF and eText bind to."
  },
  {
    "id": 13,
    "topic": "2. Data Model & Data Sets",
    "question": "Which Data Set Type in BI Publisher allows you to visually pick tables, create joins by dragging columns, and generate SQL without typing it manually?",
    "options": [
      "Bursting -> Split Builder",
      "Web Service -> WSDL Inspector",
      "SQL Query -> Query Builder",
      "XML File -> Visual Mapper"
    ],
    "answer": 2,
    "explanation": "Inside the New Data Set - SQL Query dialog, clicking 'Query Builder' lets you pick tables and visually join columns to auto-generate the SELECT query."
  },
  {
    "id": 14,
    "topic": "2. Data Model & Data Sets",
    "question": "When creating a master-detail hierarchy using two separate SQL Data Sets (G_DEPT and G_EMP) in the Data Model Diagram, how do you connect them?",
    "options": [
      "Map them under Report Properties -> Link Data Sets",
      "Combine both SQL queries inside the Bursting tab",
      "Use column gear menu -> Create Link to child",
      "Write a UNION ALL query inside G_DEPT"
    ],
    "answer": 2,
    "explanation": "In the Data Model Diagram, clicking the parent column menu and selecting 'Create Link' (or dragging) links parent-to-child groups to build nested XML."
  },
  {
    "id": 15,
    "topic": "2. Data Model & Data Sets",
    "question": "What does the 'Type of SQL' dropdown option 'Non-Standard SQL' do inside a SQL Query Data Set?",
    "options": [
      "Executes anonymous PL/SQL blocks that emit raw HTML",
      "Converts raw SQL queries into OTBI subject areas",
      "Permits running DDL statements such as TRUNCATE TABLE",
      "Bypasses strict SQL parser for valid DB-specific syntax"
    ],
    "answer": 3,
    "explanation": "Standard SQL validates syntax strictly; selecting 'Non-Standard SQL' lets database-specific valid queries run without failing BIP's pre-parser."
  },
  {
    "id": 16,
    "topic": "2. Data Model & Data Sets",
    "question": "When clicking 'View' on the Data tab of a Data Model, what is the default number of preview rows selected by BI Publisher?",
    "options": [
      "5 rows",
      "All rows",
      "25 rows",
      "1 row"
    ],
    "answer": 0,
    "explanation": "By default, the Data tab previews 5 rows (you can switch between 5, 10, 50, 100, or 200 rows)."
  },
  {
    "id": 17,
    "topic": "2. Data Model & Data Sets",
    "question": "In the Data Model preview tab, what is the difference between 'Tree View' and 'Table View'?",
    "options": [
      "Tree View shows XML hierarchy; Table View shows rows/columns",
      "Tree View executes triggers; Table View skips all triggers",
      "Tree View exports PDF files; Table View exports CSV files",
      "Tree View runs ESS Jobs only; Table View runs Bursting only"
    ],
    "answer": 0,
    "explanation": "Tree View displays the nested XML structure (<DATA_DS><G_1>...) while Table View formats the data into flat rows and columns."
  },
  {
    "id": 18,
    "topic": "2. Data Model & Data Sets",
    "question": "What happens if you try to create an interactive BI Publisher Layout (.xpt) or click 'Create Report' when your Data Model does NOT have 'Save As Sample Data' clicked?",
    "options": [
      "BI Publisher auto-generates dummy rows for all fields",
      "The report saves automatically as an eText template",
      "Oracle executes the live production query on drag-and-drop",
      "Layout Editor cannot load fields or preview without it"
    ],
    "answer": 3,
    "explanation": "You must click 'View' -> 'Save As Sample Data' on the Data tab first so BIP stores sample XML inside the .xdm for the Layout Editor and RTF XML exports."
  },
  {
    "id": 19,
    "topic": "2. Data Model & Data Sets",
    "question": "Where in the Data Model can you specify a default fallback value (like '0' or 'N/A') whenever a SQL column returns NULL in the XML output?",
    "options": [
      "Report Properties -> Auto Run",
      "Data Model Diagram -> Value If Null",
      "Catalog Toolbar -> Archive Dialog",
      "ESS Definition -> Application Name"
    ],
    "answer": 1,
    "explanation": "Clicking the gear icon on any element in the Data Model Diagram -> Properties allows setting 'Value If Null', 'XML Tag Name', and 'Display Name'."
  },
  {
    "id": 20,
    "topic": "3. LOVs & Parameters",
    "question": "When creating a SQL Query List of Values (LOV) that selects TWO columns (SELECT department_name, department_id FROM departments), which column is displayed to the user and which is passed to the query parameter?",
    "options": [
      "BI Publisher ignores Column 2 unless you name it VALUE",
      "Column 1 (department_name) is Display Label | Column 2 (department_id) is Passed Value",
      "Column 1 (department_name) is Passed Value | Column 2 (department_id) is Display Label",
      "Both columns are concatenated and passed together"
    ],
    "answer": 1,
    "explanation": "In a 2-column BIP SQL LOV, Column 1 is always the Display Label shown in the dropdown, and Column 2 is the actual Value passed into :parameter."
  },
  {
    "id": 21,
    "topic": "3. LOVs & Parameters",
    "question": "What happens if a SQL Query List of Values (LOV) returns only ONE column (e.g., SELECT DISTINCT status FROM invoices)?",
    "options": [
      "Uses that column for both Label and Value",
      "Displays blank options in the dropdown list",
      "Raises an error requiring 2 columns minimum",
      "Displays only the first row in the menu"
    ],
    "answer": 0,
    "explanation": "A 1-column SQL LOV uses that column as both what the user sees and what gets passed into the parameter."
  },
  {
    "id": 22,
    "topic": "3. LOVs & Parameters",
    "question": "How do you reference a BI Publisher Parameter named 'p_dept_id' inside your Data Set SQL WHERE clause?",
    "options": [
      "WHERE department_id = :p_dept_id",
      "WHERE department_id = @p_dept_id",
      "WHERE department_id = $p_dept_id",
      "WHERE department_id = &p_dept_id"
    ],
    "answer": 0,
    "explanation": "BIP Data Set SQL queries reference Data Model parameters using a colon prefix (:p_dept_id), matching the Parameter Name."
  },
  {
    "id": 23,
    "topic": "3. LOVs & Parameters",
    "question": "Which Parameter Type must you select if you want to attach a List of Values (LOV) dropdown to a parameter?",
    "options": [
      "Menu",
      "Lookup",
      "Text",
      "Date"
    ],
    "answer": 0,
    "explanation": "BIP Parameters have 3 main types: Text, Menu (attaches to an LOV), and Date."
  },
  {
    "id": 24,
    "topic": "3. LOVs & Parameters",
    "question": "Which built-in expression can you enter in a Date Parameter's 'Default Value' field so it automatically defaults to today's system date?",
    "options": [
      "SYSDATE()",
      ":TODAY",
      "CURRENT_DATE",
      "{$SYSDATE()$}"
    ],
    "answer": 3,
    "explanation": "{$SYSDATE()$} is the special BIP default expression that dynamically populates today's date in a Date parameter."
  },
  {
    "id": 25,
    "topic": "3. LOVs & Parameters",
    "question": "You want a Child Parameter (e.g., Employee LOV) to reload dynamically whenever a user changes the Parent Parameter (e.g., Department LOV). Which checkbox must be enabled on the Parent Parameter?",
    "options": [
      "Allow Multiple Selection",
      "Can select all options",
      "Enable Auto Run on load",
      "Refresh other parameters on change"
    ],
    "answer": 3,
    "explanation": "'Refresh other parameters on change' triggers dependent/cascading parameters to re-query their LOVs whenever the parent parameter changes."
  },
  {
    "id": 26,
    "topic": "3. LOVs & Parameters",
    "question": "When enabling 'Multiple Selection' on a Menu parameter, what change MUST you make in your Data Set SQL WHERE clause?",
    "options": [
      "Change '= :p_param' to 'IN (:p_param)'",
      "Move the parameter into the HAVING clause",
      "Wrap ':p_param' in single quotes",
      "Change '=' to 'LIKE'"
    ],
    "answer": 0,
    "explanation": "Multiple Selection passes a comma-separated list of values, so SQL must use IN (:p_param) instead of = :p_param."
  },
  {
    "id": 27,
    "topic": "3. LOVs & Parameters",
    "question": "You enable 'Can select all' with 'NULL Value Passed' on a Menu parameter, and write 'WHERE department_id IN (:p_dept)'. What happens when the user chooses 'All'?",
    "options": [
      "BI Publisher converts NULL into '%'",
      "Oracle rewrites IN (NULL) to IS NOT NULL",
      "All department rows are returned",
      "0 rows are returned (UNKNOWN condition)"
    ],
    "answer": 3,
    "explanation": "With 'NULL Value Passed', picking 'All' sends NULL. In Oracle SQL, col IN (NULL) is always UNKNOWN (0 rows), so you must write: WHERE (department_id IN (:p_dept) OR :p_dept IS NULL)."
  },
  {
    "id": 28,
    "topic": "3. LOVs & Parameters",
    "question": "What risk occurs if you set 'Can select all' to 'All Values Passed' on a Menu parameter whose LOV contains 2,500 items?",
    "options": [
      "Fails with ORA-01795 (1000-item IN limit)",
      "Displays only 1 row per report page",
      "Oracle silently skips values past 1000",
      "Converts Menu parameter to Text automatically"
    ],
    "answer": 0,
    "explanation": "'All Values Passed' injects every LOV item into IN (...), hitting Oracle's 1,000-expression limit (ORA-01795). That is why 'NULL Value Passed' + 'OR :p IS NULL' is preferred."
  },
  {
    "id": 29,
    "topic": "3. LOVs & Parameters",
    "question": "What does the 'Row Placement' number (1, 2, 3...) control on a Data Model Parameter?",
    "options": [
      "The column position inside Excel exports",
      "Which horizontal row displays that parameter",
      "The maximum row count returned by the LOV",
      "The SQL execution priority of the parameter"
    ],
    "answer": 1,
    "explanation": "Row Placement determines whether parameters appear side-by-side on Row 1 or wrapped neatly onto Row 2, Row 3, etc."
  },
  {
    "id": 30,
    "topic": "4. Triggers, Flexfields & Bursting",
    "question": "Which 3 Event Trigger types appear inside a BI Publisher Data Model?",
    "options": [
      "Pre-Query, Post-Fetch, Pre-Print",
      "Before Login, After Submit, Before Export",
      "Before Report, After Report, On Error",
      "Before Data, After Data, Schedule"
    ],
    "answer": 3,
    "explanation": "Data Models support three Event Trigger timings: Before Data, After Data, and Schedule."
  },
  {
    "id": 31,
    "topic": "4. Triggers, Flexfields & Bursting",
    "question": "What MUST a PL/SQL Event Trigger function return in BI Publisher, and what happens if a 'Schedule' trigger returns FALSE?",
    "options": [
      "Returns BOOLEAN; FALSE skips the scheduled job",
      "Returns SYS_REFCURSOR; FALSE exports blank Excel",
      "Returns NUMBER; FALSE retries the job 3 times",
      "Returns VARCHAR2; FALSE prints 'No Data' on PDF"
    ],
    "answer": 0,
    "explanation": "Event Triggers call a stored PL/SQL package function returning BOOLEAN. If a Schedule trigger returns FALSE, the scheduled job is skipped."
  },
  {
    "id": 32,
    "topic": "4. Triggers, Flexfields & Bursting",
    "question": "What is the purpose of the 'Flexfields' section in the Data Model left pane?",
    "options": [
      "Adding flexible runtime parameters to Excel",
      "Converting fixed-width eText templates into CSV",
      "Pulling dynamic KFF/DFF segments via lexical SQL",
      "Creating responsive mobile flexbox page layouts"
    ],
    "answer": 2,
    "explanation": "The Flexfields section extracts dynamic Oracle Key Flexfields (KFF, such as GL#) and Descriptive Flexfields using lexical SQL placeholders."
  },
  {
    "id": 33,
    "topic": "4. Triggers, Flexfields & Bursting",
    "question": "What problem does BI Publisher 'Bursting' solve?",
    "options": [
      "Compresses PDFs over 100 MB into ZIP files",
      "Splits one XML by key and delivers each slice",
      "Splits an RTF layout across multiple wide pages",
      "Runs 10 separate Data Models in parallel threads"
    ],
    "answer": 1,
    "explanation": "Bursting splits one report execution's XML into separate documents (e.g., 500 individual employee payslips) and delivers each to its respective Email/FTP/Content Server destination."
  },
  {
    "id": 34,
    "topic": "4. Triggers, Flexfields & Bursting",
    "question": "Inside a Bursting definition, what is the difference between 'Split By' and 'Deliver By'?",
    "options": [
      "Split By breaks XML docs; Deliver By matches delivery KEY",
      "Both do the exact same thing; Oracle ignores Deliver By",
      "Split By runs before SQL; Deliver By runs after ESS",
      "Split By picks mail server; Deliver By picks PDF/Excel"
    ],
    "answer": 0,
    "explanation": "'Split By' breaks the XML into chunks (e.g., /DATA_DS/G_1/EMP_ID), while 'Deliver By' specifies which element matches the Bursting SQL query's KEY column."
  },
  {
    "id": 35,
    "topic": "4. Triggers, Flexfields & Bursting",
    "question": "Which exact uppercase column aliases are mandatory in a standard BI Publisher Bursting SQL query?",
    "options": [
      "ID, REPORT_NAME, LANG, FORMAT, CHANNEL",
      "SPLIT_KEY, LAYOUT, REGION, TYPE, TARGET",
      "EMP_ID, XDO_PATH, ENCODING, EXT, EMAIL",
      "KEY, TEMPLATE, LOCALE, OUTPUT_FORMAT, DEL_CHANNEL"
    ],
    "answer": 3,
    "explanation": "BIP requires exact fixed uppercase aliases: KEY, TEMPLATE, LOCALE, OUTPUT_FORMAT, DEL_CHANNEL, plus optional OUTPUT_NAME and PARAMETER1..PARAMETER10."
  },
  {
    "id": 36,
    "topic": "4. Triggers, Flexfields & Bursting",
    "question": "In a Bursting SQL query using DEL_CHANNEL = 'EMAIL', what does PARAMETER1 represent and what must PARAMETER6 be set to in order to attach the PDF?",
    "options": [
      "PARAMETER1 = From Email | PARAMETER6 = 'PDF'",
      "PARAMETER1 = Subject | PARAMETER6 = 'attach'",
      "PARAMETER1 = To Email Address | PARAMETER6 = 'true'",
      "PARAMETER1 = Attachment Name | PARAMETER6 = '1'"
    ],
    "answer": 2,
    "explanation": "For EMAIL delivery: PARAMETER1 = To, 2 = CC, 3 = From, 4 = Subject, 5 = Body, and PARAMETER6 = 'true' (boolean string to attach the generated document!)."
  },
  {
    "id": 37,
    "topic": "4. Triggers, Flexfields & Bursting",
    "question": "You configured Bursting properly inside the Data Model, linked it to a Report, and scheduled it — yet NO emails were burst-delivered. What is the #1 forgotten step?",
    "options": [
      "Checking 'Enable Bursting' in Report Properties",
      "Naming the layout template 'BURST_RTF'",
      "Converting the Data Model into an ESS Job Set",
      "Checking 'Auto Run' inside Report Properties"
    ],
    "answer": 0,
    "explanation": "Even with a valid Bursting definition in the Data Model, Bursting will NOT execute unless 'Enable Bursting' is checked in Report Properties (and selected in Schedule -> Output)."
  },
  {
    "id": 38,
    "topic": "4. Triggers, Flexfields & Bursting",
    "question": "What happens if a Bursting SQL query's 'TEMPLATE' value doesn't match the exact Layout Name defined on the Report (.xdo)?",
    "options": [
      "Bursting job fails (layout template not found)",
      "BI Publisher falls back to raw XML silently",
      "BI Publisher uses the Data Model name instead",
      "Oracle auto-generates a default .xpt layout"
    ],
    "answer": 0,
    "explanation": "The TEMPLATE alias in the bursting query must match the exact Layout name saved on the Report (.xdo), or bursting fails for that key."
  },
  {
    "id": 39,
    "topic": "4. Triggers, Flexfields & Bursting",
    "question": "Which delivery channels are natively supported by DEL_CHANNEL in BI Publisher Bursting?",
    "options": [
      "ESS_LOG, OTBI_DASHBOARD, FTP",
      "WHATSAPP, SLACK, TEAMS, EMAIL",
      "EMAIL, FTP, SFTP, PRINT, WCC, FILE, FAX",
      "SQL_TABLE, JSON_API, REST, EMAIL"
    ],
    "answer": 2,
    "explanation": "BIP Bursting supports standard enterprise channels including EMAIL, FTP, SFTP, PRINT, WCC (WebCenter Content), FILE, and FAX."
  },
  {
    "id": 40,
    "topic": "4. Triggers, Flexfields & Bursting",
    "question": "If you run a bursting-enabled report interactively by just clicking 'Open' in the catalog (without scheduling it), does bursting happen?",
    "options": [
      "Only when the output format is CSV",
      "Yes, whenever 'Auto Run' is unchecked",
      "Yes, interactive views trigger bursting emails",
      "No, bursting runs only via Scheduled Jobs"
    ],
    "answer": 3,
    "explanation": "Opening a report interactively renders it on screen for you; Bursting only executes during scheduled / background job runs."
  },
  {
    "id": 41,
    "topic": "5. Reports & Layout Templates",
    "question": "Which relationship best describes BI Publisher Data Models (.xdm), Reports (.xdo), and Layouts?",
    "options": [
      "1 Data Model -> many Reports -> many Layouts",
      "1 Data Model -> 1 Report -> 1 Layout strictly",
      "Reports embed SQL directly past 2 layouts",
      "1 Layout -> many Data Models with no Report"
    ],
    "answer": 0,
    "explanation": "One Data Model (.xdm) can be reused by multiple Reports (.xdo), and one Report can hold multiple Layouts (e.g., an RTF PDF layout and an Excel layout)."
  },
  {
    "id": 42,
    "topic": "5. Reports & Layout Templates",
    "question": "Which tool is used to build RTF Templates offline with visual XML field mapping and previewing before uploading to BI Publisher?",
    "options": [
      "Oracle SQL Developer Desktop Plugin",
      "MS Word with BI Publisher Desktop Add-in",
      "Visual Studio Code XDO Extension",
      "Adobe Acrobat Pro BI Layout Plugin"
    ],
    "answer": 1,
    "explanation": "RTF templates are created offline in Microsoft Word using the Oracle BI Publisher Desktop Add-in and uploaded to the Report (.xdo)."
  },
  {
    "id": 43,
    "topic": "5. Reports & Layout Templates",
    "question": "In an RTF template, which syntax repeats a table row or block for every record in group G_1 and closes the loop?",
    "options": [
      "<?for-each:G_1?> ... <?end for-each?>",
      "LOOP G_1 ... END LOOP;",
      "<while group='G_1'> ... </while>",
      "FOR i IN G_1 ... NEXT"
    ],
    "answer": 0,
    "explanation": "RTF templates use XSL/BI Publisher XML processing instructions like <?for-each:G_1?>, <?FIELD_NAME?>, <?if:condition?>...<?end if?>, and <?end for-each?>."
  },
  {
    "id": 44,
    "topic": "5. Reports & Layout Templates",
    "question": "When should you choose an 'eText Template' instead of an RTF or Excel template in Oracle Fusion?",
    "options": [
      "Interactive browser drill-down data tables",
      "Bank EFT/ACH payment or EDI flat text files",
      "Multi-sheet Excel workbooks with SUM formulas",
      "Printable executive dashboards with pie charts"
    ],
    "answer": 1,
    "explanation": "eText templates generate structured fixed-position or character-delimited plain-text flat files required by banks (EFT/ACH/SEPA) and EDI systems."
  },
  {
    "id": 45,
    "topic": "5. Reports & Layout Templates",
    "question": "Which commands inside an eText template table define the file format style (fixed vs delimited) and each record row?",
    "options": [
      "<?for-each?>, <?if?>, and <?split?>",
      "XDO_METADATA, XDO_GROUP, XDO_SHEET",
      "DEFINE, <NEW RECORD>, POSITION, LENGTH",
      "CREATE TABLE, INSERT ROW, COMMIT"
    ],
    "answer": 2,
    "explanation": "eText templates are built as special command/data tables in Word (.rtf) using DEFINE, <NEW RECORD>, POSITION, LENGTH, and FORMAT."
  },
  {
    "id": 46,
    "topic": "5. Reports & Layout Templates",
    "question": "Which BI Publisher template type requires a hidden sheet named 'XDO_METADATA' and named ranges like 'XDO_GROUP_?' to preserve native Excel formulas and multiple worksheets?",
    "options": [
      "RTF Template",
      "Excel Template (.xls/.xlsx)",
      "eText Template",
      "BI Publisher Layout (.xpt)"
    ],
    "answer": 1,
    "explanation": "Excel Templates use XDO_ named cells/groups and a hidden XDO_METADATA sheet to produce true multi-sheet spreadsheets with live Excel formulas."
  },
  {
    "id": 47,
    "topic": "5. Reports & Layout Templates",
    "question": "Which layout template type is built online directly inside the browser and is the ONLY layout type supporting 'Interactive' View Mode?",
    "options": [
      "Excel Template (.xlsx)",
      "BI Publisher Layout (.xpt)",
      "eText Template (.rtf)",
      "RTF Template (.rtf)"
    ],
    "answer": 1,
    "explanation": "The browser-built BI Publisher Layout (.xpt) is the only template supporting live Interactive filtering/clicking in the report viewer."
  },
  {
    "id": 48,
    "topic": "5. Reports & Layout Templates",
    "question": "For a heavy report that fetches millions of rows across multiple optional parameters, what should you change in Report -> Properties?",
    "options": [
      "Disable PDF and keep HTML output only",
      "Set Default Output Format to Data (XML)",
      "Uncheck 'Auto Run' so users pick params first",
      "Enable Auto Run so results cache on load"
    ],
    "answer": 2,
    "explanation": "'Auto Run' is checked by default, meaning BIP runs the SQL immediately when opened. Unchecking 'Auto Run' forces BIP to wait for parameters + 'Apply'."
  },
  {
    "id": 49,
    "topic": "5. Reports & Layout Templates",
    "question": "Which output format returns the raw XML extracted by the Data Model without applying any RTF/Excel styling (useful for debugging)?",
    "options": [
      "RTF View",
      "Interactive",
      "Data (XML)",
      "HTML View"
    ],
    "answer": 2,
    "explanation": "Selecting 'Data' (or XML) as the output format outputs the pure XML payload from the Data Model."
  },
  {
    "id": 50,
    "topic": "5. Reports & Layout Templates",
    "question": "How do you prevent users from exporting an official Legal Invoice report into an editable format like CSV or RTF?",
    "options": [
      "Switch Data Source to ORACLE_BI_EE",
      "Uncheck CSV/RTF in Report output formats",
      "Delete the underlying Data Model (.xdm)",
      "Add a Schedule Trigger returning FALSE"
    ],
    "answer": 1,
    "explanation": "Inside the Report Editor ('View a List' / Properties), you can control the Default Format and selectively uncheck unwanted Output Formats per layout."
  },
  {
    "id": 51,
    "topic": "6. Scheduling & ESS Jobs",
    "question": "Which 5 tabs appear on the BI Publisher 'Schedule Report Job' screen?",
    "options": [
      "Input, Format, Cron, Alerts, Audit",
      "Parameters, Template, Bursting, Trigger, History",
      "Data, Layout, Email, Frequency, Permissions",
      "General, Output, Schedule, Notification, Diagnostic"
    ],
    "answer": 3,
    "explanation": "The BIP Scheduler screen consists of 5 tabs: General (parameters), Output (format/destination/bursting), Schedule (timing/triggers), Notification (status emails), and Diagnostic."
  },
  {
    "id": 52,
    "topic": "6. Scheduling & ESS Jobs",
    "question": "Where inside the BI Publisher Scheduler screen do you instruct the scheduled job to use your Bursting delivery query instead of manual delivery settings?",
    "options": [
      "Output tab -> Use Bursting Definition",
      "General tab -> Enable Bursting",
      "Schedule tab -> Split Output",
      "Notification tab -> Burst Recipients"
    ],
    "answer": 0,
    "explanation": "On the Output tab of Schedule Report Job, checking 'Use Bursting Definition to Determine Output & Delivery Destination' activates bursting for that scheduled run."
  },
  {
    "id": 53,
    "topic": "6. Scheduling & ESS Jobs",
    "question": "Where in Reports & Analytics (/xmlpserver) do you check whether a BIP scheduled report succeeded or failed, and download its past output?",
    "options": [
      "Setup and Maintenance -> Job Logs",
      "Report Job History / More -> History",
      "My Folders -> Draft Jobs",
      "Data Model -> Data Tab"
    ],
    "answer": 1,
    "explanation": "Report Job History shows status (Success, Failed, Paused), execution diagnostics, and downloadable outputs of past BIP scheduled jobs."
  },
  {
    "id": 54,
    "topic": "6. Scheduling & ESS Jobs",
    "question": "What is the main advantage of registering a BI Publisher report as an ESS Job instead of only scheduling it in BIP?",
    "options": [
      "ESS Jobs allow running DDL inside SQL Data Sets",
      "ESS Jobs eliminate the need for any Data Model",
      "ESS Jobs enable Interactive mode on RTF layouts",
      "Scheduled Processes access, Job Sets & Fusion RBAC"
    ],
    "answer": 3,
    "explanation": "ESS exposes the report cleanly inside Tools -> Scheduled Processes, supports chaining inside ESS Job Sets, and enforces Fusion role privileges."
  },
  {
    "id": 55,
    "topic": "6. Scheduling & ESS Jobs",
    "question": "In Setup and Maintenance, which task is used to register a custom BIP Report as an ESS Scheduled Process for Financials or Supply Chain?",
    "options": [
      "Manage Custom RTF and eText Templates",
      "Manage BI Catalog Folders and Permissions",
      "Manage Enterprise Scheduler Job Definitions and Job Sets",
      "Schedule New Process in Scheduled Processes"
    ],
    "answer": 2,
    "explanation": "You register custom BIP ESS Jobs via 'Manage Enterprise Scheduler Job Definitions and Job Sets for ...' (FSCM, HCM, or CRM depending on module)."
  },
  {
    "id": 56,
    "topic": "6. Scheduling & ESS Jobs",
    "question": "When defining an ESS Job for a BI Publisher report, what MUST the 'Job Type' field be set to?",
    "options": [
      "OTBIJobType",
      "JavaJobType",
      "BIPJobType",
      "PLSQLJobType"
    ],
    "answer": 2,
    "explanation": "A BI Publisher report registered in ESS MUST use Job Type = 'BIPJobType'."
  },
  {
    "id": 57,
    "topic": "6. Scheduling & ESS Jobs",
    "question": "Which 'Report ID' format is correct when registering a BIP Report located in Custom -> Financials as an ESS Job?",
    "options": [
      "/Custom/Financials/InvoiceReport.xdm",
      "/Shared Folders/Custom/Financials/InvoiceReport",
      "InvoiceReport",
      "/Custom/Financials/InvoiceReport.xdo"
    ],
    "answer": 3,
    "explanation": "In ESS Job Definition, Report ID takes the catalog path starting under /Shared Folders (i.e., /Custom/...) AND strictly requires the '.xdo' extension at the end!"
  },
  {
    "id": 58,
    "topic": "6. Scheduling & ESS Jobs",
    "question": "You defined an ESS Job with 2 parameters matching your Data Model's 2 parameters (P_FROM_DATE, P_DEPT_ID), but reversed their order in ESS. What happens?",
    "options": [
      "BIP prompts the user to remap them manually",
      "ESS maps by sequence order, breaking execution",
      "ESS silently drops the second parameter",
      "ESS automatically matches parameters by name"
    ],
    "answer": 1,
    "explanation": "CRITICAL ESS Trap: ESS passes parameters to the BIP report positionally (1st, 2nd, 3rd...), so the parameter sequence in ESS MUST match the Data Model parameter order!"
  },
  {
    "id": 59,
    "topic": "6. Scheduling & ESS Jobs",
    "question": "Which checkbox inside the ESS Job Definition must be checked so end users can search and run the job from Tools -> Scheduled Processes?",
    "options": [
      "Allow Multiple Parameter Selection",
      "Auto Run on Report Load",
      "Enable submission from Scheduled Processes",
      "Enable Bursting Delivery"
    ],
    "answer": 2,
    "explanation": "If 'Enable submission from Scheduled Processes' is unchecked, the ESS job stays hidden and cannot be submitted in Scheduled Processes."
  },
  {
    "id": 60,
    "topic": "6. Scheduling & ESS Jobs",
    "question": "True or False: When you register a BIP Report with a Menu LOV parameter as an ESS Job, ESS automatically reuses the Data Model's BIP SQL LOV dropdown.",
    "options": [
      "True — whenever 'Can select all' is checked",
      "True — for Fixed Data LOV types only",
      "False — ESS uses separate ESS LOV Sources",
      "True — ESS pulls LOVs directly from .xdm"
    ],
    "answer": 2,
    "explanation": "ESS Scheduled Processes does NOT read BIP's Data Model LOVs automatically; if you want dropdown LOVs in Scheduled Processes, you configure ESS List of Values Sources separately."
  }
];
window.STAGE_GATE_SQL_MCQS = [
  {
    "id": 1,
    "conceptId": "10.5",
    "topic": "10. Subqueries",
    "question": "If the subquery '(SELECT manager_id FROM employees)' returns values (100, 101, NULL), how many rows does 'SELECT last_name FROM employees WHERE employee_id NOT IN (SELECT manager_id FROM employees);' return?",
    "code": "",
    "options": [
      "Raises 'single-row subquery returns more than one row'",
      "All employees who are not managers",
      "0 rows",
      "All employees except 100 and 101"
    ],
    "answer": 2,
    "explanation": "NOT IN expands to (id != 100 AND id != 101 AND id != NULL). Because 'id != NULL' is UNKNOWN, the entire AND chain becomes UNKNOWN, returning 0 rows."
  },
  {
    "id": 2,
    "conceptId": "13.4",
    "topic": "13. DDL & Integrity Constraints",
    "question": "Can a FOREIGN KEY column in a child table contain NULL values (assuming no NOT NULL constraint on it)?",
    "code": "",
    "options": [
      "Yes, NULL is permitted in a foreign key column",
      "Only in composite keys",
      "No, every foreign key value must match a parent key",
      "Only if ON DELETE SET NULL is defined"
    ],
    "answer": 0,
    "explanation": "Foreign keys allow NULL values unless NOT NULL is explicitly applied to the child column."
  },
  {
    "id": 3,
    "conceptId": "2.5",
    "topic": "2. WHERE Clause",
    "question": "What does 'WHERE salary BETWEEN 5000 AND 10000' include?",
    "code": "",
    "options": [
      "Values > 5000 and <= 10000",
      "Values strictly greater than 5000 and strictly less than 10000",
      "Values >= 5000 and <= 10000 (both endpoints inclusive)",
      "Values >= 5000 and < 10000"
    ],
    "answer": 2,
    "explanation": "BETWEEN ... AND ... is inclusive of both boundary values."
  },
  {
    "id": 4,
    "conceptId": "11.3",
    "topic": "11. Set Operators",
    "question": "Which set operator returns only rows that appear in BOTH Query 1 and Query 2?",
    "code": "",
    "options": [
      "INTERSECT",
      "MINUS",
      "UNION",
      "UNION ALL"
    ],
    "answer": 0,
    "explanation": "INTERSECT returns the common overlapping rows between two queries (with duplicates removed)."
  },
  {
    "id": 5,
    "conceptId": "6.5",
    "topic": "6. Date Functions",
    "question": "What does `SELECT TRUNC('29-NOV-2026', 'YEAR') FROM DUAL;` return?",
    "code": "",
    "options": [
      "01-JAN-2027",
      "01-JAN-2026",
      "01-NOV-2026",
      "31-DEC-2026"
    ],
    "answer": 1,
    "explanation": "TRUNC(date, 'YEAR') chops down to 01-JAN of the current year."
  },
  {
    "id": 6,
    "conceptId": "5.2",
    "topic": "5. Numeric Functions",
    "question": "What does 'SELECT TRUNC(45.926, -1) FROM DUAL;' return?",
    "code": "",
    "options": [
      "45",
      "50",
      "40",
      "0"
    ],
    "answer": 2,
    "explanation": "TRUNC(..., -1) zeroes out everything from the ones digit rightward, returning 40."
  },
  {
    "id": 7,
    "conceptId": "7.4",
    "topic": "7. Conversion Functions",
    "question": "Which statement explains why `TO_DATE('20-OCT-85', 'DD-MON-RR')` resolves to `1985` when queried in 2026?",
    "code": "",
    "options": [
      "YY and RR both map '85' to 1985 whenever NLS_DATE_FORMAT is DD-MON-RR",
      "Under RR's 50-year sliding window (in years 00-49), 50-99 maps to the 1900s",
      "TO_DATE defaults every two-digit year below 90 to the previous century",
      "RR always assumes the 1900s regardless of the two-digit year"
    ],
    "answer": 3,
    "explanation": "When the current year is in 00-49, the RR sliding window treats two-digit years 00-49 as current century (2000s) and 50-99 as previous century (1900s)."
  },
  {
    "id": 8,
    "conceptId": "9.4",
    "topic": "9. Joins",
    "question": "Which join syntax allows joining two tables whose key columns have DIFFERENT names (e.g., dept_id and d_id)?",
    "code": "",
    "options": [
      "JOIN ... ON",
      "JOIN ... USING",
      "CROSS JOIN",
      "NATURAL JOIN"
    ],
    "answer": 0,
    "explanation": "Only JOIN ... ON (or WHERE equality) supports joining columns with different names."
  },
  {
    "id": 9,
    "conceptId": "1.1",
    "topic": "1. SELECT Statement",
    "question": "Which statement is true when executing a SELECT query in Oracle SQL*Plus or SQL Developer?",
    "code": "",
    "options": [
      "SELECT * FROM employees returns columns in alphabetical order",
      "SELECT requires at least two column names unless using DISTINCT",
      "A semicolon (;) or forward slash (/) is used to terminate and execute the query",
      "Omission of the FROM clause is valid when selecting table columns"
    ],
    "answer": 2,
    "explanation": "Oracle SQL statements require a terminator such as ';' (or '/' on a new line in SQL*Plus). SELECT * returns columns in table definition order."
  },
  {
    "id": 10,
    "conceptId": "14.2",
    "topic": "14. Views & Other Database Objects",
    "question": "What happens when you try to INSERT into a view created with 'WHERE department_id = 50 WITH CHECK OPTION' using department_id = 80?",
    "code": "",
    "options": [
      "Inserts into the base table cleanly",
      "Raises 'data manipulation operation not legal on this view'",
      "Raises 'view WITH CHECK OPTION where-clause violation'",
      "Updates department_id to 50 automatically"
    ],
    "answer": 2,
    "explanation": "WITH CHECK OPTION rejects any INSERT/UPDATE through the view that violates its WHERE condition ('view WITH CHECK OPTION where-clause violation')."
  },
  {
    "id": 11,
    "conceptId": "8.6",
    "topic": "8. Group Functions & Aggregation",
    "question": "What is the maximum nesting depth allowed for group functions in Oracle SQL (e.g., `MAX(AVG(salary))`)?",
    "code": "",
    "options": [
      "3 levels",
      "2 levels",
      "Unlimited",
      "1 level"
    ],
    "answer": 1,
    "explanation": "Oracle allows nesting group functions up to a maximum of 2 levels."
  },
  {
    "id": 12,
    "conceptId": "15.4",
    "topic": "15. Advanced SQL",
    "question": "Given distinct salaries (100, 200, 300), what does 'SUM(salary) OVER (ORDER BY salary)' return on each row?",
    "code": "",
    "options": [
      "100, 200, 300",
      "600, 600, 600",
      "300, 500, 600",
      "100, 300, 600"
    ],
    "answer": 3,
    "explanation": "Adding ORDER BY inside OVER (...) enables the default running-total window frame (RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW), yielding 100, 300, 600."
  },
  {
    "id": 13,
    "conceptId": "4.7",
    "topic": "4. Character Functions",
    "question": "What is the output of 'SELECT REPLACE(''ORACLE'', ''A'', ''XY'') FROM DUAL;'?",
    "code": "",
    "options": [
      "ORXCLE",
      "ORACLE",
      "ORXAYCLE",
      "ORXYCLE"
    ],
    "answer": 3,
    "explanation": "REPLACE substitutes 'A' with 'XY', returning 'ORXYCLE'."
  },
  {
    "id": 14,
    "conceptId": "3.1",
    "topic": "3. ORDER BY Clause",
    "question": "By default, in what order does ORDER BY sort rows when neither ASC nor DESC is specified?",
    "code": "",
    "options": [
      "Descending",
      "Insertion order",
      "Random",
      "Ascending"
    ],
    "answer": 3,
    "explanation": "ASC (ascending) is the default sort order in Oracle SQL."
  },
  {
    "id": 15,
    "conceptId": "12.5",
    "topic": "12. DML & Transactions",
    "question": "Given: INSERT row1 -> SAVEPOINT sp1 -> UPDATE row2 -> ROLLBACK TO sp1;. What is the state of the transaction right after `ROLLBACK TO sp1;`?",
    "code": "",
    "options": [
      "Transaction commits automatically and saves row1 permanently",
      "row2 is undone while the transaction stays active until COMMIT or full ROLLBACK",
      "Transaction terminates and rolls back both row1 and row2",
      "Both row1 and row2 remain pending without discarding row2"
    ],
    "answer": 0,
    "explanation": "ROLLBACK TO savepoint undoes work after the marker without ending the transaction; a final COMMIT or full ROLLBACK is still required."
  },
  {
    "id": 16,
    "conceptId": "1.1",
    "topic": "1. SELECT Statement",
    "question": "If table `employees` has 5 rows, what does `SELECT 1, 'Active' FROM employees;` return?",
    "code": "SELECT 10 + 20 * 2 - 5 FROM DUAL;",
    "options": [
      "1 row showing 1 and Active",
      "Raises 'missing expression'",
      "Raises 'FROM keyword not found where expected'",
      "5 rows each containing 1 and Active"
    ],
    "answer": 3,
    "explanation": "Literal constants selected from a table are repeated for every matching row returned by that table."
  },
  {
    "id": 17,
    "conceptId": "13.6",
    "topic": "13. DDL & Integrity Constraints",
    "question": "What is the effect of adding 'PURGE' to 'DROP TABLE temp_emp PURGE;'?",
    "code": "",
    "options": [
      "Deletes rows slowly while keeping FLASHBACK recovery active",
      "Drops only secondary indexes and constraints on temp_emp",
      "Truncates table data rows while keeping the empty shell",
      "Bypasses the Recycle Bin and frees storage immediately"
    ],
    "answer": 3,
    "explanation": "DROP TABLE ... PURGE permanently deletes the table immediately without placing it in USER_RECYCLEBIN."
  },
  {
    "id": 18,
    "conceptId": "5.2",
    "topic": "5. Numeric Functions",
    "question": "What is the output of 'SELECT TRUNC(45.926, 2) FROM DUAL;'?",
    "code": "",
    "options": [
      "45.92",
      "45.93",
      "46",
      "45.9"
    ],
    "answer": 0,
    "explanation": "TRUNC cuts off digits after 2 decimal places without rounding, returning 45.92."
  },
  {
    "id": 19,
    "conceptId": "10.4",
    "topic": "10. Subqueries",
    "question": "If a subquery returns values (2000, 4000, 6000), what does 'WHERE salary > ANY (subquery)' require?",
    "code": "",
    "options": [
      "salary > 6000",
      "salary > 2000",
      "salary > 4000",
      "salary = 2000"
    ],
    "answer": 1,
    "explanation": "> ANY means greater than at least one value in the list, which is equivalent to greater than the minimum (> 2000)."
  },
  {
    "id": 20,
    "conceptId": "4.3",
    "topic": "4. Character Functions",
    "question": "What does 'SELECT SUBSTR(''Oracle'', 3) FROM DUAL;' return?",
    "code": "",
    "options": [
      "a",
      "Ora",
      "acle",
      "racle"
    ],
    "answer": 2,
    "explanation": "When length is omitted, SUBSTR extracts from position 3 ('a') through the end of the string: 'acle'."
  },
  {
    "id": 21,
    "conceptId": "2.3",
    "topic": "2. WHERE Clause",
    "question": "In Oracle three-valued logic, what does 'TRUE AND NULL' evaluate to in a WHERE condition?",
    "code": "",
    "options": [
      "Raises 'invalid number'",
      "FALSE",
      "TRUE",
      "UNKNOWN (excluded from result)"
    ],
    "answer": 3,
    "explanation": "TRUE AND UNKNOWN evaluates to UNKNOWN. WHERE only keeps rows whose condition evaluates strictly to TRUE."
  },
  {
    "id": 22,
    "conceptId": "8.3",
    "topic": "8. Group Functions & Aggregation",
    "question": "Given values (10, 10, 20, NULL), what does 'SELECT COUNT(DISTINCT val) FROM t;' return?",
    "code": "",
    "options": [
      "3",
      "4",
      "1",
      "2"
    ],
    "answer": 3,
    "explanation": "COUNT(DISTINCT col) ignores NULLs and duplicates, counting only 10 and 20 -> 2."
  },
  {
    "id": 23,
    "conceptId": "15.4",
    "topic": "15. Advanced SQL",
    "question": "Given salaries (100, 200, 300), what does 'SUM(salary) OVER ()' return on each row?",
    "code": "",
    "options": [
      "600, 600, 600 (grand total)",
      "Raises 'not a single-group group function'",
      "100, 200, 300",
      "100, 300, 600 (running total)"
    ],
    "answer": 0,
    "explanation": "An empty OVER () treats the entire result set as one window, repeating the grand total (600) on every row."
  },
  {
    "id": 24,
    "conceptId": "9.7",
    "topic": "9. Joins",
    "question": "In `SELECT c.customer_name, o.order_id FROM customers c LEFT OUTER JOIN orders o ON c.customer_id = o.customer_id;`, what happens for a customer with 0 orders?",
    "code": "",
    "options": [
      "Both c.customer_name and o.order_id display NULL",
      "The customer row is excluded completely from output",
      "The customer row is returned with NULL for o.order_id",
      "Oracle raises an unmatched join key error"
    ],
    "answer": 0,
    "explanation": "LEFT OUTER JOIN preserves all rows from the left table (customers) and fills right-table columns (orders) with NULL when unmatched."
  },
  {
    "id": 25,
    "conceptId": "7.6",
    "topic": "7. Conversion Functions",
    "question": "What does 'SELECT COALESCE(NULL, NULL, ''B'', ''C'') FROM DUAL;' return?",
    "code": "",
    "options": [
      "B, C",
      "NULL",
      "B",
      "C"
    ],
    "answer": 2,
    "explanation": "COALESCE returns the first non-NULL expression in its argument list ('B') and short-circuits."
  },
  {
    "id": 26,
    "conceptId": "12.5",
    "topic": "12. DML & Transactions",
    "question": "Given: INSERT row1 -> SAVEPOINT sp1 -> UPDATE row2 -> SAVEPOINT sp2 -> DELETE row3 -> ROLLBACK TO sp1; -> COMMIT;. Which changes are saved permanently?",
    "code": "",
    "options": [
      "Only row1 (INSERT)",
      "row1, row2, and row3",
      "row1 and row2",
      "None (all rolled back)"
    ],
    "answer": 0,
    "explanation": "ROLLBACK TO sp1 undoes everything after sp1 (including sp2, UPDATE row2, and DELETE row3), leaving only INSERT row1 which COMMIT saves."
  },
  {
    "id": 27,
    "conceptId": "3.4",
    "topic": "3. ORDER BY Clause",
    "question": "How can you sort salary descending while forcing employees with NULL salary to appear at the bottom?",
    "code": "",
    "options": [
      "ORDER BY salary DESC",
      "ORDER BY NVL(salary, 'LAST') DESC",
      "ORDER BY salary DESC NULLS LAST",
      "ORDER BY salary NULLS FIRST DESC"
    ],
    "answer": 2,
    "explanation": "In DESC order, Oracle puts NULLs first by default, so adding NULLS LAST moves NULLs to the end."
  },
  {
    "id": 28,
    "conceptId": "6.3",
    "topic": "6. Date Functions",
    "question": "What does `SELECT ADD_MONTHS('31-AUG-2024', 1) FROM DUAL;` return?",
    "code": "",
    "options": [
      "01-OCT-2024",
      "30-SEP-2024",
      "01-SEP-2024",
      "31-SEP-2024"
    ],
    "answer": 1,
    "explanation": "When the target month has fewer days than the start day, ADD_MONTHS adjusts to the final day of that target month ('30-SEP-2024')."
  },
  {
    "id": 29,
    "conceptId": "14.3",
    "topic": "14. Views & Other Database Objects",
    "question": "In a brand new database session, what happens if you query 'SELECT emp_seq.CURRVAL FROM DUAL;' BEFORE calling 'emp_seq.NEXTVAL'?",
    "code": "",
    "options": [
      "Raises 'sequence CURRVAL is not yet defined in this session'",
      "Returns 0 cleanly without changing the sequence counter",
      "Automatically calls NEXTVAL and returns the first number",
      "Returns the sequence START WITH parameter value immediately"
    ],
    "answer": 0,
    "explanation": "CURRVAL only returns the current value generated by NEXTVAL in the active session; calling CURRVAL first fails with 'sequence CURRVAL is not yet defined in this session'."
  },
  {
    "id": 30,
    "conceptId": "11.4",
    "topic": "11. Set Operators",
    "question": "If Query 1 selects 'first_name AS emp_name' and Query 2 selects 'full_name AS worker_name' joined with UNION, how can the final ORDER BY reference that column?",
    "code": "",
    "options": [
      "ORDER BY cannot be used with aliases",
      "ORDER BY full_name",
      "ORDER BY emp_name (or ORDER BY 1)",
      "ORDER BY worker_name"
    ],
    "answer": 2,
    "explanation": "The final ORDER BY only recognizes column names/aliases from the FIRST query (or 1-based column position)."
  },
  {
    "id": 31,
    "conceptId": "6.3",
    "topic": "6. Date Functions",
    "question": "How do you subtract 3 months from hire_date in Oracle SQL?",
    "code": "",
    "options": [
      "hire_date - MONTHS(3)",
      "MONTHS_BETWEEN(hire_date, 3)",
      "ADD_MONTHS(hire_date, -3)",
      "SUB_MONTHS(hire_date, 3)"
    ],
    "answer": 2,
    "explanation": "ADD_MONTHS accepts a negative integer (-3) to move backward by calendar months."
  },
  {
    "id": 32,
    "conceptId": "5.3",
    "topic": "5. Numeric Functions",
    "question": "What does 'SELECT MOD(17, 5) FROM DUAL;' return?",
    "code": "",
    "options": [
      "1",
      "3.4",
      "2",
      "3"
    ],
    "answer": 2,
    "explanation": "MOD returns the remainder of integer division: 17 / 5 = 3 remainder 2."
  },
  {
    "id": 33,
    "conceptId": "11.4",
    "topic": "11. Set Operators",
    "question": "What happens when you place ORDER BY in the middle of a compound query?",
    "code": "SELECT employee_id, last_name FROM employees\nORDER BY last_name\nUNION\nSELECT employee_id, last_name FROM retired_employees;",
    "options": [
      "Ignores the middle ORDER BY clause",
      "Raises 'SQL command not properly ended'",
      "Sorts both queries independently",
      "Sorts only the first query block"
    ],
    "answer": 1,
    "explanation": "ORDER BY can appear ONLY once at the very end of the entire compound query ('SQL command not properly ended' if placed earlier)."
  },
  {
    "id": 34,
    "conceptId": "7.3",
    "topic": "7. Conversion Functions",
    "question": "What is the difference between '9' and '0' in a TO_CHAR numeric format model?",
    "code": "",
    "options": [
      "Both masks format leading zeroes identically",
      "'9' rounds decimals while '0' truncates digits",
      "'9' shows leading zeroes while '0' hides them",
      "'9' hides leading zeroes while '0' shows them"
    ],
    "answer": 3,
    "explanation": "In numeric format models, '0' forces a zero digit to appear in empty positions, whereas '9' leaves leading zero positions blank."
  },
  {
    "id": 35,
    "conceptId": "10.2",
    "topic": "10. Subqueries",
    "question": "What makes a single-row subquery safe to pair with `=`, `>`, or `<` without raising `'single-row subquery returns more than one row'`?",
    "code": "",
    "options": [
      "Querying on a unique key or using an ungrouped aggregate (like MIN/MAX)",
      "Omitting parentheses around the inner SELECT statement",
      "Replacing `=` with `BETWEEN ... AND`",
      "Writing GROUP BY without any aggregate function"
    ],
    "answer": 1,
    "explanation": "Single-row operators demand a subquery guaranteed to return at most 1 row, such as filtering on unique keys or ungrouped MIN/MAX."
  },
  {
    "id": 36,
    "conceptId": "1.2",
    "topic": "1. SELECT Statement",
    "question": "Which alias syntax preserves exact lowercase lettering and spaces in the output header?",
    "code": "",
    "options": [
      "SELECT salary 'Monthly Pay' FROM employees;",
      "SELECT salary (Monthly Pay) FROM employees;",
      "SELECT salary AS Monthly Pay FROM employees;",
      "SELECT salary \"Monthly Pay\" FROM employees;"
    ],
    "answer": 3,
    "explanation": "Double quotes (\"...\") are required around an alias to preserve spaces, special characters, or mixed/lower case."
  },
  {
    "id": 37,
    "conceptId": "2.1",
    "topic": "2. WHERE Clause",
    "question": "Which comparison pattern fails because `= NULL` cannot test missing values in Oracle `WHERE`?",
    "code": "",
    "options": [
      "WHERE manager_id IS NULL",
      "WHERE manager_id <> 100",
      "WHERE manager_id != 100",
      "WHERE manager_id = NULL"
    ],
    "answer": 1,
    "explanation": "Oracle supports `<>` and `!=` for inequality, but `= NULL` evaluates to UNKNOWN (returns 0 rows); missing values require `IS NULL`."
  },
  {
    "id": 38,
    "conceptId": "14.2",
    "topic": "14. Views & Other Database Objects",
    "question": "What error occurs if you attempt DML (INSERT/UPDATE/DELETE) on a view defined with 'WITH READ ONLY'?",
    "code": "",
    "options": [
      "Raises 'not enough values'",
      "Raises 'table or view does not exist'",
      "Raises 'cannot perform a DML operation on a read-only view'",
      "Raises 'view WITH CHECK OPTION where-clause violation'"
    ],
    "answer": 2,
    "explanation": "WITH READ ONLY strictly rejects all DML operations ('cannot perform a DML operation on a read-only view')."
  },
  {
    "id": 39,
    "conceptId": "3.4",
    "topic": "3. ORDER BY Clause",
    "question": "In Oracle, when sorting 'ORDER BY commission_pct ASC' without specifying NULLS FIRST or NULLS LAST, where do NULL values appear?",
    "code": "",
    "options": [
      "At the top (first)",
      "Excluded from the output",
      "Raises an error if NULLs exist",
      "At the bottom (last)"
    ],
    "answer": 3,
    "explanation": "Oracle treats NULL as the largest possible value: ASC puts NULLs LAST by default, while DESC puts NULLs FIRST by default."
  },
  {
    "id": 40,
    "conceptId": "4.6",
    "topic": "4. Character Functions",
    "question": "What happens when you execute 'SELECT TRIM(''AB'' FROM ''ABOracleAB'') FROM DUAL;'?",
    "code": "",
    "options": [
      "Returns trimmed string 'OracleAB'",
      "Raises 'trim set should have only one character'",
      "Returns trimmed string 'Oracle' from both ends",
      "Returns trimmed string 'ABOracle' from right"
    ],
    "answer": 1,
    "explanation": "Oracle's TRIM() function only allows a single character in the trim set; multi-character trim sets raise 'trim set should have only one character'."
  },
  {
    "id": 41,
    "conceptId": "9.2",
    "topic": "9. Joins",
    "question": "If employees and departments share BOTH department_id AND manager_id with identical names, how does 'employees NATURAL JOIN departments' join them?",
    "code": "",
    "options": [
      "Raises 'column ambiguously defined'",
      "Joins on whichever column is the primary key",
      "Joins on BOTH department_id AND manager_id",
      "Joins only on department_id"
    ],
    "answer": 2,
    "explanation": "NATURAL JOIN automatically matches rows on ALL columns sharing identical names and datatypes across both tables."
  },
  {
    "id": 42,
    "conceptId": "12.4",
    "topic": "12. DML & Transactions",
    "question": "In an Oracle `MERGE` statement (`MERGE INTO target t USING source s ON (t.id = s.id)`), which operations can be combined conditionally?",
    "code": "",
    "options": [
      "SELECT ... INTO paired with CREATE SYNONYM in one statement",
      "Conditional UPDATE/DELETE (WHEN MATCHED) and INSERT (WHEN NOT MATCHED)",
      "COMMIT and ROLLBACK TO SAVEPOINT automatically per row",
      "TRUNCATE followed by ALTER TABLE inside a single atomic query"
    ],
    "answer": 0,
    "explanation": "MERGE (UPSERT) conditionally performs UPDATE/DELETE when matched and INSERT when not matched in one atomic SQL statement."
  },
  {
    "id": 43,
    "conceptId": "8.1",
    "topic": "8. Group Functions & Aggregation",
    "question": "Which aggregate functions can be used on VARCHAR2 and DATE columns as well as NUMBER columns?",
    "code": "",
    "options": [
      "AVG and MIN",
      "SUM and AVG",
      "MIN, MAX, and COUNT",
      "SUM and COUNT"
    ],
    "answer": 2,
    "explanation": "MIN, MAX, and COUNT work on numeric, character, and date datatypes; SUM and AVG require numeric values."
  },
  {
    "id": 44,
    "conceptId": "13.1",
    "topic": "13. DDL & Integrity Constraints",
    "question": "How does CHAR(10) differ from VARCHAR2(10) when storing 'SQL'?",
    "code": "",
    "options": [
      "CHAR(10) rejects any string shorter than 10 characters",
      "CHAR(10) pads to 10 bytes; VARCHAR2(10) uses 3 bytes",
      "There is zero storage difference for short strings",
      "VARCHAR2(10) pads blanks; CHAR(10) stays 3 bytes"
    ],
    "answer": 1,
    "explanation": "CHAR is fixed-length and space-padded to its declared length; VARCHAR2 is variable-length."
  },
  {
    "id": 45,
    "conceptId": "15.1",
    "topic": "15. Advanced SQL",
    "question": "Which ranking function should be used to find the 3rd highest distinct salary level even if two employees tie for 1st?",
    "code": "",
    "options": [
      "ROW_NUMBER()",
      "DENSE_RANK()",
      "NTILE(3)",
      "RANK()"
    ],
    "answer": 1,
    "explanation": "DENSE_RANK() never leaves rank gaps on ties, so rank 3 reliably identifies the 3rd highest distinct salary level."
  },
  {
    "id": 46,
    "conceptId": "13.2",
    "topic": "13. DDL & Integrity Constraints",
    "question": "Which constraint CANNOT be defined at the table level (must be specified inline at the column level)?",
    "code": "",
    "options": [
      "PRIMARY KEY",
      "NOT NULL",
      "FOREIGN KEY",
      "UNIQUE"
    ],
    "answer": 1,
    "explanation": "In Oracle SQL, NOT NULL can only be defined inline as a column-level constraint (or via ALTER TABLE ... MODIFY)."
  },
  {
    "id": 47,
    "conceptId": "8.4",
    "topic": "8. Group Functions & Aggregation",
    "question": "Why does `SELECT department_id AS dept, SUM(salary) FROM employees GROUP BY dept;` fail?",
    "code": "",
    "options": [
      "Column aliases cannot be used in GROUP BY (`\"DEPT\": invalid identifier`)",
      "SUM(salary) cannot be grouped without COUNT(*)",
      "GROUP BY requires HAVING whenever aliases are used",
      "SUM(salary) must appear before department_id in SELECT"
    ],
    "answer": 2,
    "explanation": "GROUP BY executes before SELECT, so SELECT column aliases do not exist yet in GROUP BY (`\"ALIAS_NAME\": invalid identifier`)."
  },
  {
    "id": 48,
    "conceptId": "11.1",
    "topic": "11. Set Operators",
    "question": "When two queries in a UNION have different column aliases (emp_name vs staff_name), which column headers appear in the final output?",
    "code": "",
    "options": [
      "COL1, COL2",
      "The first query's headers",
      "The second query's headers",
      "Concatenated headers"
    ],
    "answer": 1,
    "explanation": "Oracle always uses the column names/aliases from the FIRST SELECT query in a set operation."
  },
  {
    "id": 49,
    "conceptId": "3.3",
    "topic": "3. ORDER BY Clause",
    "question": "Why does the following query fail?",
    "code": "SELECT employee_id, salary * 12 AS annual_sal\nFROM employees\nWHERE annual_sal > 100000\nORDER BY annual_sal DESC;",
    "options": [
      "ORDER BY cannot reference column aliases created in SELECT",
      "annual_sal cannot appear in both WHERE and ORDER BY",
      "Arithmetic expressions cannot use AS column aliases",
      "WHERE runs before SELECT, so annual_sal is an invalid identifier"
    ],
    "answer": 3,
    "explanation": "SQL execution order runs FROM -> WHERE -> SELECT -> ORDER BY. Aliases created in SELECT are visible in ORDER BY, not WHERE (`\"ANNUAL_SAL\": invalid identifier`)."
  },
  {
    "id": 50,
    "conceptId": "7.7",
    "topic": "7. Conversion Functions",
    "question": "How does 'total / NULLIF(qty, 0)' protect a SQL query?",
    "code": "",
    "options": [
      "Raises a warning and skips rows where qty is 0",
      "Substitutes 1 whenever qty equals 0",
      "Converts NULL qty automatically to 0",
      "Returns NULL instead of 'divisor is equal to zero'"
    ],
    "answer": 3,
    "explanation": "NULLIF(0, 0) evaluates to NULL, preventing 'divisor is equal to zero' when dividing by 0."
  },
  {
    "id": 51,
    "conceptId": "6.5",
    "topic": "6. Date Functions",
    "question": "What does `SELECT ROUND('16-MAY-2026', 'MONTH') FROM DUAL;` return?",
    "code": "",
    "options": [
      "31-MAY-2026",
      "16-MAY-2026",
      "01-JUN-2026",
      "01-MAY-2026"
    ],
    "answer": 2,
    "explanation": "With 'MONTH' format, days 1-15 round down to the 1st of the current month; days 16-31 round up to the 1st of the next month (01-JUN-2026)."
  },
  {
    "id": 52,
    "conceptId": "4.1",
    "topic": "4. Character Functions",
    "question": "What does 'SELECT UPPER(NULL) FROM DUAL;' return?",
    "code": "",
    "options": [
      "'NULL'",
      "Empty string",
      "Raises 'invalid number'",
      "NULL"
    ],
    "answer": 3,
    "explanation": "Single-row character functions like UPPER, LOWER, and LENGTH return NULL when given NULL."
  },
  {
    "id": 53,
    "conceptId": "12.3",
    "topic": "12. DML & Transactions",
    "question": "Does 'TRUNCATE TABLE temp_log;' fire BEFORE DELETE or AFTER DELETE triggers defined on temp_log?",
    "code": "",
    "options": [
      "Yes, fires row-level BEFORE/AFTER DELETE triggers",
      "Only if REUSE STORAGE is explicitly specified",
      "No, TRUNCATE is DDL and never fires DELETE triggers",
      "Yes, fires statement-level DELETE triggers once"
    ],
    "answer": 2,
    "explanation": "Because TRUNCATE is DDL and deallocates data blocks directly, DML DELETE triggers do not fire."
  },
  {
    "id": 54,
    "conceptId": "10.5",
    "topic": "10. Subqueries",
    "question": "How do you safely fix the NOT IN with NULL trap?",
    "code": "",
    "options": [
      "Add `WHERE manager_id IS NOT NULL` in subquery",
      "Replace `NOT IN` directly with `<> ANY` operator",
      "Wrap the outer column using `NVL(col, 0)`",
      "Add `DISTINCT` keyword inside the inner SELECT"
    ],
    "answer": 0,
    "explanation": "Adding 'WHERE manager_id IS NOT NULL' inside the subquery prevents NULL from poisoning the AND chain."
  },
  {
    "id": 55,
    "conceptId": "15.2",
    "topic": "15. Advanced SQL",
    "question": "What does 'PARTITION BY department_id' inside 'ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC)' do?",
    "code": "",
    "options": [
      "Sorts departments in descending numerical order",
      "Resets numbering per department while keeping every row",
      "Collapses each department into 1 summary row like GROUP BY",
      "Filters out rows where department_id is NULL"
    ],
    "answer": 1,
    "explanation": "PARTITION BY divides rows into separate windows per department_id, resetting the analytic calculation while keeping every row visible."
  },
  {
    "id": 56,
    "conceptId": "5.1",
    "topic": "5. Numeric Functions",
    "question": "What does 'SELECT ROUND(45.926, 2) FROM DUAL;' return?",
    "code": "",
    "options": [
      "45.9",
      "45.92",
      "46",
      "45.93"
    ],
    "answer": 3,
    "explanation": "Rounding to 2 decimal places checks the 3rd decimal digit (6 >= 5), rounding up to 45.93."
  },
  {
    "id": 57,
    "conceptId": "1.2",
    "topic": "1. SELECT Statement",
    "question": "How does Oracle display the column header for the query below?",
    "code": "SELECT first_name AS emp_name FROM employees;",
    "options": [
      "EMP_NAME",
      "FIRST_NAME",
      "emp_name",
      "\"emp_name\""
    ],
    "answer": 0,
    "explanation": "Unquoted column aliases are automatically converted to uppercase by Oracle, displaying EMP_NAME."
  },
  {
    "id": 58,
    "conceptId": "9.5",
    "topic": "9. Joins",
    "question": "When writing a Self Join (`FROM employees e JOIN employees m ON e.manager_id = m.emp_id`), why are `e` and `m` required?",
    "code": "",
    "options": [
      "So Oracle treats the same table as two independent instances",
      "Because ON clauses only support 1-letter table aliases",
      "So Oracle automatically switches the join into a NATURAL JOIN",
      "Because Self Joins require a FULL OUTER JOIN internally"
    ],
    "answer": 0,
    "explanation": "Self Joins require distinct aliases so Oracle can treat the same table as two independent datasets."
  },
  {
    "id": 59,
    "conceptId": "2.2",
    "topic": "2. WHERE Clause",
    "question": "In Oracle SQL, if last_name is stored as 'King', what does 'WHERE last_name = ''KING''' return?",
    "code": "",
    "options": [
      "Matches only if column alias is quoted",
      "0 rows",
      "Raises 'invalid identifier'",
      "All rows where last_name is King"
    ],
    "answer": 1,
    "explanation": "String comparisons in Oracle are case-sensitive by default, so 'King' does not equal 'KING'."
  },
  {
    "id": 60,
    "conceptId": "14.5",
    "topic": "14. Views & Other Database Objects",
    "question": "What is the main difference between a Private Synonym and a Public Synonym?",
    "code": "",
    "options": [
      "Private synonyms are schema-local; Public synonyms are visible to all users",
      "Private synonyms can reference tables only, not database views",
      "Private synonyms allow SELECT only; Public synonyms allow full DML",
      "Public synonyms automatically grant object privileges to all users"
    ],
    "answer": 0,
    "explanation": "Public synonyms provide global name aliases across all schemas, though users still need object privileges (like GRANT SELECT) on the target object."
  },
  {
    "id": 61,
    "conceptId": "10.7",
    "topic": "10. Subqueries",
    "question": "Why is 'WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.cust_id = c.cust_id)' often preferred over 'NOT IN'?",
    "code": "",
    "options": [
      "NOT IN fails syntax checks when paired with any subquery",
      "NOT EXISTS checks row presence cleanly and ignores NULL values",
      "NOT EXISTS returns all column values directly from orders",
      "NOT EXISTS automatically sorts returned rows ascending by key"
    ],
    "answer": 1,
    "explanation": "EXISTS/NOT EXISTS only check whether at least 1 row matches (TRUE or FALSE), so NULLs in the inner column never poison the result."
  },
  {
    "id": 62,
    "conceptId": "11.3",
    "topic": "11. Set Operators",
    "question": "Table A has {1, 2, 3} and Table B has {2, 3, 4}. What does 'SELECT id FROM A MINUS SELECT id FROM B;' return in Oracle?",
    "code": "",
    "options": [
      "{1, 4}",
      "{4}",
      "{2, 3}",
      "{1}"
    ],
    "answer": 3,
    "explanation": "Oracle's MINUS returns rows present in the first query (A) that are NOT in the second query (B): {1}."
  },
  {
    "id": 63,
    "conceptId": "13.1",
    "topic": "13. DDL & Integrity Constraints",
    "question": "You define a column as `price NUMBER(6, 2)`. Which value fails with `'value larger than specified precision allowed for this column'`?",
    "code": "",
    "options": [
      "9999.99",
      "0.5",
      "123.456",
      "10000.00"
    ],
    "answer": 3,
    "explanation": "NUMBER(6, 2) allows at most 6 - 2 = 4 integer digits (max 9999.99). 123.456 rounds to 123.46, whereas 10000.00 has 5 integer digits."
  },
  {
    "id": 64,
    "conceptId": "5.4",
    "topic": "5. Numeric Functions",
    "question": "What does 'SELECT CEIL(-4.2) FROM DUAL;' return?",
    "code": "",
    "options": [
      "-4.2",
      "-4",
      "-5",
      "4"
    ],
    "answer": 1,
    "explanation": "CEIL returns the smallest integer greater than or equal to the value: -4 >= -4.2, so CEIL(-4.2) = -4."
  },
  {
    "id": 65,
    "conceptId": "8.5",
    "topic": "8. Group Functions & Aggregation",
    "question": "Why does 'SELECT department_id, SUM(salary) FROM employees WHERE SUM(salary) > 50000 GROUP BY department_id;' fail?",
    "code": "",
    "options": [
      "SUM(salary) requires an explicit column alias",
      "Raises 'group function is not allowed here' (use HAVING)",
      "SUM cannot be compared directly to 50000",
      "GROUP BY must appear before WHERE"
    ],
    "answer": 1,
    "explanation": "WHERE filters individual rows before grouping; aggregate conditions must go in HAVING ('group function is not allowed here')."
  },
  {
    "id": 66,
    "conceptId": "9.1",
    "topic": "9. Joins",
    "question": "When does a Cartesian product occur unintentionally in legacy comma-separated joins?",
    "code": "",
    "options": [
      "When the join predicate in WHERE is missing",
      "Whenever short table aliases are assigned",
      "Whenever LEFT OUTER JOIN syntax is written",
      "When joined tables share identical primary keys"
    ],
    "answer": 0,
    "explanation": "Listing two tables separated by a comma without a join predicate joins every row of table 1 with every row of table 2."
  },
  {
    "id": 67,
    "conceptId": "7.2",
    "topic": "7. Conversion Functions",
    "question": "In TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), why is 'MI' used instead of 'MM' for minutes?",
    "code": "",
    "options": [
      "MM triggers syntax errors inside TO_CHAR",
      "MM prints month number; MI prints minutes",
      "MI displays fractional milliseconds instead",
      "MM formats dates only inside TO_DATE calls"
    ],
    "answer": 1,
    "explanation": "In Oracle format models, MM is always Month (01-12) and MI is Minutes (00-59)."
  },
  {
    "id": 68,
    "conceptId": "6.1",
    "topic": "6. Date Functions",
    "question": "How do you add 6 hours to SYSDATE in Oracle SQL?",
    "code": "",
    "options": [
      "SYSDATE + 6",
      "SYSDATE + 6/60",
      "ADD_HOURS(SYSDATE, 6)",
      "SYSDATE + 6/24"
    ],
    "answer": 3,
    "explanation": "Since 1 = 24 hours, 6 hours is represented as 6/24 (or 0.25) days."
  },
  {
    "id": 69,
    "conceptId": "1.2",
    "topic": "1. SELECT Statement",
    "question": "What is the result of executing the following Oracle SQL query?",
    "code": "SELECT salary 'Annual Pay' FROM employees;",
    "options": [
      "Raises 'FROM keyword not found where expected'",
      "Displays column header as Annual Pay",
      "Displays column header as ANNUAL PAY",
      "Displays literal string 'Annual Pay' for every row"
    ],
    "answer": 0,
    "explanation": "Single quotes denote text literals rather than column aliases, raising 'FROM keyword not found where expected'."
  },
  {
    "id": 70,
    "conceptId": "15.1",
    "topic": "15. Advanced SQL",
    "question": "Given salaries (5000, 5000, 4000), what values do ROW_NUMBER(), RANK(), and DENSE_RANK() assign when ordered DESC?",
    "code": "",
    "options": [
      "ROW_NUMBER: 1,2,3 | RANK: 1,1,3 | DENSE_RANK: 1,1,2",
      "ROW_NUMBER: 1,2,3 | RANK: 1,2,3 | DENSE_RANK: 1,1,2",
      "ROW_NUMBER: 1,1,3 | RANK: 1,1,2 | DENSE_RANK: 1,2,3",
      "ROW_NUMBER: 1,2,3 | RANK: 1,1,2 | DENSE_RANK: 1,1,3"
    ],
    "answer": 0,
    "explanation": "ROW_NUMBER assigns unique sequential 1,2,3; RANK ties at 1,1 and skips 2 -> 3; DENSE_RANK ties at 1,1 and continues to 2 with no gaps."
  },
  {
    "id": 71,
    "conceptId": "14.5",
    "topic": "14. Views & Other Database Objects",
    "question": "If user HR has both a private table named EMP and a PUBLIC SYNONYM named EMP pointing to SCOTT.EMP, which object does 'SELECT * FROM emp;' resolve to for HR?",
    "code": "",
    "options": [
      "HR.EMP (HR's local object in their own schema)",
      "SCOTT.EMP (public synonym)",
      "Raises 'inconsistent datatypes'",
      "Raises 'table or view does not exist'"
    ],
    "answer": 0,
    "explanation": "Oracle checks: 1) User's own schema objects, 2) Private synonyms, 3) Public synonyms. HR's own object masks the public synonym."
  },
  {
    "id": 72,
    "conceptId": "4.7",
    "topic": "4. Character Functions",
    "question": "What does 'SELECT REPLACE(''2026-12-05'', ''-'') FROM DUAL;' return when the 3rd argument is omitted?",
    "code": "",
    "options": [
      "Raises 'not enough values'",
      "2026 12 05",
      "NULL",
      "20261205"
    ],
    "answer": 3,
    "explanation": "Omitting the 3rd replacement argument in REPLACE() deletes all occurrences of the search string, yielding '20261205'."
  },
  {
    "id": 73,
    "conceptId": "12.2",
    "topic": "12. DML & Transactions",
    "question": "What happens if you run 'UPDATE employees SET salary = salary * 1.1;' without a WHERE clause?",
    "code": "",
    "options": [
      "Updates every row in the employees table",
      "Raises 'SQL command not properly ended'",
      "Prompts for confirmation before modifying rows",
      "Updates only the first row in the table"
    ],
    "answer": 0,
    "explanation": "Omitting WHERE in UPDATE (or DELETE) applies the change to all rows in the table."
  },
  {
    "id": 74,
    "conceptId": "3.2",
    "topic": "3. ORDER BY Clause",
    "question": "What does 'ORDER BY department_id, salary DESC' do?",
    "code": "",
    "options": [
      "Raises 'SQL command not properly ended' for missing ASC",
      "Sorts salary descending first, then department_id ascending",
      "Sorts both department_id and salary descending",
      "Sorts department_id ascending, then salary descending within each"
    ],
    "answer": 3,
    "explanation": "Sort direction applies per column: department_id defaults to ASC, while salary explicitly sorts DESC."
  },
  {
    "id": 75,
    "conceptId": "2.8",
    "topic": "2. WHERE Clause",
    "question": "Which condition correctly filters rows where manager_id is missing?",
    "code": "",
    "options": [
      "WHERE manager_id = NULL",
      "WHERE manager_id != 0",
      "WHERE manager_id = ''",
      "WHERE manager_id IS NULL"
    ],
    "answer": 3,
    "explanation": "IS NULL is the only valid check for NULL values in SQL."
  },
  {
    "id": 76,
    "conceptId": "15.2",
    "topic": "15. Advanced SQL",
    "question": "Why does 'SELECT last_name, salary FROM employees WHERE DENSE_RANK() OVER (ORDER BY salary DESC) <= 3;' fail?",
    "code": "",
    "options": [
      "Window functions fail in WHERE; wrap inside an inline view first",
      "<= cannot compare against ranking functions",
      "DENSE_RANK requires a PARTITION BY clause",
      "ORDER BY must be omitted when filtering ranks"
    ],
    "answer": 0,
    "explanation": "WHERE executes before SELECT/window evaluation, raising 'window functions are not allowed here'; compute the rank in an inline view/subquery first."
  },
  {
    "id": 77,
    "conceptId": "3.3",
    "topic": "3. ORDER BY Clause",
    "question": "In the query below, which column does 'ORDER BY 2 DESC' sort by?",
    "code": "SELECT employee_id, last_name, salary\nFROM employees\nORDER BY 2 DESC;",
    "options": [
      "Raises 'invalid identifier'",
      "employee_id",
      "last_name",
      "salary"
    ],
    "answer": 2,
    "explanation": "Positional sorting uses 1-based positions from the SELECT list: position 2 is last_name."
  },
  {
    "id": 78,
    "conceptId": "4.6",
    "topic": "4. Character Functions",
    "question": "What does 'SELECT TRIM(LEADING ''0'' FROM ''001200'') FROM DUAL;' return?",
    "code": "",
    "options": [
      "12",
      "0012",
      "1200",
      "01200"
    ],
    "answer": 2,
    "explanation": "LEADING removes matching '0' characters only from the left side, returning '1200'."
  },
  {
    "id": 79,
    "conceptId": "9.9",
    "topic": "9. Joins",
    "question": "In Oracle's legacy (+) outer join syntax, which side receives the (+) operator?",
    "code": "",
    "options": [
      "The table containing fewer total rows",
      "The deficient side supplying NULL on no match",
      "The preserved side whose rows all stay",
      "Both sides inside the same join condition"
    ],
    "answer": 1,
    "explanation": "In Oracle (+) syntax, (+) goes on the optional/deficient side (so WHERE d.dept_id = e.dept_id(+) keeps all departments d)."
  },
  {
    "id": 80,
    "conceptId": "10.4",
    "topic": "10. Subqueries",
    "question": "Which multi-row subquery expression is logically equivalent to 'IN'?",
    "code": "",
    "options": [
      "<> ANY",
      "= ANY",
      "= ALL",
      "> ALL"
    ],
    "answer": 1,
    "explanation": "'= ANY (...)' matches if the value equals at least one item, identical to IN; '<> ALL (...)' is equivalent to NOT IN."
  },
  {
    "id": 81,
    "conceptId": "8.6",
    "topic": "8. Group Functions & Aggregation",
    "question": "What is the result of executing 'SELECT department_id, MAX(AVG(salary)) FROM employees GROUP BY department_id;'?",
    "code": "",
    "options": [
      "Raises 'not a single-group group function'",
      "Returns the highest average salary per department",
      "Returns one row per employee inside each department",
      "Returns only 1 scalar row for department 10"
    ],
    "answer": 0,
    "explanation": "When group functions are nested, the GROUP BY column cannot appear in SELECT ('not a single-group group function')."
  },
  {
    "id": 82,
    "conceptId": "1.3",
    "topic": "1. SELECT Statement",
    "question": "Given salary = 5000 and commission_pct = NULL for an employee, what does the query return?",
    "code": "SELECT salary + (salary * commission_pct) AS total_pay\nFROM employees\nWHERE employee_id = 101;",
    "options": [
      "5000",
      "0",
      "Raises 'divisor is equal to zero'",
      "NULL"
    ],
    "answer": 3,
    "explanation": "Any arithmetic operation involving NULL evaluates to NULL, so 5000 + (5000 * NULL) produces NULL."
  },
  {
    "id": 83,
    "conceptId": "5.1",
    "topic": "5. Numeric Functions",
    "question": "What does 'SELECT ROUND(45.926, -1) FROM DUAL;' return?",
    "code": "",
    "options": [
      "46",
      "45",
      "50",
      "40"
    ],
    "answer": 2,
    "explanation": "Negative precision -1 rounds to the nearest 10: 45.926 is closer to 50 than 40, so it returns 50."
  },
  {
    "id": 84,
    "conceptId": "6.2",
    "topic": "6. Date Functions",
    "question": "When do two dates in MONTHS_BETWEEN(d1, d2) always produce an exact whole integer?",
    "code": "",
    "options": [
      "First date is strictly later than second date",
      "Both dates fall inside a non-leap year",
      "Both dates fall in the same calendar year",
      "Same day of month or both are month-end dates"
    ],
    "answer": 3,
    "explanation": "MONTHS_BETWEEN returns an exact integer if the day numbers match (e.g., 15th and 15th) or both are month-end dates (e.g., Jan 31 and Feb 28)."
  },
  {
    "id": 85,
    "conceptId": "2.8",
    "topic": "2. WHERE Clause",
    "question": "What happens when you execute 'SELECT * FROM employees WHERE commission_pct = NULL;'?",
    "code": "",
    "options": [
      "Returns all employees in the table",
      "Raises 'missing expression'",
      "Returns 0 rows",
      "Returns all employees with no commission"
    ],
    "answer": 2,
    "explanation": "Comparing anything to NULL with '=' yields UNKNOWN, never TRUE, so 0 rows are returned (must use IS NULL)."
  },
  {
    "id": 86,
    "conceptId": "7.1",
    "topic": "7. Conversion Functions",
    "question": "Why is relying on implicit datatype conversion in a WHERE clause (such as 'WHERE emp_id_char = 100') discouraged in Oracle?",
    "code": "",
    "options": [
      "Oracle rejects comparing character columns to numbers completely",
      "It automatically alters the underlying table column datatype",
      "It can disable indexes and break across different NLS settings",
      "Implicit conversion always rounds decimal values downward"
    ],
    "answer": 2,
    "explanation": "Implicit conversion is discouraged because it can degrade performance (disables indexes) and break across server NLS settings."
  },
  {
    "id": 87,
    "conceptId": "11.2",
    "topic": "11. Set Operators",
    "question": "What is the difference between UNION and UNION ALL?",
    "code": "",
    "options": [
      "UNION ALL works only on numeric IDs and skips text",
      "UNION requires identical column names across both queries",
      "UNION deduplicates and sorts; UNION ALL keeps all rows",
      "UNION keeps duplicates while UNION ALL removes duplicates"
    ],
    "answer": 2,
    "explanation": "UNION performs duplicate elimination (requiring a sort/distinct), whereas UNION ALL appends all rows directly and is faster."
  },
  {
    "id": 88,
    "conceptId": "13.6",
    "topic": "13. DDL & Integrity Constraints",
    "question": "How do you drop a parent table even when child tables have FOREIGN KEY constraints pointing to it?",
    "code": "",
    "options": [
      "DELETE TABLE parent_tbl CASCADE;",
      "DROP TABLE parent_tbl CASCADE CONSTRAINTS;",
      "TRUNCATE TABLE parent_tbl CASCADE;",
      "DROP TABLE parent_tbl FORCE;"
    ],
    "answer": 1,
    "explanation": "DROP TABLE ... CASCADE CONSTRAINTS drops all referential integrity constraints pointing to that table so the drop succeeds."
  },
  {
    "id": 89,
    "conceptId": "12.3",
    "topic": "12. DML & Transactions",
    "question": "What happens to uncommitted earlier DML changes in your session when you run 'TRUNCATE TABLE staging;'?",
    "code": "",
    "options": [
      "Automatically rolls back earlier uncommitted DML",
      "Leaves earlier uncommitted DML changes open",
      "Implicitly commits both before and after TRUNCATE",
      "Raises 'resource busy' if uncommitted rows exist"
    ],
    "answer": 2,
    "explanation": "Every DDL statement (CREATE, ALTER, DROP, TRUNCATE) triggers an implicit COMMIT in Oracle."
  },
  {
    "id": 90,
    "conceptId": "14.1",
    "topic": "14. Views & Other Database Objects",
    "question": "When you execute a `DELETE` or `UPDATE` against a View defined with `DISTINCT` or `GROUP BY`, what happens?",
    "code": "",
    "options": [
      "Modifies all matching rows in the base table cleanly",
      "Raises 'data manipulation operation not legal on this view'",
      "Updates only the first matching row in the underlying table",
      "Raises 'cannot perform a DML operation on a read-only view'"
    ],
    "answer": 1,
    "explanation": "DML is forbidden on complex views containing group functions, GROUP BY, or DISTINCT ('data manipulation operation not legal on this view')."
  },
  {
    "id": 91,
    "conceptId": "12.4",
    "topic": "12. DML & Transactions",
    "question": "In an Oracle MERGE statement, what happens if you try to update a column that is referenced in the ON (...) join condition?",
    "code": "MERGE INTO emp_tgt t\nUSING emp_src s ON (t.emp_id = s.emp_id)\nWHEN MATCHED THEN UPDATE SET t.emp_id = s.emp_id + 1;",
    "options": [
      "Raises 'Columns referenced in the ON Clause cannot be updated'",
      "Updates t.emp_id cleanly across all matched target rows",
      "Deletes the matched row and inserts a new row instead",
      "Silently skips matched rows without changing t.emp_id"
    ],
    "answer": 0,
    "explanation": "Oracle strictly forbids updating any column listed inside the MERGE ON (...) condition ('Columns referenced in the ON Clause cannot be updated')."
  },
  {
    "id": 92,
    "conceptId": "14.4",
    "topic": "14. Views & Other Database Objects",
    "question": "Which index type is best suited for a low-cardinality column (e.g., gender or boolean status) in a Data Warehouse / read-heavy environment, and why is it avoided in high-concurrency OLTP?",
    "code": "",
    "options": [
      "Bitmap Index; ideal for DW, but locks whole segments during OLTP writes",
      "B-Tree Index; designed specifically for low-cardinality DW tables",
      "Bitmap Index; used mainly in OLTP tables for high-cardinality keys",
      "B-Tree Index; handles high concurrency cleanly without segment locks"
    ],
    "answer": 0,
    "explanation": "Bitmap indexes excel on low-cardinality DSS/DW columns, but a single DML update locks an entire bitmap chunk of rows, hurting concurrent OLTP writes."
  },
  {
    "id": 93,
    "conceptId": "15.3",
    "topic": "15. Advanced SQL",
    "question": "Which function lets you inspect a column's value from the NEXT row (looking forward in the ordered window) without a self-join?",
    "code": "",
    "options": [
      "LEAD()",
      "FIRST_VALUE()",
      "NEXT_DAY()",
      "LAG()"
    ],
    "answer": 0,
    "explanation": "LEAD(expr, offset, default) looks forward by offset rows (default 1), while LAG looks backward."
  },
  {
    "id": 94,
    "conceptId": "7.9",
    "topic": "7. Conversion Functions",
    "question": "Which comparison CANNOT be written directly inside DECODE without wrapping in SIGN() or CASE?",
    "code": "",
    "options": [
      "job_id = NULL",
      "dept_id = 10",
      "status = 'A'",
      "salary > 5000"
    ],
    "answer": 3,
    "explanation": "DECODE only supports exact equality checks (=), not range comparisons like >, <, or BETWEEN."
  },
  {
    "id": 95,
    "conceptId": "13.2",
    "topic": "13. DDL & Integrity Constraints",
    "question": "Which two constraints automatically create an underlying unique index in Oracle when defined on a table?",
    "code": "",
    "options": [
      "FOREIGN KEY and NOT NULL",
      "CHECK and NOT NULL",
      "PRIMARY KEY and UNIQUE",
      "CHECK and FOREIGN KEY"
    ],
    "answer": 2,
    "explanation": "Oracle automatically creates a unique index behind the scenes for both PRIMARY KEY and UNIQUE constraints (DDL Notes Section 2)."
  },
  {
    "id": 96,
    "conceptId": "2.4",
    "topic": "2. WHERE Clause",
    "question": "Without parentheses, how does Oracle evaluate `WHERE job = 'CLERK' OR job = 'ANALYST' AND salary > 3000`?",
    "code": "",
    "options": [
      "Evaluates left-to-right strictly in written order without operator priority",
      "Raises an ambiguous boolean predicate error until parentheses are added",
      "Groups OR first: (job = 'CLERK' OR job = 'ANALYST') AND salary > 3000",
      "Evaluates AND before OR: job = 'CLERK' OR (job = 'ANALYST' AND salary > 3000)"
    ],
    "answer": 3,
    "explanation": "AND has higher precedence than OR by default, so Oracle evaluates it as job = 'CLERK' OR (job = 'ANALYST' AND salary > 3000)."
  },
  {
    "id": 97,
    "conceptId": "11.2",
    "topic": "11. Set Operators",
    "question": "Table A has rows {1, 2, 2} and Table B has rows {2, 3}. How many rows does 'SELECT id FROM A UNION SELECT id FROM B;' return?",
    "code": "",
    "options": [
      "5",
      "1",
      "4",
      "3"
    ],
    "answer": 3,
    "explanation": "UNION removes duplicates across both sets, returning {1, 2, 3} -> 3 rows."
  },
  {
    "id": 98,
    "conceptId": "6.1",
    "topic": "6. Date Functions",
    "question": "In Oracle, what does adding 'SYSDATE + 7' return?",
    "code": "",
    "options": [
      "Adds 7 calendar days to the current date",
      "Adds 7 business days excluding weekends",
      "Adds 7 hours to the current timestamp",
      "Raises 'inconsistent datatypes'"
    ],
    "answer": 0,
    "explanation": "Oracle DATE arithmetic uses days as the base unit: +7 adds 7 full days while preserving the time component."
  },
  {
    "id": 99,
    "conceptId": "5.1",
    "topic": "5. Numeric Functions",
    "question": "What does 'SELECT ROUND(45.926) FROM DUAL;' return when the second argument is omitted?",
    "code": "",
    "options": [
      "46",
      "45",
      "50",
      "45.9"
    ],
    "answer": 0,
    "explanation": "The second argument defaults to 0 (nearest whole integer), rounding 45.926 to 46."
  },
  {
    "id": 100,
    "conceptId": "9.9",
    "topic": "9. Joins",
    "question": "Which restriction applies to Oracle's legacy (+) outer join operator?",
    "code": "",
    "options": [
      "Cannot be used alongside an AND condition in WHERE",
      "Cannot join columns that store NUMBER datatypes",
      "Cannot be combined with an ORDER BY clause",
      "Cannot be combined with OR or IN in a join condition"
    ],
    "answer": 3,
    "explanation": "Oracle prohibits combining (+) with IN or OR ('outer join operator (+) not allowed in operand of OR or IN')."
  },
  {
    "id": 101,
    "conceptId": "1.7",
    "topic": "1. SELECT Statement",
    "question": "What is the result of executing this query?",
    "code": "SELECT first_name, DISTINCT department_id FROM employees;",
    "options": [
      "Returns only the first employee per department",
      "Returns unique department_id per first_name",
      "Raises 'missing expression'",
      "Sorts the query output by department_id"
    ],
    "answer": 2,
    "explanation": "DISTINCT must appear immediately after SELECT; placing it mid-list causes 'missing expression'."
  },
  {
    "id": 102,
    "conceptId": "4.2",
    "topic": "4. Character Functions",
    "question": "What does `SELECT LENGTH(NULL) FROM DUAL;` return in Oracle?",
    "code": "",
    "options": [
      "NULL",
      "1",
      "Raises 'invalid number'",
      "0"
    ],
    "answer": 0,
    "explanation": "LENGTH(NULL) evaluates to NULL in Oracle, not 0."
  },
  {
    "id": 103,
    "conceptId": "10.4",
    "topic": "10. Subqueries",
    "question": "If a subquery returns values (2000, 4000, 6000), what does 'WHERE salary < ALL (subquery)' require?",
    "code": "",
    "options": [
      "salary < 2000",
      "salary <= 6000",
      "salary < 4000",
      "salary < 6000"
    ],
    "answer": 0,
    "explanation": "< ALL means less than every single value in the list, which is equivalent to less than the minimum (< 2000)."
  },
  {
    "id": 104,
    "conceptId": "8.2",
    "topic": "8. Group Functions & Aggregation",
    "question": "If a table has 10 rows and 3 of them have `NULL` in `rating`, what do `COUNT(*)` and `COUNT(rating)` return?",
    "code": "",
    "options": [
      "7 and 3",
      "7 and 7",
      "10 and 7",
      "10 and 10"
    ],
    "answer": 2,
    "explanation": "COUNT(*) counts every row (10), whereas COUNT(col) ignores NULL values and counts only populated rows (7)."
  },
  {
    "id": 105,
    "conceptId": "1.4",
    "topic": "1. SELECT Statement",
    "question": "What happens when you execute this query?",
    "code": "SELECT NVL(commission_pct, 'None') FROM employees;",
    "options": [
      "Raises 'invalid number'",
      "Returns 'None' where commission_pct is NULL",
      "Returns 0 for NULL rows",
      "Converts numeric commission_pct to text automatically"
    ],
    "answer": 0,
    "explanation": "Both arguments to NVL() must have compatible datatypes. Since commission_pct is NUMBER, 'None' raises 'invalid number'."
  },
  {
    "id": 106,
    "conceptId": "2.7",
    "topic": "2. WHERE Clause",
    "question": "Which string matches the pattern 'WHERE code LIKE ''A\\_B%'' ESCAPE ''\\'''?",
    "code": "",
    "options": [
      "A\\B99",
      "AXB123",
      "A_B99",
      "AB99"
    ],
    "answer": 2,
    "explanation": "ESCAPE '\\' treats '_' as a literal underscore rather than a single-character wildcard, matching 'A_B99'."
  },
  {
    "id": 107,
    "conceptId": "10.1",
    "topic": "10. Subqueries",
    "question": "Which operators are valid when comparing a column against a single-row subquery?",
    "code": "",
    "options": [
      "IN, ANY, ALL",
      "EXISTS, NOT EXISTS",
      "BETWEEN ... AND only",
      "=, >, >=, <, <=, <>"
    ],
    "answer": 3,
    "explanation": "Single-row subqueries return at most 1 value and pair with standard single-row relational operators (=, >, >=, <, <=, <>)."
  },
  {
    "id": 108,
    "conceptId": "4.3",
    "topic": "4. Character Functions",
    "question": "What is the output of 'SELECT SUBSTR(''StageGate'', -4, 2) FROM DUAL;'?",
    "code": "",
    "options": [
      "te",
      "Ga",
      "at",
      "St"
    ],
    "answer": 1,
    "explanation": "Negative start -4 counts 4 characters from the right ('G'), and length 2 returns 'Ga'."
  },
  {
    "id": 109,
    "conceptId": "11.1",
    "topic": "11. Set Operators",
    "question": "What happens when you run a UNION between a query selecting 2 columns and a query selecting 3 columns?",
    "code": "",
    "options": [
      "Raises 'query block has incorrect number of result columns'",
      "Missing column defaults automatically to NULL",
      "Raises 'expression must have same datatype as corresponding expression'",
      "Truncates the 3rd column from Query 2"
    ],
    "answer": 0,
    "explanation": "All queries in a compound set operation must select the exact same number of columns ('query block has incorrect number of result columns')."
  },
  {
    "id": 110,
    "conceptId": "7.8",
    "topic": "7. Conversion Functions",
    "question": "What does a CASE expression return when NO WHEN condition matches and the ELSE clause is omitted?",
    "code": "",
    "options": [
      "Returns the input expression unchanged",
      "Returns 0",
      "Raises an error",
      "Returns NULL"
    ],
    "answer": 3,
    "explanation": "In SQL, a CASE expression with no matching WHEN and no ELSE returns NULL."
  },
  {
    "id": 111,
    "conceptId": "12.3",
    "topic": "12. DML & Transactions",
    "question": "Which statement accurately compares DELETE and TRUNCATE in Oracle?",
    "code": "",
    "options": [
      "DELETE issues an implicit COMMIT while TRUNCATE keeps locks open",
      "Both DELETE and TRUNCATE reset the High Water Mark (HWM)",
      "DELETE is DML (WHERE/ROLLBACK); TRUNCATE is DDL (auto-commits/resets HWM)",
      "TRUNCATE is DML and can be rolled back; DELETE is DDL"
    ],
    "answer": 2,
    "explanation": "DELETE is DML (logs undo, supports WHERE, fires triggers, allows ROLLBACK). TRUNCATE is DDL (auto-commits, resets HWM, bypasses DML triggers)."
  },
  {
    "id": 112,
    "conceptId": "6.4",
    "topic": "6. Date Functions",
    "question": "What does `LAST_DAY(SYSDATE) - SYSDATE` compute in Oracle SQL?",
    "code": "",
    "options": [
      "Total number of days contained in the previous month",
      "Total elapsed days since January 1st of the current year",
      "Number of remaining days left in the current month",
      "Raises 'invalid number' because dates cannot be subtracted"
    ],
    "answer": 2,
    "explanation": "LAST_DAY(SYSDATE) returns the last day of the month, so subtracting SYSDATE gives remaining days in the current month."
  },
  {
    "id": 113,
    "conceptId": "8.5",
    "topic": "8. Group Functions & Aggregation",
    "question": "In a query containing WHERE, GROUP BY, HAVING, and ORDER BY, in what logical sequence are they evaluated?",
    "code": "",
    "options": [
      "HAVING -> WHERE -> GROUP BY -> ORDER BY",
      "WHERE -> HAVING -> GROUP BY -> ORDER BY",
      "GROUP BY -> WHERE -> HAVING -> ORDER BY",
      "WHERE -> GROUP BY -> HAVING -> ORDER BY"
    ],
    "answer": 3,
    "explanation": "Oracle filters rows with WHERE first, groups with GROUP BY, filters groups with HAVING, and sorts last with ORDER BY."
  },
  {
    "id": 114,
    "conceptId": "9.6",
    "topic": "9. Joins",
    "question": "Which operator pattern defines a Non-Equijoin (e.g., matching employee salary against job_grades lowest_sal and highest_sal)?",
    "code": "",
    "options": [
      "JOIN job_grades j ON (e.grade_id = j.grade_id)",
      "NATURAL JOIN job_grades (auto-matches same names)",
      "JOIN job_grades j USING (salary, department_id)",
      "JOIN job_grades j ON e.salary BETWEEN j.low AND j.high"
    ],
    "answer": 3,
    "explanation": "A non-equijoin joins rows using range or inequality conditions such as BETWEEN, <, >, <=, >= instead of '='."
  },
  {
    "id": 115,
    "conceptId": "14.3",
    "topic": "14. Views & Other Database Objects",
    "question": "Which statement is true about gaps in Oracle Sequence numbers?",
    "code": "",
    "options": [
      "Rollback, restart/cache loss, or multi-table reuse create gaps",
      "Sequences guarantee strictly gap-free consecutive numbers",
      "NOCACHE prevents any sequence gaps even after ROLLBACK",
      "Setting CYCLE guarantees consecutive numbers with no gaps"
    ],
    "answer": 0,
    "explanation": "Sequences do NOT roll back when a transaction rolls back, and cached numbers are lost on instance shutdown/shared pool aging, causing gaps."
  },
  {
    "id": 116,
    "conceptId": "5.4",
    "topic": "5. Numeric Functions",
    "question": "What does 'SELECT FLOOR(-4.2) FROM DUAL;' return?",
    "code": "",
    "options": [
      "-5",
      "4",
      "-4",
      "-4.2"
    ],
    "answer": 0,
    "explanation": "FLOOR returns the largest integer less than or equal to the value: -5 <= -4.2, so FLOOR(-4.2) = -5."
  },
  {
    "id": 117,
    "conceptId": "15.3",
    "topic": "15. Advanced SQL",
    "question": "In 'SELECT hire_date, LAG(hire_date, 1) OVER (ORDER BY hire_date) FROM employees;', what does LAG return for the very first row?",
    "code": "",
    "options": [
      "The last row's hire_date",
      "NULL (or default if given)",
      "0",
      "Raises 'invalid number'"
    ],
    "answer": 1,
    "explanation": "When there is no preceding row, LAG returns NULL by default (or the 3rd argument if specified, e.g. LAG(sal, 1, 0))."
  },
  {
    "id": 118,
    "conceptId": "13.3",
    "topic": "13. DDL & Integrity Constraints",
    "question": "Which expression is ALSO prohibited inside a CHECK constraint in Oracle?",
    "code": "",
    "options": [
      "commission IS NULL OR commission >= 0",
      "Subqueries or pseudocolumns (ROWNUM/NEXTVAL)",
      "status IN ('ACTIVE', 'INACTIVE', 'PENDING')",
      "salary > 0 AND salary <= 100000"
    ],
    "answer": 1,
    "explanation": "CHECK constraints cannot use subqueries ('subquery not allowed here'), dynamic functions, or pseudocolumns (ROWNUM, ROWID, CURRVAL, NEXTVAL)."
  },
  {
    "id": 119,
    "conceptId": "1.4",
    "topic": "1. SELECT Statement",
    "question": "For an employee with salary = 4000 and commission_pct = NULL, what does this return?",
    "code": "SELECT salary * (1 + NVL(commission_pct, 0)) FROM employees;",
    "options": [
      "0",
      "4000",
      "NULL",
      "1"
    ],
    "answer": 1,
    "explanation": "NVL(NULL, 0) returns 0, so the expression evaluates as 4000 * (1 + 0) = 4000."
  },
  {
    "id": 120,
    "conceptId": "10.6",
    "topic": "10. Subqueries",
    "question": "How does a non-pairwise multi-column check ('WHERE dept_id IN (...) AND salary IN (...)') differ from a pairwise check?",
    "code": "",
    "options": [
      "Both queries always return identical row sets",
      "Non-pairwise checks columns independently and can match wrong groups",
      "Pairwise skips NULL values while non-pairwise keeps them",
      "Oracle rejects non-pairwise subquery lists in WHERE"
    ],
    "answer": 1,
    "explanation": "Independent IN clauses can match dept_id from one group and salary from a completely different group."
  },
  {
    "id": 121,
    "conceptId": "7.7",
    "topic": "7. Conversion Functions",
    "question": "What does 'SELECT NULLIF(10, 10), NULLIF(10, 20) FROM DUAL;' return?",
    "code": "",
    "options": [
      "10 and 20",
      "NULL and NULL",
      "0 and 10",
      "NULL and 10"
    ],
    "answer": 3,
    "explanation": "NULLIF(a, b) returns NULL if a = b, otherwise it returns the first argument (a)."
  },
  {
    "id": 122,
    "conceptId": "14.1",
    "topic": "14. Views & Other Database Objects",
    "question": "When is a View considered a 'Complex View' where DML (INSERT/UPDATE/DELETE) is generally disallowed?",
    "code": "",
    "options": [
      "Whenever it assigns column aliases in SELECT",
      "When it selects a subset of columns from 1 table",
      "Whenever it includes any WHERE filter condition",
      "When it contains group functions, GROUP BY, or DISTINCT"
    ],
    "answer": 3,
    "explanation": "Views containing group functions, GROUP BY, or DISTINCT forbid DML ('data manipulation operation not legal on this view')."
  },
  {
    "id": 123,
    "conceptId": "13.2",
    "topic": "13. DDL & Integrity Constraints",
    "question": "In Oracle, if a column has a UNIQUE constraint (without NOT NULL), how many NULL values can be inserted into that column?",
    "code": "",
    "options": [
      "Raises 'unique constraint violated' on second NULL",
      "Multiple NULLs are allowed",
      "At most 1 NULL row",
      "0 (NULLs are forbidden)"
    ],
    "answer": 1,
    "explanation": "In Oracle, two NULLs are not considered equal, so a single-column UNIQUE constraint permits multiple NULL rows."
  },
  {
    "id": 124,
    "conceptId": "4.4",
    "topic": "4. Character Functions",
    "question": "What does INSTR return when the searched substring does not exist in the source string?",
    "code": "",
    "options": [
      "-1",
      "FALSE",
      "NULL",
      "0"
    ],
    "answer": 3,
    "explanation": "INSTR returns 0 when the substring is not found (and NULL only if an input argument is NULL)."
  },
  {
    "id": 125,
    "conceptId": "6.4",
    "topic": "6. Date Functions",
    "question": "What does `SELECT LAST_DAY('10-FEB-2024') FROM DUAL;` return?",
    "code": "",
    "options": [
      "30-FEB-2024",
      "28-FEB-2024",
      "29-FEB-2024",
      "01-MAR-2024"
    ],
    "answer": 2,
    "explanation": "2024 is a leap year, and LAST_DAY handles leap years automatically, returning 29-FEB-2024."
  },
  {
    "id": 126,
    "conceptId": "8.2",
    "topic": "8. Group Functions & Aggregation",
    "question": "A table has 5 rows with commission values: 100, 200, NULL, 300, NULL. What does 'SELECT COUNT(*), COUNT(commission), AVG(commission) FROM t;' return?",
    "code": "",
    "options": [
      "5, 3, 120",
      "5, 5, 120",
      "5, 3, 200",
      "3, 3, 200"
    ],
    "answer": 2,
    "explanation": "COUNT(*) counts all 5 rows; COUNT(col) and AVG(col) ignore NULLs, evaluating (100+200+300)/3 = 200."
  },
  {
    "id": 127,
    "conceptId": "12.6",
    "topic": "12. DML & Transactions",
    "question": "What does 'SELECT * FROM employees WHERE department_id = 90 FOR UPDATE NOWAIT;' do if another user already holds an uncommitted lock on one of those rows?",
    "code": "",
    "options": [
      "Forces an automatic rollback on the other session",
      "Fails immediately with 'resource busy and acquire with NOWAIT specified'",
      "Waits indefinitely until the other session commits",
      "Skips locked rows and locks remaining rows"
    ],
    "answer": 1,
    "explanation": "NOWAIT tells Oracle not to wait for conflicting row locks and immediately raise 'resource busy and acquire with NOWAIT specified or timeout expired'."
  },
  {
    "id": 128,
    "conceptId": "9.5",
    "topic": "9. Joins",
    "question": "What is strictly required when writing a Self Join on the employees table (matching employee.manager_id to manager.employee_id)?",
    "code": "",
    "options": [
      "Joining with NATURAL JOIN instead of ON",
      "Combining both queries using UNION ALL",
      "Using two distinct aliases for the same table",
      "Creating an intermediate view before joining"
    ],
    "answer": 2,
    "explanation": "A self join requires two different aliases for the same table (e.g., employees w JOIN employees m ON w.manager_id = m.employee_id)."
  },
  {
    "id": 129,
    "conceptId": "2.5",
    "topic": "2. WHERE Clause",
    "question": "What does 'WHERE salary BETWEEN 10000 AND 5000' return in Oracle?",
    "code": "",
    "options": [
      "Raises 'missing expression'",
      "Rows between 5000 and 10000",
      "Rows outside 5000 to 10000",
      "0 rows"
    ],
    "answer": 3,
    "explanation": "BETWEEN requires the lower bound first (salary >= 10000 AND salary <= 5000), which is impossible, returning 0 rows."
  },
  {
    "id": 130,
    "conceptId": "1.6",
    "topic": "1. SELECT Statement",
    "question": "Which statement accurately describes the Oracle DUAL table?",
    "code": "",
    "options": [
      "Exists as a temporary table created automatically per user",
      "Acts as Oracle's built-in 1-row, 1-column (DUMMY) table",
      "Contains one row for every user connected to the instance",
      "Stores database runtime error logs for the active session"
    ],
    "answer": 1,
    "explanation": "DUAL is Oracle's built-in pseudo-table with 1 row and 1 column (DUMMY), used for evaluating expressions without a user table."
  },
  {
    "id": 131,
    "conceptId": "2.7",
    "topic": "2. WHERE Clause",
    "question": "What does the wildcard pattern 'WHERE name LIKE ''_a%''' match?",
    "code": "",
    "options": [
      "Any name starting with 'a'",
      "Any name whose second character is lowercase 'a'",
      "Any two-letter name ending in 'a'",
      "Any name containing 'a' anywhere"
    ],
    "answer": 1,
    "explanation": "'_' matches exactly 1 character, followed by literal 'a', followed by 0 or more characters ('%')."
  },
  {
    "id": 132,
    "conceptId": "10.3",
    "topic": "10. Subqueries",
    "question": "Which operator tests whether an outer column equals ANY value in a multi-row subquery list without raising `'single-row subquery returns more than one row'`?",
    "code": "",
    "options": [
      "=",
      "IN",
      "<>",
      ">"
    ],
    "answer": 1,
    "explanation": "IN matches against any number of rows returned by the subquery."
  },
  {
    "id": 133,
    "conceptId": "6.2",
    "topic": "6. Date Functions",
    "question": "What does 'SELECT MONTHS_BETWEEN(''01-JAN-26'', ''01-APR-26'') FROM DUAL;' return?",
    "code": "",
    "options": [
      "90",
      "-3",
      "Raises 'invalid number'",
      "3"
    ],
    "answer": 1,
    "explanation": "MONTHS_BETWEEN(date1, date2) computes date1 - date2; when date1 is earlier than date2, the result is negative (-3)."
  },
  {
    "id": 134,
    "conceptId": "8.3",
    "topic": "8. Group Functions & Aggregation",
    "question": "Given values (10, 10, 40), what does 'SELECT AVG(DISTINCT val) FROM t;' return?",
    "code": "",
    "options": [
      "15",
      "25",
      "30",
      "20"
    ],
    "answer": 1,
    "explanation": "AVG(DISTINCT val) averages only the distinct values 10 and 40: (10 + 40) / 2 = 25."
  },
  {
    "id": 135,
    "conceptId": "12.1",
    "topic": "12. DML & Transactions",
    "question": "What happens if you omit a column from an INSERT column list (e.g., INSERT INTO dept (dept_id, dname) VALUES (50, 'IT');)?",
    "code": "",
    "options": [
      "Assigns NULL (or the column's DEFAULT value if defined)",
      "Raises 'not enough values'",
      "Fills missing columns with 0 or single blank space",
      "Prompts the user interactively for missing values"
    ],
    "answer": 0,
    "explanation": "When omitted from an explicit INSERT column list, columns automatically receive their DEFAULT value or NULL."
  },
  {
    "id": 136,
    "conceptId": "9.4",
    "topic": "9. Joins",
    "question": "What happens when you select an unqualified column name (department_id) that exists in both tables of a 'JOIN ... ON' query?",
    "code": "SELECT last_name, department_id\nFROM employees e\nJOIN departments d ON e.department_id = d.department_id;",
    "options": [
      "Returns NULL for department_id",
      "Raises 'column ambiguously defined'",
      "Raises 'column part of USING clause cannot have qualifier'",
      "Oracle selects e.department_id automatically"
    ],
    "answer": 1,
    "explanation": "With JOIN ... ON, shared column names must be qualified with a table alias (e.g., e.department_id) or Oracle raises 'column ambiguously defined'."
  },
  {
    "id": 137,
    "conceptId": "14.4",
    "topic": "14. Views & Other Database Objects",
    "question": "Why does 'WHERE UPPER(last_name) = ''KING''' fail to use a normal B-Tree index on last_name?",
    "code": "",
    "options": [
      "Standard B-Tree indexes can only optimize LIKE patterns ending in %",
      "Standard B-Tree indexes in Oracle do not support VARCHAR2 columns",
      "Calling UPPER() forces Oracle to convert the query into a CROSS JOIN",
      "Functions on indexed columns disable B-Tree indexes unless a Function-Based Index exists"
    ],
    "answer": 3,
    "explanation": "Wrapping an indexed column in a function hides raw indexed values from the optimizer unless you create CREATE INDEX ... ON emp(UPPER(last_name))."
  },
  {
    "id": 138,
    "conceptId": "4.2",
    "topic": "4. Character Functions",
    "question": "What is the output of 'SELECT LENGTH(''Oracle '') FROM DUAL;' (with 2 trailing spaces)?",
    "code": "",
    "options": [
      "8",
      "7",
      "NULL",
      "6"
    ],
    "answer": 0,
    "explanation": "LENGTH counts every character including trailing spaces: 6 letters + 2 spaces = 8."
  },
  {
    "id": 139,
    "conceptId": "7.5",
    "topic": "7. Conversion Functions",
    "question": "What is the result of 'SELECT TO_NUMBER(''$1,250.50'', ''$9,999.99'') FROM DUAL;'?",
    "code": "",
    "options": [
      "1250",
      "$1,250.50",
      "1250.5",
      "Raises 'invalid number'"
    ],
    "answer": 2,
    "explanation": "Providing the matching '$9,999.99' format mask lets TO_NUMBER strip currency and grouping symbols and return numeric 1250.5."
  },
  {
    "id": 140,
    "conceptId": "13.5",
    "topic": "13. DDL & Integrity Constraints",
    "question": "When are you allowed to DECREASE a column's width using `ALTER TABLE emp MODIFY (city VARCHAR2(10));`?",
    "code": "",
    "options": [
      "Never; ALTER TABLE MODIFY can only increase column widths",
      "Only after disabling every CHECK constraint on the table",
      "Anytime; Oracle silently truncates longer strings down to 10 characters",
      "Only if the city column is entirely NULL across all rows"
    ],
    "answer": 2,
    "explanation": "You can increase column width anytime, but can decrease width or change datatype only if the column is entirely NULL across all rows."
  },
  {
    "id": 141,
    "conceptId": "9.1",
    "topic": "9. Joins",
    "question": "Table A has 5 rows and Table B has 4 rows. How many rows does 'SELECT * FROM A CROSS JOIN B;' return?",
    "code": "",
    "options": [
      "4",
      "20",
      "5",
      "9"
    ],
    "answer": 1,
    "explanation": "CROSS JOIN produces the Cartesian product: 5 * 4 = 20 rows."
  },
  {
    "id": 142,
    "conceptId": "12.2",
    "topic": "12. DML & Transactions",
    "question": "What happens when you execute this UPDATE statement?",
    "code": "UPDATE employees\nSET salary = 8000 AND department_id = 50\nWHERE employee_id = 105;",
    "options": [
      "Updates only salary",
      "Updates both salary and department_id",
      "Raises 'SQL command not properly ended'",
      "Sets salary to NULL"
    ],
    "answer": 2,
    "explanation": "Multiple columns in an UPDATE SET clause must be separated by a comma (,), never AND ('SQL command not properly ended')."
  },
  {
    "id": 143,
    "conceptId": "2.2",
    "topic": "2. WHERE Clause",
    "question": "Assuming default Oracle date format DD-MON-YY and case-sensitive data, which WHERE clause fails with an error?",
    "code": "",
    "options": [
      "WHERE hire_date = '17-JUN-03'",
      "WHERE department_id != 50",
      "WHERE last_name = 'King'",
      "WHERE hire_date = 17-JUN-03"
    ],
    "answer": 3,
    "explanation": "Character and date literals must be enclosed in single quotes. Unquoted 17-JUN-03 triggers an identifier/syntax error."
  },
  {
    "id": 144,
    "conceptId": "1.6",
    "topic": "1. SELECT Statement",
    "question": "What happens if you run 'SELECT 15 * 4;' in Oracle Database without a FROM clause?",
    "code": "",
    "options": [
      "Raises 'FROM keyword not found where expected'",
      "Evaluates the expression and returns 60",
      "Returns a single row containing NULL",
      "Evaluates the expression and returns 0"
    ],
    "answer": 0,
    "explanation": "In Oracle SQL, the FROM clause is mandatory in a SELECT statement (use FROM DUAL for expressions/literals)."
  },
  {
    "id": 145,
    "conceptId": "7.2",
    "topic": "7. Conversion Functions",
    "question": "What is the effect of prefixing a TO_CHAR date format with 'fm' (such as 'fmDD Month YYYY')?",
    "code": "",
    "options": [
      "Suppresses padded blanks and leading zeroes",
      "Rounds the date to the nearest month",
      "Formats the date in French",
      "Forces uppercase month names"
    ],
    "answer": 0,
    "explanation": "The 'fm' (Fill Mode) modifier strips leading zeroes from day/month numbers and trailing spaces from padded month/day names."
  },
  {
    "id": 146,
    "conceptId": "8.4",
    "topic": "8. Group Functions & Aggregation",
    "question": "Why does this query fail?",
    "code": "SELECT department_id, job_id, AVG(salary)\nFROM employees\nGROUP BY department_id;",
    "options": [
      "job_id in SELECT is missing from GROUP BY",
      "department_id must be wrapped inside COUNT()",
      "AVG cannot be combined with GROUP BY",
      "GROUP BY requires at least two aggregates"
    ],
    "answer": 0,
    "explanation": "Every non-aggregated column in the SELECT list must appear in GROUP BY ('not a GROUP BY expression' or 'not a single-group group function')."
  },
  {
    "id": 147,
    "conceptId": "13.4",
    "topic": "13. DDL & Integrity Constraints",
    "question": "With a standard FOREIGN KEY (no ON DELETE CASCADE or ON DELETE SET NULL), what happens if you try to DELETE a parent department row that still has child employees?",
    "code": "",
    "options": [
      "Sets child employees' department_id to 0",
      "Automatically deletes all child employee rows",
      "Child employees' department_id becomes NULL automatically",
      "Blocks deletion with 'integrity constraint violated - child record found'"
    ],
    "answer": 3,
    "explanation": "By default (no ON DELETE action), deleting a referenced parent row fails with 'integrity constraint violated - child record found'."
  },
  {
    "id": 148,
    "conceptId": "4.5",
    "topic": "4. Character Functions",
    "question": "What happens when you execute 'SELECT RPAD(''DELOITTE'', 4, ''*'') FROM DUAL;'?",
    "code": "",
    "options": [
      "DELO****",
      "Raises 'invalid number'",
      "DELO",
      "****DELO"
    ],
    "answer": 2,
    "explanation": "When the source string is already longer than target length 4, RPAD/LPAD truncates it from the right to 4 characters ('DELO')."
  },
  {
    "id": 149,
    "conceptId": "10.6",
    "topic": "10. Subqueries",
    "question": "What does a pairwise multiple-column subquery such as 'WHERE (department_id, salary) IN (SELECT department_id, MAX(salary) FROM employees GROUP BY department_id)' guarantee?",
    "code": "",
    "options": [
      "Returns strictly 1 single row across the whole table",
      "Matches (department_id, salary) together as one pair",
      "Matches salary against the max of ANY department",
      "Sorts the outer result ascending by department_id"
    ],
    "answer": 1,
    "explanation": "Pairwise comparison evaluates (department_id, salary) together as one atomic tuple, preventing cross-department false matches."
  },
  {
    "id": 150,
    "conceptId": "14.3",
    "topic": "14. Views & Other Database Objects",
    "question": "Which sequence configuration is Oracle's default if `CACHE` is not specified in `CREATE SEQUENCE`?",
    "code": "",
    "options": [
      "CACHE 10",
      "CACHE 100",
      "CACHE 20",
      "NOCACHE"
    ],
    "answer": 2,
    "explanation": "By default, Oracle Sequences pre-allocate CACHE 20 values in memory (and default to NOCYCLE)."
  },
  {
    "id": 151,
    "conceptId": "7.5",
    "topic": "7. Conversion Functions",
    "question": "What happens if you execute `SELECT TO_NUMBER('$2,500') FROM DUAL;` without providing a matching format model?",
    "code": "",
    "options": [
      "Returns NULL",
      "Raises 'invalid number'",
      "Returns 2500",
      "Returns 2.5"
    ],
    "answer": 1,
    "explanation": "If formatted text includes currency symbols, commas, or spaces without a matching format model, TO_NUMBER raises 'invalid number'."
  },
  {
    "id": 152,
    "conceptId": "12.6",
    "topic": "12. DML & Transactions",
    "question": "When are exclusive row locks acquired by 'SELECT ... FOR UPDATE' or 'UPDATE' released?",
    "code": "",
    "options": [
      "Only upon COMMIT, ROLLBACK, or session end",
      "Automatically after 5 minutes of inactivity",
      "Immediately after the cursor finishes fetching",
      "Right after the SELECT ... FOR UPDATE completes"
    ],
    "answer": 0,
    "explanation": "Row-level locks stay held for the duration of the transaction until COMMIT or ROLLBACK."
  },
  {
    "id": 153,
    "conceptId": "10.2",
    "topic": "10. Subqueries",
    "question": "What happens when you execute this query if multiple employees work in department 90?",
    "code": "SELECT last_name, salary\nFROM employees\nWHERE salary > (SELECT salary FROM employees WHERE department_id = 90);",
    "options": [
      "Compares against the first row returned",
      "Raises 'single-row subquery returns more than one row'",
      "Compares against the maximum salary in department 90",
      "Returns 0 rows cleanly"
    ],
    "answer": 1,
    "explanation": "Using '>' (a single-row operator) with a multi-row subquery raises 'single-row subquery returns more than one row'."
  },
  {
    "id": 154,
    "conceptId": "1.7",
    "topic": "1. SELECT Statement",
    "question": "If table T has rows (10, 'A'), (10, 'A'), (10, 'B'), (20, 'A'), how many rows does 'SELECT DISTINCT col1, col2 FROM T;' return?",
    "code": "",
    "options": [
      "1",
      "4",
      "2",
      "3"
    ],
    "answer": 3,
    "explanation": "DISTINCT applies to the entire combination (col1, col2). The unique pairs are (10,'A'), (10,'B'), and (20,'A') -> 3 rows."
  },
  {
    "id": 155,
    "conceptId": "4.3",
    "topic": "4. Character Functions",
    "question": "What does 'SELECT SUBSTR(''StageGate'', 6, 4) FROM DUAL;' return?",
    "code": "",
    "options": [
      "Stage",
      "Gate",
      "ate",
      "eGat"
    ],
    "answer": 1,
    "explanation": "Oracle SUBSTR is 1-based: position 6 is 'G', and extracting 4 characters gives 'Gate'."
  },
  {
    "id": 156,
    "conceptId": "2.6",
    "topic": "2. WHERE Clause",
    "question": "If a table has departments `10, 20, 30, 40`, how many rows does `WHERE department_id NOT IN (10, 20, NULL)` return?",
    "code": "",
    "options": [
      "Only department 30",
      "All 4 departments",
      "Departments 30 and 40",
      "0 rows"
    ],
    "answer": 0,
    "explanation": "When a literal NULL is included in a NOT IN list, the entire condition evaluates to UNKNOWN and returns 0 rows."
  },
  {
    "id": 157,
    "conceptId": "8.2",
    "topic": "8. Group Functions & Aggregation",
    "question": "How does 'AVG(NVL(commission, 0))' differ from 'AVG(commission)' on a column containing NULLs?",
    "code": "",
    "options": [
      "Both expressions always return the exact same value",
      "AVG(NVL(col, 0)) ignores both NULL and 0 values",
      "AVG(NVL(col, 0)) includes NULL rows as 0 in the average",
      "AVG(NVL(col, 0)) raises 'not a single-group group function'"
    ],
    "answer": 2,
    "explanation": "NVL replaces NULL with 0 before AVG runs, so those rows are counted in the average."
  },
  {
    "id": 158,
    "conceptId": "13.5",
    "topic": "13. DDL & Integrity Constraints",
    "question": "How do you add a NOT NULL constraint to an existing column 'email' in table 'employees'?",
    "code": "",
    "options": [
      "UPDATE TABLE employees ADD CONSTRAINT nn_email NOT NULL(email);",
      "ALTER TABLE employees SET email NOT NULL;",
      "ALTER TABLE employees MODIFY email NOT NULL;",
      "ALTER TABLE employees ADD NOT NULL (email);"
    ],
    "answer": 2,
    "explanation": "Adding or removing NOT NULL on an existing column uses ALTER TABLE ... MODIFY col_name [NOT] NULL."
  },
  {
    "id": 159,
    "conceptId": "9.9",
    "topic": "9. Joins",
    "question": "What happens if you place (+) on BOTH sides: 'WHERE a.id(+) = b.id(+)'?",
    "code": "",
    "options": [
      "Performs a Cartesian CROSS JOIN across tables",
      "Automatically executes a FULL OUTER JOIN",
      "Raises 'a predicate may reference only one outer-joined table'",
      "Silently ignores both (+) operators as an inner join"
    ],
    "answer": 2,
    "explanation": "Oracle's (+) operator cannot be placed on both sides ('a predicate may reference only one outer-joined table'); use FULL OUTER JOIN instead."
  },
  {
    "id": 160,
    "conceptId": "13.5",
    "topic": "13. DDL & Integrity Constraints",
    "question": "What does 'ALTER TABLE departments DROP PRIMARY KEY CASCADE;' do?",
    "code": "",
    "options": [
      "Drops departments table and dependent views",
      "Drops PK and all referencing child FK constraints",
      "Deletes all rows in departments and child tables",
      "Disables the primary key constraint temporarily"
    ],
    "answer": 1,
    "explanation": "Without CASCADE, dropping a referenced PK fails ('this unique/primary key is referenced by some foreign keys'); CASCADE drops dependent child FKs too."
  },
  {
    "id": 161,
    "conceptId": "2.4",
    "topic": "2. WHERE Clause",
    "question": "Which rows are returned by the following query?",
    "code": "SELECT last_name, job_id, salary\nFROM employees\nWHERE job_id = 'SA_REP'\nOR job_id = 'AD_PRES' AND salary > 15000;",
    "options": [
      "Raises 'SQL command not properly ended'",
      "Only AD_PRES employees earning over 15000",
      "All SA_REP employees, plus AD_PRES earning over 15000",
      "SA_REP or AD_PRES employees earning over 15000"
    ],
    "answer": 2,
    "explanation": "AND has higher precedence than OR, so Oracle evaluates it as: job_id = 'SA_REP' OR (job_id = 'AD_PRES' AND salary > 15000)."
  },
  {
    "id": 162,
    "conceptId": "4.5",
    "topic": "4. Character Functions",
    "question": "What is the output of 'SELECT LPAD(''42'', 5, ''0'') FROM DUAL;'?",
    "code": "",
    "options": [
      "42",
      "00042",
      "00420",
      "42000"
    ],
    "answer": 1,
    "explanation": "LPAD pads on the left up to total length 5 using '0', producing '00042'."
  },
  {
    "id": 163,
    "conceptId": "10.7",
    "topic": "10. Subqueries",
    "question": "What distinguishes a Correlated Subquery from a standard non-correlated subquery?",
    "code": "",
    "options": [
      "The subquery cannot be combined with EXISTS or NOT EXISTS operators",
      "The subquery can appear only inside a HAVING clause after grouping finishes",
      "The inner query references an outer table column and executes once per outer row",
      "The inner query uses GROUP BY on all columns selected by the outer table"
    ],
    "answer": 2,
    "explanation": "A correlated subquery depends on a column from the outer query, evaluating repeatedly for outer rows."
  },
  {
    "id": 164,
    "conceptId": "9.8",
    "topic": "9. Joins",
    "question": "What is the difference between 'A RIGHT OUTER JOIN B' and 'B LEFT OUTER JOIN A'?",
    "code": "",
    "options": [
      "They are logically equivalent (both preserve all rows from B)",
      "RIGHT OUTER JOIN is not supported in Oracle",
      "RIGHT OUTER JOIN preserves A; LEFT preserves B",
      "RIGHT OUTER JOIN sorts rows descending"
    ],
    "answer": 0,
    "explanation": "A RIGHT OUTER JOIN B preserves all rows from B, which is identical to B LEFT OUTER JOIN A."
  },
  {
    "id": 165,
    "conceptId": "7.3",
    "topic": "7. Conversion Functions",
    "question": "What is the output of 'SELECT TO_CHAR(12345, ''9,999'') FROM DUAL;'?",
    "code": "",
    "options": [
      "Raises 'invalid number'",
      "#####",
      "2,345",
      "12,345"
    ],
    "answer": 1,
    "explanation": "When the number exceeds the width of the format mask (5 digits vs 4 nines), Oracle displays '#' characters instead of truncating digits."
  },
  {
    "id": 166,
    "conceptId": "12.1",
    "topic": "12. DML & Transactions",
    "question": "What error occurs if a table has 4 columns and you execute 'INSERT INTO emp VALUES (101, ''King'', 5000);' without specifying a column list?",
    "code": "",
    "options": [
      "Copies column 3's value into column 4",
      "Assigns NULL cleanly to column 4",
      "Raises 'not enough values'",
      "Raises 'too many values'"
    ],
    "answer": 2,
    "explanation": "When the column list is omitted, VALUES must supply a value for every single column in exact table order ('not enough values')."
  },
  {
    "id": 167,
    "conceptId": "1.5",
    "topic": "1. SELECT Statement",
    "question": "What is the output of the following concatenation query?",
    "code": "SELECT 'Emp: ' || NULL || 'King' AS label FROM DUAL;",
    "options": [
      "NULL",
      "Raises 'invalid number'",
      "Emp: NULLKing",
      "Emp: King"
    ],
    "answer": 3,
    "explanation": "Unlike arithmetic, the || concatenation operator treats NULL as an empty string, yielding 'Emp: King'."
  },
  {
    "id": 168,
    "conceptId": "13.3",
    "topic": "13. DDL & Integrity Constraints",
    "question": "Why does 'ALTER TABLE emp ADD CONSTRAINT chk_dt CHECK (hire_date <= SYSDATE);' fail?",
    "code": "",
    "options": [
      "ALTER TABLE cannot add new CHECK constraints",
      "CHECK constraints only support numeric columns",
      "CHECK constraints cannot use <= on DATE columns",
      "SYSDATE is forbidden inside CHECK constraints"
    ],
    "answer": 3,
    "explanation": "CHECK constraints prohibit non-deterministic functions like SYSDATE, USER, or USERENV ('date or system variable wrongly specified in CHECK constraint')."
  },
  {
    "id": 169,
    "conceptId": "7.4",
    "topic": "7. Conversion Functions",
    "question": "Assuming the current year is 2026, how does 'YY' resolve 'TO_DATE(''15-JAN-85'', ''DD-MON-YY'')'?",
    "code": "",
    "options": [
      "1985",
      "2085",
      "1926",
      "Raises 'invalid number'"
    ],
    "answer": 1,
    "explanation": "The 'YY' format always uses the current century (20xx), resolving '85' to 2085."
  },
  {
    "id": 170,
    "conceptId": "9.2",
    "topic": "9. Joins",
    "question": "What happens when you execute 'SELECT e.last_name, d.department_name FROM employees e NATURAL JOIN departments d WHERE d.department_id = 90;'?",
    "code": "",
    "options": [
      "Raises 'column used in NATURAL join cannot have qualifier'",
      "Returns matching employees strictly in department 90",
      "Performs an unfiltered CROSS JOIN across both tables",
      "Raises 'column ambiguously defined' on department_id"
    ],
    "answer": 0,
    "explanation": "In a NATURAL JOIN, columns shared by both tables cannot be prefixed with a table name or alias ('column used in NATURAL join cannot have qualifier')."
  },
  {
    "id": 171,
    "conceptId": "4.1",
    "topic": "4. Character Functions",
    "question": "What does `SELECT INITCAP('stage GATE exam') FROM DUAL;` return?",
    "code": "",
    "options": [
      "Stage gate exam",
      "Stage GATE Exam",
      "STAGE GATE EXAM",
      "Stage Gate Exam"
    ],
    "answer": 3,
    "explanation": "INITCAP capitalizes the first letter of each word and converts remaining letters in each word to lowercase."
  },
  {
    "id": 172,
    "conceptId": "7.4",
    "topic": "7. Conversion Functions",
    "question": "Assuming the current year is 2026, how does Oracle's 'RR' format resolve 'TO_DATE(''15-JAN-85'', ''DD-MON-RR'')'?",
    "code": "",
    "options": [
      "1985",
      "1900",
      "2085",
      "Raises 'invalid number'"
    ],
    "answer": 0,
    "explanation": "With current year 2026 (first half of century 00-49) and two-digit year 85 (50-99), RR resolves to the previous century (1985)."
  },
  {
    "id": 173,
    "conceptId": "9.3",
    "topic": "9. Joins",
    "question": "Which syntax correctly uses JOIN ... USING?",
    "code": "",
    "options": [
      "FROM employees e NATURAL JOIN departments d USING (department_id)",
      "FROM employees e JOIN departments d USING (department_id)",
      "FROM employees e JOIN departments d USING e.department_id",
      "FROM employees e JOIN departments d USING (e.department_id = d.department_id)"
    ],
    "answer": 1,
    "explanation": "USING takes unqualified shared column name(s) inside parentheses: USING (department_id)."
  },
  {
    "id": 174,
    "conceptId": "4.4",
    "topic": "4. Character Functions",
    "question": "What does 'SELECT INSTR(''BANANA'', ''NA'', 1, 2) FROM DUAL;' return?",
    "code": "",
    "options": [
      "5",
      "2",
      "0",
      "3"
    ],
    "answer": 0,
    "explanation": "Starting at position 1, the 1st occurrence of 'NA' is at index 3, and the 2nd occurrence starts at index 5."
  },
  {
    "id": 175,
    "conceptId": "7.8",
    "topic": "7. Conversion Functions",
    "question": "Which keyword is mandatory to terminate a CASE expression inside a SQL SELECT list?",
    "code": "",
    "options": [
      "END CASE",
      "STOP",
      "CLOSE CASE",
      "END"
    ],
    "answer": 3,
    "explanation": "SQL CASE expressions terminate with END (whereas PL/SQL procedural CASE statements terminate with END CASE)."
  },
  {
    "id": 176,
    "conceptId": "9.8",
    "topic": "9. Joins",
    "question": "Which join returns all matched rows PLUS all unmatched rows from BOTH the left and right tables?",
    "code": "",
    "options": [
      "CROSS JOIN",
      "RIGHT OUTER JOIN",
      "LEFT OUTER JOIN",
      "FULL OUTER JOIN"
    ],
    "answer": 3,
    "explanation": "FULL OUTER JOIN preserves unmatched rows from both sides, padding missing columns with NULL."
  },
  {
    "id": 177,
    "conceptId": "7.9",
    "topic": "7. Conversion Functions",
    "question": "What does 'SELECT DECODE(NULL, NULL, ''Matched'', ''No'') FROM DUAL;' return in Oracle?",
    "code": "",
    "options": [
      "Matched",
      "NULL",
      "No",
      "Raises 'inconsistent datatypes'"
    ],
    "answer": 0,
    "explanation": "Unlike standard SQL '=' comparisons, Oracle's DECODE treats two NULLs as equal and returns 'Matched'."
  },
  {
    "id": 178,
    "conceptId": "9.7",
    "topic": "9. Joins",
    "question": "In 'SELECT d.department_name, e.last_name FROM departments d LEFT OUTER JOIN employees e ON d.department_id = e.department_id;', what appears for a department with 0 employees?",
    "code": "",
    "options": [
      "The department row is dropped from the output",
      "e.last_name displays the string 'EMPTY'",
      "The department row appears with NULL for e.last_name",
      "Raises 'not enough values' during row projection"
    ],
    "answer": 2,
    "explanation": "LEFT OUTER JOIN retains every row from the left table (departments) and fills unmatched right-table columns with NULL."
  },
  {
    "id": 179,
    "conceptId": "7.6",
    "topic": "7. Conversion Functions",
    "question": "What happens if you pass mixed incompatible datatypes to COALESCE, such as 'COALESCE(NULL, 100, ''N/A'')'?",
    "code": "",
    "options": [
      "Returns '100' as text",
      "Returns 'N/A'",
      "Returns 100 cleanly",
      "Raises 'inconsistent datatypes'"
    ],
    "answer": 3,
    "explanation": "COALESCE requires all expressions to have compatible datatypes ('inconsistent datatypes' on NUMBER vs VARCHAR2)."
  },
  {
    "id": 180,
    "conceptId": "9.3",
    "topic": "9. Joins",
    "question": "Which rule applies to the column(s) listed inside 'JOIN ... USING (department_id)'?",
    "code": "",
    "options": [
      "Must NOT have a table qualifier anywhere in the query",
      "Supports range operators such as > and < inside USING",
      "Can join two columns that have different names",
      "Must be qualified with a table alias inside SELECT"
    ],
    "answer": 0,
    "explanation": "Any column listed in USING must not have a table qualifier or alias anywhere in the query ('column part of USING clause cannot have qualifier')."
  }
];
window.STAGE_GATE_PLSQL_MCQS = [
  {
    "id": 1,
    "conceptId": "2.4",
    "topic": "2. Variables & Datatypes",
    "question": "What will be printed when this block executes with SERVEROUTPUT ON?",
    "code": "DECLARE\n  v_total NUMBER;\nBEGIN\n  v_total := v_total + 10;\n  DBMS_OUTPUT.PUT_LINE('Total=' || v_total);\nEND;\n/",
    "options": [
      "Total=",
      "Total=0",
      "Raises ORA-06502 numeric or value error",
      "Total=10"
    ],
    "answer": 0,
    "explanation": "Uninitialized numeric variables start as NULL; NULL + 10 equals NULL, so concatenating produces 'Total='."
  },
  {
    "id": 2,
    "conceptId": "11.2",
    "topic": "11. Database Triggers",
    "question": "Why does the following trigger fail compilation with `ORA-04082`?",
    "code": "CREATE OR REPLACE TRIGGER trg_chk\nBEFORE UPDATE ON employees\nBEGIN\n  DBMS_OUTPUT.PUT_LINE(:NEW.salary);\nEND;\n/",
    "options": [
      "Missing WHEN (NEW.salary IS NOT NULL) clause",
      ":NEW and :OLD are disallowed in statement-level triggers",
      "BEFORE UPDATE triggers cannot access :NEW values",
      "UPDATE triggers support reading :OLD values only"
    ],
    "answer": 1,
    "explanation": "Because `FOR EACH ROW` was omitted, this is a statement-level trigger; referencing `:NEW` or `:OLD` raises ORA-04082."
  },
  {
    "id": 3,
    "conceptId": "9.1",
    "topic": "9. Stored Functions",
    "question": "What does a `RETURN` statement inside a stored procedure do versus inside a stored function?",
    "code": "",
    "options": [
      "In functions execution continues past RETURN",
      "Procedures use `RETURN;`; functions use `RETURN expr;`",
      "Bare `RETURN;` inside procedures fails with PLS-00221",
      "Both procedures and functions require a value"
    ],
    "answer": 1,
    "explanation": "In a stored procedure, RETURN; takes no expression and exits immediately; in a stored function, RETURN expr; returns a value and exits immediately."
  },
  {
    "id": 4,
    "conceptId": "11.2",
    "topic": "11. Database Triggers",
    "question": "What are the values of `:OLD` and `:NEW` column fields during an `INSERT` trigger vs. a `DELETE` trigger?",
    "code": "",
    "options": [
      "INSERT: :NEW is NULL until AFTER INSERT | DELETE: :OLD is NULL until AFTER DELETE",
      "INSERT: both :OLD and :NEW hold inserted values | DELETE: both :OLD and :NEW are NULL",
      "INSERT: :OLD is NULL, :NEW has inserted values | DELETE: :OLD has deleted values, :NEW is NULL",
      "INSERT: :OLD raises ORA-04082 | DELETE: :NEW raises ORA-04082"
    ],
    "answer": 2,
    "explanation": "On INSERT there is no prior row (:OLD columns are NULL); on DELETE there is no post-delete row (:NEW columns are NULL); on UPDATE both are populated."
  },
  {
    "id": 5,
    "conceptId": "3.1",
    "topic": "3. Control Structures",
    "question": "What is printed when this PL/SQL block executes?",
    "code": "DECLARE\n  v_score NUMBER;\nBEGIN\n  IF v_score > 50 THEN\n    DBMS_OUTPUT.PUT_LINE('PASS');\n  ELSIF v_score <= 50 THEN\n    DBMS_OUTPUT.PUT_LINE('FAIL');\n  ELSE\n    DBMS_OUTPUT.PUT_LINE('UNKNOWN');\n  END IF;\nEND;\n/",
    "options": [
      "FAIL",
      "PASS",
      "ORA-06592: CASE not found",
      "UNKNOWN"
    ],
    "answer": 3,
    "explanation": "Because v_score is NULL, both `v_score > 50` and `v_score <= 50` evaluate to unknown (NULL), not TRUE, so execution falls directly into ELSE and prints UNKNOWN."
  },
  {
    "id": 6,
    "conceptId": "8.1",
    "topic": "8. Stored Procedures",
    "question": "Why does the following stored procedure header fail compilation?",
    "code": "CREATE OR REPLACE PROCEDURE add_log (p_msg IN VARCHAR2) DECLARE\n  v_dt DATE := SYSDATE;\nBEGIN\n  NULL;\nEND;\n/",
    "options": [
      "Stored procedures must use IS or AS before local declarations, never DECLARE",
      "Local variables cannot be initialized in a procedure header",
      "END must repeat the procedure name add_log",
      "IN parameter mode cannot appear on VARCHAR2 parameters"
    ],
    "answer": 0,
    "explanation": "Unlike anonymous blocks, stored procedures (and functions) introduce local variable declarations with IS or AS, never DECLARE."
  },
  {
    "id": 7,
    "conceptId": "6.4",
    "topic": "6. Explicit Cursors",
    "question": "What happens when trying to fetch mismatched columns into a record using `SYS_REFCURSOR` (Weak REF CURSOR)?",
    "code": "DECLARE\n  v_rc  SYS_REFCURSOR;\n  v_emp employees%ROWTYPE;\nBEGIN\n  OPEN v_rc FOR SELECT department_id FROM departments;\n  FETCH v_rc INTO v_emp;\n  CLOSE v_rc;\nEND;\n/",
    "options": [
      "Fails compilation with PLS-00382",
      "Compiles and fills only the first column of v_emp",
      "Compiles, then raises ROWTYPE_MISMATCH (ORA-06504) at FETCH",
      "Raises INVALID_CURSOR (ORA-01001) on OPEN"
    ],
    "answer": 2,
    "explanation": "Because SYS_REFCURSOR is weak (no RETURN clause), Oracle performs no compile-time structure check; column mismatch raises ROWTYPE_MISMATCH (ORA-06504) at runtime."
  },
  {
    "id": 8,
    "conceptId": "10.3",
    "topic": "10. Packages",
    "question": "Which pair of overloaded declarations inside the SAME Package Spec fails immediately?",
    "code": "",
    "options": [
      "PROCEDURE find_emp(p_id NUMBER); and PROCEDURE find_emp(p_dt DATE);",
      "FUNCTION calc(p_id NUMBER) RETURN NUMBER; and FUNCTION calc(p_id NUMBER) RETURN VARCHAR2;",
      "FUNCTION calc(p_id NUMBER) RETURN NUMBER; and FUNCTION calc(p_name VARCHAR2) RETURN NUMBER;",
      "PROCEDURE log_msg(p_id NUMBER); and PROCEDURE log_msg(p_id NUMBER, p_txt VARCHAR2);"
    ],
    "answer": 1,
    "explanation": "Two overloaded functions whose parameter lists are identical and differ ONLY by their RETURN datatype are illegal in PL/SQL."
  },
  {
    "id": 9,
    "conceptId": "1.5",
    "topic": "1. Architecture & Blocks",
    "question": "When prompted for &enter_name, the user types Steven. What happens next?",
    "code": "DECLARE\n  v_name VARCHAR2(30) := &enter_name;\nBEGIN\n  DBMS_OUTPUT.PUT_LINE(v_name);\nEND;\n/",
    "options": [
      "Raises PLS-00201 identifier error",
      "Raises ORA-06502 conversion error",
      "Prints STEVEN in uppercase",
      "Prints Steven as mixed case"
    ],
    "answer": 0,
    "explanation": "Substitution variables perform raw text replacement before compilation. Without single quotes around '&enter_name', Oracle compiles v_name := Steven; and fails with PLS-00201."
  },
  {
    "id": 10,
    "conceptId": "7.3",
    "topic": "7. Exception Handling",
    "question": "If a PL/SQL block raises a declared user-defined exception (`RAISE e_bad_sal;`) and omits a matching `WHEN e_bad_sal` or `WHEN OTHERS` handler, what does the caller see?",
    "code": "",
    "options": [
      "ORA-06510: PL/SQL: unhandled user-defined exception",
      "Execution completes cleanly without raising an error",
      "ORA-21000: error number argument out of range",
      "ORA-01403: no data found"
    ],
    "answer": 0,
    "explanation": "An uncaught user-defined EXCEPTION bubbles out to the caller as generic ORA-06510: PL/SQL: unhandled user-defined exception."
  },
  {
    "id": 11,
    "conceptId": "4.2",
    "topic": "4. SQL & Implicit Cursors",
    "question": "Now add GROUP BY to the aggregate query when department 999 has zero employees. What happens?",
    "code": "DECLARE\n  v_dept employees.department_id%TYPE;\n  v_cnt  NUMBER;\nBEGIN\n  SELECT department_id, COUNT(*) INTO v_dept, v_cnt\n  FROM employees WHERE department_id = 999 GROUP BY department_id;\n  DBMS_OUTPUT.PUT_LINE('Count=' || v_cnt);\nEXCEPTION\n  WHEN NO_DATA_FOUND THEN\n    DBMS_OUTPUT.PUT_LINE('NO_ROWS');\nEND;\n/",
    "options": [
      "NO_ROWS",
      "Count=",
      "ORA-01422: exact fetch returns more than requested number of rows",
      "Count=0"
    ],
    "answer": 0,
    "explanation": "When GROUP BY is present and 0 rows match the WHERE clause, 0 groups are returned, causing SELECT ... INTO to raise NO_DATA_FOUND (ORA-01403)."
  },
  {
    "id": 12,
    "conceptId": "5.3",
    "topic": "5. Records & Collections",
    "question": "What exception is raised at runtime by this VARRAY block?",
    "code": "DECLARE\n  TYPE t_arr IS VARRAY(2) OF NUMBER;\n  v_arr t_arr := t_arr(10, 20);\nBEGIN\n  v_arr.EXTEND;\n  v_arr(3) := 30;\nEND;\n/",
    "options": [
      "SUBSCRIPT_OUTSIDE_LIMIT (ORA-06532)",
      "VALUE_ERROR (ORA-06502)",
      "COLLECTION_IS_NULL (ORA-06531)",
      "SUBSCRIPT_BEYOND_COUNT (ORA-06533)"
    ],
    "answer": 0,
    "explanation": "Extending a VARRAY beyond its declared maximum size (2) raises SUBSCRIPT_OUTSIDE_LIMIT (ORA-06532)."
  },
  {
    "id": 13,
    "conceptId": "10.1",
    "topic": "10. Packages",
    "question": "A package `emp_pkg` declares `c_tax CONSTANT NUMBER := 0.1;` in the Specification and `v_secret NUMBER := 5;` only in the Body. What happens when external code runs `DBMS_OUTPUT.PUT_LINE(emp_pkg.v_secret);`?",
    "code": "",
    "options": [
      "Raises PLS-00302 compile error",
      "Raises PLS-00363 compile error",
      "Prints NULL to server output",
      "Prints 5 to server output"
    ],
    "answer": 0,
    "explanation": "Items declared exclusively in a Package Body are private and hidden from external callers; referencing them outside fails with PLS-00302."
  },
  {
    "id": 14,
    "conceptId": "1.2",
    "topic": "1. Architecture & Blocks",
    "question": "Which two block sections are mandatory in a valid anonymous PL/SQL block?",
    "code": "",
    "options": [
      "BEGIN and EXCEPTION",
      "BEGIN and END;",
      "DECLARE and END;",
      "DECLARE and BEGIN"
    ],
    "answer": 1,
    "explanation": "Only BEGIN and END; are mandatory; DECLARE and EXCEPTION are optional sections."
  },
  {
    "id": 15,
    "conceptId": "9.1",
    "topic": "9. Stored Functions",
    "question": "What happens when the following function is created and later called as `get_tier(40)`?",
    "code": "CREATE OR REPLACE FUNCTION get_tier(p_score NUMBER) RETURN VARCHAR2 IS\nBEGIN\n  IF p_score >= 50 THEN\n    RETURN 'PASS';\n  END IF;\nEND;\n/",
    "options": [
      "Fails compilation due to missing ELSE branch",
      "Compiles, then raises ORA-06503 at runtime on get_tier(40)",
      "Compiles and returns NULL when called with 40",
      "Compiles and returns 'PASS' when p_score is 40"
    ],
    "answer": 1,
    "explanation": "Oracle compiles functions even if a branch lacks RETURN, but reaching END without executing RETURN raises ORA-06503 at runtime."
  },
  {
    "id": 16,
    "conceptId": "5.5",
    "topic": "5. Records & Collections",
    "question": "A cursor has 230 rows and fetches in chunks of `LIMIT 100`. Why does placing `EXIT WHEN c%NOTFOUND;` right after FETCH before processing discard the final 30 rows?",
    "code": "LOOP\n  FETCH c BULK COLLECT INTO v_ids LIMIT 100;\n  EXIT WHEN c%NOTFOUND; -- Bug!\n  process_batch(v_ids);\nEND LOOP;",
    "options": [
      "c%NOTFOUND cannot compile alongside a BULK COLLECT clause",
      "Oracle clears v_ids whenever fewer than 100 rows remain",
      "Partial batches smaller than LIMIT raise NO_DATA_FOUND",
      "Final 30 rows are skipped when %NOTFOUND turns TRUE early"
    ],
    "answer": 3,
    "explanation": "When a BULK COLLECT fetch returns fewer than LIMIT rows (30 < 100), %NOTFOUND becomes TRUE immediately; always exit via `EXIT WHEN v_ids.COUNT = 0;` instead."
  },
  {
    "id": 17,
    "conceptId": "7.4",
    "topic": "7. Exception Handling",
    "question": "Why does this EXCEPTION section fail to compile?",
    "code": "EXCEPTION\n  WHEN OTHERS THEN\n    DBMS_OUTPUT.PUT_LINE(SQLERRM);\n  WHEN NO_DATA_FOUND THEN\n    DBMS_OUTPUT.PUT_LINE('Missing');\nEND;",
    "options": [
      "Both handlers cannot call DBMS_OUTPUT.PUT_LINE",
      "NO_DATA_FOUND must be paired using OR with WHEN OTHERS",
      "SQLERRM cannot be called inside WHEN OTHERS",
      "PLS-00370: OTHERS handler must be last among the exception handlers of a block"
    ],
    "answer": 3,
    "explanation": "WHEN OTHERS must always be the final handler in an EXCEPTION block; any handler placed after it triggers PLS-00370."
  },
  {
    "id": 18,
    "conceptId": "6.3",
    "topic": "6. Explicit Cursors",
    "question": "What happens when the following block runs?",
    "code": "DECLARE\n  CURSOR c_dept IS SELECT department_id FROM departments;\nBEGIN\n  OPEN c_dept;\n  FOR r_dept IN c_dept LOOP\n    DBMS_OUTPUT.PUT_LINE(r_dept.department_id);\n  END LOOP;\nEND;\n/",
    "options": [
      "Skips the first department row silently",
      "Fails compilation with PLS-00201",
      "Prints every department ID cleanly",
      "Raises CURSOR_ALREADY_OPEN (ORA-06511)"
    ],
    "answer": 3,
    "explanation": "A Cursor FOR loop implicitly opens the cursor itself; manually calling OPEN beforehand triggers ORA-06511: CURSOR_ALREADY_OPEN."
  },
  {
    "id": 19,
    "conceptId": "3.5",
    "topic": "3. Control Structures",
    "question": "Which datatype does Oracle implicitly assign to the counter `i` in `FOR i IN 1..10 LOOP`?",
    "code": "",
    "options": [
      "NUMBER(38)",
      "BINARY_FLOAT",
      "VARCHAR2(10)",
      "PLS_INTEGER"
    ],
    "answer": 3,
    "explanation": "Oracle implicitly creates numeric FOR loop iterators as read-only PLS_INTEGER variables scoped strictly to the loop."
  },
  {
    "id": 20,
    "conceptId": "11.1",
    "topic": "11. Database Triggers",
    "question": "Why does the trigger below fail to compile with `ORA-04076`?",
    "code": "CREATE OR REPLACE TRIGGER trg_sal\nBEFORE INSERT ON employees\nFOR EACH ROW\nWHEN (:NEW.salary > 50000)\nBEGIN\n  DBMS_OUTPUT.PUT_LINE(:NEW.last_name);\nEND;\n/",
    "options": [
      "NEW and OLD inside the WHEN (...) condition must omit the colon",
      "DBMS_OUTPUT.PUT_LINE cannot run inside trigger bodies",
      ":NEW.last_name inside BEGIN ... END must omit the colon",
      "BEFORE INSERT triggers do not support a WHEN clause"
    ],
    "answer": 0,
    "explanation": "Inside the trigger's WHEN (...) condition, NEW and OLD do not take a colon (:); putting `:NEW` there raises ORA-04076, whereas `:NEW` IS required inside BEGIN...END."
  },
  {
    "id": 21,
    "conceptId": "4.5",
    "topic": "4. SQL & Implicit Cursors",
    "question": "Suppose the UPDATE touches 4 rows. What does this block print?",
    "code": "BEGIN\n  UPDATE employees SET salary = salary + 100 WHERE department_id = 60;\n  COMMIT;\n  DBMS_OUTPUT.PUT_LINE(SQL%ROWCOUNT);\nEND;\n/",
    "options": [
      "Overwritten/reset (no longer 4)",
      "Still prints 4",
      "Raises ORA-01001",
      "Prints TRUE"
    ],
    "answer": 0,
    "explanation": "Every new SQL statement or COMMIT immediately overwrites all SQL% attributes; save SQL%ROWCOUNT before issuing COMMIT."
  },
  {
    "id": 22,
    "conceptId": "2.3",
    "topic": "2. Variables & Datatypes",
    "question": "What happens when the following block compiles?",
    "code": "DECLARE\n  v_flag BOOLEAN := 1;\n  v_cnt  NUMBER;\nBEGIN\n  SELECT COUNT(*) INTO v_cnt FROM employees WHERE v_flag;\nEND;\n/",
    "options": [
      "Compiles cleanly and prints 0 rows due to FALSE evaluation",
      "Compiles cleanly, then fails at runtime with ORA-06502",
      "Fails compilation on BOOLEAN assignment and SQL WHERE usage",
      "Compiles and stores the active row count in v_cnt"
    ],
    "answer": 2,
    "explanation": "BOOLEAN only accepts TRUE, FALSE, or NULL (not 1/0), and SQL queries pre-23ai cannot evaluate PL/SQL BOOLEAN variables directly (PLS-00382/ORA-00902)."
  },
  {
    "id": 23,
    "conceptId": "8.2",
    "topic": "8. Stored Procedures",
    "question": "Inside a procedure, what happens if you write `p_id := p_id + 1;` where `p_id` has no mode specified (`PROCEDURE p(p_id NUMBER)`)?",
    "code": "",
    "options": [
      "Fails compilation with PLS-00363 (invalid assignment target)",
      "Updates p_id locally without changing the caller variable",
      "Updates both p_id and the caller's variable directly",
      "Raises ORA-06502 numeric or value error at runtime"
    ],
    "answer": 0,
    "explanation": "When parameter mode is omitted, it defaults to `IN`, which acts as a read-only constant inside the subprogram (assigning to it triggers PLS-00363)."
  },
  {
    "id": 24,
    "conceptId": "5.5",
    "topic": "5. Records & Collections",
    "question": "A query `SELECT employee_id BULK COLLECT INTO v_ids FROM employees WHERE department_id = 999;` matches 0 rows, where `v_ids` is an uninitialized Nested Table. What happens?",
    "code": "",
    "options": [
      "Completes with no error and v_ids.COUNT equals 0",
      "Leaves v_ids as NULL so calling v_ids.COUNT fails",
      "Raises NO_DATA_FOUND (ORA-01403)",
      "Raises ORA-06531: COLLECTION_IS_NULL"
    ],
    "answer": 0,
    "explanation": "BULK COLLECT automatically initializes the target collection and never raises NO_DATA_FOUND when 0 rows match (COUNT is 0)."
  },
  {
    "id": 25,
    "conceptId": "8.2",
    "topic": "8. Stored Procedures",
    "question": "A procedure parameter is declared `p_out OUT NUMBER`. Before calling `my_proc(v_x)`, `v_x` holds `99`. Inside `my_proc`, what happens if an exception aborts after setting `p_out := 500;` without handling?",
    "code": "",
    "options": [
      "v_x becomes NULL",
      "v_x stays 99",
      "v_x becomes 500",
      "v_x becomes 0"
    ],
    "answer": 1,
    "explanation": "If an unhandled exception aborts the procedure partway through, OUT/IN OUT changes are not copied back to the caller's variable."
  },
  {
    "id": 26,
    "conceptId": "9.3",
    "topic": "9. Stored Functions",
    "question": "Which keyword MUST be included in a stored function's header before creating a Function-Based Index (`CREATE INDEX idx ON emp(fn(col))`), otherwise Oracle raises `ORA-30553`?",
    "code": "",
    "options": [
      "PIPELINED",
      "PARALLEL_ENABLE",
      "AUTHID CURRENT_USER",
      "DETERMINISTIC"
    ],
    "answer": 3,
    "explanation": "Function-based indexes require the function to guarantee identical outputs for identical inputs by declaring `DETERMINISTIC` (missing it raises ORA-30553)."
  },
  {
    "id": 27,
    "conceptId": "6.1",
    "topic": "6. Explicit Cursors",
    "question": "What exception is raised if you attempt to OPEN an explicit cursor that is already open?",
    "code": "",
    "options": [
      "INVALID_CURSOR (ORA-01001)",
      "CURSOR_ALREADY_OPEN (ORA-06511)",
      "TOO_MANY_ROWS (ORA-01422)",
      "ORA-01002: fetch out of sequence"
    ],
    "answer": 1,
    "explanation": "Calling OPEN on an already-open cursor without first calling CLOSE raises CURSOR_ALREADY_OPEN (ORA-06511)."
  },
  {
    "id": 28,
    "conceptId": "2.3",
    "topic": "2. Variables & Datatypes",
    "question": "Which expression correctly evaluates `TRUE AND NULL` in PL/SQL?",
    "code": "",
    "options": [
      "FALSE",
      "TRUE",
      "NULL",
      "Raises ORA-06502"
    ],
    "answer": 2,
    "explanation": "Because the right operand of TRUE AND NULL is unknown (might be FALSE), the combined result cannot be confirmed and evaluates to NULL."
  },
  {
    "id": 29,
    "conceptId": "10.2",
    "topic": "10. Packages",
    "question": "Package `counter_pkg` has `v_calls NUMBER := 0;` in the Body and increments it by 1 per call. In a single session, User A calls `increment_and_show` twice, runs `ROLLBACK;`, then calls it a 3rd time. What does call #3 print?",
    "code": "",
    "options": [
      "Call count: 0",
      "Call count: 1",
      "Call count: 3",
      "Raises PLS-00302"
    ],
    "answer": 2,
    "explanation": "Package variables keep session state across calls for the entire login session, and SQL `COMMIT`/`ROLLBACK` never reset package variables."
  },
  {
    "id": 30,
    "conceptId": "11.2",
    "topic": "11. Database Triggers",
    "question": "Which trigger timing MUST be used if you want to automatically normalize `:NEW.email := LOWER(:NEW.email);` before a row is saved?",
    "code": "",
    "options": [
      "AFTER INSERT OR UPDATE (statement-level)",
      "BEFORE INSERT OR UPDATE (statement-level)",
      "BEFORE INSERT OR UPDATE FOR EACH ROW",
      "AFTER INSERT OR UPDATE FOR EACH ROW"
    ],
    "answer": 2,
    "explanation": "Only a `BEFORE ... FOR EACH ROW` trigger can assign/modify `:NEW` column values before the row is written to the table."
  },
  {
    "id": 31,
    "conceptId": "4.4",
    "topic": "4. SQL & Implicit Cursors",
    "question": "An UPDATE statement inside a PL/SQL block matches 0 rows. What happens immediately after the UPDATE runs?",
    "code": "BEGIN\n  UPDATE employees SET salary = salary * 1.1 WHERE department_id = 999;\n  DBMS_OUTPUT.PUT_LINE('Rows: ' || SQL%ROWCOUNT);\nEXCEPTION\n  WHEN NO_DATA_FOUND THEN\n    DBMS_OUTPUT.PUT_LINE('Caught NO_DATA_FOUND');\nEND;\n/",
    "options": [
      "Raises ORA-01001: invalid cursor",
      "Prints Rows: ",
      "Prints Caught NO_DATA_FOUND",
      "Prints Rows: 0"
    ],
    "answer": 3,
    "explanation": "Zero-row DML (INSERT/UPDATE/DELETE/MERGE) does NOT raise NO_DATA_FOUND; execution continues normally and SQL%ROWCOUNT equals 0."
  },
  {
    "id": 32,
    "conceptId": "7.1",
    "topic": "7. Exception Handling",
    "question": "Which predefined exception is the ONLY Oracle error with a positive `SQLCODE` value (`+100`)?",
    "code": "",
    "options": [
      "NO_DATA_FOUND",
      "ZERO_DIVIDE",
      "TOO_MANY_ROWS",
      "DUP_VAL_ON_INDEX"
    ],
    "answer": 0,
    "explanation": "NO_DATA_FOUND (ORA-01403) returns SQLCODE = +100, while all other predefined Oracle errors return negative SQLCODE integers."
  },
  {
    "id": 33,
    "conceptId": "1.1",
    "topic": "1. Architecture & Blocks",
    "question": "Which statement cannot be placed directly as a static statement inside a PL/SQL BEGIN ... END block?",
    "code": "",
    "options": [
      "MERGE INTO target_emp USING src_emp ...",
      "COMMIT;",
      "SAVEPOINT sp1;",
      "TRUNCATE TABLE temp_audit;"
    ],
    "answer": 3,
    "explanation": "Direct DDL (CREATE, ALTER, DROP, TRUNCATE) and DCL are disallowed in static PL/SQL and must be wrapped in EXECUTE IMMEDIATE."
  },
  {
    "id": 34,
    "conceptId": "3.6",
    "topic": "3. Control Structures",
    "question": "When writing an IF statement where one branch intentionally performs no work before moving past END IF, which statement is required?",
    "code": "",
    "options": [
      "BREAK;",
      "PASS;",
      "RETURN;",
      "NULL;"
    ],
    "answer": 3,
    "explanation": "NULL; is Oracle's explicit no-op statement required whenever a block or branch must contain a valid executable statement without performing any action."
  },
  {
    "id": 35,
    "conceptId": "4.3",
    "topic": "4. SQL & Implicit Cursors",
    "question": "Which two approaches safely prevent the variable-column naming collision in PL/SQL SQL statements?",
    "code": "",
    "options": [
      "Pass the variable unquoted directly inside EXECUTE IMMEDIATE",
      "Prefix variables with v_/p_ or qualify using <<label>>.var_name",
      "Declare the colliding variable using CONSTANT NUMBER := 105",
      "Wrap the variable identifier in double quotes or anchor with %TYPE"
    ],
    "answer": 1,
    "explanation": "Using naming prefixes (v_, p_) or qualifying the identifier with an enclosing <<label>>.var_name resolves the ambiguity safely."
  },
  {
    "id": 36,
    "conceptId": "11.5",
    "topic": "11. Database Triggers",
    "question": "What is the standard Oracle architectural pattern to fix an `ORA-04091` mutating-table error when validating against multiple rows of the same table?",
    "code": "",
    "options": [
      "Replace FOR EACH ROW with WHEN (NEW.salary > 0)",
      "Add NOWAIT to the SELECT statement inside the row trigger",
      "Move the table SELECT from BEFORE EACH ROW into AFTER EACH ROW",
      "Collect touched IDs at row level and query once in AFTER STATEMENT or a Compound Trigger"
    ],
    "answer": 3,
    "explanation": "Saving touched row keys during the row-level phase and querying the table once in the AFTER STATEMENT phase (or via a Compound Trigger) avoids ORA-04091."
  },
  {
    "id": 37,
    "conceptId": "1.3",
    "topic": "1. Architecture & Blocks",
    "question": "Why does the following anonymous block fail to compile?",
    "code": "DECLARE\n  v_msg VARCHAR2(30);\nBEGIN\n  v_msg := 'Oracle's Engine';\n  DBMS_OUTPUT.PUT_LINE(v_msg);\nEND;\n/",
    "options": [
      "ORA-01756: quoted string not properly terminated",
      "PLS-00306: wrong number or types of arguments",
      "ORA-06502: character string buffer too small",
      "PLS-00201: identifier 'ORACLE' must be declared"
    ],
    "answer": 0,
    "explanation": "An unescaped single quote inside 'Oracle's Engine' prematurely closes the literal, causing ORA-01756; use doubled quotes '' or q'[Oracle's Engine]'."
  },
  {
    "id": 38,
    "conceptId": "3.2",
    "topic": "3. Control Structures",
    "question": "Compare the CASE expression below with a CASE statement. What does this block print?",
    "code": "DECLARE\n  v_grade CHAR(1) := 'Z';\n  v_msg   VARCHAR2(20);\nBEGIN\n  v_msg := CASE v_grade\n             WHEN 'A' THEN 'High'\n             WHEN 'B' THEN 'Mid'\n           END;\n  DBMS_OUTPUT.PUT_LINE('Val=' || NVL(v_msg, 'NONE'));\nEND;\n/",
    "options": [
      "Fails compilation with PLS-00103",
      "Raises ORA-06592: CASE not found",
      "Prints Val=Z",
      "Prints Val=NONE"
    ],
    "answer": 3,
    "explanation": "Unlike a CASE statement, a CASE expression (ending with END;) silently evaluates to NULL when no WHEN clause matches and no ELSE is provided."
  },
  {
    "id": 39,
    "conceptId": "8.3",
    "topic": "8. Stored Procedures",
    "question": "What error occurs if you declare `p_msg OUT VARCHAR2 DEFAULT 'OK'` in a procedure header?",
    "code": "",
    "options": [
      "PLS-00103: syntax error near DEFAULT",
      "Compiles cleanly and initializes p_msg to 'OK'",
      "PLS-00230: OUT and IN OUT formal parameters may not have default expressions",
      "PLS-00363: expression 'OK' cannot be used as an assignment target"
    ],
    "answer": 2,
    "explanation": "Only `IN` parameters can specify `DEFAULT` or `:=`; adding `DEFAULT` on `OUT` or `IN OUT` raises PLS-00230."
  },
  {
    "id": 40,
    "conceptId": "5.4",
    "topic": "5. Records & Collections",
    "question": "Given an initialized Nested Table of 3 items and a VARRAY(10) containing 3 items, what do `v_nt.LIMIT` and `v_va.LIMIT` return?",
    "code": "",
    "options": [
      "v_nt.LIMIT returns NULL; v_va.LIMIT returns 10",
      "Both return 10",
      "Both return 3",
      "v_nt.LIMIT returns 32767; v_va.LIMIT returns 3"
    ],
    "answer": 0,
    "explanation": "LIMIT returns the declared upper bound for a VARRAY (10) and returns NULL for unbounded collections (Nested Tables and Associative Arrays)."
  },
  {
    "id": 41,
    "conceptId": "2.5",
    "topic": "2. Variables & Datatypes",
    "question": "What happens when the following block compiles?",
    "code": "DECLARE\n  v_base NUMBER NOT NULL := 10;\n  v_copy v_base%TYPE;\nBEGIN\n  DBMS_OUTPUT.PUT_LINE(v_copy);\nEND;\n/",
    "options": [
      "Fails compilation with PLS-00218",
      "Prints 10",
      "Raises ORA-06502 at runtime",
      "Prints NULL"
    ],
    "answer": 0,
    "explanation": "Unlike a table column, anchoring %TYPE to another PL/SQL variable declared NOT NULL DOES inherit the NOT NULL constraint, requiring initialization (PLS-00218)."
  },
  {
    "id": 42,
    "conceptId": "6.5",
    "topic": "6. Explicit Cursors",
    "question": "If another session holds a lock on a row matched by a `FOR UPDATE OF salary NOWAIT` cursor, what happens when your session runs `OPEN`?",
    "code": "",
    "options": [
      "OPEN waits up to 5 seconds then skips the locked row",
      "OPEN succeeds and waits indefinitely until COMMIT",
      "ORA-01002 is raised during the very first FETCH",
      "OPEN fails immediately with ORA-00054: resource busy"
    ],
    "answer": 3,
    "explanation": "NOWAIT instructs Oracle not to queue if a matching row is already locked, failing immediately on OPEN with ORA-00054."
  },
  {
    "id": 43,
    "conceptId": "10.3",
    "topic": "10. Packages",
    "question": "Consider the overloaded declarations in `util_pkg` Spec below. What happens when you compile the Spec and then call `util_pkg.show_val(10);`?",
    "code": "CREATE OR REPLACE PACKAGE util_pkg IS\n  PROCEDURE show_val(p_num IN NUMBER);\n  PROCEDURE show_val(p_int IN PLS_INTEGER);\nEND util_pkg;\n/",
    "options": [
      "The Spec fails to compile because NUMBER and PLS_INTEGER are disallowed in overloading",
      "The Spec compiles cleanly, but calling show_val(10) fails with PLS-00307 (too many declarations match)",
      "Calls show_val(p_int) first and falls back to p_num on error",
      "Both Spec and call succeed; NUMBER is chosen automatically for literals"
    ],
    "answer": 1,
    "explanation": "Overloading parameters from the same datatype family (NUMBER vs INTEGER/PLS_INTEGER, or CHAR vs VARCHAR2) compiles in the Spec, but fails at call time with PLS-00307."
  },
  {
    "id": 44,
    "conceptId": "7.3",
    "topic": "7. Exception Handling",
    "question": "What does the optional 3rd BOOLEAN parameter (`keep_errors`) control in `RAISE_APPLICATION_ERROR(num, msg, TRUE)`?",
    "code": "",
    "options": [
      "Whether uncommitted DML changes are kept or rolled back",
      "Whether the procedure continues executing lines after the call",
      "Whether SQLCODE returns a positive number instead of negative",
      "Whether earlier errors on the stack are preserved underneath (TRUE) or replaced (FALSE)"
    ],
    "answer": 3,
    "explanation": "Passing TRUE pushes the custom error on top of any existing error stack; FALSE (the default) replaces the stack with the single custom error."
  },
  {
    "id": 45,
    "conceptId": "9.2",
    "topic": "9. Stored Functions",
    "question": "In which context can a stored function be invoked directly whereas a stored procedure CANNOT?",
    "code": "",
    "options": [
      "Inside the SELECT list or WHERE clause of a SQL query",
      "Inside another stored procedure",
      "Inside a SQL*Plus EXECUTE command",
      "Inside an anonymous PL/SQL BEGIN ... END block"
    ],
    "answer": 0,
    "explanation": "Stored functions (meeting SQL purity rules) can execute inside SQL SELECT, WHERE, GROUP BY, ORDER BY, VALUES, and SET clauses, unlike stored procedures."
  },
  {
    "id": 46,
    "conceptId": "4.1",
    "topic": "4. SQL & Implicit Cursors",
    "question": "What error is produced if a SELECT statement returns 3 columns but the INTO clause lists only 2 variables?",
    "code": "SELECT employee_id, first_name, salary\nINTO v_id, v_name\nFROM employees\nWHERE employee_id = 100;",
    "options": [
      "ORA-01403: no data found",
      "ORA-01422: exact fetch returns more than requested number of rows",
      "PLS-00394 / ORA-00947: not enough values",
      "PLS-00428: an INTO clause is expected in this SELECT statement"
    ],
    "answer": 2,
    "explanation": "The SELECT list column count must match the INTO variable count; having fewer INTO targets triggers PLS-00394 / ORA-00947."
  },
  {
    "id": 47,
    "conceptId": "6.2",
    "topic": "6. Explicit Cursors",
    "question": "What does `c_emp%ROWCOUNT` return right after `OPEN c_emp;` completes, before any `FETCH` executes?",
    "code": "",
    "options": [
      "NULL",
      "Total rows matching the SELECT query",
      "INVALID_CURSOR (ORA-01001)",
      "0"
    ],
    "answer": 3,
    "explanation": "Immediately after OPEN and before the first FETCH, %ROWCOUNT is 0, %ISOPEN is TRUE, and %FOUND/%NOTFOUND are NULL."
  },
  {
    "id": 48,
    "conceptId": "10.1",
    "topic": "10. Packages",
    "question": "In what order must you compile the parts of a new package, and how do you run its procedure `raise_pay` in SQL*Plus?",
    "code": "",
    "options": [
      "Spec first, then Body; run `EXEC emp_pkg.raise_pay(100, 500);`",
      "Spec first, then Body; run `EXEC emp_pkg;` to run all procedures",
      "Body first, then Spec; run `EXEC raise_pay(100, 500);`",
      "Either order; run `EXEC emp_pkg(100, 500);`"
    ],
    "answer": 0,
    "explanation": "The Package Specification must compile before the Package Body, and callers must always qualify members with dot notation (`package_name.item_name`)."
  },
  {
    "id": 49,
    "conceptId": "5.3",
    "topic": "5. Records & Collections",
    "question": "What exception is raised when this block runs?",
    "code": "DECLARE\n  TYPE t_ids IS TABLE OF NUMBER;\n  v_ids t_ids;\nBEGIN\n  v_ids.EXTEND;\n  v_ids(1) := 10;\nEND;\n/",
    "options": [
      "NO_DATA_FOUND (ORA-01403)",
      "SUBSCRIPT_BEYOND_COUNT (ORA-06533)",
      "COLLECTION_IS_NULL (ORA-06531)",
      "SUBSCRIPT_OUTSIDE_LIMIT (ORA-06532)"
    ],
    "answer": 2,
    "explanation": "Nested tables and VARRAYs start atomically NULL; calling .EXTEND before initializing with v_ids := t_ids(); raises COLLECTION_IS_NULL (ORA-06531)."
  },
  {
    "id": 50,
    "conceptId": "7.5",
    "topic": "7. Exception Handling",
    "question": "Suppose an inner nested block catches `NO_DATA_FOUND`, logs a message, and finishes its `EXCEPTION` block cleanly without `RAISE;`. What happens next?",
    "code": "",
    "options": [
      "Execution jumps straight to the outer block's EXCEPTION section",
      "The entire outer block rolls back uncommitted DML and terminates",
      "Execution resumes in the outer block right after the inner END;",
      "Oracle prints ORA-01403 automatically after the outer block exits"
    ],
    "answer": 2,
    "explanation": "Once an exception is caught and handled completely in an inner block, normal execution continues at the statement immediately following that inner block in the outer block."
  },
  {
    "id": 51,
    "conceptId": "8.1",
    "topic": "8. Stored Procedures",
    "question": "What benefit does `CREATE OR REPLACE PROCEDURE` provide over `DROP PROCEDURE` followed by `CREATE PROCEDURE`?",
    "code": "",
    "options": [
      "It allows the procedure to be called directly inside a SQL SELECT list",
      "It preserves existing EXECUTE object privileges previously granted to other users",
      "It skips PL/SQL compilation checks on invalid table names",
      "It automatically commits any pending transactions in all user sessions"
    ],
    "answer": 1,
    "explanation": "Using `OR REPLACE` updates the stored subprogram in place without wiping previously granted `GRANT EXECUTE` privileges."
  },
  {
    "id": 52,
    "conceptId": "11.1",
    "topic": "11. Database Triggers",
    "question": "Suppose a single `UPDATE` modifies **2 rows**, and the table has all four trigger timings defined: BEFORE STATEMENT (BS), BEFORE EACH ROW (BR), AFTER EACH ROW (AR), and AFTER STATEMENT (AS). What is the execution order?",
    "code": "",
    "options": [
      "BS -> BR -> BR -> AR -> AR -> AS",
      "BR -> BS -> AR -> AS -> BR -> AR",
      "BS -> AR -> BR -> AS",
      "BS -> BR -> AR -> BR -> AR -> AS"
    ],
    "answer": 3,
    "explanation": "Multi-row firing order is: BEFORE STATEMENT once -> for each row (BEFORE EACH ROW -> DML change -> AFTER EACH ROW) -> AFTER STATEMENT once."
  },
  {
    "id": 53,
    "conceptId": "9.3",
    "topic": "9. Stored Functions",
    "question": "A stored function computes a discount and defines a secondary `OUT` parameter `p_tier OUT VARCHAR2`. What happens when calling it in `SELECT calc_disc(salary, :t) FROM employees;`?",
    "code": "",
    "options": [
      "Executes cleanly and populates :t",
      "Raises ORA-04091: table is mutating",
      "Raises ORA-06572: Function CALC_DISC has out arguments",
      "Raises ORA-14552: cannot perform DDL, commit or rollback inside a query"
    ],
    "answer": 2,
    "explanation": "Any PL/SQL function callable from SQL queries must accept `IN` parameters only; having `OUT` or `IN OUT` raises ORA-06572."
  },
  {
    "id": 54,
    "conceptId": "2.4",
    "topic": "2. Variables & Datatypes",
    "question": "What error occurs when you attempt to assign a new value to a CONSTANT variable inside BEGIN ... END?",
    "code": "DECLARE\n  c_tax CONSTANT NUMBER := 0.05;\nBEGIN\n  c_tax := 0.08;\nEND;\n/",
    "options": [
      "PLS-00322: declaration of a constant 'C_TAX' must contain an initialization assignment",
      "ORA-06502: PL/SQL: numeric or value error",
      "PLS-00218: a variable declared NOT NULL must have an initialization assignment",
      "PLS-00363: expression 'C_TAX' cannot be used as an assignment target"
    ],
    "answer": 3,
    "explanation": "Attempting to reassign a CONSTANT inside the executable section fails compilation with PLS-00363."
  },
  {
    "id": 55,
    "conceptId": "1.6",
    "topic": "1. Architecture & Blocks",
    "question": "Why does the following anonymous block fail compilation?",
    "code": "BEGIN\n  SELECT salary FROM employees WHERE employee_id = 100;\nEND;\n/",
    "options": [
      "ORA-01422: exact fetch returns more than requested number of rows",
      "PLS-00428: an INTO clause is expected in this SELECT statement",
      "ORA-00911: invalid character after WHERE clause",
      "PLS-00201: identifier 'EMPLOYEES' must be declared"
    ],
    "answer": 1,
    "explanation": "A static SELECT in a PL/SQL block must fetch into variables/records (or be part of a cursor); omitting INTO raises PLS-00428."
  },
  {
    "id": 56,
    "conceptId": "3.4",
    "topic": "3. Control Structures",
    "question": "Which statement accurately differentiates a basic LOOP from a WHILE LOOP?",
    "code": "",
    "options": [
      "WHILE loops automatically declare their loop counter as PLS_INTEGER",
      "Both loops guarantee at least 1 execution even if the condition starts FALSE",
      "WHILE runs at least once, whereas basic LOOP can run 0 times",
      "Basic LOOP runs at least once before EXIT WHEN at bottom, whereas WHILE checks before iteration 1"
    ],
    "answer": 3,
    "explanation": "Basic LOOP is post-test (runs >= 1 time when EXIT WHEN is after body logic), whereas WHILE is pre-test (runs 0 times if condition starts FALSE or NULL)."
  },
  {
    "id": 57,
    "conceptId": "2.3",
    "topic": "2. Variables & Datatypes",
    "question": "Under PL/SQL three-valued logic, what do `v1 := TRUE OR NULL;` and `v2 := FALSE AND NULL;` and `v3 := NOT NULL;` evaluate to?",
    "code": "",
    "options": [
      "v1 = NULL, v2 = FALSE, v3 = NULL",
      "v1 = TRUE, v2 = NULL, v3 = FALSE",
      "v1 = TRUE, v2 = FALSE, v3 = NULL",
      "v1 = NULL, v2 = NULL, v3 = TRUE"
    ],
    "answer": 2,
    "explanation": "TRUE OR NULL is TRUE, FALSE AND NULL is FALSE, and NOT NULL stays NULL because the negation of unknown is still unknown."
  },
  {
    "id": 58,
    "conceptId": "11.2",
    "topic": "11. Database Triggers",
    "question": "What error is raised when compiling an `AFTER UPDATE FOR EACH ROW` trigger containing `:NEW.email := UPPER(:NEW.email);`?",
    "code": "",
    "options": [
      "ORA-04091: table employees is mutating",
      "ORA-04084: cannot change NEW values for this trigger type",
      "ORA-04082: NEW or OLD references not allowed in table level triggers",
      "ORA-04076: invalid NEW or OLD specification"
    ],
    "answer": 1,
    "explanation": "Modifying `:NEW` column values is only permitted in `BEFORE EACH ROW` triggers; attempting it in an `AFTER` trigger fails with ORA-04084."
  },
  {
    "id": 59,
    "conceptId": "3.5",
    "topic": "3. Control Structures",
    "question": "How many times does the loop print 'X'?",
    "code": "DECLARE\n  v_limit NUMBER := 3;\nBEGIN\n  FOR i IN 1..v_limit LOOP\n    DBMS_OUTPUT.PUT_LINE('X');\n    v_limit := 10;\n  END LOOP;\nEND;\n/",
    "options": [
      "1 time",
      "Infinite loop",
      "3 times",
      "10 times"
    ],
    "answer": 2,
    "explanation": "FOR loop bounds are evaluated once before the loop starts; changing v_limit inside the body does not extend the iteration range."
  },
  {
    "id": 60,
    "conceptId": "1.4",
    "topic": "1. Architecture & Blocks",
    "question": "What occurs when this declaration section is compiled?",
    "code": "DECLARE\n  v_first  NUMBER := v_second * 2;\n  v_second NUMBER := 5;\nBEGIN\n  DBMS_OUTPUT.PUT_LINE(v_first);\nEND;\n/",
    "options": [
      "It prints 10",
      "It prints NULL when DBMS_OUTPUT runs",
      "It fails at runtime with ORA-06502 numeric error",
      "It fails compilation on forward reference to v_second"
    ],
    "answer": 3,
    "explanation": "PL/SQL requires forward declaration order: referencing v_second before it is declared in DECLARE fails compilation."
  },
  {
    "id": 61,
    "conceptId": "9.3",
    "topic": "9. Stored Functions",
    "question": "Inside a SQL statement, calling a function that returns a PL/SQL `BOOLEAN` triggers what problem?",
    "code": "",
    "options": [
      "Converts BOOLEAN silently to 1 (TRUE) and 0 (FALSE)",
      "Raises ORA-06503: function returned without value",
      "Raises ORA-14551: cannot perform DML inside a query",
      "Raises ORA-00902 / PLS-00382: invalid SQL return datatype"
    ],
    "answer": 3,
    "explanation": "SQL-callable functions must return SQL-supported datatypes (NUMBER, VARCHAR2, DATE); returning PL/SQL-only types like BOOLEAN or RECORD raises ORA-00902 / PLS-00382."
  },
  {
    "id": 62,
    "conceptId": "7.3",
    "topic": "7. Exception Handling",
    "question": "What happens when the following block runs?",
    "code": "BEGIN\n  RAISE_APPLICATION_ERROR(-25000, 'Invalid salary');\nEND;\n/",
    "options": [
      "Raises custom error -25000 with message 'Invalid salary'",
      "Fails compilation with PLS-00306: wrong argument types",
      "Raises ORA-21000: error number argument is out of range",
      "Truncates -25000 silently to -20000 and stops execution"
    ],
    "answer": 2,
    "explanation": "RAISE_APPLICATION_ERROR strictly requires an error code between -20000 and -20999; outside that range triggers ORA-21000."
  },
  {
    "id": 63,
    "conceptId": "5.4",
    "topic": "5. Records & Collections",
    "question": "Which loop safely iterates over a sparse collection after `.DELETE(2)` without raising NO_DATA_FOUND?",
    "code": "",
    "options": [
      "FOR i IN 1..v_tab.COUNT LOOP ... END LOOP;",
      "FOR i IN v_tab.FIRST..v_tab.LAST LOOP ... END LOOP;",
      "WHILE v_idx IS NOT NULL ... v_idx := v_tab.NEXT(v_idx);",
      "FOR i IN REVERSE 1..v_tab.LIMIT LOOP ... END LOOP;"
    ],
    "answer": 2,
    "explanation": "Starting at v_tab.FIRST and advancing via v_tab.NEXT(v_idx) inside a WHILE v_idx IS NOT NULL loop automatically jumps over deleted gaps."
  },
  {
    "id": 64,
    "conceptId": "8.2",
    "topic": "8. Stored Procedures",
    "question": "Why does calling `get_emp(100, 'IT');` fail compilation when parameter 2 is declared `OUT VARCHAR2`?",
    "code": "",
    "options": [
      "PLS-00312: positional association may not follow named",
      "PLS-00306: wrong number or types of arguments",
      "ORA-06502: PL/SQL numeric or value error",
      "PLS-00363: expression cannot be used as an assignment target"
    ],
    "answer": 3,
    "explanation": "Actual arguments passed to OUT or IN OUT parameters must be writable variables (never literals, constants, or expressions), else PLS-00363 occurs."
  },
  {
    "id": 65,
    "conceptId": "6.5",
    "topic": "6. Explicit Cursors",
    "question": "What runtime error occurs when `COMMIT;` runs inside a `FOR UPDATE` cursor loop?",
    "code": "OPEN c_lock;\nLOOP\n  FETCH c_lock INTO v_id;\n  EXIT WHEN c_lock%NOTFOUND;\n  UPDATE employees SET salary = salary + 10 WHERE CURRENT OF c_lock;\n  COMMIT;\nEND LOOP;\nCLOSE c_lock;",
    "options": [
      "ORA-06511: CURSOR_ALREADY_OPEN",
      "ORA-04092: cannot COMMIT inside a cursor loop",
      "ORA-01002: fetch out of sequence on the next FETCH",
      "ORA-04091: table employees is mutating"
    ],
    "answer": 2,
    "explanation": "COMMIT inside a FOR UPDATE loop releases row locks and invalidates the active cursor state, causing the next FETCH to crash with ORA-01002: fetch out of sequence."
  },
  {
    "id": 66,
    "conceptId": "10.3",
    "topic": "10. Packages",
    "question": "Can you legally overload two procedures inside one package that differ ONLY by parameter names (`p_a` vs `p_b`) or parameter modes (`IN` vs `OUT`)?",
    "code": "",
    "options": [
      "Yes, provided the declarations are placed inside a Bodiless Package",
      "Yes, provided the differing parameter modes are IN versus OUT",
      "No, overloading requires distinct parameter count, order, or datatype family",
      "Yes, provided callers always pass arguments using named notation (=>)"
    ],
    "answer": 2,
    "explanation": "Valid subprogram overloading requires parameters to differ in count, order, or distinct datatype families—never merely parameter names, modes, or function RETURN types."
  },
  {
    "id": 67,
    "conceptId": "4.5",
    "topic": "4. SQL & Implicit Cursors",
    "question": "Before any SELECT ... INTO or DML statement executes in a session's PL/SQL block, what does `SQL%FOUND` evaluate to?",
    "code": "",
    "options": [
      "FALSE",
      "NULL",
      "TRUE",
      "Raises ORA-01001: invalid cursor"
    ],
    "answer": 1,
    "explanation": "Before any SQL statement runs in the session, SQL%FOUND, SQL%NOTFOUND, and SQL%ROWCOUNT are all NULL (while SQL%ISOPEN is FALSE)."
  },
  {
    "id": 68,
    "conceptId": "10.2",
    "topic": "10. Packages",
    "question": "How often does an anonymous `BEGIN ... END pkg_name;` initialization section at the bottom of a Package Body execute?",
    "code": "",
    "options": [
      "Once when the database instance starts up",
      "Only after an unhandled exception invalidates package state",
      "Every single time any subprogram inside the package is invoked",
      "Once per user session upon the first reference to any package item"
    ],
    "answer": 3,
    "explanation": "A Package Body's bottom initialization block runs automatically once per session upon the first reference to the package in that session."
  },
  {
    "id": 69,
    "conceptId": "8.2",
    "topic": "8. Stored Procedures",
    "question": "At entry inside `my_proc`, what is the initial value of an `OUT` parameter `p_res OUT NUMBER` even if the caller's argument previously held `42`?",
    "code": "",
    "options": [
      "NULL",
      "PLS-00363 error when reading p_res",
      "0",
      "42"
    ],
    "answer": 0,
    "explanation": "On normal entry into a subprogram, any formal `OUT` parameter starts uninitialized as `NULL`, ignoring any prior caller value."
  },
  {
    "id": 70,
    "conceptId": "7.1",
    "topic": "7. Exception Handling",
    "question": "Which exception is caught when a PL/SQL INSERT attempts to write a duplicate key into a UNIQUE column?",
    "code": "",
    "options": [
      "INVALID_NUMBER (ORA-01722)",
      "CASE_NOT_FOUND (ORA-06592)",
      "DUP_VAL_ON_INDEX (ORA-00001)",
      "VALUE_ERROR (ORA-06502)"
    ],
    "answer": 2,
    "explanation": "Violating a PRIMARY KEY or UNIQUE index triggers the predefined exception DUP_VAL_ON_INDEX (ORA-00001)."
  },
  {
    "id": 71,
    "conceptId": "11.1",
    "topic": "11. Database Triggers",
    "question": "An `UPDATE employees SET salary = salary * 1.1 WHERE department_id = 999;` matches **0 rows**. How many times do a statement-level trigger (A) and a row-level `FOR EACH ROW` trigger (B) fire?",
    "code": "",
    "options": [
      "A fires 0 times; B raises NO_DATA_FOUND",
      "A fires 1 time; B fires 1 time",
      "A fires 1 time; B fires 0 times",
      "A fires 0 times; B fires 0 times"
    ],
    "answer": 2,
    "explanation": "A statement-level trigger (without FOR EACH ROW) fires once per DML statement even if 0 rows match; a row-level trigger fires once per affected row (0 times here)."
  },
  {
    "id": 72,
    "conceptId": "9.1",
    "topic": "9. Stored Functions",
    "question": "Which function return header is valid in Oracle PL/SQL?",
    "code": "",
    "options": [
      "CREATE FUNCTION f RETURN VARCHAR2(30) IS",
      "CREATE FUNCTION f(RETURN VARCHAR2) IS",
      "CREATE FUNCTION f IS RETURN VARCHAR2",
      "CREATE FUNCTION f RETURN VARCHAR2 IS"
    ],
    "answer": 3,
    "explanation": "The RETURN clause in a function header sits before IS/AS and must specify an unconstrained datatype (`RETURN VARCHAR2`, never `RETURN VARCHAR2(30)`)."
  },
  {
    "id": 73,
    "conceptId": "3.6",
    "topic": "3. Control Structures",
    "question": "What is printed when this labeled nested loop runs?",
    "code": "BEGIN\n  <<outer_loop>>\n  FOR i IN 1..3 LOOP\n    FOR j IN 1..3 LOOP\n      IF j = 2 THEN\n        CONTINUE outer_loop;\n      END IF;\n      DBMS_OUTPUT.PUT(i || '-' || j || ' ');\n    END LOOP;\n  END LOOP outer_loop;\n  DBMS_OUTPUT.NEW_LINE;\nEND;\n/",
    "options": [
      "1-1 1-3 2-1 2-3 3-1 3-3",
      "1-1 2-1 3-1",
      "1-1",
      "1-1 1-2 2-1 2-2 3-1 3-2"
    ],
    "answer": 1,
    "explanation": "When j reaches 2, CONTINUE outer_loop immediately skips the remainder of both the inner loop and current outer iteration, jumping to the next i."
  },
  {
    "id": 74,
    "conceptId": "6.1",
    "topic": "6. Explicit Cursors",
    "question": "When does Oracle raise `INVALID_CURSOR` (`ORA-01001`)?",
    "code": "",
    "options": [
      "When FETCH or CLOSE runs on an unopened or closed cursor",
      "When a cursor SELECT query returns 0 rows cleanly",
      "When a cursor parameter specifies VARCHAR2(10)",
      "When open cursors exceed the database OPEN_CURSORS limit"
    ],
    "answer": 0,
    "explanation": "Calling FETCH or CLOSE on an unopened or already-closed cursor raises INVALID_CURSOR (ORA-01001)."
  },
  {
    "id": 75,
    "conceptId": "1.1",
    "topic": "1. Architecture & Blocks",
    "question": "A batch job updates 10,000 employee rows using a cursor FOR loop with a single UPDATE statement per iteration. How does Oracle execute this?",
    "code": "BEGIN\n  FOR r IN (SELECT employee_id FROM employees) LOOP\n    UPDATE employees SET bonus = 500 WHERE employee_id = r.employee_id;\n  END LOOP;\nEND;",
    "options": [
      "The SQL engine compiles the entire FOR loop natively inside SQL memory without context switching",
      "The PL/SQL engine switches context to the SQL engine 10,000 times during the loop",
      "Oracle rejects DML inside a cursor FOR loop at compile time with PLS-00428",
      "The PL/SQL engine buffers all 10,000 updates and sends 1 batch call to the SQL engine at END LOOP"
    ],
    "answer": 1,
    "explanation": "Each SQL statement hit inside a PL/SQL loop forces a context switch from the PL/SQL engine to the SQL engine (10,000 trips), unlike a single SQL UPDATE or FORALL."
  },
  {
    "id": 76,
    "conceptId": "2.1",
    "topic": "2. Variables & Datatypes",
    "question": "A variable is declared as `v_code CHAR(5);` with no initial assignment. What is its initial value?",
    "code": "",
    "options": [
      "Five blank spaces ('     ')",
      "An empty string ('') distinct from NULL",
      "PLS-00218 compile error because CHAR requires a default value",
      "NULL until a value is assigned"
    ],
    "answer": 3,
    "explanation": "An uninitialized CHAR variable defaults to NULL rather than blank spaces; fixed-width blank padding applies only after assigning a non-null string."
  },
  {
    "id": 77,
    "conceptId": "5.2",
    "topic": "5. Records & Collections",
    "question": "Which collection type is ready for immediate sparse key assignment without calling a constructor or `.EXTEND`?",
    "code": "",
    "options": [
      "VARRAY",
      "Nested Table",
      "Associative Array (INDEX BY)",
      "REF CURSOR"
    ],
    "answer": 2,
    "explanation": "Associative arrays (INDEX BY PLS_INTEGER or VARCHAR2) need neither a constructor call nor .EXTEND and work out-of-the-box in PL/SQL memory."
  },
  {
    "id": 78,
    "conceptId": "4.5",
    "topic": "4. SQL & Implicit Cursors",
    "question": "Immediately after a successful `UPDATE` that modifies 5 rows, what is the value of `SQL%ISOPEN`?",
    "code": "",
    "options": [
      "NULL",
      "5",
      "Always FALSE",
      "TRUE until COMMIT executes"
    ],
    "answer": 2,
    "explanation": "Oracle closes the implicit SQL cursor immediately after the SQL statement completes, so SQL%ISOPEN always evaluates to FALSE."
  },
  {
    "id": 79,
    "conceptId": "6.4",
    "topic": "6. Explicit Cursors",
    "question": "Why does the following parameterized cursor declaration fail compilation?",
    "code": "DECLARE\n  CURSOR c_emp (p_job VARCHAR2(10)) IS\n    SELECT last_name FROM employees WHERE job_id = p_job;\nBEGIN\n  NULL;\nEND;\n/",
    "options": [
      "Cursor parameters must include IN mode explicitly",
      "Cursor parameters cannot include datatype lengths such as VARCHAR2(10)",
      "Cursor parameters must be prefixed with :",
      "Parameterized cursors require a DEFAULT clause"
    ],
    "answer": 1,
    "explanation": "Cursor parameter types must remain unconstrained (e.g., VARCHAR2, NUMBER); writing VARCHAR2(10) fails compilation with PLS-00103."
  },
  {
    "id": 80,
    "conceptId": "1.2",
    "topic": "1. Architecture & Blocks",
    "question": "What happens when the following PL/SQL block is submitted to Oracle?",
    "code": "DECLARE\n  v_count NUMBER := 10;\nBEGIN\nEND;\n/",
    "options": [
      "Fails compilation with PLS-00103 (empty body)",
      "Raises ORA-06503: Function returned without value",
      "Compiles and finishes silently at runtime",
      "Assigns v_count and completes with no error"
    ],
    "answer": 0,
    "explanation": "PL/SQL requires at least one executable statement between BEGIN and END; an empty body raises PLS-00103 (use NULL; as a no-op)."
  },
  {
    "id": 81,
    "conceptId": "10.2",
    "topic": "10. Packages",
    "question": "If User A and User B are logged into the same Oracle database simultaneously and both invoke `counter_pkg.increment_and_show`, how is `v_calls` stored?",
    "code": "",
    "options": [
      "Only User A can access the package until User A logs out",
      "Each user session maintains its own private copy of package state variables",
      "Stored in a hidden database table committed after every call",
      "Shared in one global variable across User A and User B"
    ],
    "answer": 1,
    "explanation": "Package session state keeps variables alive for the login session, and each connected user gets their own private copy."
  },
  {
    "id": 82,
    "conceptId": "9.3",
    "topic": "9. Stored Functions",
    "question": "A stored function runs `COMMIT;` before returning a numeric tax rate, and is invoked inside `UPDATE employees SET bonus = get_rate();`. What error does Oracle raise?",
    "code": "",
    "options": [
      "ORA-14552 (cannot perform DDL/TCL in DML)",
      "ORA-04092 (cannot COMMIT inside trigger)",
      "ORA-06572 (Function has out arguments)",
      "ORA-01002 (cursor fetch out of sequence)"
    ],
    "answer": 0,
    "explanation": "Functions invoked inside a query or DML statement cannot execute COMMIT, ROLLBACK, or DDL, raising ORA-14552."
  },
  {
    "id": 83,
    "conceptId": "8.1",
    "topic": "8. Stored Procedures",
    "question": "Which command correctly invokes a zero-parameter procedure `refresh_cache` using SQL `CALL` syntax?",
    "code": "",
    "options": [
      "CALL refresh_cache();",
      "CALL refresh_cache;",
      "SELECT refresh_cache() FROM DUAL;",
      "CALL EXECUTE refresh_cache;"
    ],
    "answer": 0,
    "explanation": "SQL `CALL` syntax strictly requires parentheses even for zero-argument procedures (`CALL refresh_cache();`)."
  },
  {
    "id": 84,
    "conceptId": "2.2",
    "topic": "2. Variables & Datatypes",
    "question": "What happens at runtime if a PLS_INTEGER calculation exceeds 2,147,483,647?",
    "code": "DECLARE\n  v_num PLS_INTEGER := 2147483647;\nBEGIN\n  v_num := v_num + 1;\nEND;\n/",
    "options": [
      "Oracle promotes v_num automatically to NUMBER(38)",
      "It wraps around silently to -2,147,483,648",
      "It raises ORA-01426: numeric overflow",
      "It truncates to 2,147,483,647 without error"
    ],
    "answer": 2,
    "explanation": "Exceeding the signed 32-bit range of PLS_INTEGER (+2,147,483,647) raises ORA-01426: numeric overflow."
  },
  {
    "id": 85,
    "conceptId": "5.2",
    "topic": "5. Records & Collections",
    "question": "Which statement correctly distinguishes a VARRAY from a Nested Table?",
    "code": "",
    "options": [
      "VARRAYs accept VARCHAR2 string keys, whereas Nested Tables accept integer keys only",
      "VARRAYs cannot be stored in database table columns, whereas Associative Arrays can",
      "Nested tables have a fixed upper bound declared in TYPE, whereas VARRAYs grow infinitely",
      "VARRAYs have a fixed max size and remain always dense (no .DELETE(i)), whereas Nested Tables allow .DELETE(i)"
    ],
    "answer": 3,
    "explanation": "VARRAYs enforce a declared max bound (VARRAY(N)) and stay dense (disallowing single-element .DELETE(i)), whereas Nested Tables are unbounded and can become sparse via .DELETE(i)."
  },
  {
    "id": 86,
    "conceptId": "11.4",
    "topic": "11. Database Triggers",
    "question": "How does `PRAGMA AUTONOMOUS_TRANSACTION` help an audit trigger persist an error log even when the main DML transaction fails or rolls back?",
    "code": "",
    "options": [
      "Suspends the main transaction, runs an independent transaction, and resumes",
      "Defers trigger firing until the caller explicitly issues COMMIT",
      "Converts a row-level table trigger into an INSTEAD OF trigger",
      "Disables ROLLBACK across the caller's entire active database session"
    ],
    "answer": 0,
    "explanation": "PRAGMA AUTONOMOUS_TRANSACTION pauses the caller's transaction so the trigger can commit/rollback its own independent audit transaction."
  },
  {
    "id": 87,
    "conceptId": "4.3",
    "topic": "4. SQL & Implicit Cursors",
    "question": "If `employees` has 107 rows with non-null employee_id values, how many rows are deleted by this block?",
    "code": "DECLARE\n  employee_id NUMBER := 105;\nBEGIN\n  DELETE FROM employees WHERE employee_id = employee_id;\nEND;\n/",
    "options": [
      "1 row (employee 105 only)",
      "All 107 rows (entire table)",
      "Raises ORA-01422 at runtime",
      "0 rows (raises PLS-00307)"
    ],
    "answer": 1,
    "explanation": "In SQL inside PL/SQL, table columns take precedence over identically named PL/SQL variables, turning WHERE employee_id = employee_id into a column self-comparison that deletes every row."
  },
  {
    "id": 88,
    "conceptId": "3.3",
    "topic": "3. Control Structures",
    "question": "Why does the loop below turn into an infinite loop?",
    "code": "DECLARE\n  v_cnt NUMBER;\nBEGIN\n  LOOP\n    v_cnt := v_cnt + 1;\n    EXIT WHEN v_cnt = 5;\n  END LOOP;\nEND;\n/",
    "options": [
      "Compilation requires PLS_INTEGER for loop counters",
      "Basic LOOP requires CONTINUE before EXIT WHEN",
      "v_cnt stays NULL, so v_cnt = 5 is never TRUE",
      "EXIT WHEN rejects equality tests with integers"
    ],
    "answer": 2,
    "explanation": "Uninitialized v_cnt starts as NULL; NULL + 1 remains NULL indefinitely, so `v_cnt = 5` never becomes TRUE."
  },
  {
    "id": 89,
    "conceptId": "7.2",
    "topic": "7. Exception Handling",
    "question": "You want to catch `ORA-02292: child record found` by name when deleting a parent department. Which syntax correctly associates a custom name with that Oracle error?",
    "code": "",
    "options": [
      "e_child EXCEPTION := -2292;",
      "RAISE_APPLICATION_ERROR(e_child, -2292);",
      "e_child EXCEPTION; PRAGMA EXCEPTION_INIT(e_child, -2292);",
      "PRAGMA EXCEPTION_INIT(-2292, e_child);"
    ],
    "answer": 2,
    "explanation": "Declare an EXCEPTION identifier first, then map it to the negative Oracle error number with PRAGMA EXCEPTION_INIT(e_name, -number)."
  },
  {
    "id": 90,
    "conceptId": "2.1",
    "topic": "2. Variables & Datatypes",
    "question": "A PL/SQL variable declared as VARCHAR2(10000) holds 5,000 bytes and is inserted directly into a standard SQL VARCHAR2(4000) table column (MAX_STRING_SIZE = STANDARD). What happens?",
    "code": "",
    "options": [
      "PL/SQL rejects strings larger than 4,000 bytes during variable assignment",
      "The INSERT fails with ORA-01461 or ORA-12899 on the 4,000-byte SQL limit",
      "Oracle auto-expands the table column up to 32,767 bytes at runtime",
      "Oracle silently truncates the string to 4,000 bytes during INSERT"
    ],
    "answer": 1,
    "explanation": "PL/SQL VARCHAR2 allows up to 32,767 bytes, whereas standard SQL VARCHAR2 columns cap at 4,000 bytes; inserting 5,000 bytes triggers ORA-01461 or ORA-12899."
  },
  {
    "id": 91,
    "conceptId": "6.5",
    "topic": "6. Explicit Cursors",
    "question": "What is the purpose of `WHERE CURRENT OF c_lock` inside a cursor loop?",
    "code": "",
    "options": [
      "Re-executes the c_lock query from the first row after each update",
      "Releases row locks immediately while keeping the c_lock pointer open",
      "Prevents other user sessions from querying the table during the transaction",
      "Targets the exact row currently fetched by c_lock for UPDATE or DELETE"
    ],
    "answer": 3,
    "explanation": "WHERE CURRENT OF <cursor> targets the exact row currently pointed to by a FOR UPDATE cursor for UPDATE or DELETE."
  },
  {
    "id": 92,
    "conceptId": "9.3",
    "topic": "9. Stored Functions",
    "question": "A stored function inserts an audit row into `audit_log` (without autonomous transaction) and is called inside `SELECT get_tax(salary) FROM employees;`. What happens?",
    "code": "",
    "options": [
      "Executes cleanly and inserts one audit row per employee",
      "Raises ORA-14551: cannot perform a DML operation inside a query",
      "Inserts rows cleanly only when COMMIT is omitted inside the function",
      "Fails at compile time with PLS-00382: expression of wrong type"
    ],
    "answer": 1,
    "explanation": "Functions invoked inside a SQL SELECT query cannot execute standard DML (INSERT/UPDATE/DELETE/MERGE), raising ORA-14551."
  },
  {
    "id": 93,
    "conceptId": "1.6",
    "topic": "1. Architecture & Blocks",
    "question": "What error is raised at runtime when executing this dynamic SQL statement?",
    "code": "BEGIN\n  EXECUTE IMMEDIATE 'TRUNCATE TABLE temp_audit;';\nEND;\n/",
    "options": [
      "PLS-00103: Encountered the symbol 'TRUNCATE'",
      "ORA-00911: invalid character",
      "No error occurs; SQL strings require a trailing semicolon",
      "ORA-00903: invalid table name"
    ],
    "answer": 1,
    "explanation": "Single SQL statements passed to EXECUTE IMMEDIATE must NOT contain a trailing semicolon inside the quotes; doing so raises ORA-00911."
  },
  {
    "id": 94,
    "conceptId": "8.3",
    "topic": "8. Stored Procedures",
    "question": "Given `PROCEDURE adj(p_id NUMBER, p_amt NUMBER DEFAULT 100, p_pct NUMBER DEFAULT 0.1)`, which invocation causes `PLS-00312`?",
    "code": "",
    "options": [
      "adj(p_id => 10, 500);",
      "adj(p_pct => 0.2, p_id => 10);",
      "adj(10);",
      "adj(10, p_pct => 0.2);"
    ],
    "answer": 0,
    "explanation": "In mixed parameter passing, positional arguments must come first; placing positional `500` after named `p_id => 10` raises PLS-00312."
  },
  {
    "id": 95,
    "conceptId": "3.5",
    "topic": "3. Control Structures",
    "question": "What is the output of this numeric FOR loop?",
    "code": "BEGIN\n  FOR i IN REVERSE 5..1 LOOP\n    DBMS_OUTPUT.PUT_LINE(i);\n  END LOOP;\n  DBMS_OUTPUT.PUT_LINE('DONE');\nEND;\n/",
    "options": [
      "Prints 1, 2, 3, 4, 5, DONE",
      "Prints only DONE",
      "Fails compilation with PLS-00103",
      "Prints 5, 4, 3, 2, 1, DONE"
    ],
    "answer": 1,
    "explanation": "Even with REVERSE, bounds must be written as lower..upper (1..5). Writing 5..1 means lower > upper, so the loop body runs 0 times cleanly and prints DONE."
  },
  {
    "id": 96,
    "conceptId": "4.1",
    "topic": "4. SQL & Implicit Cursors",
    "question": "Which statement correctly extracts a single employee row into PL/SQL without compilation errors?",
    "code": "",
    "options": [
      "INTO v_name, v_sal SELECT first_name, salary FROM employees WHERE employee_id = 100;",
      "SELECT first_name, salary INTO v_name, v_sal FROM employees;",
      "SELECT first_name, salary INTO v_name, v_sal FROM employees WHERE employee_id = 100;",
      "SELECT first_name, salary FROM employees WHERE employee_id = 100;"
    ],
    "answer": 2,
    "explanation": "Static SELECT in PL/SQL requires INTO right after the SELECT list and must match exactly 1 row (assuming employee_id 100 is unique)."
  },
  {
    "id": 97,
    "conceptId": "7.5",
    "topic": "7. Exception Handling",
    "question": "What is printed when this nested block executes?",
    "code": "BEGIN\n  DECLARE\n    v_x VARCHAR2(2) := 'TOOLONG';\n  BEGIN\n    DBMS_OUTPUT.PUT_LINE('Inner Begin');\n  EXCEPTION\n    WHEN VALUE_ERROR THEN\n      DBMS_OUTPUT.PUT_LINE('Inner Caught');\n  END;\nEXCEPTION\n  WHEN VALUE_ERROR THEN\n    DBMS_OUTPUT.PUT_LINE('Outer Caught');\nEND;\n/",
    "options": [
      "Crashes unhandled with ORA-06502",
      "Inner Begin then Inner Caught",
      "Outer Caught",
      "Inner Caught"
    ],
    "answer": 2,
    "explanation": "Errors occurring during DECLARE initialization bypass that block's own EXCEPTION section and propagate immediately to the enclosing outer block's handler."
  },
  {
    "id": 98,
    "conceptId": "5.2",
    "topic": "5. Records & Collections",
    "question": "What happens when the following block compiles or runs?",
    "code": "DECLARE\n  TYPE t_map IS TABLE OF NUMBER INDEX BY VARCHAR2(20);\n  v_sal t_map;\nBEGIN\n  v_sal('IT') := 9000;\n  v_sal.EXTEND;\nEND;\n/",
    "options": [
      "Fails compilation because INDEX BY rejects VARCHAR2 keys",
      "Raises ORA-06531: COLLECTION_IS_NULL at runtime",
      "Extends v_sal cleanly to allow a second key assignment",
      "Fails because .EXTEND is invalid on an Associative Array"
    ],
    "answer": 3,
    "explanation": "Associative arrays accept string or PLS_INTEGER keys directly without initialization, and calling .EXTEND on one is illegal."
  },
  {
    "id": 99,
    "conceptId": "10.2",
    "topic": "10. Packages",
    "question": "When is it completely valid to create a Package Specification with NO Package Body (a Bodiless Package)?",
    "code": "",
    "options": [
      "When Spec procedures have implementations stored externally in Java",
      "When the Spec declares only constants, variables, types, or exceptions",
      "When overloaded subprograms are defined inside standalone procedures",
      "When package variables need to be shared globally across database sessions"
    ],
    "answer": 1,
    "explanation": "If a Package Spec contains only constants, variables, types, or exceptions (and no procedures, functions, or full cursor definitions needing implementation), no Body is needed."
  },
  {
    "id": 100,
    "conceptId": "11.3",
    "topic": "11. Database Triggers",
    "question": "In a combined trigger `BEFORE INSERT OR UPDATE OR DELETE ON employees FOR EACH ROW`, someone runs `UPDATE employees SET department_id = 50;`. What does `IF UPDATING('SALARY') THEN` return?",
    "code": "",
    "options": [
      "Evaluates to TRUE",
      "Evaluates to NULL (unknown)",
      "Raises ORA-04076 (invalid specification)",
      "Evaluates to FALSE"
    ],
    "answer": 3,
    "explanation": "UPDATING('COLUMN_NAME') is case-insensitive and returns TRUE only if that specific column was targeted by the UPDATE's SET clause."
  },
  {
    "id": 101,
    "conceptId": "1.4",
    "topic": "1. Architecture & Blocks",
    "question": "What is printed when SERVEROUTPUT is ON and this nested block runs?",
    "code": "<<outer_blk>>\nDECLARE\n  v_val NUMBER := 10;\nBEGIN\n  DECLARE\n    v_val NUMBER := 25;\n  BEGIN\n    DBMS_OUTPUT.PUT_LINE(v_val + outer_blk.v_val);\n  END;\nEND outer_blk;\n/",
    "options": [
      "35",
      "20",
      "PLS-00201: identifier 'OUTER_BLK.V_VAL' must be declared",
      "50"
    ],
    "answer": 0,
    "explanation": "Inside the nested block, v_val refers to the shadowed inner variable (25), while outer_blk.v_val accesses the labeled outer variable (10), totaling 35."
  },
  {
    "id": 102,
    "conceptId": "10.1",
    "topic": "10. Packages",
    "question": "You fix a calculation bug inside a Package Body without modifying the Package Specification. What happens to standalone procedures and triggers that depend on `emp_pkg`?",
    "code": "",
    "options": [
      "All dependent procedures remain VALID automatically",
      "Only database triggers invalidate while procedures remain VALID",
      "All dependent standalone procedures become INVALID immediately",
      "Dependent callers must be dropped and recreated manually"
    ],
    "answer": 0,
    "explanation": "Because external callers depend on the Package Specification, recompiling only the Package Body leaves callers VALID."
  },
  {
    "id": 103,
    "conceptId": "6.3",
    "topic": "6. Explicit Cursors",
    "question": "What occurs if a Cursor FOR loop is written as `FOR r_emp IN (SELECT employee_id FROM employees) LOOP ... END LOOP;` and `r_emp.employee_id` is printed after `END LOOP;`?",
    "code": "",
    "options": [
      "Raises INVALID_CURSOR (ORA-01001) at runtime",
      "Prints NULL after loop completion",
      "Prints the last employee_id fetched",
      "Fails compilation with PLS-00201 (out of scope)"
    ],
    "answer": 3,
    "explanation": "The loop record r_emp is implicitly created for the loop and destroyed at END LOOP;; accessing it outside fails with PLS-00201."
  },
  {
    "id": 104,
    "conceptId": "4.4",
    "topic": "4. SQL & Implicit Cursors",
    "question": "Where is direct COMMIT or ROLLBACK syntax allowed in PL/SQL?",
    "code": "",
    "options": [
      "Database triggers and anonymous blocks (banned in stored procedures)",
      "Anonymous blocks and stored procedures (banned in triggers and SQL-called functions)",
      "Stored functions invoked from SELECT queries (banned in stored procedures)",
      "SQL*Plus command scripts only (banned inside all PL/SQL blocks)"
    ],
    "answer": 1,
    "explanation": "TCL statements (COMMIT/ROLLBACK/SAVEPOINT) run directly in blocks and procedures, but are banned in normal triggers (ORA-04092) and SQL-called functions (ORA-14552)."
  },
  {
    "id": 105,
    "conceptId": "7.2",
    "topic": "7. Exception Handling",
    "question": "Where must `PRAGMA EXCEPTION_INIT(e_err, -1400);` appear in an anonymous block?",
    "code": "",
    "options": [
      "Directly before the DECLARE keyword as a block pragma",
      "Inside the EXCEPTION section right above WHEN e_err",
      "Inside DECLARE immediately following the `e_err EXCEPTION;` declaration",
      "Inside BEGIN right before the INSERT statement that may fail"
    ],
    "answer": 2,
    "explanation": "PRAGMA EXCEPTION_INIT is a compile-time directive placed in the DECLARE section after declaring the user exception."
  },
  {
    "id": 106,
    "conceptId": "9.2",
    "topic": "9. Stored Functions",
    "question": "What error occurs when executing `EXEC get_annual_sal(100);` or calling `get_annual_sal(100);` as a standalone PL/SQL statement?",
    "code": "",
    "options": [
      "ORA-14551: cannot perform a DML operation inside a query",
      "PLS-00221: 'GET_ANNUAL_SAL' is not a procedure or is undefined",
      "Executes cleanly and discards the returned salary",
      "ORA-06503: PL/SQL: Function returned without value"
    ],
    "answer": 1,
    "explanation": "A function must be called as part of an expression (assignment, comparison, SELECT, DBMS_OUTPUT); invoking it standalone raises PLS-00221."
  },
  {
    "id": 107,
    "conceptId": "11.3",
    "topic": "11. Database Triggers",
    "question": "Which set of conditional boolean predicates lets one combined DML trigger branch according to the triggering operation?",
    "code": "",
    "options": [
      "INSERTING, UPDATING, DELETING",
      "IS_INSERT, IS_UPDATE, IS_DELETE",
      "SQL%INSERT, SQL%UPDATE, SQL%DELETE",
      "BEFORE_INSERT, BEFORE_UPDATE, BEFORE_DELETE"
    ],
    "answer": 0,
    "explanation": "PL/SQL provides the built-in trigger predicates INSERTING, UPDATING (with optional column argument), and DELETING."
  },
  {
    "id": 108,
    "conceptId": "5.2",
    "topic": "5. Records & Collections",
    "question": "Which of the three PL/SQL collection types CANNOT be used as the datatype of a database table column?",
    "code": "",
    "options": [
      "Associative Array (INDEX BY)",
      "VARRAY",
      "Nested Table",
      "All three can be stored in table columns"
    ],
    "answer": 0,
    "explanation": "Associative arrays exist strictly in PL/SQL memory and cannot be stored as database table columns, whereas Nested Tables and VARRAYs can."
  },
  {
    "id": 109,
    "conceptId": "2.1",
    "topic": "2. Variables & Datatypes",
    "question": "What occurs when this block executes?",
    "code": "DECLARE\n  v_amt NUMBER(5, 2);\nBEGIN\n  v_amt := 12.349;\n  DBMS_OUTPUT.PUT_LINE(v_amt);\n  v_amt := 1234.56;\nEND;\n/",
    "options": [
      "Crashes immediately on 12.349 with ORA-06502",
      "Prints 12.35, then stores 123.56 after truncating the leftmost digit",
      "Prints 12.35, then crashes with ORA-06502 on 1234.56",
      "Prints 12.34, then prints 1234.56 cleanly"
    ],
    "answer": 2,
    "explanation": "NUMBER(5, 2) allows 3 integer digits and 2 decimal digits. 12.349 rounds to 12.35 cleanly, whereas 1234.56 has 4 integer digits and raises ORA-06502."
  },
  {
    "id": 110,
    "conceptId": "3.2",
    "topic": "3. Control Structures",
    "question": "What does this simple CASE expression print?",
    "code": "DECLARE\n  v_status VARCHAR2(10) := NULL;\n  v_label  VARCHAR2(10);\nBEGIN\n  v_label := CASE v_status\n               WHEN NULL THEN 'MISSING'\n               ELSE 'OK'\n             END;\n  DBMS_OUTPUT.PUT_LINE(v_label);\nEND;\n/",
    "options": [
      "ORA-06592: CASE not found",
      "NULL",
      "OK",
      "MISSING"
    ],
    "answer": 2,
    "explanation": "Simple `CASE v_status WHEN NULL` checks `v_status = NULL`, which is never TRUE even when v_status is NULL; use searched `CASE WHEN v_status IS NULL` instead."
  },
  {
    "id": 111,
    "conceptId": "8.2",
    "topic": "8. Stored Procedures",
    "question": "What happens if a formal procedure parameter specifies a precision or length such as `p_name IN VARCHAR2(50)`?",
    "code": "",
    "options": [
      "Compilation fails with PLS-00103 on constrained parameter width",
      "It compiles cleanly when a DEFAULT expression is provided",
      "Oracle allocates a 50-byte string buffer at procedure entry",
      "Oracle truncates incoming names longer than 50 characters silently"
    ],
    "answer": 0,
    "explanation": "Formal parameter declarations in procedures and functions specify unconstrained datatypes (VARCHAR2, NUMBER) without widths (or use %TYPE)."
  },
  {
    "id": 112,
    "conceptId": "6.4",
    "topic": "6. Explicit Cursors",
    "question": "Compare a Strong REF CURSOR vs. a Weak REF CURSOR (`SYS_REFCURSOR`). Which statement is true?",
    "code": "",
    "options": [
      "SYS_REFCURSOR is an example of a Strong REF CURSOR tied to employees%ROWTYPE",
      "A Weak REF CURSOR enforces a fixed RETURN record structure at compile time",
      "A Strong REF CURSOR includes a RETURN clause and catches column mismatches at compile time (PLS-00382)",
      "Both Strong and Weak REF CURSORs support `FOR r IN v_rc LOOP` cursor FOR syntax"
    ],
    "answer": 2,
    "explanation": "Strong REF CURSORs define a RETURN clause (compile-time PLS-00382 check), whereas Weak REF CURSORs like SYS_REFCURSOR omit RETURN and check at runtime."
  },
  {
    "id": 113,
    "conceptId": "7.1",
    "topic": "7. Exception Handling",
    "question": "Assuming invalid string `'abc'`, which exceptions do blocks A and B raise respectively?",
    "code": "-- Block A (PL/SQL assignment)\nDECLARE v_n NUMBER; BEGIN v_n := TO_NUMBER('abc'); END;\n\n-- Block B (SQL query inside PL/SQL)\nDECLARE v_n NUMBER; BEGIN SELECT TO_NUMBER('abc') INTO v_n FROM DUAL; END;",
    "options": [
      "Block A: VALUE_ERROR | Block B: INVALID_NUMBER",
      "Block A: INVALID_NUMBER | Block B: INVALID_NUMBER",
      "Block A: INVALID_NUMBER | Block B: VALUE_ERROR",
      "Block A: VALUE_ERROR | Block B: VALUE_ERROR"
    ],
    "answer": 0,
    "explanation": "Conversion failure inside procedural PL/SQL raises VALUE_ERROR (ORA-06502), whereas conversion failure inside a SQL statement raises INVALID_NUMBER (ORA-01722)."
  },
  {
    "id": 114,
    "conceptId": "3.5",
    "topic": "3. Control Structures",
    "question": "What happens when this numeric FOR loop compiles?",
    "code": "BEGIN\n  FOR i IN 1..5 LOOP\n    i := i + 1;\n  END LOOP;\n  DBMS_OUTPUT.PUT_LINE(i);\nEND;\n/",
    "options": [
      "Fails compilation on i := i + 1 and PUT_LINE(i)",
      "Prints 1, 3, 5, and 6 without error",
      "Prints 6 cleanly after loop finishes",
      "Raises ORA-06502 at runtime on i := i + 1"
    ],
    "answer": 0,
    "explanation": "A FOR loop counter is an implicitly declared read-only PLS_INTEGER (PLS-00363 on assignment) destroyed at END LOOP; (PLS-00201 outside)."
  },
  {
    "id": 115,
    "conceptId": "4.2",
    "topic": "4. SQL & Implicit Cursors",
    "question": "Which Oracle exception is raised when SELECT ... INTO finds 3 matching rows?",
    "code": "",
    "options": [
      "TOO_MANY_ROWS (ORA-01422)",
      "NO_DATA_FOUND (ORA-01403)",
      "VALUE_ERROR (ORA-06502)",
      "CURSOR_ALREADY_OPEN (ORA-06511)"
    ],
    "answer": 0,
    "explanation": "SELECT ... INTO expects at most 1 row; 2 or more matching rows raise TOO_MANY_ROWS (ORA-01422)."
  },
  {
    "id": 116,
    "conceptId": "5.1",
    "topic": "5. Records & Collections",
    "question": "What happens when the following block compiles?",
    "code": "DECLARE\n  r1 employees%ROWTYPE;\n  r2 employees%ROWTYPE;\nBEGIN\n  r1.employee_id := 100;\n  r2 := r1;\n  IF r1 = r2 THEN\n    DBMS_OUTPUT.PUT_LINE('EQUAL');\n  END IF;\nEND;\n/",
    "options": [
      "Fails compilation on r2 := r1",
      "Prints EQUAL",
      "Fails compilation on IF r1 = r2",
      "Prints nothing"
    ],
    "answer": 2,
    "explanation": "Whole-record assignment (r2 := r1) works for matching types, but direct record comparison (r1 = r2 or r1 IS NULL) fails compilation with PLS-00306."
  },
  {
    "id": 117,
    "conceptId": "2.2",
    "topic": "2. Variables & Datatypes",
    "question": "Why is PLS_INTEGER preferred over NUMBER for intensive loop counters in PL/SQL?",
    "code": "",
    "options": [
      "PLS_INTEGER never raises an overflow exception even past 2 billion",
      "PLS_INTEGER uses CPU hardware integer arithmetic instead of Oracle's decimal math library",
      "PLS_INTEGER stores floating-point decimals up to 38 digits of precision",
      "PLS_INTEGER can be used directly as a database table column datatype"
    ],
    "answer": 1,
    "explanation": "PLS_INTEGER uses native CPU hardware integer math (faster than NUMBER's decimal library) across -2,147,483,648 to +2,147,483,647."
  },
  {
    "id": 118,
    "conceptId": "11.4",
    "topic": "11. Database Triggers",
    "question": "You add `PRAGMA AUTONOMOUS_TRANSACTION;` to an audit trigger so it logs attempts even if the caller rolls back, insert a row into `audit_log`, and forget to write `COMMIT;` or `ROLLBACK;` before `END;`. What happens at runtime?",
    "code": "",
    "options": [
      "Oracle auto-commits the audit row upon reaching END;",
      "ORA-04092: cannot COMMIT in a trigger",
      "The trigger merges back into the main transaction cleanly",
      "Oracle raises ORA-06519: active autonomous transaction detected and rolled back"
    ],
    "answer": 3,
    "explanation": "An autonomous transaction must explicitly conclude with COMMIT or ROLLBACK before returning; otherwise Oracle rolls it back and raises ORA-06519."
  },
  {
    "id": 119,
    "conceptId": "1.3",
    "topic": "1. Architecture & Blocks",
    "question": "What is the result of compiling and running this block in SQL*Plus?",
    "code": "DECLARE\n  v_bonus NUMBER := 100;\nBEGIN\n  v_bonus = 500;\n  DBMS_OUTPUT.PUT_LINE(v_bonus);\nEND;\n/",
    "options": [
      "It fails compilation with PLS-00103 at v_bonus = 500;",
      "It prints 100 because = performs comparison rather than assignment",
      "It prints 500",
      "It fails at runtime with ORA-06502 numeric or value error"
    ],
    "answer": 0,
    "explanation": "PL/SQL requires := for variable assignment; writing = as an assignment statement triggers PLS-00103 at compile time."
  },
  {
    "id": 120,
    "conceptId": "10.1",
    "topic": "10. Packages",
    "question": "What happens if a developer runs `EXEC emp_pkg;` on the package name itself in SQL*Plus?",
    "code": "",
    "options": [
      "Resets all package session state variables to default values",
      "Fails unless qualified as `package_name.procedure_name`",
      "Executes the first procedure listed in the Package Specification",
      "Runs the package's one-time initialization block silently"
    ],
    "answer": 1,
    "explanation": "A package is a container, not a standalone executable procedure; callers must always invoke `package_name.procedure_name`."
  },
  {
    "id": 121,
    "conceptId": "3.1",
    "topic": "3. Control Structures",
    "question": "Why does the following IF-block structure fail compilation?",
    "code": "BEGIN\n  IF 10 = 20 THEN\n    DBMS_OUTPUT.PUT_LINE('A');\n  ELSE IF 10 = 10 THEN\n    DBMS_OUTPUT.PUT_LINE('B');\n  END IF;\nEND;\n/",
    "options": [
      "ELSEIF must be written without space, whereas ELSE IF is treated as PLS-00201",
      "ELSE IF starts a nested IF inside ELSE and requires a second matching END IF;",
      "DBMS_OUTPUT.PUT_LINE cannot appear inside conditional branches",
      "PL/SQL prohibits numeric equality tests inside IF"
    ],
    "answer": 1,
    "explanation": "In PL/SQL, the multi-branch keyword is ELSIF. Writing two words `ELSE IF` opens a nested IF inside ELSE, leaving one END IF missing."
  },
  {
    "id": 122,
    "conceptId": "7.5",
    "topic": "7. Exception Handling",
    "question": "What does a bare `RAISE;` statement (with no exception name) do inside a `WHEN OTHERS` handler?",
    "code": "",
    "options": [
      "Converts any Oracle error into ORA-06510",
      "Re-throws the exact currently active exception outward to the enclosing caller/block",
      "Clears SQLCODE back to 0 and resumes the next statement",
      "Fails compilation with PLS-00103 because RAISE requires an exception name"
    ],
    "answer": 1,
    "explanation": "Inside an EXCEPTION handler, bare `RAISE;` re-propagates the active exception unchanged after local logging or cleanup."
  },
  {
    "id": 123,
    "conceptId": "6.2",
    "topic": "6. Explicit Cursors",
    "question": "What happens if you check `c_emp%FOUND` after calling `CLOSE c_emp;`?",
    "code": "",
    "options": [
      "Returns NULL",
      "Returns FALSE",
      "Raises INVALID_CURSOR (ORA-01001)",
      "Returns the result from the last FETCH"
    ],
    "answer": 2,
    "explanation": "Only %ISOPEN can be inspected when a cursor is closed (returning FALSE); checking %FOUND, %NOTFOUND, or %ROWCOUNT after CLOSE raises INVALID_CURSOR (ORA-01001)."
  },
  {
    "id": 124,
    "conceptId": "2.5",
    "topic": "2. Variables & Datatypes",
    "question": "Suppose `employees.employee_id` has a NOT NULL constraint and a DEFAULT value of 1 in the database table. What happens here?",
    "code": "DECLARE\n  v_id employees.employee_id%TYPE;\nBEGIN\n  DBMS_OUTPUT.PUT_LINE(NVL(TO_CHAR(v_id), 'EMPTY'));\nEND;\n/",
    "options": [
      "Prints EMPTY (NOT NULL and DEFAULT are not copied)",
      "Prints 1 from the table column DEFAULT",
      "Raises ORA-06502 when PUT_LINE executes",
      "Fails compilation with PLS-00218"
    ],
    "answer": 0,
    "explanation": "Anchoring via %TYPE to a database column inherits datatype and length/precision only; it does NOT inherit NOT NULL constraints or DEFAULT values."
  },
  {
    "id": 125,
    "conceptId": "11.5",
    "topic": "11. Database Triggers",
    "question": "Which DML operation is the well-known EXCEPTION that does NOT cause `ORA-04091` (mutating table) inside a `FOR EACH ROW` trigger querying the same table?",
    "code": "",
    "options": [
      "DELETE with a WHERE clause",
      "Single-row `INSERT INTO tbl VALUES (...)`",
      "Multi-row UPDATE",
      "`INSERT INTO tbl SELECT ... FROM other_tbl`"
    ],
    "answer": 1,
    "explanation": "A single-row `INSERT INTO tbl VALUES (...)` does not put the table into a mutating state for its own row trigger, whereas UPDATE, DELETE, and INSERT...SELECT do."
  },
  {
    "id": 126,
    "conceptId": "5.3",
    "topic": "5. Records & Collections",
    "question": "What exception occurs when accessing `v_list(3)` in this initialized Nested Table?",
    "code": "DECLARE\n  TYPE t_list IS TABLE OF VARCHAR2(10);\n  v_list t_list := t_list('A', 'B');\nBEGIN\n  v_list(3) := 'C';\nEND;\n/",
    "options": [
      "SUBSCRIPT_OUTSIDE_LIMIT (ORA-06532)",
      "NO_DATA_FOUND (ORA-01403)",
      "SUBSCRIPT_BEYOND_COUNT (ORA-06533)",
      "COLLECTION_IS_NULL (ORA-06531)"
    ],
    "answer": 2,
    "explanation": "v_list is initialized with 2 slots; reading or assigning index 3 without first calling .EXTEND raises SUBSCRIPT_BEYOND_COUNT (ORA-06533)."
  },
  {
    "id": 127,
    "conceptId": "1.5",
    "topic": "1. Architecture & Blocks",
    "question": "What happens when this block compiles with SERVEROUTPUT ON?",
    "code": "DECLARE\n  v_active BOOLEAN := TRUE;\nBEGIN\n  DBMS_OUTPUT.PUT_LINE(v_active);\nEND;\n/",
    "options": [
      "Prints a blank line",
      "Prints the digit 1",
      "Raises PLS-00306 error",
      "Prints the string TRUE"
    ],
    "answer": 2,
    "explanation": "DBMS_OUTPUT.PUT_LINE has no overload accepting BOOLEAN; passing a BOOLEAN fails compilation with PLS-00306."
  },
  {
    "id": 128,
    "conceptId": "4.2",
    "topic": "4. SQL & Implicit Cursors",
    "question": "Assuming department 999 has zero employees, what does this block print?",
    "code": "DECLARE\n  v_cnt NUMBER;\nBEGIN\n  SELECT COUNT(*) INTO v_cnt FROM employees WHERE department_id = 999;\n  DBMS_OUTPUT.PUT_LINE('Count=' || v_cnt);\nEXCEPTION\n  WHEN NO_DATA_FOUND THEN\n    DBMS_OUTPUT.PUT_LINE('NO_ROWS');\nEND;\n/",
    "options": [
      "NO_ROWS",
      "Count=0",
      "ORA-01422: exact fetch returns more than requested number of rows",
      "Count="
    ],
    "answer": 1,
    "explanation": "An aggregate query without GROUP BY always returns 1 row (0 for COUNT, NULL for MAX/SUM/AVG), so it never raises NO_DATA_FOUND."
  },
  {
    "id": 129,
    "conceptId": "7.4",
    "topic": "7. Exception Handling",
    "question": "What value does `SQLCODE` return when called inside a normal `BEGIN` section where no exception has occurred?",
    "code": "",
    "options": [
      "0",
      "-1",
      "100",
      "NULL"
    ],
    "answer": 0,
    "explanation": "When no error is active, SQLCODE returns 0."
  },
  {
    "id": 130,
    "conceptId": "2.4",
    "topic": "2. Variables & Datatypes",
    "question": "Which declaration line fails compilation with PLS-00218?",
    "code": "DECLARE\n  c_rate CONSTANT NUMBER := 0.18;\n  v_dept VARCHAR2(10) DEFAULT 'SALES';\n  v_code VARCHAR2(10) NOT NULL;\nBEGIN\n  NULL;\nEND;\n/",
    "options": [
      "v_dept VARCHAR2(10) DEFAULT 'SALES';",
      "c_rate CONSTANT NUMBER := 0.18;",
      "All three declarations compile cleanly",
      "v_code VARCHAR2(10) NOT NULL;"
    ],
    "answer": 3,
    "explanation": "A variable constrained with NOT NULL must have an initial assignment in DECLARE; omitting it raises PLS-00218."
  },
  {
    "id": 131,
    "conceptId": "5.5",
    "topic": "5. Records & Collections",
    "question": "How many SQL statements or procedural branches can appear inside a single FORALL statement?",
    "code": "",
    "options": [
      "One DML statement plus one IF check",
      "One DML statement and one DBMS_OUTPUT.PUT_LINE call",
      "Multiple DML statements wrapped inside BEGIN ... END;",
      "Strictly one single SQL DML statement (INSERT, UPDATE, DELETE, or MERGE)"
    ],
    "answer": 3,
    "explanation": "FORALL allows only one single SQL DML statement—no IF conditions, BEGIN...END blocks, or DBMS_OUTPUT calls inside it."
  },
  {
    "id": 132,
    "conceptId": "11.5",
    "topic": "11. Database Triggers",
    "question": "A user runs `UPDATE employees SET salary = 8000 WHERE employee_id = 100;`. A `BEFORE UPDATE FOR EACH ROW` trigger on `employees` runs `SELECT MAX(salary) INTO v_max FROM employees;`. What happens?",
    "code": "",
    "options": [
      "Compiles cleanly only if FOR UPDATE is omitted",
      "Raises ORA-04091: table EMPLOYEES is mutating, trigger/function may not see it",
      "v_max receives the current maximum salary before the update",
      "Raises ORA-04092: cannot query inside a trigger"
    ],
    "answer": 1,
    "explanation": "A `FOR EACH ROW` trigger cannot query or modify the same table currently mid-modification (`UPDATE`, `DELETE`, `INSERT...SELECT`), raising ORA-04091."
  },
  {
    "id": 133,
    "conceptId": "1.5",
    "topic": "1. Architecture & Blocks",
    "question": "With SERVEROUTPUT ON, what is displayed after running this block?",
    "code": "VARIABLE g_res NUMBER;\nBEGIN\n  :g_res := 42;\n  DBMS_OUTPUT.PUT('Answer=');\n  DBMS_OUTPUT.PUT(:g_res);\nEND;\n/",
    "options": [
      "PLS-00103 error because bind variables cannot appear inside DBMS_OUTPUT.PUT",
      "Nothing is printed until PUT_LINE or NEW_LINE flushes the line buffer",
      "Answer=42 is printed immediately after END;",
      "42 is printed by SQL*Plus automatically without using PRINT"
    ],
    "answer": 1,
    "explanation": "DBMS_OUTPUT.PUT writes to the buffer without a newline and does not flush a line for display until PUT_LINE or NEW_LINE is called."
  },
  {
    "id": 134,
    "conceptId": "3.3",
    "topic": "3. Control Structures",
    "question": "How many times does the loop body execute before finishing?",
    "code": "DECLARE\n  v_cnt NUMBER := 10;\nBEGIN\n  LOOP\n    v_cnt := v_cnt + 1;\n    DBMS_OUTPUT.PUT_LINE(v_cnt);\n    EXIT WHEN v_cnt > 5;\n  END LOOP;\nEND;\n/",
    "options": [
      "5 times",
      "0 times",
      "Infinite loop",
      "1 time (prints 11)"
    ],
    "answer": 3,
    "explanation": "A basic LOOP evaluates EXIT WHEN inside the body after incrementing v_cnt to 11; since 11 > 5 is TRUE, it executes once and exits."
  },
  {
    "id": 135,
    "conceptId": "6.4",
    "topic": "6. Explicit Cursors",
    "question": "What happens when `OPEN v_rc FOR SELECT department_id FROM departments;` is compiled or executed on a Strong REF CURSOR?",
    "code": "DECLARE\n  TYPE t_emp_rc IS REF CURSOR RETURN employees%ROWTYPE;\n  v_rc t_emp_rc;\nBEGIN\n  OPEN v_rc FOR SELECT department_id FROM departments;\nEND;\n/",
    "options": [
      "Compiles cleanly and raises ROWTYPE_MISMATCH (ORA-06504) at runtime",
      "Fails compilation with PLS-00382 due to RETURN type mismatch",
      "Compiles and coerces department_id into employee_id automatically",
      "Compiles cleanly and treats v_rc dynamically as a Weak REF CURSOR"
    ],
    "answer": 1,
    "explanation": "A Strong REF CURSOR validates the SELECT list against its RETURN type at compile time, rejecting mismatches immediately with PLS-00382."
  },
  {
    "id": 136,
    "conceptId": "11.1",
    "topic": "11. Database Triggers",
    "question": "By default, if you omit `FOR EACH ROW` in `CREATE OR REPLACE TRIGGER trg BEFORE UPDATE ON employees BEGIN ... END;`, what level of trigger is created?",
    "code": "",
    "options": [
      "Statement-level trigger",
      "Compound trigger",
      "INSTEAD OF trigger",
      "Row-level trigger"
    ],
    "answer": 0,
    "explanation": "Statement-level is the default whenever `FOR EACH ROW` is omitted."
  },
  {
    "id": 137,
    "conceptId": "3.4",
    "topic": "3. Control Structures",
    "question": "How many lines are printed when this WHILE loop runs?",
    "code": "DECLARE\n  v_flag BOOLEAN;\n  v_i    NUMBER := 1;\nBEGIN\n  WHILE v_flag LOOP\n    DBMS_OUTPUT.PUT_LINE(v_i);\n    v_flag := TRUE;\n  END LOOP;\nEND;\n/",
    "options": [
      "0 lines",
      "1 line",
      "Raises ORA-06502",
      "Infinite lines"
    ],
    "answer": 0,
    "explanation": "WHILE is a pre-test loop: because uninitialized v_flag is NULL (not TRUE), the loop body executes 0 times."
  },
  {
    "id": 138,
    "conceptId": "2.5",
    "topic": "2. Variables & Datatypes",
    "question": "Why is `v_emp employees%ROWTYPE;` preferred over scalar variables when selecting all columns of one employee row?",
    "code": "",
    "options": [
      "It allows comparing two rows directly with IF v_emp1 = v_emp2 THEN",
      "It executes SQL queries without creating an implicit SQL cursor",
      "It stores multiple employee rows in memory at once like a nested table",
      "It automatically adapts all record fields if columns are added or resized in the table"
    ],
    "answer": 3,
    "explanation": "%ROWTYPE creates a composite record matching all table columns and automatically reflects column size changes or schema updates on recompilation."
  },
  {
    "id": 139,
    "conceptId": "1.3",
    "topic": "1. Architecture & Blocks",
    "question": "Which statement accurately describes PL/SQL identifier rules and SQL*Plus execution terminators?",
    "code": "",
    "options": [
      "Quoted identifiers like \"MyVar\" remain case-insensitive across the block",
      "Unquoted identifiers are case-insensitive while \"MyVar\" preserves exact case",
      "A semicolon after END; automatically executes the block in SQL*Plus",
      "Variables may start with digits as long as total length is 30 characters or less"
    ],
    "answer": 1,
    "explanation": "Unquoted identifiers start with a letter and are case-insensitive; double-quoted identifiers preserve exact casing, and / on a new line executes the block."
  },
  {
    "id": 140,
    "conceptId": "5.1",
    "topic": "5. Records & Collections",
    "question": "How does `TYPE ... IS RECORD` differ from `%ROWTYPE`?",
    "code": "",
    "options": [
      "%ROWTYPE allows storing multiple rows simultaneously without cursors",
      "User-defined records can be compared directly using r1 = r2",
      "%ROWTYPE cannot be populated using SELECT * INTO",
      "User-defined records allow custom subsets of fields, NOT NULL/DEFAULT, and nested records"
    ],
    "answer": 3,
    "explanation": "TYPE ... IS RECORD lets you pick custom fields, attach NOT NULL or DEFAULT constraints, and nest other records."
  },
  {
    "id": 141,
    "conceptId": "6.2",
    "topic": "6. Explicit Cursors",
    "question": "Given `employees` has 2 rows matching `c_emp`, how many lines are printed by this buggy loop?",
    "code": "OPEN c_emp;\nLOOP\n  FETCH c_emp INTO v_name;\n  DBMS_OUTPUT.PUT_LINE(v_name);\n  EXIT WHEN c_emp%NOTFOUND;\nEND LOOP;\nCLOSE c_emp;",
    "options": [
      "Raises ORA-01403: no data found on iteration 3",
      "3 lines (2nd employee printed twice)",
      "2 lines (each employee printed once)",
      "1 line (exits immediately after row 1)"
    ],
    "answer": 1,
    "explanation": "When FETCH reaches the end and finds no row, %NOTFOUND becomes TRUE while v_name retains the previous row's value; placing EXIT WHEN below PUT_LINE prints the last row twice."
  },
  {
    "id": 142,
    "conceptId": "7.4",
    "topic": "7. Exception Handling",
    "question": "Why does `INSERT INTO error_log VALUES (SQLCODE, SQLERRM);` inside a `WHEN OTHERS` handler fail compilation?",
    "code": "",
    "options": [
      "Error logging inside EXCEPTION requires PRAGMA EXCEPTION_INIT",
      "SQLCODE returns a BOOLEAN rather than a NUMBER column value",
      "SQLCODE and SQLERRM cannot be called directly in SQL statements",
      "DML statements are disallowed inside EXCEPTION handlers"
    ],
    "answer": 2,
    "explanation": "SQLCODE and SQLERRM cannot appear directly inside SQL DML (ORA-00904/PLS-00231); assign them to local variables first before inserting."
  },
  {
    "id": 143,
    "conceptId": "11.5",
    "topic": "11. Database Triggers",
    "question": "What happens when you try to create a `BEFORE INSERT` or `AFTER UPDATE` trigger directly on a database `VIEW` instead of using `INSTEAD OF`?",
    "code": "",
    "options": [
      "Oracle automatically converts it into an INSTEAD OF trigger",
      "Fails with ORA-04084: cannot change NEW values for this trigger type",
      "Succeeds if the view contains no JOIN or GROUP BY",
      "Fails with ORA-25001: cannot create this trigger type on views"
    ],
    "answer": 3,
    "explanation": "Standard BEFORE/AFTER triggers cannot be created on Views (ORA-25001); views only support `INSTEAD OF` triggers, which always operate at row level."
  },
  {
    "id": 144,
    "conceptId": "3.2",
    "topic": "3. Control Structures",
    "question": "What happens at runtime when this block runs?",
    "code": "DECLARE\n  v_grade CHAR(1) := 'Z';\n  v_msg   VARCHAR2(20);\nBEGIN\n  CASE v_grade\n    WHEN 'A' THEN v_msg := 'High';\n    WHEN 'B' THEN v_msg := 'Mid';\n  END CASE;\n  DBMS_OUTPUT.PUT_LINE(v_msg);\nEND;\n/",
    "options": [
      "It prints NULL because no WHEN matched",
      "It prints Z cleanly without error",
      "It raises ORA-06592: CASE not found while executing CASE statement",
      "It fails compilation because CASE statements require an ELSE branch"
    ],
    "answer": 2,
    "explanation": "A CASE statement (ending with END CASE;) with no matching WHEN and no ELSE compiles cleanly but crashes at runtime with ORA-06592."
  },
  {
    "id": 145,
    "conceptId": "5.5",
    "topic": "5. Records & Collections",
    "question": "Why does the following FORALL block fail compilation?",
    "code": "FORALL i IN 1..v_ids.COUNT LOOP\n  UPDATE employees SET salary = salary * 1.1 WHERE employee_id = v_ids(i);\nEND LOOP;",
    "options": [
      "FORALL requires v_ids.FIRST..v_ids.LAST syntax",
      "FORALL supports INSERT statements rather than UPDATE",
      "FORALL forbids referencing v_ids(i) inside WHERE",
      "FORALL is a bulk DML statement with no LOOP/END LOOP"
    ],
    "answer": 3,
    "explanation": "FORALL is not a procedural loop; it wraps a single SQL DML statement directly without LOOP / END LOOP; keywords."
  },
  {
    "id": 146,
    "conceptId": "1.6",
    "topic": "1. Architecture & Blocks",
    "question": "What happens when this dynamic SQL block runs with p_tbl := 'EMPLOYEES'?",
    "code": "DECLARE\n  v_cnt NUMBER;\n  p_tbl VARCHAR2(30) := 'EMPLOYEES';\nBEGIN\n  EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM :1' INTO v_cnt USING p_tbl;\nEND;\n/",
    "options": [
      "PLS-00428: an INTO clause is expected",
      "ORA-00903: invalid table name",
      "v_cnt receives the row count of EMPLOYEES",
      "ORA-00911: invalid character"
    ],
    "answer": 1,
    "explanation": "Bind placeholders (:1 with USING) only bind data values, never schema object identifiers like table or column names, causing ORA-00903."
  },
  {
    "id": 147,
    "conceptId": "5.4",
    "topic": "5. Records & Collections",
    "question": "What happens when this sparse Nested Table loop executes?",
    "code": "DECLARE\n  TYPE t_list IS TABLE OF VARCHAR2(10);\n  v_list t_list := t_list('A', 'B', 'C');\nBEGIN\n  v_list.DELETE(2);\n  FOR i IN 1..v_list.COUNT LOOP\n    DBMS_OUTPUT.PUT_LINE(v_list(i));\n  END LOOP;\nEND;\n/",
    "options": [
      "Prints A, then raises ORA-01403 (NO_DATA_FOUND)",
      "Prints A and C without raising an error",
      "Prints A, NULL, and C cleanly in order",
      "Prints A and B then exits loop early"
    ],
    "answer": 0,
    "explanation": "After DELETE(2), COUNT is 2 while valid indices are 1 and 3. Loop iteration 2 reads deleted slot 2 and crashes with ORA-01403: NO_DATA_FOUND."
  },
  {
    "id": 148,
    "conceptId": "11.4",
    "topic": "11. Database Triggers",
    "question": "What happens if a standard (non-autonomous) trigger executes `COMMIT;` inside its body?",
    "code": "",
    "options": [
      "Silently ignores COMMIT inside trigger execution",
      "Commits the trigger's changes while keeping the user's DML uncommitted",
      "Fails with ORA-04092: cannot COMMIT in a trigger",
      "Commits both the user's DML and the trigger's DML permanently"
    ],
    "answer": 2,
    "explanation": "Standard triggers execute inside the caller's transaction and cannot issue COMMIT, ROLLBACK, or SAVEPOINT (ORA-04092)."
  },
  {
    "id": 149,
    "conceptId": "1.4",
    "topic": "1. Architecture & Blocks",
    "question": "What happens when the following block is compiled?",
    "code": "BEGIN\n  DECLARE\n    v_inner NUMBER := 40;\n  BEGIN\n    v_inner := v_inner + 10;\n  END;\n  DBMS_OUTPUT.PUT_LINE(v_inner);\nEND;\n/",
    "options": [
      "It raises ORA-01403: no data found",
      "It prints 50 to output",
      "It prints NULL to output",
      "It raises PLS-00201: identifier error"
    ],
    "answer": 3,
    "explanation": "Variables declared in an inner block go out of scope at its END;; referencing v_inner in the outer block raises PLS-00201."
  }
];
window.STAGE_GATE_ERP_MCQS = [
  {
    "id": 1,
    "conceptId": "6.4",
    "topic": "ERP Basics",
    "question": "Which ERP implementation model places its primary focus on Risk Management across iterative prototyping loops?",
    "code": "",
    "options": [
      "Waterfall Model",
      "Spiral Model",
      "Big Bang Model",
      "V-Model"
    ],
    "answer": 1,
    "explanation": "The Spiral Model uses iterative prototyping cycles with Risk Management as its primary focus."
  },
  {
    "id": 2,
    "conceptId": "6.3",
    "topic": "ERP Basics",
    "question": "In the Oracle Cloud Financials Data Flow, which ESS job moves accounting lines from Subledger Accounting (SLA) into the GL Interface?",
    "code": "",
    "options": [
      "Journal Import (JI)",
      "Posting",
      "Create Accounting",
      "SmartView Refresh"
    ],
    "answer": 2,
    "explanation": "Step 1 runs ESS: Create Accounting to move Subledger/SLA lines into the GL Interface; Journal Import moves GL Interface to GL Journals; Posting updates GL_BALANCES & Essbase."
  },
  {
    "id": 3,
    "conceptId": "6.3",
    "topic": "ERP Basics",
    "question": "In the Oracle Cloud Financials Data Flow, what are the destinations updated when the `Posting` ESS job runs on GL Journals?",
    "code": "",
    "options": [
      "SLA and AP Subledger",
      "GL_BALANCES and Essbase",
      "GL Interface and PO",
      "BI Catalog and SmartView"
    ],
    "answer": 1,
    "explanation": "ESS: Posting moves posted GL Journals into GL_BALANCES and Essbase cubes for Info Delivery."
  },
  {
    "id": 4,
    "conceptId": "6.5",
    "topic": "ERP Basics",
    "question": "In the Technical Consultant deliverables lifecycle, during which phase are Technical Specs written from the FSD and FUT executed?",
    "code": "",
    "options": [
      "Design",
      "Configure / Build",
      "Test",
      "Deploy"
    ],
    "answer": 1,
    "explanation": "Configure / Build covers writing Technical Specs from FSD, Dev build, Unit Testing & FUT, Migration checklist, and migrating custom objects to TEST."
  },
  {
    "id": 5,
    "conceptId": "6.5",
    "topic": "ERP Basics",
    "question": "What does the acronym RICEW stand for in ERP technical deliverables?",
    "code": "",
    "options": [
      "Reports, Interfaces, Conversions, Extensions, Workflows",
      "Requirements, Integration, Configuration, Execution, Workbooks",
      "Roles, Instances, Catalogs, Environments, Webhooks",
      "Records, Indexes, Constraints, Exceptions, Windows"
    ],
    "answer": 0,
    "explanation": "RICEW stands for Reports, Interfaces, Conversions, Extensions, and Workflows."
  },
  {
    "id": 6,
    "conceptId": "6.5",
    "topic": "ERP Basics",
    "question": "Which deliverables belong specifically to the Deploy phase of an ERP implementation?",
    "code": "",
    "options": [
      "RICEW Tracker and Technical POCs",
      "Unit Testing & FUT and Migration to TEST",
      "Bug fixes for SIT and UAT defects",
      "Migrate to Production, Cutover Plan, and Hypercare"
    ],
    "answer": 3,
    "explanation": "Deploy covers Migrating to Production, executing the Cutover Plan, and providing post-go-live Hypercare support."
  },
  {
    "id": 7,
    "conceptId": "6.3",
    "topic": "ERP Basics",
    "question": "Under which Oracle Cloud Financials process area do Fixed Assets, General Ledger, and Sub Ledger Accounting (SLA) fall?",
    "code": "",
    "options": [
      "Order to Cash (O2C)",
      "Procure to Pay (P2P)",
      "Projects to Close",
      "Record to Report (R2R)"
    ],
    "answer": 3,
    "explanation": "Record to Report (R2R) covers Fixed Assets, General Ledger, Accounting Hub, and Sub Ledger Accounting (SLA)."
  },
  {
    "id": 8,
    "conceptId": "6.4",
    "topic": "ERP Basics",
    "question": "Which statement accurately describes Quality Control and Risk Management in the Waterfall ERP implementation model?",
    "code": "",
    "options": [
      "Testing runs at the end of every sprint with sprint retrospectives",
      "Testing occurs in the last phase with no upfront risk identification",
      "Risk identification happens during every iterative prototyping loop",
      "Regression testing and risk mitigation execute per iteration"
    ],
    "answer": 1,
    "explanation": "Waterfall tests only at the last phase (Analysis > Design > Code > Test) with no structured risk identification."
  },
  {
    "id": 9,
    "conceptId": "6.2",
    "topic": "ERP Basics",
    "question": "In the evolution of ERP systems, in which decade did ERP itself emerge for inter-functional integration (accounting, logistics, inventory)?",
    "code": "",
    "options": [
      "1960s",
      "1980s",
      "1990s",
      "2010s"
    ],
    "answer": 2,
    "explanation": "1960s brought MRP, 1980s brought MRP II, and the 1990s gave birth to ERP with inter-functional integration."
  },
  {
    "id": 10,
    "conceptId": "6.1",
    "topic": "ERP Basics",
    "question": "How do ERP and Business Intelligence (BI) differ in an enterprise architecture?",
    "code": "",
    "options": [
      "BI stores transactional data; ERP mines data for dashboards",
      "ERP organizes/stores transactional data; BI mines it for reports/visuals",
      "ERP handles external customers only; BI handles internal accounting",
      "BI replaces relational databases while ERP manages hardware servers"
    ],
    "answer": 1,
    "explanation": "ERP organizes and stores transactional business data in a central database, while BI mines that ERP data to present reports and visuals."
  }
];
window.STAGE_GATE_OTBI_MCQS = [
  {
    "id": 1,
    "conceptId": "3.2",
    "topic": "3. Views & Visualizations",
    "question": "When displaying two metrics (`Revenue` and `Cost`) inside a Pivot Table, what does dragging the `Measure Labels` element between Rows and Columns control?",
    "code": "",
    "options": [
      "Whether Pivot Table Totals render Before or After detail members",
      "Whether measure aggregation uses Report-Based Total or default Sum",
      "Whether empty metric cells display as zeros or blank strings",
      "Whether multiple measure headers display across Columns or down Rows"
    ],
    "answer": 3,
    "explanation": "`Measure Labels` controls whether multiple measure headings appear as Columns side-by-side or Rows stacked vertically."
  },
  {
    "id": 2,
    "conceptId": "2.5",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "Which two steps are required to wire a **Master-Detail** link between a Master Bar Graph (`Department`) and a Detail Table inside a Compound Layout?",
    "code": "",
    "options": [
      "Master column sets Send Master-Detail Events on channel; Detail listens on same channel",
      "Master column sets Action Links on channel; Detail sets Presentation Variable prompt",
      "Master view sets Show as Slider on channel; Detail enables Listen in Criteria Filter",
      "Master view sets Send Master-Detail Events; Detail enables Drill in Place on channel"
    ],
    "answer": 0,
    "explanation": "Master-Detail linking requires setting the Master column's Interaction to `Send Master-Detail Events` on a Channel name, and enabling `Listen to Master-Detail Events` on the Detail view with the exact case-sensitive channel."
  },
  {
    "id": 3,
    "conceptId": "1.4",
    "topic": "1. Architecture & Navigation",
    "question": "How do you migrate an OTBI Analysis and its Dashboard safely from DEV to TEST using the Catalog Window?",
    "code": "",
    "options": [
      "Enable Shared Customization in Page Options and sync across pods using BI Agents",
      "Archive to a `.catalog` file and Unarchive into target `/Shared Folders/Custom/`",
      "Save Logical SQL XML from the Advanced tab and import via BI Composer wizard",
      "Export Dashboard as MHTML Briefing Book and upload into target `/Shared Folders/Custom/`"
    ],
    "answer": 1,
    "explanation": "OTBI Catalog folders and analyses are exported via Archive into portable `.catalog` files and imported cleanly via Unarchive."
  },
  {
    "id": 4,
    "conceptId": "2.5",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "For an Analysis on a Dashboard page to receive selected values from a Dashboard `Column Prompt` on `Department`, what filter operator MUST be configured on `Department` in the Analysis Criteria tab?",
    "code": "",
    "options": [
      "`Protect Filter`",
      "`is prompted`",
      "`is equal to / is in`",
      "`Override with Prompt`"
    ],
    "answer": 1,
    "explanation": "A Column Prompt automatically injects user choices into any Analysis filter whose column operator is set to `is prompted` (unless blocked by `Protect Filter`)."
  },
  {
    "id": 5,
    "conceptId": "4.1",
    "topic": "4. Dashboards & Sharing",
    "question": "When you place a Dashboard Prompt on Page 1 of a 4-page Dashboard and set its Scope to `Dashboard`, what happens?",
    "code": "",
    "options": [
      "Selected prompt values filter only the active Page while skipping other Pages",
      "Selected prompt values automatically filter analyses across all Dashboard Pages",
      "Selected prompt values merge only into analyses that disable Protect Filter on Page 1",
      "Selected prompt values promote into a persistent Repository Variable across sessions"
    ],
    "answer": 1,
    "explanation": "Scope = `Dashboard` shares prompt selections across every page of that Dashboard, whereas Scope = `Page` limits it to the current page."
  },
  {
    "id": 6,
    "conceptId": "2.3",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "On a Hierarchical column inside Selection Steps, which action lets you dynamically add all child nodes below a selected parent department?",
    "code": "",
    "options": [
      "`Override with Prompt -> Hierarchy Depth`",
      "`Add -> Select Family / Children` (or Descendants)",
      "`Edit Formula -> SUM(...) BY Parent`",
      "`Keep Only -> Ancestors and Root`"
    ],
    "answer": 1,
    "explanation": "Selection Steps on Hierarchical columns provide hierarchy-family actions such as Keep Only, Add, or Remove Children, Siblings, Ancestors, and Descendants."
  },
  {
    "id": 7,
    "conceptId": "1.2",
    "topic": "1. Architecture & Navigation",
    "question": "In Fusion OTBI, what distinguishes Functional Security from Data Security?",
    "code": "",
    "options": [
      "Functional Security controls accessible Subject Areas; Data Security filters rows returned",
      "Functional Security controls Edit vs Analyze links; Data Security masks column headings",
      "Functional Security restricts Catalog folders; Data Security encrypts exported PDF files",
      "Functional Security assigns Dashboard Prompts; Data Security restricts BI Composer access"
    ],
    "answer": 0,
    "explanation": "Functional Security determines access to Subject Areas and features, whereas Data Security restricts row-level records (such as BU or department data)."
  },
  {
    "id": 8,
    "conceptId": "2.2",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "What is the key difference between a `New Group` and a `Calculated Item` in OTBI?",
    "code": "",
    "options": [
      "New Group disables drill-down always; Calculated Item preserves hierarchical drill-down paths",
      "New Group computes post-aggregation `$1 - $2` ratios; Calculated Item runs pre-aggregation in Criteria",
      "New Group bundles dimension members under normal aggregation; Calculated Item computes `$1 - $2` math",
      "New Group operates on numeric Measure columns; Calculated Item operates on Catalog Permissions"
    ],
    "answer": 2,
    "explanation": "New Group combines existing dimension members into one custom bucket using normal aggregation (no double-counting), while Calculated Item computes member-to-member math (`$1 - $2`)."
  },
  {
    "id": 9,
    "conceptId": "3.1",
    "topic": "3. Views & Visualizations",
    "question": "Which OTBI view automatically prints the active Criteria Filter conditions applied to the analysis so consumers know the exact data scope?",
    "code": "",
    "options": [
      "Filters View",
      "Static Text View",
      "Narrative View",
      "Title View"
    ],
    "answer": 0,
    "explanation": "Filters View dynamically renders all active Criteria filter rules for transparency."
  },
  {
    "id": 10,
    "conceptId": "2.1",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "Under Column Properties -> Interaction, which two click targets can be assigned separate interaction behaviors?",
    "code": "",
    "options": [
      "Pivot Rows and Pivot Columns",
      "Table Prompt and Section Slider",
      "Column Heading and Value",
      "Measure Header and Grand Total"
    ],
    "answer": 2,
    "explanation": "The Interaction tab lets you set Primary Interaction separately for Column Heading (`Default`/`None`) and Value (`Drill`/`Action Links`/`Send Master-Detail Events`/`None`)."
  },
  {
    "id": 11,
    "conceptId": "4.3",
    "topic": "4. Dashboards & Sharing",
    "question": "When should you drag an `Action Link Menu` onto a Dashboard page instead of separate standalone `Action Link` objects?",
    "code": "",
    "options": [
      "To force all Dashboard Action Links to open inside a Drill-in-Place frame",
      "To trigger a BI Agent email delivery directly from a column heading",
      "To bundle multiple related Action Links under one compact dropdown button",
      "To broadcast Master-Detail events simultaneously across multiple channels"
    ],
    "answer": 2,
    "explanation": "Action Link Menu groups multiple related Action Links under a single compact menu trigger on the dashboard."
  },
  {
    "id": 12,
    "conceptId": "2.1",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "For a calculated ratio metric such as `Margin % = SUM(Profit) / SUM(Revenue)`, which Aggregation Rule prevents OTBI from incorrectly summing row percentages at the Grand Total?",
    "code": "",
    "options": [
      "`Report-Based Total`",
      "`Server Complex Aggregate`",
      "`RSUM` (Running Sum)",
      "`Default (Sum)`"
    ],
    "answer": 0,
    "explanation": "Enabling 'Report-Based Total' tells Oracle BI Server to re-evaluate the ratio formula at the aggregate total level rather than summing individual row percentages."
  },
  {
    "id": 13,
    "conceptId": "3.4",
    "topic": "3. Views & Visualizations",
    "question": "In an OTBI `Tree Map`, what do a rectangle's **Size** and **Color** represent?",
    "code": "",
    "options": [
      "Size encodes one numeric measure; Color encodes a second numeric measure or category",
      "Size encodes hierarchical depth level; Color encodes Dimension vs Fact column type",
      "Size encodes alphabetical label length; Color encodes Conditional Format thresholds",
      "Size encodes % of Parent total; Color encodes Report-Based Total aggregation state"
    ],
    "answer": 0,
    "explanation": "Tree Maps pack two quantitative/categorical dimensions together using rectangle Size for the primary metric and Color for a secondary metric or group."
  },
  {
    "id": 14,
    "conceptId": "2.5",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "In an OTBI Analysis, what is the difference between a standard `Action Link` and an `Action Link Menu`?",
    "code": "",
    "options": [
      "Action Link runs conditionally; Action Link Menu executes all listed actions simultaneously",
      "Action Link triggers a single action; Action Link Menu groups multiple Action Links in a dropdown",
      "Action Link passes Presentation Variables; Action Link Menu passes only Session Variables",
      "Action Link navigates only to web URLs; Action Link Menu navigates only to BI Content pages"
    ],
    "answer": 1,
    "explanation": "An Action Link Menu bundles multiple Action Links into a clean pop-up dropdown menu for users."
  },
  {
    "id": 15,
    "conceptId": "4.2",
    "topic": "4. Dashboards & Sharing",
    "question": "Which Section property lets multiple items placed inside the *same* Section sit next to each other across the width rather than stacked top-to-bottom?",
    "code": "",
    "options": [
      "`Horizontal Layout`",
      "`Drill in Place`",
      "`Show as Slider`",
      "`Collapsible`"
    ],
    "answer": 0,
    "explanation": "Horizontal Layout aligns objects inside one Section side-by-side instead of vertically."
  },
  {
    "id": 16,
    "conceptId": "2.4",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "Which OTBI Variable type is created dynamically by a Dashboard or Analysis Prompt and holds the user's selected value for display in titles, formulas, or filters?",
    "code": "",
    "options": [
      "Dynamic Session Variable",
      "Request Variable",
      "Presentation Variable",
      "Static Repository Variable"
    ],
    "answer": 2,
    "explanation": "Presentation Variables are populated by Prompts (`Set a Variable -> Presentation Variable`) and referenced with `@{var_name}{default}`."
  },
  {
    "id": 17,
    "conceptId": "1.4",
    "topic": "1. Architecture & Navigation",
    "question": "Which Analysis Editor tab lets you view the generated Logical SQL, inspect the Analysis XML, or bypass the Presentation Services cache?",
    "code": "",
    "options": [
      "Results",
      "Criteria",
      "Advanced",
      "Prompts"
    ],
    "answer": 2,
    "explanation": "The Advanced tab exposes Logical SQL, Analysis XML, variable Prefix commands, and the cache-bypass option."
  },
  {
    "id": 18,
    "conceptId": "2.1",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "How do you configure a secondary tie-breaker sort (e.g., sort by `Department` ascending, then by `Salary` descending within identical departments)?",
    "code": "",
    "options": [
      "Set Value Suppression to `Repeat` on Department and Sort on Salary",
      "Click `Sort Descending` on Salary after setting Department Ascending Sort",
      "Add a Selection Step sorting Salary Descending inside the Results tab",
      "Use `Add Descending Sort` on Salary after setting Department Ascending Sort"
    ],
    "answer": 3,
    "explanation": "'Sort Ascending/Descending' replaces existing sorts, whereas 'Add Ascending/Descending Sort' adds multi-column tie-breaker levels."
  },
  {
    "id": 19,
    "conceptId": "4.4",
    "topic": "4. Dashboards & Sharing",
    "question": "Which two file formats can an OTBI `Briefing Book` be downloaded or delivered in?",
    "code": "",
    "options": [
      "PDF and Excel (.xlsx)",
      "MHTML and CSV",
      "PDF and MHTML",
      "PowerPoint (.pptx) and PDF"
    ],
    "answer": 2,
    "explanation": "Briefing Books export and deliver as formatted PDF documents (complete with auto-generated TOC and timestamps) or MHTML web archives."
  },
  {
    "id": 20,
    "conceptId": "2.3",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "Suppose an Analysis has both a Table view and a Pivot Table view, and you want `Keep Only 'North America'` applied exclusively to the Pivot Table without altering the Table view. Which feature supports this?",
    "code": "",
    "options": [
      "Criteria Column Filter",
      "Column Properties -> Value Suppression",
      "Per-View Selection Steps",
      "Dashboard Prompt Page Scope"
    ],
    "answer": 2,
    "explanation": "Criteria Filters restrict the entire Analysis dataset globally across all views, whereas Selection Steps can filter members at the individual view level."
  },
  {
    "id": 21,
    "conceptId": "1.4",
    "topic": "1. Architecture & Navigation",
    "question": "Why should custom OTBI reports and copies of seeded analyses always be saved inside `/Shared Folders/Custom/`?",
    "code": "",
    "options": [
      "Only `/Shared Folders/Custom/` supports adding Dashboard Prompts and Action Links",
      "Presentation Variables fail to resolve inside seeded `/Shared Folders` directories",
      "Analyses saved outside Custom cannot be archived into `.catalog` files",
      "Fusion upgrades overwrite standard seeded folders and wipe direct edits"
    ],
    "answer": 3,
    "explanation": "Future Oracle Fusion upgrades overwrite standard seeded catalog folders; saving inside `/Shared Folders/Custom/` preserves customizations."
  },
  {
    "id": 22,
    "conceptId": "2.3",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "Which Criteria Filter option lets Analysis A dynamically restrict employees to only the IDs returned by a completely separate Analysis B?",
    "code": "",
    "options": [
      "`Based on Results of Another Analysis`",
      "`SQL Expression` filter operator",
      "`Saved Filter` from Web Catalog",
      "`Master-Detail` channel filter"
    ],
    "answer": 0,
    "explanation": "'Based on Results of Another Analysis' acts like a subquery IN-list filter driven by a second saved OTBI Analysis."
  },
  {
    "id": 23,
    "conceptId": "3.1",
    "topic": "3. Views & Visualizations",
    "question": "You want end-users to switch a single chart region between a `Bar Graph`, `Line Graph`, and `Pivot Table` on demand using a dropdown. Which view container provides this?",
    "code": "",
    "options": [
      "View Selector",
      "Compound Layout Switcher",
      "Column Selector",
      "Pivot Table Prompts"
    ],
    "answer": 0,
    "explanation": "View Selector renders a dropdown allowing users to toggle between different views included in that selector."
  },
  {
    "id": 24,
    "conceptId": "2.1",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "Suppose an Analysis sets a descending sort on `Hire Date` in Criteria, and a Pivot Table inside Results sets an ascending sort on `Department`. Which sort wins in that Pivot Table?",
    "code": "",
    "options": [
      "The View-level sort on Department overrides the Criteria sort inside that Pivot Table",
      "Both sorts merge automatically so Department sorts second after Hire Date",
      "OTBI raises a sort-conflict error until you click Clear All Sorts in Criteria",
      "The Criteria sort on Hire Date always overrides every View-level sort setting"
    ],
    "answer": 0,
    "explanation": "Criteria sorting sets the default query order, while View-level sorting overrides it specifically for that individual view."
  },
  {
    "id": 25,
    "conceptId": "1.1",
    "topic": "1. Architecture & Navigation",
    "question": "Which statement lists the four core key features of OTBI in Oracle Fusion Cloud?",
    "code": "",
    "options": [
      "Fixed executive layouts only, nightly warehouse snapshots, desktop RPD client required",
      "PL/SQL procedural triggers, manual Logical SQL entry only, flat file generation",
      "Pixel-perfect document templates, batch ODI ETL schedules, Essbase cubes, bursting",
      "Self-service ad-hoc analysis, real-time data, value-added cross-functional content, customizable"
    ],
    "answer": 3,
    "explanation": "OTBI's four defining features are self-service ad-hoc analysis, access to real-time data, value-added/cross-functional content, and full customizability."
  },
  {
    "id": 26,
    "conceptId": "2.2",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "Which statement is true about a `Calculated Item` created on a dimension column in OTBI?",
    "code": "",
    "options": [
      "It evaluates pre-aggregation in SQL WHERE and supports full hierarchy drill",
      "It automatically converts the column into a reusable Catalog Saved Filter",
      "It must be created on numeric Fact columns via Criteria Edit Formula (`fx`)",
      "It computes after aggregation and cannot be drilled down into"
    ],
    "answer": 3,
    "explanation": "Calculated Items evaluate post-aggregation across selected dimension members and cannot be drilled down into."
  },
  {
    "id": 27,
    "conceptId": "4.4",
    "topic": "4. Dashboards & Sharing",
    "question": "What is the difference between a `Snapshot` and an `Updatable` entry inside an OTBI `Briefing Book`?",
    "code": "",
    "options": [
      "Snapshot runs via conditional Agents; Updatable requires manual Refresh in Results",
      "Snapshot freezes point-in-time data; Updatable refreshes live data on download or Agent run",
      "Snapshot exports only as MHTML; Updatable exports only as PDF with Table of Contents",
      "Snapshot saves Dashboard Prompts only; Updatable saves Charts and Pivot Tables only"
    ],
    "answer": 1,
    "explanation": "Snapshot Briefing Book items retain fixed point-in-time data, whereas Updatable items re-run queries to refresh with current data on download or Agent delivery."
  },
  {
    "id": 28,
    "conceptId": "2.2",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "Inside a Calculated Item custom formula, how do you reference the first and second selected dimension members?",
    "code": "",
    "options": [
      "`$1` and `$2`",
      "`@1` and `@2`",
      "`:1` and `:2`",
      "`@{1}` and `@{2}`"
    ],
    "answer": 0,
    "explanation": "Calculated Item custom expressions reference selected dimension members positionally using `$1`, `$2`, etc. (whereas `@1`, `@2` are Narrative view placeholders)."
  },
  {
    "id": 29,
    "conceptId": "3.1",
    "topic": "3. Views & Visualizations",
    "question": "Can a single OTBI Analysis store multiple distinct `Compound Layouts`, and how are they used on Dashboards?",
    "code": "",
    "options": [
      "Yes, multiple layouts exist only inside Narrative and Performance Tile views",
      "Yes, multiple named Compound Layouts can exist and be picked per Dashboard placement",
      "Yes, multiple layouts can exist, but only in BI Composer wizard mode",
      "No, each saved Analysis can contain strictly one Compound Layout"
    ],
    "answer": 1,
    "explanation": "An Analysis can contain multiple named Compound Layouts (e.g., Summary vs Detail), and you can pick which layout to render per Dashboard placement."
  },
  {
    "id": 30,
    "conceptId": "1.3",
    "topic": "1. Architecture & Navigation",
    "question": "You combine columns from two different Subject Areas in one OTBI Analysis. What type of dimension allows BI Server to link facts from both modules cleanly?",
    "code": "",
    "options": [
      "Master-Detail Channel Dimension",
      "Unrelated Dimension Bridge",
      "Common (Conformed) Dimension",
      "Hierarchical Fact Folder"
    ],
    "answer": 2,
    "explanation": "Cross-Subject Area queries join metrics cleanly across Subject Areas through shared Common (Conformed) Dimensions such as Time, Business Unit, or Worker."
  },
  {
    "id": 31,
    "conceptId": "4.3",
    "topic": "4. Dashboards & Sharing",
    "question": "Which Report Link should you disable if executive users should consume a Dashboard cleanly without modifying its Criteria or opening Analysis Builder?",
    "code": "",
    "options": [
      "`Refresh` and `Print`",
      "`Add to Briefing Book` and `Export`",
      "`Edit` and `Analyze`",
      "`Export` and `Copy`"
    ],
    "answer": 2,
    "explanation": "Unchecking `Edit` and `Analyze` under Report Links hides builder/ad-hoc links while keeping `Print`, `Export`, and `Refresh` available."
  },
  {
    "id": 32,
    "conceptId": "2.4",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "How do you display the BI Server Session Variable `User.displayName` inside a Dashboard Text object or Title View?",
    "code": "",
    "options": [
      "`@{biServer.variables['User.displayName']}`",
      "`VALUEOF(biServer.variables['NQ_SESSION.User'])`",
      "`@{biServer.variables['NQ_SESSION.User.displayName']}`",
      "`@{Request.variables['NQ_SESSION.User.displayName']}`"
    ],
    "answer": 2,
    "explanation": "Inside Presentation Services UI (Titles, Dashboard Text, HTML), Repository and Session variables use `@{biServer.variables['...']}`."
  },
  {
    "id": 33,
    "conceptId": "3.3",
    "topic": "3. Views & Visualizations",
    "question": "You need to plot two metrics with completely different units on one chart: `Monthly Revenue ($ Millions)` and `Profit Margin (%)`. Which graph solves this?",
    "code": "",
    "options": [
      "Clustered Horizontal Bar Graph",
      "100% Stacked Bar Graph",
      "Line-Bar Combo Graph",
      "Stacked Area Graph"
    ],
    "answer": 2,
    "explanation": "A Line-Bar Combo graph pairs bars and lines on dual Y-axes so metrics of completely different scales ($ vs %) share one time axis cleanly."
  },
  {
    "id": 34,
    "conceptId": "2.4",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "Which syntax references a Presentation Variable named `p_dept` with a fallback default of `'IT'` inside an Analysis text formula or Title?",
    "code": "",
    "options": [
      "`@{p_dept}{IT}`",
      "`VALUEOF(\"p_dept\")`",
      "`$1{p_dept:IT}`",
      "`@{biServer.variables['p_dept']}`"
    ],
    "answer": 0,
    "explanation": "Presentation Variables use `@{var_name}{default}` syntax so an initial fallback applies before the user clicks Apply."
  },
  {
    "id": 35,
    "conceptId": "3.1",
    "topic": "3. Views & Visualizations",
    "question": "Which OTBI View embeds live column values inside custom dynamic sentences using positional placeholders such as `@1` and `@2`?",
    "code": "",
    "options": [
      "Ticker View",
      "Title View",
      "Static Text View",
      "Narrative View"
    ],
    "answer": 3,
    "explanation": "Narrative View dynamically interpolates row/column values into prose using positional `@1`, `@2` tokens."
  },
  {
    "id": 36,
    "conceptId": "4.4",
    "topic": "4. Dashboards & Sharing",
    "question": "A finance manager selects her exact `Business Unit`, `Ledger`, and `Fiscal Year` prompts every Monday morning. Which Dashboard feature saves this state as her personal default view?",
    "code": "",
    "options": [
      "Inline Analysis Prompt",
      "Protect Filter",
      "Briefing Book Snapshot",
      "Saved Customizations"
    ],
    "answer": 3,
    "explanation": "Saved Customizations stores selected prompt values, filters, and sort states and can be set as the user's personal (or shared) default."
  },
  {
    "id": 37,
    "conceptId": "1.3",
    "topic": "1. Architecture & Navigation",
    "question": "Inside an OTBI Subject Area, what are the three column types available to drag into an Analysis?",
    "code": "",
    "options": [
      "Dimension Columns, Prompt Columns, and Calculated Columns",
      "Fact Columns, Narrative Columns, and Conformed Keys",
      "Attribute Columns, Hierarchical Columns, and Measure/Fact Columns",
      "Attribute Columns, Selection Step Columns, and Aggregate Columns"
    ],
    "answer": 2,
    "explanation": "OTBI Subject Areas organize columns into descriptive Attribute columns, tree-structured Hierarchical columns, and aggregatable Measure/Fact columns."
  },
  {
    "id": 38,
    "conceptId": "2.5",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "Which Prompt type relies on HTML `<AREA>` coordinates on a graphic (like clicking regions on a map image) to apply dashboard filters?",
    "code": "",
    "options": [
      "Variable Prompt",
      "Currency Prompt",
      "Column Prompt",
      "Image Prompt"
    ],
    "answer": 3,
    "explanation": "Image Prompts map clickable geometric coordinates (`<AREA>` image map) on an uploaded image to filter values."
  },
  {
    "id": 39,
    "conceptId": "1.4",
    "topic": "1. Architecture & Navigation",
    "question": "What is the main limitation of BI Composer compared to the full OTBI Analysis Editor?",
    "code": "",
    "options": [
      "BI Composer lacks Selection Steps, Master-Detail linking, and Variables",
      "BI Composer saves analyses only inside private My Folders",
      "BI Composer requires editing Logical SQL Prefix variables manually",
      "BI Composer cannot render Bar Graphs, Pie Charts, or Pivot Tables"
    ],
    "answer": 0,
    "explanation": "BI Composer is a lightweight guided wizard for quick tables/graphs; complex formulas, Selection Steps, Variables, Master-Detail, and Logical SQL require the full Analysis Editor."
  },
  {
    "id": 40,
    "conceptId": "3.3",
    "topic": "3. Views & Visualizations",
    "question": "Which Bar Graph variant compares relative percentage composition (`0%` to `100%`) across different departments so every bar has equal total height?",
    "code": "",
    "options": [
      "Standard Stacked Bar",
      "Horizontal Grouped Bar",
      "100% Stacked Bar",
      "Clustered Bar"
    ],
    "answer": 2,
    "explanation": "A 100% Stacked Bar normalizes every bar to 100% so you can compare relative sub-category proportions across groups."
  },
  {
    "id": 41,
    "conceptId": "4.2",
    "topic": "4. Dashboards & Sharing",
    "question": "You want an `'Overdue Escalations'` section on an Executive Dashboard to disappear completely when there are 0 overdue invoices. Which Section setting achieves this?",
    "code": "",
    "options": [
      "Check Collapsible on the Dashboard Section",
      "Attach a Condition to the Dashboard Section",
      "Enable Drill in Place on the Dashboard Column",
      "Uncheck Report Links on the Section analysis"
    ],
    "answer": 1,
    "explanation": "Attaching a Condition to a Dashboard Section hides the entire section automatically whenever the condition evaluates to False."
  },
  {
    "id": 42,
    "conceptId": "2.4",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "How do you reference a Session Variable such as `USER` inside an Analysis Column Formula (`fx`)?",
    "code": "",
    "options": [
      "`VALUEOF(NQ_SESSION.USER)`",
      "`VALUEOF(\"USER\")`",
      "`@{biServer.variables['NQ_SESSION.USER']}`",
      "`@{USER}`"
    ],
    "answer": 0,
    "explanation": "Session Variables live under the `NQ_SESSION` namespace and are read inside formulas/filters via `VALUEOF(NQ_SESSION.VAR_NAME)`."
  },
  {
    "id": 43,
    "conceptId": "3.5",
    "topic": "3. Views & Visualizations",
    "question": "How can a `Scatter Chart` display a third numeric measure alongside its X-axis and Y-axis metrics?",
    "code": "",
    "options": [
      "By adding a secondary right Y-axis line series",
      "By switching the chart into a Horizontal Stacked view",
      "By embedding micro-bar sparklines inside each dot",
      "By mapping the 3rd measure to Bubble Size"
    ],
    "answer": 3,
    "explanation": "Adding a 3rd numeric measure in a Scatter Chart adjusts Bubble Size alongside X and Y values (and color/shape for dimensions)."
  },
  {
    "id": 44,
    "conceptId": "4.4",
    "topic": "4. Dashboards & Sharing",
    "question": "If a user tries to add a Dashboard page to a Briefing Book and cannot find `Add to Briefing Book`, what was likely omitted in Dashboard Properties?",
    "code": "",
    "options": [
      "Turning on `Updatable` mode inside Analysis Advanced Logical SQL settings",
      "Enabling `Add to Briefing Book` under Report Links in Page/Dashboard Properties",
      "Placing the Dashboard Page inside `/My Folders` instead of `/Shared Folders`",
      "Enabling `Drill in Place` inside every Section's layout properties"
    ],
    "answer": 1,
    "explanation": "The `Add to Briefing Book` link must be enabled under Report Links (Page/Dashboard Properties) for users to add content to a Briefing Book."
  },
  {
    "id": 45,
    "conceptId": "1.2",
    "topic": "1. Architecture & Navigation",
    "question": "Which layer in the OTBI architecture enforces Fusion security-aware data access directly on top of the Fusion transactional database tables?",
    "code": "",
    "options": [
      "ADF Business Components / View Objects (PVOs)",
      "Oracle BI Server (RPD Semantic Layer)",
      "Oracle BI Delivers (Agents Engine)",
      "Oracle BI Presentation Services (Catalog)"
    ],
    "answer": 0,
    "explanation": "ADF Business Components / View Objects (PVOs) sit over Fusion database tables and expose security-aware transactional data to BI Server."
  },
  {
    "id": 46,
    "conceptId": "4.4",
    "topic": "4. Dashboards & Sharing",
    "question": "How do `Agents` (Oracle BI Delivers) help automate executive reporting in OTBI?",
    "code": "",
    "options": [
      "Override Functional Security so unprivileged roles view restricted Subject Areas",
      "Compile Logical SQL formulas directly into static database materialized views",
      "Convert interactive Trellis Charts into editable BI Publisher RTF templates",
      "Schedule Analyses, Dashboards, or Briefing Books and trigger conditional alerts"
    ],
    "answer": 3,
    "explanation": "Agents schedule delivery of Analyses, Dashboards, or Briefing Books and can conditionally send emails/alerts only when a condition (like row count > 0) triggers."
  },
  {
    "id": 47,
    "conceptId": "1.2",
    "topic": "1. Architecture & Navigation",
    "question": "In the OTBI architecture flow, which component sits directly below Presentation Services and translates Subject Area picks into Logical SQL?",
    "code": "",
    "options": [
      "ADF View Objects (PVO Layer)",
      "Oracle BI Server (RPD Semantic Layer)",
      "Web Catalog Archive Engine",
      "Presentation Services Cache Manager"
    ],
    "answer": 1,
    "explanation": "Oracle BI Server hosts the RPD semantic layer that translates user Subject Area selections into Logical SQL and generates physical queries against View Objects."
  },
  {
    "id": 48,
    "conceptId": "3.5",
    "topic": "3. Views & Visualizations",
    "question": "You want to visualize Recruitment stages (`Applied -> Screened -> Interviewed -> Offered -> Hired`) showing drop-off conversion against stage targets. Which view fits best?",
    "code": "",
    "options": [
      "Funnel Chart",
      "Stacked Bar",
      "Trellis Map",
      "Scatter Plot"
    ],
    "answer": 0,
    "explanation": "Funnel Charts represent sequential process stages, drop-off conversion, and Actual vs Target stage width/color."
  },
  {
    "id": 49,
    "conceptId": "2.1",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "You want to filter or sort an Analysis by `Employee ID` without displaying `Employee ID` as a visible column in the Table output. What Column Properties option handles this?",
    "code": "",
    "options": [
      "`Column Format -> Hide`",
      "`Style -> Collapse Width`",
      "`Interaction -> None`",
      "`Column Format -> Suppress`"
    ],
    "answer": 0,
    "explanation": "Checking 'Hide' under Column Properties -> Column Format keeps the column active in the query (for sorting/filtering/master-detail) while hiding it from display."
  },
  {
    "id": 50,
    "conceptId": "1.3",
    "topic": "1. Architecture & Navigation",
    "question": "Which Prefix command is injected into an Analysis's Advanced tab when 'Show Total value for all measures on unrelated dimensions' is checked?",
    "code": "",
    "options": [
      "`SET VARIABLE ENABLE_CONFORMED_JOIN = 1;`",
      "`SET VARIABLE ALLOW_UNRELATED_DIMS = TRUE;`",
      "`SET VARIABLE DISABLE_CACHE_SEED = 1;`",
      "`SET VARIABLE ENABLE_DIMENSIONALITY = 1;`"
    ],
    "answer": 3,
    "explanation": "Enabling 'Show Total value for all measures on unrelated dimensions' adds `SET VARIABLE ENABLE_DIMENSIONALITY = 1;` to the Logical SQL Prefix."
  },
  {
    "id": 51,
    "conceptId": "3.4",
    "topic": "3. Views & Visualizations",
    "question": "When should you prefer a `Tree Map` over a `Pie Chart`?",
    "code": "",
    "options": [
      "When comparing sequential funnel stage drop-off against fixed targets",
      "When tracking continuous daily revenue fluctuations across 24 months",
      "When displaying many hierarchical leaf items encoded by both Size and Color",
      "When plotting statistical X/Y correlation clusters across numeric metrics"
    ],
    "answer": 2,
    "explanation": "Tree Maps render nested rectangles encoding two measures simultaneously (Size + Color) across many hierarchical members, where Pie Charts fail past ~6 slices."
  },
  {
    "id": 52,
    "conceptId": "4.2",
    "topic": "4. Dashboards & Sharing",
    "question": "When configuring Dashboard Page Section drill behavior, what does `Drill in Place` control?",
    "code": "",
    "options": [
      "Locks drill-down navigation so only Action Links can open child pages",
      "Replaces the Compound Layout with BI Composer step-by-step drill mode",
      "Applies Dashboard Prompt selections across all sections on the current Page",
      "Drills inside the existing dashboard section frame instead of opening a new window"
    ],
    "answer": 3,
    "explanation": "Drill in Place renders drilled detail views directly inside the existing dashboard container rather than opening a new browser window/tab."
  },
  {
    "id": 53,
    "conceptId": "2.1",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "In Column Properties -> Column Format, what does toggling 'Value Suppression' between `Suppress` and `Repeat` control?",
    "code": "",
    "options": [
      "Whether hidden columns still participate in Criteria sorting and totals",
      "Whether repeated dimension labels merge across rows or print on every row",
      "Whether zero or NULL numeric measures show as blanks or `0` in cells",
      "Whether subtotals appear above (`Before`) or below (`After`) detail rows"
    ],
    "answer": 1,
    "explanation": "Value Suppression (`Suppress` vs `Repeat`) controls whether repeated attribute values (e.g., Department Name) show once per group or repeat on every row."
  },
  {
    "id": 54,
    "conceptId": "1.4",
    "topic": "1. Architecture & Navigation",
    "question": "Between the Criteria tab and the Results tab in the Analysis Editor, where do you configure Filters vs. Selection Steps?",
    "code": "",
    "options": [
      "Filters on Results tab; Selection Steps on Criteria tab",
      "Filters on Criteria tab; Selection Steps on Results tab",
      "Filters on Prompts tab; Selection Steps on Criteria tab",
      "Filters on Advanced tab; Selection Steps on Criteria tab"
    ],
    "answer": 1,
    "explanation": "Pre-aggregation Filters are defined on the Criteria tab, whereas post-aggregation Selection Steps are configured in the Results tab."
  },
  {
    "id": 55,
    "conceptId": "4.1",
    "topic": "4. Dashboards & Sharing",
    "question": "Where should an organization save reusable multi-user OTBI Dashboards vs. private personal test dashboards?",
    "code": "",
    "options": [
      "Shared dashboards in `/Shared Folders/Custom/`; personal in `My Dashboard`",
      "Shared dashboards inside `Briefing Books`; personal inside `/My Folders/Drafts`",
      "Shared dashboards in seeded module folders; personal in `/Shared Folders/Custom/`",
      "Both saved inside `/My Folders` with Read/Run Catalog permissions granted"
    ],
    "answer": 0,
    "explanation": "Personal workspaces use `My Dashboard`, whereas team/org dashboards live under `/Shared Folders/Custom/...` governed by role permissions."
  },
  {
    "id": 56,
    "conceptId": "3.2",
    "topic": "3. Views & Visualizations",
    "question": "Which Pivot Table Layout drop zone splits the matrix into multiple stacked tables per dimension member and supports a `Show as Slider` UI control?",
    "code": "",
    "options": [
      "Measures",
      "Sections",
      "Excluded",
      "Prompts"
    ],
    "answer": 1,
    "explanation": "The Sections drop zone repeats a separate Pivot Table per member and optionally displays an interactive `Show as Slider` selector."
  },
  {
    "id": 57,
    "conceptId": "2.3",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "Which column type CANNOT have Selection Steps applied to it directly in OTBI?",
    "code": "",
    "options": [
      "Hierarchical columns",
      "Measure / Fact columns",
      "Date attribute columns",
      "Text attribute columns"
    ],
    "answer": 1,
    "explanation": "Selection Steps operate on Attribute and Hierarchical columns (member selection); Measure thresholds belong in Criteria Filters."
  },
  {
    "id": 58,
    "conceptId": "4.3",
    "topic": "4. Dashboards & Sharing",
    "question": "In Dashboard Page / Analysis Print & Export Properties, which setting controls whether users see footer buttons like `Analyze`, `Edit`, `Export`, `Print`, and `Add to Briefing Book`?",
    "code": "",
    "options": [
      "`Action Link Menu`",
      "`Report Links`",
      "`Dashboard Objects`",
      "`Saved Customizations`"
    ],
    "answer": 1,
    "explanation": "Report Links configures which footer actions (`Analyze`, `Edit`, `Refresh`, `Print`, `Export`, `Add to Briefing Book`, `Copy`) are visible to users."
  },
  {
    "id": 59,
    "conceptId": "3.5",
    "topic": "3. Views & Visualizations",
    "question": "In an OTBI `Funnel Chart`, how are `Actual` and `Target` values typically compared across each stage?",
    "code": "",
    "options": [
      "Nested proportional rectangles by Size and Color",
      "Stage Width and Stage Color thresholds",
      "Clustered bars paired with dual Y-axis lines",
      "Synchronized small-multiple sparkline cells"
    ],
    "answer": 1,
    "explanation": "Funnel Charts use Stage Width and Stage Color thresholds to compare Actual progression against Target thresholds."
  },
  {
    "id": 60,
    "conceptId": "2.5",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "Which Prompt type lets users pick values directly into a Presentation Variable without binding the prompt to an underlying Subject Area column filter?",
    "code": "",
    "options": [
      "Variable Prompt",
      "Image Prompt",
      "Currency Prompt",
      "Column Prompt"
    ],
    "answer": 0,
    "explanation": "A Variable Prompt collects user input directly into a Presentation or Request variable without creating an implicit `is prompted` column filter."
  },
  {
    "id": 61,
    "conceptId": "1.3",
    "topic": "1. Architecture & Navigation",
    "question": "When combining metrics from two Subject Areas that also include non-conformed dimensions, some rows drop or error out. What fixes this on the Advanced tab?",
    "code": "",
    "options": [
      "Set Aggregation Rule to 'Report-Based Total' on all non-numeric attributes",
      "Check 'Show Total value for all measures on unrelated dimensions' on Advanced tab",
      "Check 'Bypass Oracle BI Presentation Services Cache' on the Advanced tab",
      "Enable 'Protect Filter' on every conformed dimension column in Criteria"
    ],
    "answer": 1,
    "explanation": "Checking 'Show Total value for all measures on unrelated dimensions' injects `SET VARIABLE ENABLE_DIMENSIONALITY = 1;` so measures evaluate cleanly across unrelated dimensions."
  },
  {
    "id": 62,
    "conceptId": "2.3",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "How does an OTBI Criteria `Filter` differ from a `Selection Step` in query execution order?",
    "code": "",
    "options": [
      "Filters apply only to Numeric Measures; Selection Steps filter only Dashboard Prompts",
      "Filters execute pre-aggregation before totals; Selection Steps run post-aggregation on members",
      "Filters restrict individual Compound Layouts; Selection Steps filter the entire Catalog",
      "Filters execute post-aggregation per view; Selection Steps run pre-aggregation in SQL WHERE"
    ],
    "answer": 1,
    "explanation": "Criteria Filters act like SQL WHERE (pre-aggregation), reducing fetched rows before totals calculate; Selection Steps filter/manipulate members post-aggregation."
  },
  {
    "id": 63,
    "conceptId": "3.5",
    "topic": "3. Views & Visualizations",
    "question": "Which chart plots pairs of numeric metrics (`X` vs `Y`, plus optional `Bubble Size`) to expose correlations, clusters, and statistical outliers?",
    "code": "",
    "options": [
      "Tree Map",
      "Funnel Chart",
      "Trellis Chart",
      "Scatter Chart"
    ],
    "answer": 3,
    "explanation": "Scatter Charts plot 2–3 numeric measures along X/Y axes (and bubble size) to reveal correlations and outliers."
  },
  {
    "id": 64,
    "conceptId": "4.1",
    "topic": "4. Dashboards & Sharing",
    "question": "Why would a designer configure a `Subpage` inside an OTBI Dashboard?",
    "code": "",
    "options": [
      "To restrict Data Security row access separately for each section on a page",
      "To enable Dashboard Prompts at Page scope rather than Dashboard scope",
      "To embed external BI Publisher RTF print layouts directly inside a column",
      "To organize secondary nested sub-tabs cleanly underneath a top-level Page tab"
    ],
    "answer": 3,
    "explanation": "Pages form top-level Dashboard tabs, while Subpages create secondary nested sub-tabs underneath a parent Page."
  },
  {
    "id": 65,
    "conceptId": "1.2",
    "topic": "1. Architecture & Navigation",
    "question": "A line manager opens the exact same Shared OTBI Analysis as the VP of Finance, yet only sees employees in her own department. Which mechanism causes this?",
    "code": "",
    "options": [
      "Selection Steps `Keep Only` configured per logged-in user profile",
      "Catalog folder `Read` permission filtering rows inside Presentation Cache",
      "Criteria `Protect Filter` applied dynamically from Saved Customizations",
      "Native Fusion RBAC Data Security enforced automatically by OTBI"
    ],
    "answer": 3,
    "explanation": "OTBI natively inherits Fusion Roles and Data Security Profiles so row-level data access filters automatically per logged-in user."
  },
  {
    "id": 66,
    "conceptId": "2.4",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "What is the specific purpose of a `Request Variable` set inside a Dashboard Prompt?",
    "code": "",
    "options": [
      "Temporarily overrides an existing Session Variable for that single query request",
      "Updates a global Repository Variable across all active BI Server users",
      "Passes column filter values into Narrative View `@1` and `@2` placeholders",
      "Persists a user's selected prompt choices as their Saved Customization default"
    ],
    "answer": 0,
    "explanation": "A Request Variable temporarily overrides a matching RPD Session Variable (`NQ_SESSION.VAR`) strictly for the duration of that query execution."
  },
  {
    "id": 67,
    "conceptId": "1.3",
    "topic": "1. Architecture & Navigation",
    "question": "When building a cross-subject area OTBI Analysis with two Subject Areas, what is strictly required for BI Server to join both fact folders properly?",
    "code": "",
    "options": [
      "A Presentation Variable must link the primary keys of both Subject Areas",
      "Both Subject Areas must contain identical Hierarchical Tree folders",
      "Both Subject Areas must belong to the same ERP/HCM product family",
      "At least one Measure/Fact column must be included from each Subject Area"
    ],
    "answer": 3,
    "explanation": "Including at least one Measure/Fact column from every participating Subject Area is required so BI Server binds each fact source cleanly."
  },
  {
    "id": 68,
    "conceptId": "4.2",
    "topic": "4. Dashboards & Sharing",
    "question": "Inside the Dashboard Builder grid, how do `Columns` and `Sections` arrange content on a page?",
    "code": "",
    "options": [
      "Sections arrange side-by-side horizontally; Columns stack vertically inside a Section",
      "Columns arrange side-by-side horizontally; Sections stack vertically inside a Column",
      "Columns hold only Prompts and Action Links; Sections hold only Analyses and Views",
      "Both Columns and Sections automatically stack vertically from top to bottom"
    ],
    "answer": 1,
    "explanation": "Dashboard Columns sit side-by-side across the page, and Sections stack vertically inside each Column."
  },
  {
    "id": 69,
    "conceptId": "3.4",
    "topic": "3. Views & Visualizations",
    "question": "What problem does a `Trellis Chart` (Trellis Map / Small Multiples) solve compared to putting 20 lines on a single Line Graph?",
    "code": "",
    "options": [
      "Replaces time-series lines with nested proportional rectangles by Size and Color",
      "Displays a single headline KPI figure inside a compact high-contrast card",
      "Combines stacked bars and a dual-axis trend line inside one single frame",
      "Renders a grid matrix of repeating mini-charts with synchronized scales"
    ],
    "answer": 3,
    "explanation": "A Trellis Chart splits cluttered multi-series data into a clean grid matrix of small multiple charts sharing identical axes for easy side-by-side comparison."
  },
  {
    "id": 70,
    "conceptId": "2.5",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "When an Analysis containing its own Inline `Prompts` tab filter is placed onto a Dashboard Page that already has a `Dashboard Prompt` for the same column, what happens?",
    "code": "",
    "options": [
      "The Analysis's Inline Prompt overrides the Dashboard Prompt",
      "The Dashboard Prompt overrides the Analysis's Inline Prompt",
      "The Analysis ignores both prompts unless Protect Filter is enabled",
      "Both prompts appear stacked side-by-side and apply sequentially"
    ],
    "answer": 1,
    "explanation": "Inline Analysis Prompts run only when the analysis executes standalone; Dashboard Prompts take precedence on Dashboard pages."
  },
  {
    "id": 71,
    "conceptId": "4.2",
    "topic": "4. Dashboards & Sharing",
    "question": "Which Dashboard Object from the left palette embeds an external URL/web page inside a frame right on a Dashboard page?",
    "code": "",
    "options": [
      "`Embedded Content`",
      "`Folder`",
      "`Action Link Menu`",
      "`Link or Image`"
    ],
    "answer": 0,
    "explanation": "`Embedded Content` displays external URLs/content inline within an iframe on the Dashboard page."
  },
  {
    "id": 72,
    "conceptId": "3.2",
    "topic": "3. Views & Visualizations",
    "question": "Which drop zones are available inside the OTBI `Pivot Table` Layout Editor?",
    "code": "",
    "options": [
      "Prompts, Sections, Rows, Columns, Totals, Filters",
      "Prompts, Sections, Columns, Rows, Measures, Excluded",
      "Criteria, Sections, Columns, Rows, Measures, Hidden",
      "Page Slicers, Groups, Columns, Rows, Measures, Excluded"
    ],
    "answer": 1,
    "explanation": "Pivot Table Layout organizes fields across 6 drop zones: Pivot Table Prompts, Sections, Columns, Rows, Measures, and Excluded."
  },
  {
    "id": 73,
    "conceptId": "1.1",
    "topic": "1. Architecture & Navigation",
    "question": "Which Oracle Fusion reporting tool should you choose to generate multi-page formatted supplier checks, purchase orders, or EFT flat files?",
    "code": "",
    "options": [
      "BI Publisher (BIP)",
      "Financial Reporting Studio (FRS)",
      "OTBI Analysis",
      "Smart View Ad-Hoc"
    ],
    "answer": 0,
    "explanation": "BI Publisher handles pixel-perfect documents (checks, POs, invoices), eText bank payment files, and bursting; OTBI handles real-time ad-hoc operational analytics."
  },
  {
    "id": 74,
    "conceptId": "4.4",
    "topic": "4. Dashboards & Sharing",
    "question": "Which OTBI export format outputs raw unformatted data rows only (stripping chart visuals, colors, and formatting)?",
    "code": "",
    "options": [
      "Excel (2007+)",
      "MHTML (Web Archive)",
      "PDF",
      "CSV (Comma-Separated Values)"
    ],
    "answer": 3,
    "explanation": "CSV exports pure tabular data without visual styling, charts, or layout formatting."
  },
  {
    "id": 75,
    "conceptId": "2.2",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "You combine 'Flip Phones' and 'Smart Phones' into a single row called `'Mobile Devices'` without double-counting totals. Which feature does this?",
    "code": "",
    "options": [
      "Calculated Item",
      "Bins Tab",
      "New Group",
      "Calculated Measure"
    ],
    "answer": 2,
    "explanation": "New Group bundles existing dimension members into a custom member label relying on underlying measure aggregation so values are not double-counted."
  },
  {
    "id": 76,
    "conceptId": "1.1",
    "topic": "1. Architecture & Navigation",
    "question": "Which capability differentiates Oracle Transactional Business Intelligence (OTBI) from traditional data warehouse BI tools?",
    "code": "",
    "options": [
      "Queries live Fusion transactional data in real time with no ETL batch lag",
      "Requires building custom `.xdm` SQL Data Models before dragging fields",
      "Executes batch BI Scheduler refreshes before users can view updated rows",
      "Stages operational tables nightly into external Essbase OLAP reporting cubes"
    ],
    "answer": 0,
    "explanation": "OTBI queries live Fusion Cloud operational data directly in real time via View Objects without requiring an external ETL warehouse."
  },
  {
    "id": 77,
    "conceptId": "3.4",
    "topic": "3. Views & Visualizations",
    "question": "What distinguishes a `Simple Trellis` from an `Advanced Trellis` in OTBI?",
    "code": "",
    "options": [
      "Simple uses one uniform chart type; Advanced embeds micro-charts/sparklines per metric",
      "Simple requires Master-Detail links; Advanced operates strictly with Variable Prompts",
      "Simple displays flat tabular rows; Advanced renders nested proportional rectangles",
      "Simple locks axes independently per cell; Advanced merges all lines on one dual-axis chart"
    ],
    "answer": 0,
    "explanation": "Simple Trellis repeats one uniform chart type across all dimension cells, while Advanced Trellis embeds distinct micro-visualizations (sparklines, micro-bars, numbers) per metric inside a pivot grid."
  },
  {
    "id": 78,
    "conceptId": "4.3",
    "topic": "4. Dashboards & Sharing",
    "question": "What is the purpose of creating a `Custom Print Layout` on an OTBI Analysis or Dashboard?",
    "code": "",
    "options": [
      "Replaces standard Catalog permissions with role-based Dashboard Customizations",
      "Saves an Analysis's View Selector layout as a static Snapshot Briefing Book",
      "Converts an interactive Pivot Table into a multi-chart Advanced Trellis grid",
      "Applies a BI Publisher layout template (`.rtf`/`.xpt`) for formatted print/PDF output"
    ],
    "answer": 3,
    "explanation": "Custom Print Layouts integrate BI Publisher templates with OTBI so printed PDF/Excel outputs have formatted page headers, footers, and styling."
  },
  {
    "id": 79,
    "conceptId": "3.2",
    "topic": "3. Views & Visualizations",
    "question": "In a Pivot Table, you want each cell to display its percentage share relative to the parent total (`Show Data As -> Percent of Parent`). Which view supports this natively?",
    "code": "",
    "options": [
      "Narrative View",
      "Pivot Table View",
      "Performance Tile View",
      "Flat Table View"
    ],
    "answer": 1,
    "explanation": "Pivot Tables natively support `Show Data As` options including Percent of Row, Percent of Column, and Percent of Parent."
  },
  {
    "id": 80,
    "conceptId": "2.1",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "Which Column Properties tab changes cell or row font color/background dynamically whenever a threshold like `Overdue Days > 30` is met?",
    "code": "",
    "options": [
      "Column Format",
      "Data Format",
      "Conditional Format",
      "Style"
    ],
    "answer": 2,
    "explanation": "Conditional Format highlights cells or rows dynamically based on boolean threshold conditions on columns."
  },
  {
    "id": 81,
    "conceptId": "4.1",
    "topic": "4. Dashboards & Sharing",
    "question": "How is a Dashboard `Hidden Page` typically reached by an end user if its tab is hidden from top navigation?",
    "code": "",
    "options": [
      "Only by opening Catalog Preview directly from `/Shared Folders/Custom/`",
      "Via an Action Link (`Navigate to BI Content`) from another visible Dashboard Page",
      "Automatically as a collapsible dropdown tab under Page Options",
      "By switching Dashboard Prompts Scope from `Page` to `Dashboard`"
    ],
    "answer": 1,
    "explanation": "Hiding a detail page keeps top tabs clean while still allowing targeted drill navigation via Action Links (`Navigate to BI Content`)."
  },
  {
    "id": 82,
    "conceptId": "2.5",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "You have two Dashboard Prompts: `Country` and `City`. Which Prompt setting makes selecting `'India'` in Country automatically narrow `City` to Indian cities only?",
    "code": "",
    "options": [
      "`Protect Filter -> Override`",
      "`Set a Variable -> Request Variable`",
      "`Scope -> Page`",
      "`Limit values by -> All Prompts`"
    ],
    "answer": 3,
    "explanation": "Checking 'Limit values by' (to All Prompts or specific parent prompts) creates cascading dependent prompt lists."
  },
  {
    "id": 83,
    "conceptId": "3.1",
    "topic": "3. Views & Visualizations",
    "question": "Which view adds a dropdown letting users dynamically swap which grouping attribute (`Department`, `Location`, or `Manager`) slices the report?",
    "code": "",
    "options": [
      "Table Prompts",
      "Selection Steps",
      "Column Selector",
      "View Selector"
    ],
    "answer": 2,
    "explanation": "Column Selector lets users dynamically swap which Subject Area attribute column populates a specific slot in views."
  },
  {
    "id": 84,
    "conceptId": "2.3",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "You set a mandatory security filter `Business Unit = 'US1'` on an Analysis, and want to ensure Dashboard Prompts on that page do NOT override it. Which option do you enable?",
    "code": "",
    "options": [
      "`Protect Filter`",
      "`Override with Prompt`",
      "`Column Format -> Hide`",
      "`Is Prompted`"
    ],
    "answer": 0,
    "explanation": "Enabling 'Protect Filter' stops Dashboard Prompts from replacing that filter's value (`AND`-ing them instead)."
  },
  {
    "id": 85,
    "conceptId": "3.2",
    "topic": "3. Views & Visualizations",
    "question": "In a Pivot Table Layout, where should you place a column that must stay in the query (e.g., for sorting or Master-Detail) without showing it inside that Pivot Table?",
    "code": "",
    "options": [
      "Sections",
      "Measures",
      "Excluded",
      "Prompts"
    ],
    "answer": 2,
    "explanation": "Moving a column to the Excluded drop zone hides it from that specific Pivot Table while keeping it in the Analysis dataset."
  },
  {
    "id": 86,
    "conceptId": "4.4",
    "topic": "4. Dashboards & Sharing",
    "question": "How can an Administrator roll out one standard pre-filtered Dashboard view automatically for all Finance Analyst users?",
    "code": "",
    "options": [
      "`Save Current Customization` marked as `Make this my default for this page`",
      "Check `Protect Filter` on every column inside the Page's analyses",
      "`Save Customization for Others` assigned to specific Roles or Users",
      "Save a `Snapshot Briefing Book` inside `/Shared Folders/Custom/`"
    ],
    "answer": 2,
    "explanation": "Administrators can save a Shared Customization for specific roles/users so everyone starts with consistent default prompt selections."
  },
  {
    "id": 87,
    "conceptId": "3.1",
    "topic": "3. Views & Visualizations",
    "question": "Which view highlights one single headline KPI value (like `$4.2M Total Revenue`) prominently in a compact dashboard card?",
    "code": "",
    "options": [
      "Ticker View",
      "Narrative View",
      "Filters View",
      "Performance Tile"
    ],
    "answer": 3,
    "explanation": "Performance Tile focuses attention on one key summary metric/KPI figure in a high-contrast card."
  },
  {
    "id": 88,
    "conceptId": "2.5",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "Your Master-Detail link fails to update the Detail Table when clicking the Master Chart (`Channel1` configured on Master, `channel1` configured on Detail). Why?",
    "code": "",
    "options": [
      "Bar Graphs can send Master-Detail events only to Pivot Tables, not flat Tables",
      "Channels require a matching Presentation Variable defined in the Prompts tab",
      "Detail Table views must share the exact same Compound Layout name as Master",
      "Master-Detail channels are strictly case-sensitive (`Channel1` != `channel1`)"
    ],
    "answer": 3,
    "explanation": "The Master channel name and Detail listen channel name must match identically, including exact letter case."
  },
  {
    "id": 89,
    "conceptId": "3.3",
    "topic": "3. Views & Visualizations",
    "question": "Which graph type is specifically recommended when category names on the axis are very long text labels (like long supplier or cost-center names)?",
    "code": "",
    "options": [
      "Vertical Clustered Bar Graph",
      "Horizontal Bar Graph",
      "Line-Bar Combo Graph",
      "100% Stacked Vertical Bar Graph"
    ],
    "answer": 1,
    "explanation": "Horizontal Bar Graphs place category labels along the vertical axis horizontally, keeping long names readable."
  },
  {
    "id": 90,
    "conceptId": "2.1",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "What does the `Bins` tab inside the Edit Formula dialog generate behind the scenes in an OTBI column?",
    "code": "",
    "options": [
      "A Pivot Table `Calculated Item` `$1` expression",
      "A reusable `New Group` saved inside Web Catalog",
      "A post-aggregation `Selection Step` filter",
      "A `CASE WHEN` conditional formula expression"
    ],
    "answer": 3,
    "explanation": "The Bins tab provides a no-code UI for grouping ranges/values into bucket labels, generating a `CASE WHEN` expression under the column formula."
  },
  {
    "id": 91,
    "conceptId": "3.3",
    "topic": "3. Views & Visualizations",
    "question": "How does an `Area Graph` differ visually from a standard `Line Graph` when plotting time-series trends?",
    "code": "",
    "options": [
      "Area Graph shades the region below the line to emphasize cumulative volume",
      "Area Graph displays small-multiple mini line charts across a dimension grid",
      "Area Graph renders discrete bars alongside dual-axis percentage trend lines",
      "Area Graph plots unordered numeric pairs to reveal statistical clusters"
    ],
    "answer": 0,
    "explanation": "Area Graphs share the continuous time trend of Line Graphs while shading the area below the line to highlight total volume and stacked contributions."
  },
  {
    "id": 92,
    "conceptId": "2.4",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "Inside an Analysis Column Formula, how do you reference a global Repository Variable named `CURRENT_FISCAL_YEAR`?",
    "code": "",
    "options": [
      "`@{CURRENT_FISCAL_YEAR}`",
      "`@{biServer.variables['NQ_SESSION.CURRENT_FISCAL_YEAR']}`",
      "`VALUEOF(\"CURRENT_FISCAL_YEAR\")`",
      "`VALUEOF(NQ_SESSION.\"CURRENT_FISCAL_YEAR\")`"
    ],
    "answer": 2,
    "explanation": "Repository Variables are global (not under `NQ_SESSION`) and are referenced in formulas via `VALUEOF(\"VAR_NAME\")`."
  },
  {
    "id": 93,
    "conceptId": "3.4",
    "topic": "3. Views & Visualizations",
    "question": "Which limitation makes a `Pie Chart` unsuitable for certain OTBI metrics?",
    "code": "",
    "options": [
      "Pie Charts require at least two numeric Fact measures plus one Hierarchical column",
      "Pie Charts cannot display percentage share labels or legend totals natively",
      "Pie Charts struggle when displaying many categories (>5–7 slices) or negative values",
      "Pie Charts do not support Master-Detail interactions inside Compound Layouts"
    ],
    "answer": 2,
    "explanation": "Pie Charts represent parts of one positive whole and become unreadable when given many slices (>5–7) or negative values."
  },
  {
    "id": 94,
    "conceptId": "2.2",
    "topic": "2. Analysis Logic & Interactivity",
    "question": "If you need a new metric column calculating `Unit Price * Quantity Shipped`, which OTBI feature should you use?",
    "code": "",
    "options": [
      "Calculated Item",
      "Bins Tab",
      "Calculated Measure",
      "New Group"
    ],
    "answer": 2,
    "explanation": "Calculated Measures create arithmetic expressions across numeric Fact/Measure columns, whereas New Group and Calculated Item operate on Dimension members."
  }
];
window.STAGE_GATE_FRS_MCQS = [
  {
    "id": 1,
    "topic": "FRS Basics",
    "conceptId": "1.1",
    "question": "Which data source powers Oracle Fusion Financial Reporting Web Studio (FRS) reports?",
    "code": "",
    "options": [
      "GL Essbase Balances Cubes",
      "ADF View Objects (PVOs)",
      "BI Publisher SQL Data Models",
      "Raw AP/AR transactional tables"
    ],
    "answer": 0,
    "explanation": "FRS connects directly to multidimensional GL Essbase Balances Cubes, which store pre-aggregated GL balances updated automatically when journals are posted."
  },
  {
    "id": 2,
    "topic": "FRS Basics",
    "conceptId": "1.1",
    "question": "In Oracle Fusion Cloud, which tool is best suited for formatted Balance Sheets, Income Statements (P&L), and Cash Flow statements?",
    "code": "",
    "options": [
      "OTBI Subject Area Analysis",
      "Financial Reporting Web Studio (FRS)",
      "BI Publisher eText Template",
      "BI Composer Guided Wizard"
    ],
    "answer": 1,
    "explanation": "FRS / Financial Reporting Web Studio is built specifically for multidimensional, boardroom-ready financial statements from Essbase cubes."
  },
  {
    "id": 3,
    "topic": "FRS Basics",
    "conceptId": "2.1",
    "question": "What is the role of the Financial Reporting Workspace compared to Financial Reporting Web Studio?",
    "code": "",
    "options": [
      "Workspace edits Grid formulas; Web Studio manages folder security",
      "Workspace creates Essbase cubes; Web Studio posts GL journals",
      "Workspace organizes, runs, schedules, and exports reports; Web Studio designs report layouts",
      "Workspace builds SQL Data Models; Web Studio generates EFT flat files"
    ],
    "answer": 2,
    "explanation": "Workspace is the portal/repository for browsing folders, running reports, creating Books/Batches, scheduling, and migrating; Web Studio is the browser-based report designer."
  },
  {
    "id": 4,
    "topic": "FRS Basics",
    "conceptId": "2.1",
    "question": "Inside Financial Reporting Web Studio, what is the difference between User POV and Grid POV?",
    "code": "",
    "options": [
      "User POV works only in PDF exports; Grid POV works only in HTML",
      "User POV stores SQL parameters; Grid POV controls font styles",
      "User POV is read-only for consumers; Grid POV allows deleting Essbase members",
      "User POV lets consumers switch dimension values at runtime; Grid POV can lock a specific Grid to its own slice"
    ],
    "answer": 3,
    "explanation": "User POV gives end-users runtime dimension selectors (e.g., Period, Ledger), whereas Grid POV applies to a specific Grid and can override or lock a slice independently."
  },
  {
    "id": 5,
    "topic": "FRS Basics",
    "conceptId": "3.1",
    "question": "Which are the three valid Row and Column types highlighted in an FRS Web Studio Grid, and which symbol indicates a Data row/column?",
    "code": "",
    "options": [
      "Data (#), Formula, Text",
      "Fact (*), Attribute, Hierarchy",
      "Static ($), Dynamic, Lexical",
      "Measure (@), Group, Calculated Item"
    ],
    "answer": 0,
    "explanation": "FRS Grid rows/columns use Data (defaults to top-level member, indicated by #), Formula (computations), and Text (static text or text functions)."
  },
  {
    "id": 6,
    "topic": "FRS Basics",
    "conceptId": "3.1",
    "question": "Which FRS formatting setting hides empty rows that have no balance data (#MISSING) in a financial statement?",
    "code": "",
    "options": [
      "Conditional Format -> Bold",
      "Suppress Missing (#MISSING)",
      "Scaling -> Thousands",
      "Protect Filter"
    ],
    "answer": 1,
    "explanation": "Suppress Missing (#MISSING) and Suppress Zero hide empty or zero-balance rows/columns so financial statements remain clean and compact."
  },
  {
    "id": 7,
    "topic": "FRS Basics",
    "conceptId": "3.1",
    "question": "You want negative variance cells to automatically appear in red and #MISSING cells to display as 'N/A'. Which FRS feature handles this?",
    "code": "",
    "options": [
      "Row Type = Separator",
      "Grid Point of View",
      "Conditional Formatting",
      "Batch Scheduler"
    ],
    "answer": 2,
    "explanation": "Conditional Formatting dynamically changes font color, shading, borders, or replacement text when cell values satisfy a defined condition."
  },
  {
    "id": 8,
    "topic": "FRS Basics",
    "conceptId": "4.1",
    "question": "Which FR Web Studio math function calculates the percentage change between Actual and Budget columns?",
    "code": "",
    "options": [
      "Variance(A, B)",
      "PctOfTotal(A)",
      "Average(A, B)",
      "VariancePercent(A, B)"
    ],
    "answer": 3,
    "explanation": "Variance(A, B) returns the raw numerical difference, while VariancePercent(A, B) calculates the percentage change between two values."
  },
  {
    "id": 9,
    "topic": "FRS Basics",
    "conceptId": "4.1",
    "question": "Inside an FRS Text Box or Header, which syntax prints the human-readable description/alias of a member rather than its raw account code?",
    "code": "",
    "options": [
      "<<MemberAlias(...)>>",
      "<<MemberName(...)>>",
      "<<CurrDate()>>",
      "<<PageCount()>>"
    ],
    "answer": 0,
    "explanation": "<<MemberAlias(...)>> prints the descriptive alias (e.g., Cash and Equivalents), whereas <<MemberName(...)>> prints the raw member code (e.g., 10100)."
  },
  {
    "id": 10,
    "topic": "FRS Basics",
    "conceptId": "5.1",
    "question": "What file extension is typically produced when exporting an individual FR Web Studio report definition from Workspace for migration?",
    "code": "",
    "options": [
      ".catalog",
      ".des",
      ".xdmz",
      ".rtf"
    ],
    "answer": 1,
    "explanation": "Individual FR report definitions are exported/imported as .des files via Workspace (or bulk-migrated using LCM / Archive)."
  },
  {
    "id": 11,
    "topic": "FRS Basics",
    "conceptId": "5.1",
    "question": "In Financial Reporting Workspace, what is the purpose of a Book?",
    "code": "",
    "options": [
      "Replaces GL Essbase cubes with flat CSV tables",
      "Writes PL/SQL formulas inside report headers",
      "Bundles multiple reports into one PDF deliverable with a Table of Contents",
      "Overrides Data Security roles during scheduling"
    ],
    "answer": 2,
    "explanation": "A Book compiles multiple FR reports (and/or snapshots) into a single structured PDF package with a Table of Contents."
  },
  {
    "id": 12,
    "topic": "FRS Basics",
    "conceptId": "5.1",
    "question": "Which Workspace feature runs one or more Reports or Books in the background on a recurring schedule (e.g., monthly close) and saves snapshots or emails output?",
    "code": "",
    "options": [
      "User Point of View",
      "Member Selector",
      "Grid Formatting",
      "Batch & Batch Scheduler"
    ],
    "answer": 3,
    "explanation": "Batches group Reports/Books with fixed POV values and output formats, and the Batch Scheduler executes them on a one-time or recurring schedule."
  },
  {
    "id": 13,
    "topic": "FRS Basics",
    "conceptId": "1.1",
    "question": "Which of the following is NOT listed as a component of the Financial Reporting Center in Oracle Fusion?",
    "code": "",
    "options": [
      "Account Groups",
      "Sunburst",
      "Business Intelligence Mobile Apps",
      "Enterprise Scheduler Service (ESS) Job Sets"
    ],
    "answer": 3,
    "explanation": "The Financial Reporting Center comprises FR Web Studio, Account Groups, Smart View, Sunburst, OTBI (Analysis and Dashboards), BI Publisher, and BI Mobile Apps."
  },
  {
    "id": 14,
    "topic": "FRS Basics",
    "conceptId": "5.1",
    "question": "After importing a .des report file into the custom folder of EPM Workspace on the target instance, what is the final step to complete FRS report migration?",
    "code": "",
    "options": [
      "Validate Database credentials",
      "Convert the .des file into a .catalog archive",
      "Re-create the GL Essbase Balances Cube",
      "Run Publish Report via BI Composer"
    ],
    "answer": 0,
    "explanation": "After importing the .des file into the target BI Catalog custom folder in EPM Workspace, the final migration step is to validate Database credentials."
  },
  {
    "id": 15,
    "topic": "FRS Basics",
    "conceptId": "2.1",
    "question": "When is the User Point of View (POV) bar NOT displayed in an FRS Web Studio report?",
    "code": "",
    "options": [
      "When output format is set to PDF",
      "When all dimensions are already placed directly on the grid",
      "When a report uses Text Functions in headers",
      "When Conditional Formatting is enabled on Data rows"
    ],
    "answer": 1,
    "explanation": "If all dimensions are placed on the grid (row/column/page with selected members), the User POV bar is not displayed."
  },
  {
    "id": 16,
    "topic": "FRS Basics",
    "conceptId": "3.1",
    "question": "In FRS Web Studio, what happens when Conditional Formatting conflicts with standard formatting defined by the user?",
    "code": "",
    "options": [
      "Standard row formatting always overrides Conditional Formatting",
      "Both formats cancel out and reset to default",
      "Conditional Formatting takes precedence over all user-defined formatting",
      "Inherit Formatting overrides Conditional Formatting rules"
    ],
    "answer": 2,
    "explanation": "Conditional formatting always takes precedence over all standard formatting defined by the user."
  },
  {
    "id": 17,
    "topic": "FRS Basics",
    "conceptId": "3.1",
    "question": "Which are the six tabs inside the Format Cells dialog in FRS Web Studio?",
    "code": "",
    "options": [
      "Style, Column Format, Data Format, Conditional Format, Interaction, Write Back",
      "General, Member, Data, Advanced, Cell Styles, Extensions",
      "Layout, Grid, POV, Chart, Header, Footer",
      "Number, Alignment, Font, Borders & Shading, Replace, Inherit Formatting"
    ],
    "answer": 3,
    "explanation": "Format Cells in FR Web Studio contains Number, Alignment, Font, Borders & Shading, Replace, and Inherit Formatting."
  },
  {
    "id": 18,
    "topic": "FRS Basics",
    "conceptId": "1.1",
    "question": "What happens in Oracle Fusion when a user creates a new Chart of Accounts (COA) or modifies GL balances?",
    "code": "",
    "options": [
      "The Essbase cube is automatically created and automatically updated when data changes",
      "An ESS job must manually recreate the cube every midnight",
      "BI Publisher Data Models replace the cube for financial reports",
      "Developers must run SQL CREATE CUBE scripts in EPM Workspace"
    ],
    "answer": 0,
    "explanation": "An Essbase cube is created automatically when a Chart of Accounts is created, and automatically reflects updates when data is modified."
  }
];
window.STAGE_GATE_SMARTVIEW_MCQS = [
  {
    "id": 1,
    "topic": "Smart View Basics",
    "conceptId": "1.1",
    "question": "Which Microsoft Office applications are supported natively by Oracle Smart View to view, update, import, distribute, and share data?",
    "code": "",
    "options": [
      "Excel, Word, PowerPoint, and Outlook",
      "Excel, Access, and OneNote",
      "Teams, Publisher, and Access",
      "Excel, Visio, and Project"
    ],
    "answer": 0,
    "explanation": "Oracle Smart View integrates with Excel, Word, PowerPoint, and Outlook for live EPM/BI data access (to verify install, check the Smart View ribbon tab in Excel, Word, and PowerPoint)."
  },
  {
    "id": 2,
    "topic": "Smart View Basics",
    "conceptId": "1.1",
    "question": "After installing Smart View, the Smart View tab does NOT appear in Excel. Where should you check first to verify and enable it?",
    "code": "",
    "options": [
      "Data -> Get External Data -> Queries",
      "File -> Options -> Add-ins -> COM Add-ins",
      "Review -> Protect Workbook -> Permissions",
      "Insert -> PivotTable -> Data Model"
    ],
    "answer": 1,
    "explanation": "Smart View loads as a COM Add-in; verify/re-enable 'Oracle Smart View for Office' under File -> Options -> Add-ins -> Manage: COM Add-ins."
  },
  {
    "id": 3,
    "topic": "Smart View Basics",
    "conceptId": "2.1",
    "question": "Which Shared Connections URL suffix connects Oracle Smart View to an Oracle Fusion Cloud environment?",
    "code": "",
    "options": [
      "/xmlpserver/SmartView",
      "/analytics/saw.dll",
      "/workspace/SmartViewProviders",
      "/essbase/olap/connect"
    ],
    "answer": 2,
    "explanation": "Fusion Smart View Shared Connections URL follows https://<host>/workspace/SmartViewProviders under Options -> Advanced."
  },
  {
    "id": 4,
    "topic": "Smart View Basics",
    "conceptId": "2.1",
    "question": "What is the key difference between Shared Connections and Private Connections in Smart View?",
    "code": "",
    "options": [
      "Shared Connections work offline; Private Connections require live VPN",
      "Shared Connections connect only to BIP; Private Connections connect only to Essbase",
      "Shared Connections disable Zoom In; Private Connections allow write-back only",
      "Shared Connections pull available cubes from a central server URL; Private Connections are saved individually per user"
    ],
    "answer": 3,
    "explanation": "Shared Connections use the central Shared Connections URL to display all authorized providers/cubes, while Private Connections are user-saved shortcuts."
  },
  {
    "id": 5,
    "topic": "Smart View Basics",
    "conceptId": "3.1",
    "question": "Which Smart View Options tab controls Zoom In Level (Next Level, All Levels, Bottom Level) and Ancestor Position (Top vs Bottom)?",
    "code": "",
    "options": [
      "Member Options",
      "Data Options",
      "Formatting",
      "Cell Styles"
    ],
    "answer": 0,
    "explanation": "Member Options configures Zoom In Level, Member Name Display (Name/Alias), Ancestor Position, and preserving formulas/comments during ad-hoc ops."
  },
  {
    "id": 6,
    "topic": "Smart View Basics",
    "conceptId": "3.1",
    "question": "Which Smart View Options tab lets you suppress #Missing/Zero rows and replace #NoData or #NoAccess labels with custom text?",
    "code": "",
    "options": [
      "Member Options",
      "Data Options",
      "Advanced",
      "Extensions"
    ],
    "answer": 1,
    "explanation": "Data Options controls suppression of No Data/Missing, Zero, Underscore, Repeated Members, and custom replacement labels for #NoData/#NoAccess."
  },
  {
    "id": 7,
    "topic": "Smart View Basics",
    "conceptId": "3.1",
    "question": "Under which Smart View Options tab do you configure the Shared Connections URL and diagnostics logging?",
    "code": "",
    "options": [
      "Formatting",
      "Data Options",
      "Advanced",
      "Member Options"
    ],
    "answer": 2,
    "explanation": "The Advanced tab holds the Shared Connections URL, logging/diagnostics, double-click zoom behavior, and Undo/Redo limits."
  },
  {
    "id": 8,
    "topic": "Smart View Basics",
    "conceptId": "3.1",
    "question": "You styled your Excel fonts, borders, and shading manually, and want Smart View to KEEP your custom styling when you click Refresh. Which Formatting option should you choose?",
    "code": "",
    "options": [
      "Use Cell Styles",
      "Suppress Missing Rows",
      "Navigate Without Data",
      "Use Excel Formatting"
    ],
    "answer": 3,
    "explanation": "Selecting 'Use Excel Formatting' under Options -> Formatting preserves your custom Excel fonts, borders, and colors across Refresh operations."
  },
  {
    "id": 9,
    "topic": "Smart View Basics",
    "conceptId": "3.1",
    "question": "In Smart View Cell Styles, what does a 'Dirty' cell indicate?",
    "code": "",
    "options": [
      "A cell whose value was modified locally in Excel but not yet submitted",
      "A cell suppressed because its balance is zero",
      "A cell hidden by Fusion Data Security (#NoAccess)",
      "A cell containing a broken Excel VLOOKUP formula"
    ],
    "answer": 0,
    "explanation": "Dirty cells represent data modified locally by the user in Excel that has not yet been submitted back to the database."
  },
  {
    "id": 10,
    "topic": "Smart View Basics",
    "conceptId": "3.1",
    "question": "Where in Smart View Options do you enable optional add-on modules such as Oracle BI EE (OTBI/BIP integration) or Smart Query?",
    "code": "",
    "options": [
      "Cell Styles",
      "Extensions",
      "Member Options",
      "Data Options"
    ],
    "answer": 1,
    "explanation": "The Extensions tab manages optional Smart View add-ons like Oracle BI EE, Smart Query, Predictive Planning, and Disclosure Management."
  },
  {
    "id": 11,
    "topic": "Smart View Basics",
    "conceptId": "4.1",
    "question": "In Essbase cube metadata inside Smart View, how do Generations differ from Levels?",
    "code": "",
    "options": [
      "Generations apply only to Time; Levels apply only to Account",
      "Generations are read-only; Levels allow formula editing",
      "Generations count top-down from the root (Gen 1); Levels count bottom-up from leaf nodes (Level 0)",
      "Generations count bottom-up from leaf nodes (Gen 0); Levels count top-down from the root (Lev 1)"
    ],
    "answer": 2,
    "explanation": "Essbase counts Generations top-down starting at Gen 1 (root), whereas Levels count bottom-up starting at Level 0 (posting/leaf detail members)."
  },
  {
    "id": 12,
    "topic": "Smart View Basics",
    "conceptId": "4.1",
    "question": "In the Smart View Member Selection dialog, which option selects only the lowest detail/leaf members where actual GL transactions are posted?",
    "code": "",
    "options": [
      "Ancestors",
      "Siblings",
      "Parent Only",
      "Level 0 Descendants"
    ],
    "answer": 3,
    "explanation": "Level 0 Descendants returns all bottom-most leaf members under a selected parent member (where actual balances are stored/posted)."
  },
  {
    "id": 13,
    "topic": "Smart View Basics",
    "conceptId": "3.1",
    "question": "Which Smart View Excel ribbon button is used to create and manage functions using the Function Builder or POV Manager?",
    "code": "",
    "options": [
      "Functions",
      "Panel",
      "Connections",
      "Submit Data"
    ],
    "answer": 0,
    "explanation": "On the Smart View ribbon, Functions opens tools to create and manage functions using the Function Builder or POV Manager."
  },
  {
    "id": 14,
    "topic": "Smart View Basics",
    "conceptId": "1.1",
    "question": "In Smart View, what are reusable data perspectives created for users also called?",
    "code": "",
    "options": [
      "Data Templates",
      "Smart Slices",
      "POV Blocks",
      "Ad Hoc Books"
    ],
    "answer": 1,
    "explanation": "Smart View lets you create reusable data perspectives for users, which are called Smart Slices."
  },
  {
    "id": 15,
    "topic": "Smart View Basics",
    "conceptId": "3.1",
    "question": "What is the scope of Member Options in Smart View?",
    "code": "",
    "options": [
      "Server-wide across all users in Oracle Fusion Cloud",
      "Locked to the entire Office suite (Excel, Word, and PowerPoint)",
      "Sheet-level (specific to a worksheet), with an option to apply to all worksheets in the Excel file",
      "Cell-level only, applied one member cell at a time"
    ],
    "answer": 2,
    "explanation": "Member Options are sheet-level options specific to the worksheet where they are defined, and can be applied to all worksheets in an Excel file."
  },
  {
    "id": 16,
    "topic": "Smart View Basics",
    "conceptId": "3.1",
    "question": "Which FOUR exact categories make up the Data Options tab in the Smart View Options window?",
    "code": "",
    "options": [
      "Suppress Rows, Suppress Columns, Replacement, Mode",
      "Suppress Zero, Scaling, Decimals, Borders",
      "Zoom Level, Ancestor Position, Alias, Comments",
      "MRU Items, Logging, Language, Compatibility"
    ],
    "answer": 0,
    "explanation": "Data Options is divided into four categories: Suppress Rows, Suppress Columns, Replacement, and Mode."
  },
  {
    "id": 17,
    "topic": "Smart View Basics",
    "conceptId": "4.1",
    "question": "Which statement about Metadata in Smart View is TRUE?",
    "code": "",
    "options": [
      "Raw, unstructured data can be analyzed directly in Smart View without organizing it",
      "Metadata is available offline before any connection is established",
      "Metadata only lists numeric balances and cannot determine POV options",
      "Metadata must be structured/organized (dimensions, hierarchies, aliases, attributes), determines POV options, and is available once a connection is established"
    ],
    "answer": 3,
    "explanation": "Smart View cannot use raw/unstructured data. Metadata consists of structured dimensions, hierarchies, members, alias tables, and attributes, determines POV options, and becomes available once connected."
  },
  {
    "id": 18,
    "topic": "Smart View Basics",
    "conceptId": "3.1",
    "question": "Which Smart View content types can be transferred using the Copy and Paste buttons on the Smart View ribbon?",
    "code": "",
    "options": [
      "Data points, Smart Query definitions, and Oracle BIEE Objects",
      "Only static unlinked CSV text values",
      "Database credentials and COM Add-in registry keys",
      "FR Web Studio .des migration archives only"
    ],
    "answer": 0,
    "explanation": "Smart View's Copy and Paste ribbon buttons transfer Smart View content such as data points, Smart Query definitions, and Oracle BIEE Objects."
  }
];
window.STAGE_GATE_OIC_MCQS = [
  {
    "id": 1,
    "conceptId": "1.1",
    "topic": "1. Web Services & WSDL",
    "question": "Which comparison accurately distinguishes **SOAP** from **REST**?",
    "code": "",
    "options": [
      "SOAP: XML + WSDL; REST: stateless style, JSON/XML over HTTP",
      "SOAP: OpenAPI YAML contracts; REST: mandatory WS-Security",
      "SOAP: JSON/XML on HTTP only; REST: XML on JMS and SMTP",
      "SOAP: caches GET by default; REST: forbids HTTP caching"
    ],
    "answer": 0,
    "explanation": "SOAP is a strict XML-only protocol governed by WSDL (supporting HTTP/JMS/SMTP), whereas REST is a lightweight stateless style over HTTP/HTTPS supporting JSON, XML, and other formats."
  },
  {
    "id": 2,
    "conceptId": "1.1",
    "topic": "1. Web Services & WSDL",
    "question": "Which four elements make up a standard **SOAP message** structure?",
    "code": "",
    "options": [
      "StartLine, Headers, Content, and StatusCode",
      "Schema, Message, Binding, and Address",
      "Envelope, Header, Body, and Fault",
      "Root, Metadata, Payload, and Exception"
    ],
    "answer": 2,
    "explanation": "Every SOAP message has a mandatory `<soap:Envelope>` root, an optional `<soap:Header>`, a mandatory `<soap:Body>`, and an optional `<soap:Fault>` inside the Body."
  },
  {
    "id": 3,
    "conceptId": "1.1",
    "topic": "1. Web Services & WSDL",
    "question": "Which REST HTTP verb is **NOT** idempotent when sent repeatedly to create resources?",
    "code": "",
    "options": [
      "POST",
      "DELETE",
      "PUT",
      "GET"
    ],
    "answer": 0,
    "explanation": "`POST` creates a new resource on each call and can produce duplicate records when retried, whereas `GET`, `PUT`, and `DELETE` are idempotent."
  },
  {
    "id": 4,
    "conceptId": "1.1",
    "topic": "1. Web Services & WSDL",
    "question": "A REST client sends a valid authentication token, yet the API refuses the request because the user lacks the required role. Which HTTP status code should be returned?",
    "code": "",
    "options": [
      "409 Conflict",
      "403 Forbidden",
      "404 Not Found",
      "401 Unauthorized"
    ],
    "answer": 1,
    "explanation": "`401` means authentication is missing or invalid; `403 Forbidden` means the caller is authenticated but lacks authorization/permission."
  },
  {
    "id": 5,
    "conceptId": "1.1",
    "topic": "1. Web Services & WSDL",
    "question": "Which tool is primarily used to import a `.wsdl` file, auto-generate XML SOAP request envelopes, and test **WS-Security** headers?",
    "code": "",
    "options": [
      "Oracle Wallet Manager",
      "SQL*Plus",
      "XML Publisher Desktop",
      "SoapUI"
    ],
    "answer": 3,
    "explanation": "SoapUI imports WSDL contracts directly, generates sample XML envelopes, and supports WS-Security testing."
  },
  {
    "id": 6,
    "conceptId": "1.2",
    "topic": "1. Web Services & WSDL",
    "question": "What is the difference between **well-formed** XML and **valid** XML?",
    "code": "",
    "options": [
      "Well-formed XML follows XML syntax rules; valid XML is well-formed AND conforms to an XSD/DTD schema",
      "Well-formed XML contains namespaces; valid XML omits namespaces",
      "Well-formed XML uses JSON arrays; valid XML uses CDATA blocks only",
      "Well-formed XML passes HTTP 200 checks; valid XML passes OAuth validation"
    ],
    "answer": 0,
    "explanation": "Well-formed means basic syntax correctness (one root, closed/nested tags, quoted attributes); valid means it also obeys every rule in an XSD or DTD."
  },
  {
    "id": 7,
    "conceptId": "1.2",
    "topic": "1. Web Services & WSDL",
    "question": "In an **XSD** schema, which compositor requires child elements to appear in the **exact specified order**?",
    "code": "",
    "options": [
      "<xs:choice>",
      "<xs:group>",
      "<xs:all>",
      "<xs:sequence>"
    ],
    "answer": 3,
    "explanation": "`<xs:sequence>` enforces exact element ordering, `<xs:choice>` allows only one child from the list, and `<xs:all>` permits any order (at most once each)."
  },
  {
    "id": 8,
    "conceptId": "1.2",
    "topic": "1. Web Services & WSDL",
    "question": "In an XSD `<xs:element>` declaration, if `minOccurs` and `maxOccurs` are omitted, what are their default values?",
    "code": "",
    "options": [
      "minOccurs=\"0\" and maxOccurs=\"1\"",
      "minOccurs=\"0\" and maxOccurs=\"unbounded\"",
      "minOccurs=\"1\" and maxOccurs=\"unbounded\"",
      "minOccurs=\"1\" and maxOccurs=\"1\""
    ],
    "answer": 3,
    "explanation": "Both `minOccurs` and `maxOccurs` default to `1` in XSD, meaning the element is mandatory and may appear exactly once."
  },
  {
    "id": 9,
    "conceptId": "1.2",
    "topic": "1. Web Services & WSDL",
    "question": "Which XML syntax safely embeds literal characters such as `<`, `>`, and `&` inside a text value without breaking the parser?",
    "code": "",
    "options": [
      "<xs:literal> ... </xs:literal>",
      "<![CDATA[ ... ]]>",
      "<!-- ... -->",
      "<xmlns:raw> ... </xmlns:raw>"
    ],
    "answer": 1,
    "explanation": "`<![CDATA[ ... ]]>` instructs the XML parser to treat everything inside as raw character data rather than markup."
  },
  {
    "id": 10,
    "conceptId": "1.3",
    "topic": "1. Web Services & WSDL",
    "question": "Which group contains **ONLY the Abstract** elements of a WSDL 1.1 document?",
    "code": "",
    "options": [
      "types, binding, service",
      "types, message, portType",
      "binding, port, service",
      "message, soap:binding, port"
    ],
    "answer": 1,
    "explanation": "Abstract (protocol-independent 'what') elements are `types`, `message`, and `portType`. Concrete ('how & where') elements are `binding`, `port`, and `service`."
  },
  {
    "id": 11,
    "conceptId": "1.3",
    "topic": "1. Web Services & WSDL",
    "question": "Which WSDL element defines the logical **interface** containing `<operation>` elements (`<input>`, `<output>`, `<fault>`)?",
    "code": "",
    "options": [
      "<types>",
      "<portType>",
      "<service>",
      "<soap:address>"
    ],
    "answer": 1,
    "explanation": "`<portType>` groups abstract `<operation>` definitions (One-way, Request-Response, Solicit-Response, Notification)."
  },
  {
    "id": 12,
    "conceptId": "1.3",
    "topic": "1. Web Services & WSDL",
    "question": "Which WSDL `<soap:binding>` style/use pair is standard in modern Oracle Fusion and WS-I compliant SOAP services?",
    "code": "",
    "options": [
      "rpc / encoded",
      "document / literal",
      "rpc / literal",
      "document / encoded"
    ],
    "answer": 1,
    "explanation": "`document / literal` enables strict XSD validation and clean interoperable XML payloads, replacing legacy `rpc / encoded`."
  },
  {
    "id": 13,
    "conceptId": "1.3",
    "topic": "1. Web Services & WSDL",
    "question": "Where inside a WSDL 1.1 document is the **live network endpoint URL** (`<soap:address location=\"...\"/>`) defined?",
    "code": "",
    "options": [
      "Inside <types> within <xsd:schema>",
      "Inside <port> within <service>",
      "Inside <message> within <part>",
      "Inside <portType> within <operation>"
    ],
    "answer": 1,
    "explanation": "`<port>` inside `<service>` pairs a concrete `<binding>` with the actual endpoint URL via `<soap:address location=\"...\"/>`."
  },
  {
    "id": 14,
    "conceptId": "1.3",
    "topic": "1. Web Services & WSDL",
    "question": "What is the role of the **`<types>`** section inside a WSDL document?",
    "code": "",
    "options": [
      "Specifies the SOAPAction HTTP header value per operation",
      "Declares HTTP status codes returned on errors",
      "Embeds or imports XSD schemas defining request/response data structures",
      "Lists WS-Security certificates for client authentication"
    ],
    "answer": 2,
    "explanation": "`<types>` holds `<xsd:schema>` definitions (inline or imported) describing the XML payload structures referenced by `<message>` parts."
  },
  {
    "id": 15,
    "conceptId": "1.3",
    "topic": "1. Web Services & WSDL",
    "question": "In a WSDL 1.1 file, which element is the **root element** carrying `targetNamespace` and namespace declarations?",
    "code": "",
    "options": [
      "<soap:Envelope>",
      "<wsdl:contract>",
      "<wsdl:service>",
      "<definitions>"
    ],
    "answer": 3,
    "explanation": "`<definitions>` is the mandatory root element of a WSDL 1.1 document (renamed `<description>` in WSDL 2.0)."
  },
  {
    "id": 16,
    "conceptId": "2.2",
    "topic": "2. Overview, Styles & Lookups",
    "question": "You must build an integration that receives a REST order request, branches on `orderTotal > 5000`, logs a message, and invokes either ERP or an approval API. Which OIC style is required?",
    "code": "",
    "options": [
      "App Driven Orchestration",
      "Publish to OIC",
      "File Transfer",
      "Basic Routing"
    ],
    "answer": 0,
    "explanation": "External API trigger + conditional branching (`Switch`) + logging + multiple invokes require **App Driven Orchestration**."
  },
  {
    "id": 17,
    "conceptId": "2.2",
    "topic": "2. Overview, Styles & Lookups",
    "question": "Why **cannot** you use the **Basic Routing** style when you need a `Switch` or `Logger` action inside a flow?",
    "code": "",
    "options": [
      "Basic Routing requires a Connectivity Agent for all calls",
      "Basic Routing runs strictly on an iCal cron schedule",
      "Basic Routing supports FTP/SFTP binary moves only",
      "Basic Routing allows 1 Trigger → Map → 1 Invoke only"
    ],
    "answer": 3,
    "explanation": "Basic Routing is strictly point-to-point pass-through (1 Trigger → Map → 1 Invoke); it forbids Switch, loops, Assign, Logger, and multi-target calls."
  },
  {
    "id": 18,
    "conceptId": "2.2",
    "topic": "2. Overview, Styles & Lookups",
    "question": "Which OIC integration style runs automatically every night at 2:00 AM UTC with **no external request payload**?",
    "code": "",
    "options": [
      "Subscribe to OIC",
      "Scheduled Orchestration",
      "Basic Routing",
      "App Driven Orchestration"
    ],
    "answer": 1,
    "explanation": "Scheduled Orchestration executes on a built-in timer/iCal schedule (or manual Submit Now) with no external inbound request payload."
  },
  {
    "id": 19,
    "conceptId": "2.2",
    "topic": "2. Overview, Styles & Lookups",
    "question": "In OIC's **Publish / Subscribe** pattern, which statement is TRUE?",
    "code": "",
    "options": [
      "One Publisher can fan out to multiple Subscribers (no Invoke)",
      "Each Publisher must contain at least one external Invoke call",
      "Only one Subscriber may listen to a single Publisher channel",
      "Subscribers can only execute on a scheduled iCal cron timer"
    ],
    "answer": 0,
    "explanation": "`Publish to OIC` pushes events to OIC's internal messaging broker (no external Invoke needed), and multiple `Subscribe to OIC` integrations can consume it."
  },
  {
    "id": 20,
    "conceptId": "2.2",
    "topic": "2. Overview, Styles & Lookups",
    "question": "Which Gen 2 integration style is designed specifically for **high-volume file moves** with optional PGP encryption/unzip and minimal payload transformation?",
    "code": "",
    "options": [
      "App Driven Orchestration",
      "File Transfer",
      "Publish to OIC",
      "Basic Routing"
    ],
    "answer": 1,
    "explanation": "File Transfer specializes in moving bulk files between endpoints with optional PGP encryption/decryption and zip/unzip."
  },
  {
    "id": 21,
    "conceptId": "2.3",
    "topic": "2. Overview, Styles & Lookups",
    "question": "How many **Business Identifiers (Tracking fields)** are required and allowed at maximum before an OIC integration can be activated?",
    "code": "",
    "options": [
      "0 primary mandatory; up to 5 secondary fields total",
      "1 primary mandatory; up to 2 secondary fields (max 3)",
      "2 primary mandatory; up to 8 secondary fields total",
      "1 primary mandatory; unlimited secondary fields allowed"
    ],
    "answer": 1,
    "explanation": "Every OIC integration requires 1 primary Business Identifier for Monitoring/Tracking before activation, with up to 2 secondary fields (max 3 total)."
  },
  {
    "id": 22,
    "conceptId": "2.3",
    "topic": "2. Overview, Styles & Lookups",
    "question": "You need to edit a mapping inside an **Active** OIC integration. What must you do first (assuming you are editing the same version)?",
    "code": "",
    "options": [
      "Delete all Lookup entries referenced by the mapper",
      "Deactivate the integration",
      "Switch Tracing Level to Debug",
      "Remove the primary Business Identifier"
    ],
    "answer": 1,
    "explanation": "Active integrations are locked against direct edits; you must deactivate the integration first (or create a New Version)."
  },
  {
    "id": 23,
    "conceptId": "2.3",
    "topic": "2. Overview, Styles & Lookups",
    "question": "Which OIC **Tracing Level** logs full payloads for troubleshooting but should **NOT** be left enabled permanently in Production due to performance overhead?",
    "code": "",
    "options": [
      "Minimal",
      "Debug",
      "Silent",
      "Production"
    ],
    "answer": 1,
    "explanation": "`Debug` captures full payloads and verbose Activity Stream details, adding significant performance/storage overhead if left on in Production."
  },
  {
    "id": 24,
    "conceptId": "2.3",
    "topic": "2. Overview, Styles & Lookups",
    "question": "Which property of a newly created OIC integration becomes **immutable** once created?",
    "code": "",
    "options": [
      "Package Name",
      "Tracing Level",
      "Description",
      "Identifier"
    ],
    "answer": 3,
    "explanation": "The integration's uppercase `Identifier` cannot be changed after creation (clone the integration if a new Identifier is needed)."
  },
  {
    "id": 25,
    "conceptId": "2.4",
    "topic": "2. Overview, Styles & Lookups",
    "question": "You update a row's target code inside an **OIC Lookup** that is referenced by 5 active integrations. What must you do for the new value to take effect?",
    "code": "",
    "options": [
      "Save the Lookup — updates apply live at runtime",
      "Re-export and re-import every integration as `.iar`",
      "Restart the Connectivity Agent VM to flush cache",
      "Deactivate and reactivate all 5 integrations first"
    ],
    "answer": 0,
    "explanation": "Updating values inside an existing Lookup takes effect immediately at runtime; no deactivate/reactivate cycle is required."
  },
  {
    "id": 26,
    "conceptId": "2.4",
    "topic": "2. Overview, Styles & Lookups",
    "question": "What is the exact 5-argument order of the OIC XSLT **`dvm:lookupValue(...)`** function?",
    "code": "",
    "options": [
      "(targetColumn, srcColumn, dvmLocation, srcValue, defaultValue)",
      "(dvmLocation, srcValue, srcColumn, defaultValue, targetColumn)",
      "(dvmLocation, srcColumn, srcValue, targetColumn, defaultValue)",
      "(srcColumn, targetColumn, dvmName, defaultValue, srcValue)"
    ],
    "answer": 2,
    "explanation": "`dvm:lookupValue(dvmLocation, srcColumn, srcValue, targetColumn, defaultValue)` looks up `srcValue` in `srcColumn` and returns `targetColumn` (or `defaultValue`)."
  },
  {
    "id": 27,
    "conceptId": "2.4",
    "topic": "2. Overview, Styles & Lookups",
    "question": "Which file format is used to bulk **import and export OIC Lookups**?",
    "code": "",
    "options": [
      ".des",
      ".wsdl",
      ".iar",
      ".csv"
    ],
    "answer": 3,
    "explanation": "OIC Lookups are exported and imported as `.csv` files for easy bulk maintenance in Excel."
  },
  {
    "id": 28,
    "conceptId": "2.4",
    "topic": "2. Overview, Styles & Lookups",
    "question": "A Lookup contains key `\"USA\"`, and the incoming payload sends `\"usa\"`. Without transforming the input, what does `dvm:lookupValue` return?",
    "code": "",
    "options": [
      "Returns NULL and halts the integration",
      "Throws an unhandled XSLT syntax fault",
      "Returns the configured default value",
      "Matches the \"USA\" row automatically"
    ],
    "answer": 2,
    "explanation": "OIC Lookup matching is case-sensitive; `\"usa\"` misses `\"USA\"` and returns the 5th argument (`defaultValue`) unless normalized with `upper-case()`."
  },
  {
    "id": 29,
    "conceptId": "2.1",
    "topic": "2. Overview, Styles & Lookups",
    "question": "Which OIC component provides a **bundled, managed SFTP server** inside OIC for trading-partner or staging file drops?",
    "code": "",
    "options": [
      "Process Automation",
      "Integration Insight",
      "Visual Builder",
      "File Server"
    ],
    "answer": 3,
    "explanation": "OIC File Server is an embedded managed SFTP server allowing partners and integrations to drop/pick up files securely."
  },
  {
    "id": 30,
    "conceptId": "2.1",
    "topic": "2. Overview, Styles & Lookups",
    "question": "Why should you **NOT** store a 5-million-row customer master table inside an OIC Lookup?",
    "code": "",
    "options": [
      "Lookups cannot be referenced inside XSLT `Map` actions",
      "Lookups support numeric keys only and reject text keys",
      "Lookups purge rows automatically after each flow run",
      "Lookups target small static code maps, not large data"
    ],
    "answer": 3,
    "explanation": "Lookups are designed for small cross-reference code sets (countries, currencies, status codes), not millions of transactional/master records."
  },
  {
    "id": 31,
    "conceptId": "3.1",
    "topic": "3. OIC Adapters & Connections",
    "question": "What must a Connection's status reach before it can be used inside an OIC integration canvas?",
    "code": "",
    "options": [
      "Published (Locked)",
      "Draft (50%)",
      "Active (running)",
      "Configured (100% — Tested and Saved)"
    ],
    "answer": 3,
    "explanation": "You must click `Test` (reaching 100%) and `Save` so the Connection is `Configured` before dropping it into an integration."
  },
  {
    "id": 32,
    "conceptId": "3.1",
    "topic": "3. OIC Adapters & Connections",
    "question": "Which Connection **Role** allows the same connection definition to start one integration AND be called as a target inside another?",
    "code": "",
    "options": [
      "Invoke only",
      "Trigger and Invoke",
      "Trigger only",
      "Bi-directional Proxy"
    ],
    "answer": 1,
    "explanation": "The `Trigger and Invoke` role allows a connection to act as either an inbound trigger or an outbound invoke target."
  },
  {
    "id": 33,
    "conceptId": "3.3",
    "topic": "3. OIC Adapters & Connections",
    "question": "When configuring a **REST Adapter** endpoint `/invoices/{invoiceId}?status=OPEN`, what are `{invoiceId}` and `status` respectively?",
    "code": "",
    "options": [
      "Template parameter and Query parameter",
      "Query parameter and Template parameter",
      "Matrix parameter and OAuth scope",
      "HTTP Header and Body attribute"
    ],
    "answer": 0,
    "explanation": "Values inside `{...}` in the URI path are **template parameters**; key=value pairs after `?` are **query parameters**."
  },
  {
    "id": 34,
    "conceptId": "3.3",
    "topic": "3. OIC Adapters & Connections",
    "question": "Which two HTTP methods in the **REST Adapter** normally do **NOT** include a request payload body?",
    "code": "",
    "options": [
      "GET and DELETE",
      "POST and PATCH",
      "POST and PUT",
      "PUT and PATCH"
    ],
    "answer": 0,
    "explanation": "`GET` and `DELETE` pass identifiers via template/query parameters rather than carrying a request body."
  },
  {
    "id": 35,
    "conceptId": "3.3",
    "topic": "3. OIC Adapters & Connections",
    "question": "When uploading a **WSDL** into a **SOAP Adapter** connection that imports multiple external `.xsd` schema files, how should you supply them if they are not publicly hosted URLs?",
    "code": "",
    "options": [
      "Convert all XSDs into a single JavaScript library",
      "Paste each XSD inside a Lookup CSV",
      "Rename all `.xsd` files to `.wsdl` and upload one by one",
      "Bundle the WSDL and dependent XSD files together inside a `.zip` archive"
    ],
    "answer": 3,
    "explanation": "The SOAP Adapter accepts a `.zip` archive containing the main `.wsdl` alongside its referenced local `.xsd` files."
  },
  {
    "id": 36,
    "conceptId": "3.4",
    "topic": "3. OIC Adapters & Connections",
    "question": "Which capability is **NOT** supported by the **Oracle ERP Cloud Adapter**?",
    "code": "",
    "options": [
      "Subscribing to real-time ERP Business Events (Trigger)",
      "Automating FBDI bulk imports via Import Bulk Data",
      "Invoking Fusion SOAP/REST business object services",
      "Executing raw SQL queries directly against `AP_INVOICES_ALL`"
    ],
    "answer": 3,
    "explanation": "The ERP Cloud Adapter cannot execute direct SQL against Fusion tables; use BI Publisher reports, OTBI, REST/SOAP APIs, or BICC instead."
  },
  {
    "id": 37,
    "conceptId": "3.4",
    "topic": "3. OIC Adapters & Connections",
    "question": "Which security artifact is specifically required for receiving **signed Oracle ERP Cloud Business Event / FBDI callbacks** in OIC?",
    "code": "",
    "options": [
      "OCI ATP Wallet `.zip` file",
      "SFTP SSH Host Fingerprint",
      "OIC `.iar` manifest secret",
      "Fusion CSF Key (OA_CSF_KEY)"
    ],
    "answer": 3,
    "explanation": "Oracle ERP Cloud Event subscriptions and callbacks require a Credential Store Framework (**CSF**) key configured in Fusion so callbacks authenticate cleanly."
  },
  {
    "id": 38,
    "conceptId": "3.4",
    "topic": "3. OIC Adapters & Connections",
    "question": "You need to load **300,000 Payables Invoices** into Oracle Fusion ERP Cloud via OIC. Which approach should you choose?",
    "code": "",
    "options": [
      "Paste all 300,000 rows into an OIC Lookup",
      "Execute a direct `INSERT INTO AP_INVOICES_ALL` using ERP Cloud Adapter",
      "Use ERP Cloud Adapter `Import Bulk Data` (FBDI `.zip` upload to UCM + async callback)",
      "Call the REST Create Invoice API 300,000 times inside a synchronous Switch"
    ],
    "answer": 2,
    "explanation": "FBDI (`Import Bulk Data`) is Oracle's bulk mechanism for high-volume loads (hundreds of thousands/millions of rows), avoiding API timeouts and rate limits."
  },
  {
    "id": 39,
    "conceptId": "3.5",
    "topic": "3. OIC Adapters & Connections",
    "question": "Which **Role** limitation applies to the **FTP Adapter** in OIC?",
    "code": "",
    "options": [
      "It is Invoke-only — pair it with a Scheduled Orchestration to poll files",
      "It works only inside Basic Routing integrations",
      "It is Trigger-only and cannot write outbound files",
      "It supports Trigger and Invoke natively for instant file-arrival polling"
    ],
    "answer": 0,
    "explanation": "In OIC, the FTP Adapter is **Invoke-only**; you use a Scheduled Orchestration with `List Files` / `Read File` / `Download File` to poll servers."
  },
  {
    "id": 40,
    "conceptId": "3.5",
    "topic": "3. OIC Adapters & Connections",
    "question": "An integration needs to fetch a **250 MB CSV** file from an SFTP server. Which FTP Adapter operation must you use instead of `Read File`?",
    "code": "",
    "options": [
      "Read File (streams up to 1 GB in memory)",
      "List Files (downloads raw content automatically)",
      "Get File Inline (Base64 payload)",
      "Download File (writes to local Stage File disk, up to ~1 GB)"
    ],
    "answer": 3,
    "explanation": "`Read File` is capped at **≤ 10 MB** in memory. For large files (up to ~1 GB), use **`Download File`** to stage it locally, then read in segments."
  },
  {
    "id": 41,
    "conceptId": "3.5",
    "topic": "3. OIC Adapters & Connections",
    "question": "Which encryption and compression features are natively supported by the **FTP Adapter**?",
    "code": "",
    "options": [
      "WS-Security SAML tokens only",
      "Wallet mTLS CSV signing only",
      "PGP encryption/decryption and Zip/Unzip",
      "Oracle Transparent Data Encryption (TDE) only"
    ],
    "answer": 2,
    "explanation": "The FTP Adapter natively supports **PGP** encrypt/decrypt and **Zip/Unzip** operations alongside SSH key authentication for SFTP."
  },
  {
    "id": 42,
    "conceptId": "3.6",
    "topic": "3. OIC Adapters & Connections",
    "question": "Which key requirement distinguishes connecting to an **on-premises Oracle Database** versus **Oracle Autonomous Transaction Processing (ATP)** in OCI?",
    "code": "",
    "options": [
      "On-prem DB uses Agent; ATP uses Wallet `.zip` directly",
      "On-prem DB uses Wallet only; ATP uses SOAP triggers",
      "ATP is Invoke-only; on-prem DB cannot poll tables",
      "ATP requires an Agent; on-prem DB uses Wallet `.zip`"
    ],
    "answer": 0,
    "explanation": "On-prem/private Oracle DBs require a Connectivity Agent; ATP connects directly over TLS/mTLS with an OCI Wallet `.zip` (no Agent needed)."
  },
  {
    "id": 43,
    "conceptId": "3.6",
    "topic": "3. OIC Adapters & Connections",
    "question": "Which authentication artifact downloaded from the OCI Console is uploaded to configure an mTLS **Oracle ATP Adapter** connection?",
    "code": "",
    "options": [
      "Integration `.iar` file",
      "Cloud Wallet `.zip` file",
      "Lookup `.csv` archive",
      "Workspace `.des` export"
    ],
    "answer": 1,
    "explanation": "mTLS ATP connections require uploading the OCI **Client Credentials Wallet `.zip`** plus DB username/password and service name."
  },
  {
    "id": 44,
    "conceptId": "3.6",
    "topic": "3. OIC Adapters & Connections",
    "question": "Which polling capability is supported by **both** the Oracle Database Adapter and the Oracle ATP Adapter when configured as a **Trigger**?",
    "code": "",
    "options": [
      "Subscribing to Fusion ERP SOAP callbacks natively",
      "Polling tables for new or updated rows (Sequencing)",
      "Subscribing to Fusion ERP Business Events directly",
      "Monitoring SFTP folders for PGP-encrypted files"
    ],
    "answer": 1,
    "explanation": "Both Oracle DB and ATP adapters support Trigger polling on tables to detect new/updated records."
  },
  {
    "id": 45,
    "conceptId": "3.1",
    "topic": "3. OIC Adapters & Connections",
    "question": "What happens if you try to **delete** an OIC Connection that is currently referenced by an active integration?",
    "code": "",
    "options": [
      "OIC silently deletes the connection and marks the integration Draft",
      "OIC blocks deletion until no integration references the connection",
      "OIC automatically swaps the connection to REST Anonymous",
      "OIC exports the connection as `.csv` and removes it"
    ],
    "answer": 1,
    "explanation": "OIC protects dependencies by locking in-use Connections and Lookups against deletion while integrations reference them."
  },
  {
    "id": 46,
    "conceptId": "4.2",
    "topic": "4. OIC Orchestration Actions",
    "question": "You want to **append** each processed invoice line into a repeating XML array variable inside a `For Each` loop. Which action must you use?",
    "code": "",
    "options": [
      "Data Stitch (Append operation)",
      "Logger",
      "Assign",
      "Note"
    ],
    "answer": 0,
    "explanation": "`Assign` supports only simple scalar variables. **`Data Stitch`** handles complex XML/JSON variables and supports `Assign`, `Append`, and `Remove`."
  },
  {
    "id": 47,
    "conceptId": "4.2",
    "topic": "4. OIC Orchestration Actions",
    "question": "What are the **3 exact operations** supported by the **Data Stitch** action?",
    "code": "",
    "options": [
      "Push, Pop, Shift",
      "Assign, Append, Remove",
      "Insert, Merge, Truncate",
      "Create, Update, Delete"
    ],
    "answer": 1,
    "explanation": "Data Stitch provides three operations on complex variables: `Assign` (replace), `Append` (add to repeating array), and `Remove` (delete node)."
  },
  {
    "id": 48,
    "conceptId": "4.2",
    "topic": "4. OIC Orchestration Actions",
    "question": "Which restriction strictly applies to custom **JavaScript** libraries invoked via the OIC **JavaScript** action?",
    "code": "",
    "options": [
      "Cannot manipulate string or numeric primitive inputs",
      "Requires an active Connectivity Agent for execution",
      "Sandboxed: no HTTP/DB calls, no DOM, short timeout",
      "Cannot return boolean values back into an XPath flow"
    ],
    "answer": 2,
    "explanation": "OIC JavaScript runs in a strict sandbox with no external HTTP/DB access, no DOM or Node modules, primitive params, and short timeouts."
  },
  {
    "id": 49,
    "conceptId": "4.2",
    "topic": "4. OIC Orchestration Actions",
    "question": "Which underlying language powers the visual **Map** action in OIC?",
    "code": "",
    "options": [
      "PL/SQL",
      "XSLT 2.0 (with XPath functions)",
      "SQL*Loader control syntax",
      "Python 3"
    ],
    "answer": 1,
    "explanation": "The OIC Mapper generates **XSLT 2.0** stylesheets using XPath expressions and built-in functions (including `dvm:lookupValue`)."
  },
  {
    "id": 50,
    "conceptId": "4.3",
    "topic": "4. OIC Orchestration Actions",
    "question": "When enabling **Parallel processing** inside a `For Each` loop, which mistake causes race conditions / corrupted totals?",
    "code": "",
    "options": [
      "Calling a read-only Lookup map inside the loop body",
      "Writing diagnostic lines with the Logger action",
      "Branching on item fields with a Switch action",
      "Mutating a shared global variable inside parallel runs"
    ],
    "answer": 3,
    "explanation": "Parallel `For Each` runs iterations concurrently with no guaranteed order; mutating shared global variables causes race conditions."
  },
  {
    "id": 51,
    "conceptId": "4.3",
    "topic": "4. OIC Orchestration Actions",
    "question": "How does the **While** loop evaluate its exit condition in OIC?",
    "code": "",
    "options": [
      "Only when a Fault is thrown inside a Scope",
      "Before each iteration (executes 0 times if initially false)",
      "After the first iteration (always executes at least once)",
      "Only once after the entire integration finishes"
    ],
    "answer": 1,
    "explanation": "`While` is an entry-controlled loop checked *before* every iteration (ideal for REST pagination `while $hasMore = 'true'`)."
  },
  {
    "id": 52,
    "conceptId": "4.3",
    "topic": "4. OIC Orchestration Actions",
    "question": "If a **Switch** action has 3 `IF / ELSE-IF` branches and both Branch 1 and Branch 2 evaluate to `true`, which branch executes?",
    "code": "",
    "options": [
      "Only the FIRST matching branch (Branch 1) executes",
      "Branch 2 overrides Branch 1",
      "All matching branches execute in parallel",
      "OIC throws a runtime AmbiguousBranchFault"
    ],
    "answer": 0,
    "explanation": "Switch evaluates conditions top-to-bottom and executes only the **first** branch that evaluates to `true` (`Otherwise` runs only if none match)."
  },
  {
    "id": 53,
    "conceptId": "4.3",
    "topic": "4. OIC Orchestration Actions",
    "question": "What is the primary purpose of wrapping a risky external `Invoke` inside a **Scope** action?",
    "code": "",
    "options": [
      "Replace the requirement for Business Identifiers",
      "Increase the FTP file download limit from 1 to 2 GB",
      "Isolate actions with localized Fault Handling rules",
      "Expose the outbound Invoke as a public REST endpoint"
    ],
    "answer": 2,
    "explanation": "A `Scope` acts like a `try/catch` block allowing Specific or Default Fault Handlers localized to that section of the integration."
  },
  {
    "id": 54,
    "conceptId": "4.3",
    "topic": "4. OIC Orchestration Actions",
    "question": "Which action explicitly raises a custom business validation error (with `Code`, `Reason`, and `Details`) that jumps straight to the nearest Fault Handler?",
    "code": "",
    "options": [
      "Notification",
      "Logger",
      "Throw New Fault",
      "Assign"
    ],
    "answer": 2,
    "explanation": "`Throw New Fault` lets developers trigger custom business faults caught by Scope or Global Fault Handlers."
  },
  {
    "id": 55,
    "conceptId": "4.4",
    "topic": "4. OIC Orchestration Actions",
    "question": "What is the major advantage of the **`Integration` (Local Integration Invoke)** action over a standard REST `Invoke` when calling another integration in the **same OIC instance**?",
    "code": "",
    "options": [
      "Calls integrations across different OCI regions directly",
      "Executes child integrations even while Deactivated",
      "Skips all XSD schema validation rules automatically",
      "Calls active co-located flows in-memory (no HTTP hop)"
    ],
    "answer": 3,
    "explanation": "Local Integration invokes an active App Driven child integration in the same OIC instance in-memory without separate HTTP connections or latency."
  },
  {
    "id": 56,
    "conceptId": "4.4",
    "topic": "4. OIC Orchestration Actions",
    "question": "Which OIC action is used specifically to translate and validate **EDI X12 / EDIFACT** trading-partner documents (such as `850 PO` or `810 Invoice`)?",
    "code": "",
    "options": [
      "Stage File",
      "JavaScript",
      "Process",
      "B2B"
    ],
    "answer": 3,
    "explanation": "The **`B2B`** action parses, validates, and translates EDI documents (X12, EDIFACT) between trading partners and ERP XML/JSON payloads."
  },
  {
    "id": 57,
    "conceptId": "4.5",
    "topic": "4. OIC Orchestration Actions",
    "question": "You downloaded a **400 MB CSV** into local staging disk. Which **Stage File** operation prevents Out-Of-Memory errors?",
    "code": "",
    "options": [
      "Zip Files",
      "Read Entire File",
      "List Files",
      "Read File in Segments (processes configurable row chunks, e.g., 200 records at a time)"
    ],
    "answer": 3,
    "explanation": "`Read Entire File` is limited to **≤ 10 MB**. **`Read File in Segments`** streams large files (up to ~1 GB) chunk-by-chunk safely."
  },
  {
    "id": 58,
    "conceptId": "4.5",
    "topic": "4. OIC Orchestration Actions",
    "question": "How long do files written by the **`Stage File`** action persist on OIC's virtual staging disk?",
    "code": "",
    "options": [
      "Only for the duration of that single integration instance run",
      "Exactly 30 days in OCI Object Storage",
      "Permanently until deleted manually by an Admin",
      "Until the next monthly OIC patching window"
    ],
    "answer": 0,
    "explanation": "Stage File storage is temporary and scoped strictly to one integration run — files are deleted automatically when the instance completes."
  },
  {
    "id": 59,
    "conceptId": "4.5",
    "topic": "4. OIC Orchestration Actions",
    "question": "Which **`Logger`** setting writes custom diagnostic messages to the Activity Stream **even when the integration runs in Production tracing mode**?",
    "code": "",
    "options": [
      "Design-Time",
      "Off",
      "Always",
      "Debug only"
    ],
    "answer": 2,
    "explanation": "Setting a Logger action to **`Always`** records the message in Production as well as Audit/Debug modes."
  },
  {
    "id": 60,
    "conceptId": "4.5",
    "topic": "4. OIC Orchestration Actions",
    "question": "What is the **runtime impact** of placing multiple **`Note`** actions on an OIC integration canvas?",
    "code": "",
    "options": [
      "Each Note sends a debug email notification to admins",
      "Zero runtime impact — Notes are strictly design-time comments",
      "Each Note writes an extra line to the Activity Stream",
      "Each Note pauses execution for 1 second for readability"
    ],
    "answer": 1,
    "explanation": "`Note` actions exist purely for design-time canvas documentation and are completely ignored at runtime."
  },
  {
    "id": 61,
    "conceptId": "5.1",
    "topic": "5. Connectivity Agents & FBDI",
    "question": "How does an OIC **Connectivity Agent** communicate with OIC Cloud across a corporate firewall?",
    "code": "",
    "options": [
      "Requires opening inbound TCP port 1521 directly from the public internet to the DB",
      "Uses unencrypted FTP port 21 inbound into the corporate LAN",
      "Initiates OUTBOUND HTTPS polling on port 443 only — NO inbound firewall ports required",
      "Opens a public anonymous REST port 8080 inside the DMZ"
    ],
    "answer": 2,
    "explanation": "The Connectivity Agent polls OIC over **outbound HTTPS (port 443)**, eliminating the need to open any inbound firewall ports."
  },
  {
    "id": 62,
    "conceptId": "5.1",
    "topic": "5. Connectivity Agents & FBDI",
    "question": "What is the **maximum number of Connectivity Agents** you can install inside a single **Agent Group** for High Availability (HA)?",
    "code": "",
    "options": [
      "2 agents (failover pair, no load balancer needed)",
      "10 agents behind a mandatory OCI load balancer",
      "1 agent only (High Availability not supported)",
      "Unlimited agents managed by auto-scaling pools"
    ],
    "answer": 0,
    "explanation": "OIC supports up to **2 Connectivity Agents** in one Agent Group for HA failover — no load balancer is needed because both agents poll OIC."
  },
  {
    "id": 63,
    "conceptId": "5.1",
    "topic": "5. Connectivity Agents & FBDI",
    "question": "What is the mapping cardinality between **Adapter Connections** and **Agent Groups** in OIC?",
    "code": "",
    "options": [
      "Agent Groups map per Lookup instead of per Connection",
      "One connection links to multiple Agent Groups at once",
      "One Agent Group serves strictly one connection only",
      "1 connection → 1 Group; 1 Group serves many connections"
    ],
    "answer": 3,
    "explanation": "A single Adapter Connection associates with one Agent Group, while multiple on-prem connections (DB, EBS, FTP) can share that same Agent Group."
  },
  {
    "id": 64,
    "conceptId": "5.1",
    "topic": "5. Connectivity Agents & FBDI",
    "question": "Which configuration file is edited to supply `oic_URL`, `agent_GROUP_IDENTIFIER`, and proxy settings before running `java -jar connectivityagent.jar`?",
    "code": "",
    "options": [
      "agent_config.xml",
      "tnsnames.ora",
      "InstallerProfile.cfg",
      "connections.json"
    ],
    "answer": 2,
    "explanation": "Before launching `java -jar connectivityagent.jar`, you edit **`InstallerProfile.cfg`** with the OIC URL, Agent Group Identifier, and optional proxy details."
  },
  {
    "id": 65,
    "conceptId": "5.1",
    "topic": "5. Connectivity Agents & FBDI",
    "question": "Which scenario should **NOT** use a Connectivity Agent?",
    "code": "",
    "options": [
      "Connecting OIC to an on-premises Oracle E-Business Suite database",
      "Connecting OIC to an internal corporate SFTP server behind a firewall",
      "Connecting OIC to Oracle ERP Cloud or Oracle ATP (publicly reachable cloud services)",
      "Connecting OIC to a private-subnet SQL Server instance"
    ],
    "answer": 2,
    "explanation": "Do not route public cloud SaaS/PaaS targets (like ERP Cloud or ATP) through an Agent — it adds unnecessary latency and a failure point."
  },
  {
    "id": 66,
    "conceptId": "5.1",
    "topic": "5. Connectivity Agents & FBDI",
    "question": "After running `connectivityagent.jar`, how do you verify the Connectivity Agent is ready for use?",
    "code": "",
    "options": [
      "Status shows Available (count 1–2) in Design -> Agents",
      "Restart the Fusion ERP Cloud instance and check logs",
      "Upload the local `agent.log` file to Fusion UCM",
      "Ping outbound port 443 from the OIC Test Console"
    ],
    "answer": 0,
    "explanation": "OIC Console → Agents displays green `Available` / Active count once the agent successfully registers and begins polling."
  },
  {
    "id": 67,
    "conceptId": "5.2",
    "topic": "5. Connectivity Agents & FBDI",
    "question": "In Oracle **FBDI**, where is the `.zip` archive uploaded **before** Stage 1 ESS processing reads it?",
    "code": "",
    "options": [
      "Oracle Fusion UCM content server",
      "BI Publisher `/Shared Folders/Custom/`",
      "OIC Lookup CSV internal storage",
      "On-prem Connectivity Agent temp folder"
    ],
    "answer": 0,
    "explanation": "FBDI `.zip` archives are staged inside Fusion's **UCM** content server (e.g., `fin$/payables$/import$`) before `Load Interface File for Import` reads them."
  },
  {
    "id": 68,
    "conceptId": "5.2",
    "topic": "5. Connectivity Agents & FBDI",
    "question": "What does the **`Load Interface File for Import`** ESS job accomplish in FBDI?",
    "code": "",
    "options": [
      "Exports blank CSV templates from Fusion into Excel",
      "Stage 1: parses UCM `.zip` CSVs into `*_INTERFACE`",
      "Loads valid journals directly into `GL_JE_HEADERS`",
      "Sends automated status emails directly to suppliers"
    ],
    "answer": 1,
    "explanation": "`Load Interface File for Import` is **Stage 1**: it loads parsed CSV rows into **Interface Tables** only — rows are not live in base tables yet!"
  },
  {
    "id": 69,
    "conceptId": "5.2",
    "topic": "5. Connectivity Agents & FBDI",
    "question": "If **`Load Interface File for Import`** succeeds (`SUCCEEDED`), why might your invoices still be **missing** from `AP_INVOICES_ALL`?",
    "code": "",
    "options": [
      "UCM deletes uploaded invoices older than 1 hour",
      "Rows stay staged until committed via SQL*Plus",
      "Stage 2 Import ESS job hasn't run or rejected rows",
      "FBDI never inserts rows into `AP_INVOICES_ALL`"
    ],
    "answer": 2,
    "explanation": "Stage 1 loads only into `*_INTERFACE` tables. The **Stage 2** module-specific Import ESS job validates business rules and populates product base tables (`*_ALL`)."
  },
  {
    "id": 70,
    "conceptId": "5.2",
    "topic": "5. Connectivity Agents & FBDI",
    "question": "When automating FBDI via OIC's **Oracle ERP Cloud Adapter (`Import Bulk Data`)**, what extra file inside the `.zip` tells ERP which ESS job and parameters to execute?",
    "code": "",
    "options": [
      "`.jks` Java keystore",
      "`.wsdl` SOAP contract",
      "`.iar` flow archive",
      "`.properties` manifest"
    ],
    "answer": 3,
    "explanation": "The `.zip` bundle includes the CSV file(s) plus a **`.properties` manifest** file specifying the target ESS job name, package, and parameters."
  },
  {
    "id": 71,
    "conceptId": "5.2",
    "topic": "5. Connectivity Agents & FBDI",
    "question": "At which FBDI stage are **business-rule errors** (such as a closed accounting period or unbalanced Dr/Cr journal) caught?",
    "code": "",
    "options": [
      "Inside Stage File Unzip before upload completes",
      "During the initial UCM content-server upload",
      "Stage 2 Import ESS job (logged to rejection tables)",
      "Inside the Excel `.xlsm` VBA macro generator"
    ],
    "answer": 2,
    "explanation": "Syntax/column errors fail in Stage 1 (`Load Interface`); business validations fail in **Stage 2** (`Import Payables Invoices` / `Import Journals`) and log to rejection tables."
  },
  {
    "id": 72,
    "conceptId": "5.2",
    "topic": "5. Connectivity Agents & FBDI",
    "question": "What does **EDIS** stand for in the context of Oracle Fusion Cloud bulk imports?",
    "code": "",
    "options": [
      "External Data Integration Services",
      "Essbase Dynamic Import Script",
      "Electronic Document Integration Schema",
      "Enterprise Data Indexing Store"
    ],
    "answer": 0,
    "explanation": "**EDIS (External Data Integration Services)** (`ErpIntegrationService`) is the underlying web service layer powering FBDI automation."
  },
  {
    "id": 73,
    "conceptId": "5.2",
    "topic": "5. Connectivity Agents & FBDI",
    "question": "How does OIC receive the final **`SUCCEEDED` / `WARNING` / `ERROR`** status and error logs from an **`Import Bulk Data`** FBDI submission without polling in a loop?",
    "code": "",
    "options": [
      "FBDI never returns completion status back to OIC",
      "OIC JavaScript polls ERP tables every 5 seconds",
      "Connectivity Agent queries `AP_INVOICES_ALL` directly",
      "Async ERP Callback Event caught by an ERP Trigger"
    ],
    "answer": 3,
    "explanation": "FBDI is asynchronous: ERP Cloud sends a **Callback Event** back to a dedicated ERP Cloud Adapter Trigger containing Job ID, status, and log links."
  },
  {
    "id": 74,
    "conceptId": "5.2",
    "topic": "5. Connectivity Agents & FBDI",
    "question": "What is the correct **end-to-end file sequence** inside an FBDI template workflow?",
    "code": "",
    "options": [
      "`.xlsm` → CSV → `.zip` → UCM → Interface → Base tables",
      "`.xlsm` → UCM → JSON → Interface → Base tables",
      "CSV → Lookup → XML → Base tables directly",
      "JSON → `.iar` → FTP → UCM → Base tables"
    ],
    "answer": 0,
    "explanation": "Oracle `.xlsm` templates generate CSVs that are zipped (with `.properties` for OIC automation), uploaded to UCM, staged in Interface Tables, then imported into Product Tables."
  },
  {
    "id": 75,
    "conceptId": "5.1",
    "topic": "5. Connectivity Agents & FBDI",
    "question": "In a **High-Availability (HA)** production Connectivity Agent setup across 2 VMs, do you need to deploy an external Load Balancer between OIC and the two Agents?",
    "code": "",
    "options": [
      "Yes — an OCI Load Balancer is strictly mandatory",
      "Yes — a DNS round-robin VIP is strictly mandatory",
      "No — both agents poll OIC outbound over HTTPS 443",
      "Only when connecting to an Oracle ATP database"
    ],
    "answer": 2,
    "explanation": "No load balancer is needed because both agents in the Agent Group independently pull messages outbound from OIC's queue."
  },
  {
    "id": 76,
    "conceptId": "6.1",
    "topic": "6. Security, Roles & Migration",
    "question": "Which security policy is used inside the **SFTP / FTP Adapter** for passwordless public/private key authentication?",
    "code": "",
    "options": [
      "SSH Public Key Authentication",
      "Oracle Cloud Wallet mTLS",
      "OAuth 2.0 JWT Assertion",
      "WS-Security SAML Token"
    ],
    "answer": 0,
    "explanation": "SFTP supports **FTP Public Key Authentication** using SSH key pairs (and separately PGP keys for encrypting file contents)."
  },
  {
    "id": 77,
    "conceptId": "6.1",
    "topic": "6. Security, Roles & Migration",
    "question": "How are **OIC-hosted REST Trigger endpoints** secured against unauthorized callers?",
    "code": "",
    "options": [
      "FTP SSH public keys stored on the client laptop",
      "Always open anonymously to all public traffic",
      "OIC IAM/IDCS using OAuth 2.0 or Basic Auth roles",
      "Excel `.xlsm` VBA macro passwords at runtime"
    ],
    "answer": 2,
    "explanation": "OIC REST Triggers enforce IAM/IDCS authentication (OAuth 2.0 or Basic Auth) and require a valid role such as `ServiceInvoker`."
  },
  {
    "id": 78,
    "conceptId": "6.2",
    "topic": "6. Security, Roles & Migration",
    "question": "Which **certificate category** in OIC holds a **public key ONLY** to verify outbound HTTPS server identities (e.g., self-signed target APIs)?",
    "code": "",
    "options": [
      "Message Protection Certificate",
      "PGP Private Key",
      "Identity Certificate",
      "Trust Certificate"
    ],
    "answer": 3,
    "explanation": "**Trust Certificates** (`.cer`/`.crt`/`.pem`) contain only the public certificate used to trust outbound HTTPS/TLS server identities."
  },
  {
    "id": 79,
    "conceptId": "6.2",
    "topic": "6. Security, Roles & Migration",
    "question": "When configuring **mutual TLS (mTLS)** where OIC must prove its own identity to an external server using a private key + cert (`.jks` / `.p12`), which certificate category do you upload?",
    "code": "",
    "options": [
      "Identity Certificate",
      "Lookup CSV Certificate",
      "PGP Public Key",
      "Trust Certificate"
    ],
    "answer": 0,
    "explanation": "**Identity Certificates** contain both a private key and public certificate (`.jks`/`.p12`/`.pfx`) for mTLS client authentication and signing."
  },
  {
    "id": 80,
    "conceptId": "6.2",
    "topic": "6. Security, Roles & Migration",
    "question": "Which certificate category handles **WS-Security message-level** payload encryption and digital signatures inside `<soap:Header>`?",
    "code": "",
    "options": [
      "Message Protection Certificate",
      "SSH Public Key Certificate",
      "SSL Root Trust Certificate",
      "Identity Keystore (.p12)"
    ],
    "answer": 0,
    "explanation": "**Message Protection Certificates** provide WS-Security message-level encryption and signing for SOAP payloads."
  },
  {
    "id": 81,
    "conceptId": "6.2",
    "topic": "6. Security, Roles & Migration",
    "question": "When **encrypting** an outbound file for a trading partner via PGP in Stage File or FTP Adapter, which key do you use?",
    "code": "",
    "options": [
      "The partner's PGP Public Key",
      "Your own OIC Identity `.jks` password",
      "The partner's PGP Private Key",
      "The Oracle ATP Wallet password"
    ],
    "answer": 0,
    "explanation": "PGP asymmetric encryption uses the **recipient's Public Key** to encrypt; only the recipient's **Private Key** (+ passphrase) can decrypt it."
  },
  {
    "id": 82,
    "conceptId": "6.3",
    "topic": "6. Security, Roles & Migration",
    "question": "Which OIC role should be assigned to an **external API client / service account** that only needs to call active REST Trigger endpoints (least privilege)?",
    "code": "",
    "options": [
      "ServiceInvoker",
      "ServiceAdministrator",
      "ServiceDeveloper",
      "ServiceMonitor"
    ],
    "answer": 0,
    "explanation": "`ServiceInvoker` grants strictly endpoint execution privileges — ideal least-privilege role for external callers and Postman service accounts."
  },
  {
    "id": 83,
    "conceptId": "6.3",
    "topic": "6. Security, Roles & Migration",
    "question": "Which OIC role gives a **support engineer** read-only access to dashboards, Activity Streams, and error tracking **without** editing integration designs?",
    "code": "",
    "options": [
      "ServiceMonitor",
      "ServiceDeveloper",
      "ServiceInvoker",
      "ServiceAdministrator"
    ],
    "answer": 0,
    "explanation": "`ServiceMonitor` provides observability access (dashboards, Activity Stream, tracked instances, errors) without design authoring rights."
  },
  {
    "id": 84,
    "conceptId": "6.3",
    "topic": "6. Security, Roles & Migration",
    "question": "Which OIC role has **full control** over lifecycle, certificates, security settings, agents, user assignments, AND development?",
    "code": "",
    "options": [
      "ServiceDeployer",
      "ServiceAdministrator",
      "ServiceUser",
      "ServiceViewer"
    ],
    "answer": 1,
    "explanation": "`ServiceAdministrator` holds full administrative privileges across security, certificates, monitoring, and integration development."
  },
  {
    "id": 85,
    "conceptId": "6.4",
    "topic": "6. Security, Roles & Migration",
    "question": "What is the exact difference between an **`.iar`** file and a **`.par`** file when exporting from OIC?",
    "code": "",
    "options": [
      "`.iar` holds passwords; `.par` strips passwords",
      "`.iar` is FTP only; `.par` is REST only",
      "`.iar` = 1 integration; `.par` = Package of many",
      "`.iar` = Lookups only; `.par` = Connections only"
    ],
    "answer": 2,
    "explanation": "**`.iar` (Integration Archive)** holds a single integration; **`.par` (Package Archive)** bundles multiple integrations under one package."
  },
  {
    "id": 86,
    "conceptId": "6.4",
    "topic": "6. Security, Roles & Migration",
    "question": "After importing an **`.iar`** integration into a Target OIC instance (`DEV -> PROD`), what **security items MUST be re-entered manually** on the Connections?",
    "code": "",
    "options": [
      "Only the uppercase integration Identifier name",
      "None — `.iar` exports plain-text passwords safely",
      "Passwords, client secrets, SSH & Wallet credentials",
      "Only the primary Business Identifier tracking field"
    ],
    "answer": 2,
    "explanation": "OIC never exports passwords, client secrets, private keys, or wallet credentials inside `.iar`/`.par` archives — always re-enter, test, and save on Target."
  },
  {
    "id": 87,
    "conceptId": "6.4",
    "topic": "6. Security, Roles & Migration",
    "question": "What is the correct **3-phase order** when migrating OIC Integrations and Processes to Oracle Cloud Infrastructure using the Migration workflow?",
    "code": "",
    "options": [
      "Run Migration -> Create Target -> Create Source",
      "Configure Target -> Export CSV -> Activate Connections",
      "Delete Source Agents -> Upload `.par` -> Create Source",
      "Create a Source -> Create a Migration -> Configure Target Instance & Run Migration"
    ],
    "answer": 3,
    "explanation": "The OCI migration sequence is: **1. Create a Source** (discover artifacts) → **2. Create a Migration** (plan/select items) → **3. Configure Target & Run Migration**."
  },
  {
    "id": 88,
    "conceptId": "6.4",
    "topic": "6. Security, Roles & Migration",
    "question": "During **Phase 2 (Create a Migration)**, what happens before executing the actual migration to the target OCI instance?",
    "code": "",
    "options": [
      "Agents migrate their physical VM hardware automatically",
      "Source passwords export to Target as plain-text CSV",
      "Select artifacts, set overrides & check validations",
      "Target OIC drops every existing integration first"
    ],
    "answer": 2,
    "explanation": "Creating a migration plan lets you pick integrations/processes/dependencies, apply overrides, and catch validation issues before running."
  },
  {
    "id": 89,
    "conceptId": "6.4",
    "topic": "6. Security, Roles & Migration",
    "question": "What happens to an **on-premises Connectivity Agent** after migrating integrations to a **new Target OCI OIC instance**?",
    "code": "",
    "options": [
      "Agents must be pointed/re-installed for the new Target OIC URL and verified green (`Available`)",
      "The old Source agent automatically redirects traffic to both instances forever",
      "Agents are converted into OIC Lookups automatically",
      "Connectivity Agents stop being needed for on-prem DBs in Gen 3"
    ],
    "answer": 0,
    "explanation": "Connectivity Agents register against a specific OIC URL — after migrating to a new instance, agents must be pointed/installed to the Target instance and tested."
  },
  {
    "id": 90,
    "conceptId": "6.4",
    "topic": "6. Security, Roles & Migration",
    "question": "A company wants read-only **design-time visibility** for an external auditor to inspect integration flows and connections without activating, editing, or deleting anything. Which role fits best?",
    "code": "",
    "options": [
      "ServiceDeployer",
      "ServiceViewer",
      "ServiceDeveloper",
      "ServiceAdministrator"
    ],
    "answer": 1,
    "explanation": "`ServiceViewer` grants read-only access to inspect integration and connection designs without permission to modify, activate, or delete."
  }
];