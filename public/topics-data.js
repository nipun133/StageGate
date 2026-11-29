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
    "content": "# PL/SQL Architecture & Block Structure - Notes\n\n## 1. PL/SQL vs. SQL Engines & Context Switching\n- **What is PL/SQL?**: Oracle's **Procedural Language** extension to SQL. It combines declarative SQL power with procedural capabilities (variables, conditional branching, loops, and structured error handling).\n- **Dual-Engine Architecture**:\n  - **PL/SQL Engine**: Processes procedural statements (`IF`, `LOOP`, variable assignments `:=`, exceptions).\n  - **SQL Engine**: Processes SQL statements (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, `MERGE`).\n- **Context Switching**:\n  - Whenever a PL/SQL block executes a SQL statement, the PL/SQL engine pauses, sends the SQL query across to the SQL engine, waits for execution, and receives the result back. This handoff is called a **Context Switch**.\n  - **Performance Trap**: Placing SQL statements inside a row-by-row loop (e.g., 10,000 loop iterations = 10,000 context switches) degrades performance drastically. Bulk processing (`BULK COLLECT` and `FORALL`) minimizes context switching.\n- **SQL vs. PL/SQL Comparison**:\n  | Feature | SQL | PL/SQL |\n  | :--- | :--- | :--- |\n  | **Paradigm** | Declarative (what data to fetch) | Procedural (step-by-step logic & flow) |\n  | **Execution Unit** | Single statement at a time | Full compiled block sent in one network call |\n  | **Flow Control / Error Trapping** | None (`CASE` only for expressions) | `IF`, Loops, Exceptions, Variables, Subprograms |\n  | **Direct DDL / DCL** | Permitted (`CREATE`, `GRANT`, etc.) | **Forbidden directly** (must use Dynamic SQL) |\n\n## 2. Anonymous Block Structure (DECLARE, BEGIN, EXCEPTION, END)\n- **Block Sections**:\n  ```sql\n  DECLARE          -- Optional: variables, constants, cursors, user exceptions\n    v_message VARCHAR2(50) := 'Hello PL/SQL';\n  BEGIN            -- Mandatory: executable procedural & SQL statements\n    DBMS_OUTPUT.PUT_LINE(v_message);\n  EXCEPTION        -- Optional: runtime error handlers\n    WHEN OTHERS THEN\n      DBMS_OUTPUT.PUT_LINE(SQLERRM);\n  END;             -- Mandatory: terminates block\n  /                -- Client runner command to execute the block\n  ```\n- **Section Rules**:\n  - Only `BEGIN ... END;` is **mandatory**; `DECLARE` and `EXCEPTION` are **optional**.\n  - **Empty Block Compilation Trap**: A block must contain **at least one executable statement** inside `BEGIN ... END;`. Leaving `BEGIN END;` empty raises:\n    `PLS-00103: Encountered the symbol \"END\" when expecting one of the following...`.\n  - **Placeholder Fix**: Use `NULL;` (`BEGIN NULL; END;`) when a valid no-op statement is needed.\n- **Anonymous Blocks vs. Named Subprograms**:\n  - **Anonymous Blocks**: Unnamed, not stored in the database, compiled and executed on demand every time they run.\n  - **Named Subprograms** *(Procedures, Functions, Packages, Triggers)*: Compiled once, stored in the database Data Dictionary, and reusable across sessions.\n\n## 3. Lexical Rules, Assignment (:=) & Execution Terminators\n- **Assignment vs. Equality Trap**:\n  - Assignment strictly uses colon-equals **`:=`** (`v_bonus := 500;`).\n  - Comparison/equality strictly uses **`=`** (`IF v_bonus = 500 THEN`).\n  - Attempting assignment with `=` (e.g., `v_bonus = 500;`) fails to compile with `PLS-00103`.\n- **Statement Terminator (`;`) vs. Block Runner (`/`)**:\n  - Every individual statement inside the block (including `DECLARE` lines and `END;`) terminates with a semicolon **`;`**.\n  - In SQL*Plus and SQL Developer, hitting Enter after `END;` does **not** execute the block—a forward slash **`/`** on its own line is required to compile and execute the PL/SQL block.\n- **Identifiers & Comments**:\n  - Identifiers must start with a letter (max 30 bytes prior to 12.2, 128 bytes in Oracle 12.2+/19c) and are case-insensitive unless double-quoted (`\"MyVar\"`).\n  - Comments: Single-line `-- comment` and multi-line `/* comment */`.\n- **Single Quotes & Alternative Quoting (`q'[...]'`)**:\n  - String literals use single quotes `'...'`. Apostrophes inside strings must be doubled (`'It''s Oracle'`) or wrapped with the `q` operator (`q'[It's Oracle]'`); unescaped apostrophes raise `ORA-01756: quoted string not properly terminated`.\n\n## 4. Nested Blocks, Variable Scope & Qualification Labels\n- **Nesting**: A complete `DECLARE ... BEGIN ... EXCEPTION ... END;` block can be nested anywhere inside the `BEGIN` or `EXCEPTION` section of an outer block.\n- **Scope & Visibility Rules**:\n  - **Outer → Inner**: Variables declared in an outer block are **visible** to all nested inner blocks.\n  - **Inner → Outer**: Variables declared inside an inner block are **destroyed when the inner block ends** and are strictly invisible to the outer block. Referencing an inner variable from the outer block raises:\n    `PLS-00201: identifier '...' must be declared`.\n- **Variable Shadowing & Block Labels (`<<label>>`)**:\n  - If an inner block declares a variable with the **exact same name** as an outer block variable, the inner declaration **shadows (hides)** the outer variable within that inner block.\n  - To access the outer block's shadowed variable from inside the inner block, label the outer block with `<<outer_blk>>` and qualify the variable: `outer_blk.v_name`.\n- **Declaration Order Trap**: A variable must be declared before it is referenced in another declaration or statement (forward references fail compilation).\n\n## 5. Output & Environment (DBMS_OUTPUT & Bind Variables)\n- **`DBMS_OUTPUT.PUT_LINE`**:\n  - Built-in package procedure used to print lines to an in-memory buffer.\n  - **Silent Output Trap**: Output stays invisible unless the client enables `SET SERVEROUTPUT ON;` in the session.\n  - **`DBMS_OUTPUT.PUT` vs. `PUT_LINE`**: `PUT` appends text without a newline and does not display anything until `DBMS_OUTPUT.NEW_LINE` or `PUT_LINE` is invoked.\n  - **The `BOOLEAN` Print Trap**: `PUT_LINE` accepts `VARCHAR2` (and implicitly converts `NUMBER` and `DATE`), **but SQL/PLSQL cannot implicitly convert `BOOLEAN` to text**. Calling `DBMS_OUTPUT.PUT_LINE(v_flag)` on a `BOOLEAN` raises:\n    `PLS-00306: wrong number or types of arguments in call to 'PUT_LINE'`.\n- **Bind (Host) Variables**:\n  - Declared outside PL/SQL in the client environment (`VARIABLE g_total NUMBER;`) and accessed inside PL/SQL with a colon prefix (`:g_total := 100;`).\n  - Retain their values after the anonymous block finishes (`PRINT g_total;`).\n- **Substitution Variables (`&var`)**:\n  - Resolved by the client **before** sending code to the PL/SQL compiler. Character inputs must be wrapped in single quotes (`v_name VARCHAR2(30) := '&input_name';`).\n\n## 6. Legal vs. Illegal SQL Directly Inside Static PL/SQL\n- **Directly Permitted in Static PL/SQL**:\n  - Single-row queries **using `INTO`**: `SELECT col INTO v_var FROM table ...;`\n  - DML statements: `INSERT`, `UPDATE`, `DELETE`, `MERGE`.\n  - Transaction Control (TCL): `COMMIT`, `ROLLBACK`, `SAVEPOINT`.\n- **Strictly Illegal Directly in Static PL/SQL**:\n  1. **Bare `SELECT` without `INTO`**: Running `SELECT salary FROM employees;` inside `BEGIN ... END;` fails compilation with:\n     `PLS-00428: an INTO clause is expected in this SELECT statement`.\n  2. **Direct DDL (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`) & DCL (`GRANT`, `REVOKE`)**:\n     - Directly writing `TRUNCATE TABLE temp_audit;` inside `BEGIN ... END;` raises:\n       `PLS-00103: Encountered the symbol \"TRUNCATE\" when expecting one of the following...`.\n     - **Why**: Static PL/SQL validates object names and dependencies at compile time; DDL modifies schema metadata dynamically.\n     - **Solution**: Wrap DDL/DCL inside Dynamic SQL: `EXECUTE IMMEDIATE 'TRUNCATE TABLE temp_audit';`.\n",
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
          "sql": "-- Standard: <<outer_blk>> label resolves shadowed variable names inside nested blocks\n<<outer_blk>>\nDECLARE\n  v_bonus NUMBER := 500;\nBEGIN\n  DECLARE\n    v_bonus NUMBER := 1200; -- Shadows outer v_bonus\n    v_local NUMBER := 99;\n  BEGIN\n    DBMS_OUTPUT.PUT_LINE('Inner bonus: ' || v_bonus);\n    DBMS_OUTPUT.PUT_LINE('Outer bonus: ' || outer_blk.v_bonus);\n  END;\n  -- v_bonus refers back to outer_blk's 500 here\n  DBMS_OUTPUT.PUT_LINE('Back in outer: ' || v_bonus);\nEND;\n/",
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
          "sql": "-- Exam Trap: Passing a BOOLEAN variable directly to DBMS_OUTPUT.PUT_LINE\nDECLARE\n  v_is_valid BOOLEAN := TRUE;\nBEGIN\n  DBMS_OUTPUT.PUT_LINE(v_is_valid);\nEND;\n/",
          "output": "PLS-00306: wrong number or types of arguments in call to 'PUT_LINE'\nCause: BOOLEAN has no implicit string conversion in Oracle; use a CASE expression or IF statement."
        }
      ],
      "6": [
        {
          "sql": "-- Standard: SELECT ... INTO and DML/TCL run directly; DDL requires EXECUTE IMMEDIATE\nBEGIN\n  DELETE FROM temp_log WHERE log_date < SYSDATE - 30;\n  COMMIT;\n  EXECUTE IMMEDIATE 'TRUNCATE TABLE staging_cache';\nEND;\n/",
          "output": "PL/SQL procedure successfully completed."
        },
        {
          "sql": "-- Exam Trap 1: Bare SELECT statement without an INTO clause inside PL/SQL\nBEGIN\n  SELECT first_name FROM employees WHERE employee_id = 100;\nEND;\n/",
          "output": "PLS-00428: an INTO clause is expected in this SELECT statement"
        },
        {
          "sql": "-- Exam Trap 2: Running DDL directly without Dynamic SQL (EXECUTE IMMEDIATE)\nBEGIN\n  CREATE TABLE temp_copy (id NUMBER);\nEND;\n/",
          "output": "PLS-00103: Encountered the symbol \"CREATE\" when expecting one of the following:\n( begin case declare exit for goto if loop mod null pragma raise return select update while with..."
        }
      ]
    }
  },
  {
    "id": "plsql_variables_datatypes",
    "title": "2. Variables, Constants & Anchored Types",
    "folder": "plsql_variables_datatypes",
    "track": "PLSQL",
    "content": "# Variables, Constants & Anchored Datatypes - Notes\n\n## 1. Scalar Datatypes & PL/SQL vs. SQL Length Limits\n- **Common Scalar Datatypes**:\n  - `VARCHAR2(size)`: Variable-length character string. **Length Difference Trap**: Maximum length is **32,767 bytes** in PL/SQL, whereas SQL table columns allow a maximum of **4,000 bytes** (or 32,767 only if `MAX_STRING_SIZE = EXTENDED`). Inserting a 5,000-byte PL/SQL `VARCHAR2` into a `VARCHAR2(4000)` column raises `ORA-01461: can bind a LONG value only for insert into a LONG column` (or `ORA-12899`).\n  - `CHAR(size)`: Fixed-length space-padded string (max **32,767 bytes** in PL/SQL vs **2,000 bytes** in SQL). Uninitialized `CHAR` defaults to `NULL`, not spaces.\n  - `NUMBER(p, s)`: Exact numeric with precision `p` (1–38) and scale `s`. Fractional digits beyond `s` round automatically; integer overflow raises `ORA-06502: PL/SQL: numeric or value error: number precision too large`.\n  - `DATE` & `TIMESTAMP`: `DATE` stores century through second; `TIMESTAMP` adds fractional seconds.\n\n## 2. PLS_INTEGER vs. NUMBER & BINARY_INTEGER\n- **`PLS_INTEGER`**:\n  - Signed integer storing whole numbers from **`-2,147,483,648` to `+2,147,483,647`** (32-bit machine arithmetic).\n  - **Why Use It**: Uses native CPU arithmetic instead of Oracle's decimal library arithmetic (`NUMBER`), making it significantly faster for loop counters and heavy math.\n  - **Overflow Trap**: Exceeding `2,147,483,647` raises **`ORA-01426: numeric overflow`**.\n- **`BINARY_INTEGER`**: Legacy alias functionally identical to `PLS_INTEGER` in Oracle 10g/12c/19c/21c.\n- **`SIMPLE_INTEGER`**: Predefined subtype of `PLS_INTEGER` with an implicit `NOT NULL` constraint (must be initialized at declaration) that wraps around on overflow instead of throwing `ORA-01426`.\n\n## 3. BOOLEAN Datatype & Three-Valued Logic\n- **Valid Values**: Strictly **`TRUE`**, **`FALSE`**, or **`NULL`** (never quoted strings `'TRUE'` and never `1`/`0`).\n- **Three-Valued Logic**:\n  - `NOT NULL` evaluates to `NULL`.\n  - `TRUE OR NULL` = `TRUE`; `FALSE AND NULL` = `FALSE`; `TRUE AND NULL` = `NULL`.\n- **SQL Interoperability Trap**:\n  - SQL table columns (through Oracle 21c) have **no `BOOLEAN` datatype**.\n  - Passing a PL/SQL `BOOLEAN` variable into a SQL query (`WHERE active = v_flag`) or selecting a column into a `BOOLEAN` raises: `PLS-00382: expression is of wrong type` or `ORA-00902: invalid datatype`.\n  - Passing a `BOOLEAN` directly to `DBMS_OUTPUT.PUT_LINE(v_flag)` fails with `PLS-00306: wrong number or types of arguments in call to 'PUT_LINE'`.\n\n## 4. Variable Initialization, NOT NULL & CONSTANT Rules\n- **Default Initialization**: Any uninitialized scalar variable automatically starts as **`NULL`**. Always initialize counters (`v_total NUMBER := 0;`) before adding (`v_total := v_total + 1;`) so `NULL` arithmetic doesn't wipe out the sum.\n- **Initialization Operators**: Both `:=` and `DEFAULT` are valid in the `DECLARE` section (`v_tax NUMBER DEFAULT 0.05;`).\n- **`CONSTANT` Rules**:\n  - Syntax: `c_rate CONSTANT NUMBER := 0.18;` (must place `CONSTANT` *before* the datatype).\n  - **Trap 1 (Must Initialize)**: Omitting initialization on a `CONSTANT` fails compilation with: `PLS-00322: declaration of a constant '...' must contain an initialization assignment`.\n  - **Trap 2 (Read-Only)**: Reassigning a `CONSTANT` in `BEGIN` raises: `PLS-00363: expression '...' cannot be used as an assignment target`.\n- **`NOT NULL` Variable Rules**:\n  - Syntax: `v_code VARCHAR2(10) NOT NULL := 'INIT';` (`NOT NULL` goes *after* the datatype).\n  - **Trap 1 (Must Initialize)**: Declaring `NOT NULL` without a starting value fails compilation with: `PLS-00218: a variable declared NOT NULL must have an initialization assignment`.\n  - **Trap 2 (Runtime NULL Assignment)**: Assigning `NULL` to a `NOT NULL` variable at runtime raises: `ORA-06502: PL/SQL: numeric or value error`.\n\n## 5. Anchored Datatypes (%TYPE & %ROWTYPE)\n- **`%TYPE` (Scalar Anchoring)**:\n  - Syntax: `v_sal employees.salary%TYPE;` (can also anchor to another variable: `v_bonus v_sal%TYPE;`).\n  - Automatically inherits the exact datatype and length/precision of the column or variable. Prevents maintenance breaks if a table column is widened (e.g., `VARCHAR2(20)` → `VARCHAR2(100)`).\n- **`%ROWTYPE` (Record Anchoring)**:\n  - Syntax: `v_emp_rec employees%ROWTYPE;`\n  - Creates a composite record containing one field for **every column** in the table, view, or explicit cursor, matching names and datatypes 1:1 (`v_emp_rec.salary`).\n- **Critical Constraint Inheritance Trap**:\n  - Anchoring to a **database column** (`table.col%TYPE`) inherits the **datatype and size only**—it does **NOT** inherit the table column's `NOT NULL` constraint or `DEFAULT` value (so `v_id employees.employee_id%TYPE;` still starts as `NULL` and allows `NULL`).\n  - However, anchoring to **another PL/SQL variable** (`v_copy v_not_null_var%TYPE`) *does* inherit `NOT NULL` (requiring initialization!).\n",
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
    "content": "# Control Structures (Conditionals & Loops) - Notes\n\n## 1. IF-THEN-ELSIF-ELSE Branching & NULL Evaluation\n- **Syntax**:\n  ```sql\n  IF condition1 THEN\n    ...\n  ELSIF condition2 THEN\n    ...\n  ELSE\n    ...\n  END IF;\n  ```\n- **Spelling Traps**:\n  - Always **`ELSIF`** (one word, no second `E`). Writing `ELSEIF` raises `PLS-00103`.\n  - Writing `ELSE IF` opens a *second nested* `IF` block that requires an extra `END IF;`!\n  - Closing keyword is strictly **`END IF;`** (with a space).\n- **The `NULL` Evaluation Trap**:\n  - An `IF` branch executes **only** when its condition evaluates strictly to **`TRUE`**.\n  - If a condition evaluates to `FALSE` or **`NULL` (`UNKNOWN`)**, PL/SQL skips the `THEN` block and moves to `ELSIF`/`ELSE`.\n  - Therefore, `IF v_x = NULL THEN` and `IF v_x <> NULL THEN` **both** fail into `ELSE` (must use `IS NULL` / `IS NOT NULL`).\n\n## 2. CASE Statement vs. CASE Expression (The ORA-06592 Trap)\n- **Two Forms in PL/SQL**:\n  - **CASE Expression**: Returns a value assigned to a variable (`v_grade := CASE ... END;`).\n  - **CASE Statement**: Executes procedural statements (`WHEN 'A' THEN proc_a(); ... END CASE;`).\n- **Critical Differences Comparison**:\n  | Feature | `CASE` Expression | `CASE` Statement |\n  | :--- | :--- | :--- |\n  | **Closing Keyword** | **`END`** (just `END`) | **`END CASE;`** (`CASE` is mandatory) |\n  | **Inside `WHEN`** | Single expression value | Full procedural statements ending with `;` |\n  | **Omitted `ELSE` when no `WHEN` matches** | Silently returns **`NULL`** (no error) | Raises **`ORA-06592: CASE not found while executing CASE statement`** |\n- **Simple `CASE NULL` Trap**:\n  - In a simple selector (`CASE v_status WHEN NULL THEN ...`), Oracle checks `v_status = NULL`, which is always `UNKNOWN` and **never matches**—use searched `CASE WHEN v_status IS NULL THEN ...`.\n\n## 3. Basic LOOP, EXIT & EXIT WHEN\n- **Syntax**:\n  ```sql\n  LOOP\n    v_cnt := v_cnt + 1;\n    EXIT WHEN v_cnt > 5;\n  END LOOP;\n  ```\n- Guarantees **at least 1 execution** (post-test loop, similar to `do-while`).\n- **Best Practice**: Use `EXIT WHEN condition;` instead of `IF condition THEN EXIT; END IF;`.\n- **Infinite Loop Trap**: Omitting `EXIT` / `EXIT WHEN` (or testing a condition that stays `NULL`) creates an infinite loop.\n\n## 4. WHILE Loops\n- **Syntax**:\n  ```sql\n  WHILE condition LOOP\n    ...\n  END LOOP;\n  ```\n- **Pre-Test Evaluation**: The condition is evaluated **before** each iteration.\n- If the condition starts as `FALSE` or **`NULL`**, the loop body executes **0 times**.\n\n## 5. Numeric FOR Loops & Iterator Traps\n- **Syntax**:\n  ```sql\n  FOR i IN [REVERSE] lower_bound..upper_bound LOOP\n    ...\n  END LOOP;\n  ```\n- **5 Classic Deloitte Stage Gate Traps**:\n  1. **Implicit Variable Scope**: The loop index `i` is **automatically declared** as `PLS_INTEGER` by the `FOR` loop. Do not declare `i` in `DECLARE` (if you do, the loop creates a *separate* local `i` that shadows yours and disappears at `END LOOP`).\n  2. **Read-Only Counter**: Assigning a value to the counter inside the loop (`i := i + 2;`) fails compilation with:\n     `PLS-00363: expression 'I' cannot be used as an assignment target`.\n  3. **`REVERSE` Bound Trap**: `REVERSE` still requires **`lower_bound..upper_bound`** (`FOR i IN REVERSE 1..5 LOOP` prints `5, 4, 3, 2, 1`). Writing `FOR i IN REVERSE 5..1` causes `5 > 1`, so the loop executes **0 times** with no error!\n  4. **Fixed Step**: Always increments or decrements strictly by `1` (no custom step syntax in standard numeric `FOR` loops prior to 21c loop iteration extensions).\n  5. **One-Time Bound Evaluation**: Expressions in `1..v_limit` are evaluated **once** at loop start; modifying `v_limit` inside the loop does not change iteration count.\n\n## 6. CONTINUE, Loop Labels, GOTO & NULL Placeholder\n- **`CONTINUE` & `CONTINUE WHEN`** *(Oracle 11g+)*: Skips the remainder of the current iteration and jumps immediately to the next loop iteration check.\n- **Labeled Nested Loops (`<<outer_loop>>`)**:\n  - Prefix an outer loop with `<<outer_loop>>` so `EXIT outer_loop WHEN ...;` or `CONTINUE outer_loop;` exits/advances the outer loop directly from inside an inner loop.\n- **`GOTO <<label>>`**:\n  - Unconditionally jumps to a labeled statement (`<<done_lbl>>`).\n  - **Restrictions**: Cannot jump *into* an `IF`, `CASE`, `LOOP`, sub-block, or `EXCEPTION` handler, and cannot jump *out* of an `EXCEPTION` handler back into the current block (`PLS-00375`).\n- **`NULL;` Statement**: Explicit pass-through / no-op statement required whenever a block (`BEGIN NULL; END;`) or `ELSE`/`WHEN` branch has no action to execute.\n",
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
    "content": "# SQL Inside PL/SQL & Implicit Cursors - Notes\n\n## 1. Single-Row SELECT ... INTO Syntax & Rules\n- **Purpose**: Retrieves column values from **exactly one row** of a SQL query directly into PL/SQL variables or a `%ROWTYPE` record.\n- **Syntax**:\n  ```sql\n  SELECT first_name, salary\n  INTO v_fname, v_sal\n  FROM employees\n  WHERE employee_id = 100;\n  ```\n- **Strict Mapping Rules**:\n  - Number of columns/expressions in `SELECT` must **strictly match** the number of target variables in `INTO`. Too few variables raises `PLS-00394: wrong number of values in the INTO list of a FETCH statement` (or `not enough values`); mismatching datatypes raises `ORA-06502` or `PLS-00386`.\n  - Omitting `INTO` completely inside PL/SQL raises `PLS-00428: an INTO clause is expected in this SELECT statement`.\n\n## 2. The Classic SELECT INTO Exceptions (NO_DATA_FOUND & TOO_MANY_ROWS)\n- **`NO_DATA_FOUND` (`ORA-01403: no data found`)**:\n  - Raised automatically when the `SELECT ... INTO` query matches **0 rows**.\n- **`TOO_MANY_ROWS` (`ORA-01422: exact fetch returns more than requested number of rows`)**:\n  - Raised automatically when the `SELECT ... INTO` query returns **2 or more rows**.\n- **The Aggregate Exception Trap**:\n  - Single-row aggregate queries without `GROUP BY` (e.g., `SELECT COUNT(*) INTO v_cnt FROM ...` or `SELECT MAX(salary) INTO v_max FROM ...`) **always return 1 row**—even on an empty table!\n  - Therefore, `SELECT COUNT(*) INTO v_cnt` **never raises `NO_DATA_FOUND`** (`v_cnt` gets `0`; `MAX`/`SUM`/`AVG` assign `NULL`).\n  - *Exception*: Adding `GROUP BY` *can* return 0 rows and raise `NO_DATA_FOUND`.\n\n## 3. Variable-Column Naming Collision Trap\n- **Scope Precedence Rule inside SQL Statements**:\n  - Inside a SQL statement embedded in PL/SQL (`SELECT`, `UPDATE`, `DELETE`), if a PL/SQL variable shares the **exact same name** as a table column, Oracle resolves the name in favor of the **database column first**.\n- **Catastrophic Bug Example**:\n  ```sql\n  DECLARE\n    employee_id NUMBER := 105;\n  BEGIN\n    DELETE FROM employees WHERE employee_id = employee_id; -- Deletes ALL 107 rows!!\n  END;\n  ```\n  - Oracle parses `WHERE employee_id = employee_id` as comparing the table column to itself (`column = column`), deleting every non-null row in the table!\n- **Best Practice**: Prefix all local variables with **`v_`** (`v_employee_id`), parameters with **`p_`** (`p_emp_id`), constants with **`c_`**, or qualify using a block/procedure label (`<<main>>` → `main.employee_id`).\n\n## 4. DML Statements & Transaction Control Inside PL/SQL\n- **Direct DML**: `INSERT`, `UPDATE`, `DELETE`, and `MERGE` work natively in PL/SQL using PL/SQL variables as bind values (`WHERE department_id = v_dept_id`).\n- **Zero-Row DML Behavior**:\n  - Unlike `SELECT ... INTO`, if an `UPDATE` or `DELETE` affects **0 rows**, Oracle does **not** raise `NO_DATA_FOUND`—execution continues normally (`SQL%ROWCOUNT = 0`).\n- **TCL in PL/SQL**:\n  - `COMMIT`, `ROLLBACK`, and `SAVEPOINT` work inside PL/SQL blocks, though committing inside reusable procedures/triggers is restricted (and forbidden in triggers or functions called from SQL).\n\n## 5. Implicit Cursor Attributes (SQL%FOUND, SQL%NOTFOUND, SQL%ROWCOUNT, SQL%ISOPEN)\n- **What is the `SQL` Cursor?**: Whenever PL/SQL executes a `SELECT ... INTO` or a DML statement (`INSERT`, `UPDATE`, `DELETE`, `MERGE`), Oracle automatically opens, processes, and immediately closes an implicit cursor named **`SQL`**.\n- **Attribute Summary Table**:\n  | Attribute | Return Type | Meaning After DML / `SELECT ... INTO` |\n  | :--- | :--- | :--- |\n  | **`SQL%ROWCOUNT`** | `NUMBER` (Integer) | Number of rows processed/affected (`0` if none; `1` after successful `SELECT INTO`; `NULL` before any SQL runs in session) |\n  | **`SQL%FOUND`** | `BOOLEAN` | `TRUE` if 1 or more rows affected; `FALSE` if 0 rows affected; `NULL` before any SQL |\n  | **`SQL%NOTFOUND`** | `BOOLEAN` | `TRUE` if 0 rows affected; `FALSE` if >= 1 row affected; `NULL` before any SQL |\n  | **`SQL%ISOPEN`** | `BOOLEAN` | **Always evaluates to `FALSE`** (Oracle automatically closes implicit cursors right after execution completes) |\n- **The Attribute Overwrite Trap**:\n  - Every subsequent SQL statement or `COMMIT` overwrites all `SQL%` attributes!\n  - Always capture `v_rows := SQL%ROWCOUNT;` **immediately** on the line right after the DML statement—before calling another `SELECT`, `INSERT`, or `COMMIT`.\n",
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
    "content": "# Records, Collections & Bulk Processing - Notes\n\n## 1. PL/SQL Records (%ROWTYPE vs. User-Defined TYPE IS RECORD)\n- **What is a Record?**: A composite datatype storing multiple related fields of different datatypes as a single unit (like one row of data).\n- **Two Ways to Declare**:\n  1. **`%ROWTYPE`**: Automatically mirrors all columns of a table or cursor (`v_emp employees%ROWTYPE;`).\n  2. **User-Defined Record (`TYPE ... IS RECORD`)**: Custom subset of fields, custom names, `NOT NULL`, `DEFAULT`, or nested records:\n     ```sql\n     TYPE t_emp_summary IS RECORD (\n       emp_id   employees.employee_id%TYPE,\n       full_name VARCHAR2(60) NOT NULL := 'N/A',\n       dept_rec departments%ROWTYPE\n     );\n     ```\n- **Operations & Traps**:\n  - `SELECT col1, col2 INTO v_rec FROM ...;` populates fields positionally.\n  - Record-to-record assignment (`v_rec1 := v_rec2;`) works **only** when both variables share the exact same record type declaration (or both are `%ROWTYPE` of the same table).\n  - **Comparison Prohibition Trap**: You **cannot** compare two records directly (`IF v_rec1 = v_rec2` or `IS NULL`); raises `PLS-00306`. You must compare individual scalar fields (`v_rec1.emp_id = v_rec2.emp_id`).\n\n## 2. Collection Types Comparison (Associative Arrays vs. Nested Tables vs. VARRAYs)\n- | Feature | Associative Array (`INDEX BY`) | Nested Table | `VARRAY` (Variable-Size Array) |\n  | :--- | :--- | :--- | :--- |\n  | **Max Capacity** | Unbounded | Unbounded | **Fixed upper bound** (`VARRAY(10)`) |\n  | **Sparsity** | **Sparse** (gaps allowed) | Starts dense; **becomes sparse** after `.DELETE(i)` | Always **dense** (cannot delete single middle element) |\n  | **Index Type** | `PLS_INTEGER` / `BINARY_INTEGER` / `VARCHAR2` | Integer only (1-based) | Integer only (1-based) |\n  | **Initialization** | **Not needed** (ready immediately) | **Must initialize** via constructor (`t_tab()`) | **Must initialize** via constructor (`t_var()`) |\n  | **`.EXTEND` Required?** | **No** (illegal to call `.EXTEND`) | **Yes** | **Yes** (up to declared limit) |\n  | **Database Column Storage** | PL/SQL only (**cannot** store in DB column) | Can store in DB column (out-of-line store table) | Can store in DB column (inline if <= 4KB) |\n\n## 3. Associative Arrays (INDEX BY Tables)\n- **Syntax**:\n  ```sql\n  TYPE t_salary_map IS TABLE OF NUMBER INDEX BY VARCHAR2(30);\n  v_salaries t_salary_map;\n  ```\n- Key-value dictionary in memory; supports negative integer keys (`v_arr(-5) := 100;`), string keys (`v_salaries('IT') := 90000;`), or non-contiguous integers (`v_arr(100) := 1;`).\n- **Reading Missing Key Trap**: Accessing a key that has never been assigned (`DBMS_OUTPUT.PUT_LINE(v_salaries('HR'))`) immediately raises **`ORA-01403: no data found`** (`NO_DATA_FOUND`). Always guard lookups with `v_salaries.EXISTS('HR')`.\n\n## 4. Nested Tables & VARRAYs (Initialization & Sizing Traps)\n- **Syntax**:\n  - Nested Table: `TYPE t_id_list IS TABLE OF NUMBER;`\n  - VARRAY: `TYPE t_top3 IS VARRAY(3) OF VARCHAR2(30);`\n- **4 Classic Runtime Collection Exceptions**:\n  1. **`COLLECTION_IS_NULL` (`ORA-06531`)**: Calling `.EXTEND` or assigning `v_list(1) := 10;` on a Nested Table or VARRAY before initializing it (`v_list := t_id_list();`).\n  2. **`SUBSCRIPT_BEYOND_COUNT` (`ORA-06533`)**: Referencing/assigning an index larger than current `.COUNT` (e.g., `v_list(5) := 99;` when only 2 elements were extended).\n  3. **`SUBSCRIPT_OUTSIDE_LIMIT` (`ORA-06532`)**: Exceeding the declared `MAX` size of a `VARRAY` via `.EXTEND`, or using index `<= 0` on a Nested Table/VARRAY.\n  4. **`NO_DATA_FOUND` (`ORA-01403`)**: Reading an element index that was removed via `.DELETE(i)`.\n\n## 5. Collection Methods & The Sparse Loop Trap\n- **Key Built-in Methods**:\n  - `COUNT`: Active number of elements (ignores deleted gaps).\n  - `LIMIT`: Max allowed elements (`NULL` for Associative Arrays & Nested Tables; declared cap for `VARRAY`).\n  - `FIRST` / `LAST`: Lowest and highest existing index (`NULL` if collection is empty).\n  - `NEXT(i)` / `PRIOR(i)`: Next or previous valid index (safely skips deleted gaps!).\n  - `EXISTS(i)`: Returns `TRUE` if index `i` holds a value (`FALSE` otherwise; never throws `NO_DATA_FOUND`).\n  - `EXTEND` / `EXTEND(n)`: Appends `n` null slots (Nested Tables & VARRAYs only).\n  - `TRIM` / `TRIM(n)`: Removes `n` elements from the end.\n  - `DELETE` / `DELETE(i)` / `DELETE(i, j)`: Empties all or specific indices (Nested Tables & Associative Arrays; `VARRAY` allows only `.DELETE` with no arguments).\n- **The Sparse `FOR 1..COUNT` Trap**:\n  - After `v_tab.DELETE(2)` on a 3-element Nested Table (`COUNT` drops from 3 to 2, indices remaining are `1` and `3`), a loop `FOR i IN 1..v_tab.COUNT` misses index `3` AND crashes with **`ORA-01403: NO_DATA_FOUND`** at index `2`!\n  - **Safe Traversal Pattern**:\n    ```sql\n    v_idx := v_tab.FIRST;\n    WHILE v_idx IS NOT NULL LOOP\n      DBMS_OUTPUT.PUT_LINE(v_tab(v_idx));\n      v_idx := v_tab.NEXT(v_idx);\n    END LOOP;\n    ```\n\n## 6. Bulk Processing: BULK COLLECT & FORALL\n- **`BULK COLLECT` (SQL → PL/SQL Engine)**:\n  - Fetches multiple rows in **one context switch** into a collection (`SELECT emp_id BULK COLLECT INTO v_ids FROM employees;`).\n  - Auto-initializes and populates the target collection (even Nested Tables/VARRAYs!).\n  - **Zero-Row Rule**: `BULK COLLECT` **NEVER raises `NO_DATA_FOUND`**; if 0 rows match, it leaves `v_ids.COUNT = 0`.\n  - **Memory Control (`LIMIT`)**: For huge tables, fetch in batches inside an explicit cursor loop:\n    ```sql\n    LOOP\n      FETCH c_emp BULK COLLECT INTO v_batch LIMIT 500;\n      EXIT WHEN v_batch.COUNT = 0; -- NEVER exit on c_emp%NOTFOUND before processing v_batch!\n      ...\n    END LOOP;\n    ```\n    *Trap*: With `LIMIT`, if the final batch returns 200 rows (less than 500), Oracle sets `c_emp%NOTFOUND := TRUE` on that exact fetch—checking `EXIT WHEN c_emp%NOTFOUND` before processing would **skip those last 200 rows**! Always check `EXIT WHEN v_batch.COUNT = 0`.\n- **`FORALL` (PL/SQL → SQL Engine)**:\n  - Not a loop—it is a single declarative bulk DML binder sending all array values to SQL in **1 context switch**:\n    ```sql\n    FORALL i IN 1..v_ids.COUNT\n      UPDATE employees SET salary = salary * 1.1 WHERE employee_id = v_ids(i);\n    ```\n  - Only **one** single DML statement is permitted under `FORALL` (no `BEGIN...END`, no `IF`, no `DBMS_OUTPUT`).\n  - **Sparse Collections in `FORALL`**: Standard `1..COUNT` fails (`ORA-22160`) on sparse collections with gaps; use **`FORALL i IN INDICES OF v_ids`**.\n  - **`SAVE EXCEPTIONS` & `SQL%BULK_ROWCOUNT`**: Appending `SAVE EXCEPTIONS` allows valid rows to succeed even if some rows fail, raising **`ORA-24381`** at the end so errors can be inspected in `SQL%BULK_EXCEPTIONS`. `SQL%BULK_ROWCOUNT(i)` returns rows affected for element `i`.\n",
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
          "sql": "-- Reference: Check .LIMIT across the 3 collection types\nDECLARE\n  TYPE t_assoc  IS TABLE OF NUMBER INDEX BY PLS_INTEGER;\n  TYPE t_nested IS TABLE OF NUMBER;\n  TYPE t_varray IS VARRAY(5) OF NUMBER;\n  v_a t_assoc;\n  v_n t_nested := t_nested(10, 20);\n  v_v t_varray := t_varray(10, 20);\nBEGIN\n  DBMS_OUTPUT.PUT_LINE('Assoc Limit: ' || NVL(TO_CHAR(v_a.LIMIT), 'UNBOUNDED'));\n  DBMS_OUTPUT.PUT_LINE('Nested Limit: ' || NVL(TO_CHAR(v_n.LIMIT), 'UNBOUNDED'));\n  DBMS_OUTPUT.PUT_LINE('Varray Limit: ' || v_v.LIMIT);\nEND;\n/",
          "output": "Assoc Limit: UNBOUNDED\nNested Limit: UNBOUNDED\nVarray Limit: 5"
        }
      ],
      "3": [
        {
          "sql": "-- Standard: Associative Array indexed by VARCHAR2 without constructor or EXTEND\nDECLARE\n  TYPE t_dept_budget IS TABLE OF NUMBER INDEX BY VARCHAR2(30);\n  v_budget t_dept_budget;\nBEGIN\n  v_budget('IT') := 500000;\n  v_budget('HR') := 250000;\n  IF v_budget.EXISTS('IT') THEN\n    DBMS_OUTPUT.PUT_LINE('IT Budget: ' || v_budget('IT'));\n  END IF;\nEND;\n/",
          "output": "IT Budget: 500000"
        },
        {
          "sql": "-- Exam Trap: Reading a non-existent key raises NO_DATA_FOUND\nDECLARE\n  TYPE t_map IS TABLE OF NUMBER INDEX BY VARCHAR2(20);\n  v_map t_map;\nBEGIN\n  DBMS_OUTPUT.PUT_LINE(v_map('SALES'));\nEND;\n/",
          "output": "ORA-01403: no data found"
        }
      ],
      "4": [
        {
          "sql": "-- Standard: Initialize Nested Table with constructor and allocate slots via EXTEND\nDECLARE\n  TYPE t_nums IS TABLE OF NUMBER;\n  v_nums t_nums := t_nums(); -- Empty initialized collection\nBEGIN\n  v_nums.EXTEND(2);\n  v_nums(1) := 100;\n  v_nums(2) := 200;\n  DBMS_OUTPUT.PUT_LINE('Count: ' || v_nums.COUNT);\nEND;\n/",
          "output": "Count: 2"
        },
        {
          "sql": "-- Exam Trap 1: Assigning to an uninitialized Nested Table or VARRAY\nDECLARE\n  TYPE t_nums IS TABLE OF NUMBER;\n  v_nums t_nums; -- NULL by default\nBEGIN\n  v_nums.EXTEND;\nEND;\n/",
          "output": "ORA-06531: Reference to uninitialized collection"
        },
        {
          "sql": "-- Exam Trap 2: Extending a VARRAY beyond its declared upper limit\nDECLARE\n  TYPE t_pair IS VARRAY(2) OF NUMBER;\n  v_pair t_pair := t_pair(10, 20);\nBEGIN\n  v_pair.EXTEND; -- Attempting 3rd slot on VARRAY(2)\nEND;\n/",
          "output": "ORA-06532: Subscript outside of limit"
        }
      ],
      "5": [
        {
          "sql": "-- Standard: Safe sparse traversal using FIRST / NEXT after DELETE(2)\nDECLARE\n  TYPE t_nums IS TABLE OF NUMBER;\n  v_list t_nums := t_nums(10, 20, 30);\n  v_idx  PLS_INTEGER;\nBEGIN\n  v_list.DELETE(2); -- Leaves indices 1 and 3 (sparse!)\n  v_idx := v_list.FIRST;\n  WHILE v_idx IS NOT NULL LOOP\n    DBMS_OUTPUT.PUT_LINE('Index ' || v_idx || ' = ' || v_list(v_idx));\n    v_idx := v_list.NEXT(v_idx);\n  END LOOP;\nEND;\n/",
          "output": "Index 1 = 10\nIndex 3 = 30"
        }
      ],
      "6": [
        {
          "sql": "-- Standard: Batched BULK COLLECT with LIMIT and safe COUNT = 0 exit + FORALL with INDICES OF\nDECLARE\n  CURSOR c_emps IS SELECT employee_id FROM employees WHERE department_id = 50;\n  TYPE t_id_tab IS TABLE OF employees.employee_id%TYPE;\n  v_ids t_id_tab;\nBEGIN\n  OPEN c_emps;\n  LOOP\n    FETCH c_emps BULK COLLECT INTO v_ids LIMIT 20;\n    EXIT WHEN v_ids.COUNT = 0; -- Safe even if final batch < 20!\n    FORALL i IN INDICES OF v_ids\n      UPDATE employees SET salary = salary * 1.02 WHERE employee_id = v_ids(i);\n  END LOOP;\n  CLOSE c_emps;\n  ROLLBACK;\nEND;\n/",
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
    "content": "# Explicit Cursors & Cursor Variables - Notes\n\n## 1. Explicit Cursor Lifecycle (DECLARE, OPEN, FETCH, CLOSE)\n- **Purpose**: Gives row-by-row programmatic control over multi-row SQL queries (remember: `SELECT ... INTO` fails with `ORA-01422` for 2+ rows).\n- **4-Stage Lifecycle**:\n  ```sql\n  DECLARE\n    CURSOR c_emp IS SELECT employee_id, last_name FROM employees WHERE department_id = 90;\n    v_id   employees.employee_id%TYPE;\n    v_name employees.last_name%TYPE;\n  BEGIN\n    OPEN c_emp;                              -- 1. Executes query & identifies active set\n    LOOP\n      FETCH c_emp INTO v_id, v_name;         -- 2. Loads current row & advances pointer\n      EXIT WHEN c_emp%NOTFOUND;\n      DBMS_OUTPUT.PUT_LINE(v_id || ': ' || v_name);\n    END LOOP;\n    CLOSE c_emp;                             -- 3. Releases memory/context area\n  END;\n  ```\n- **Lifecycle Error Traps**:\n  - **`CURSOR_ALREADY_OPEN` (`ORA-06511`)**: Calling `OPEN` on an already open cursor without closing it first.\n  - **`INVALID_CURSOR` (`ORA-01001`)**: Calling `FETCH` or `CLOSE` on a cursor that has not been opened yet (or was already closed).\n  - **Cursor Leak**: Failing to `CLOSE` explicit cursors exhausts database limits (`ORA-01000: maximum open cursors exceeded`).\n\n## 2. Explicit Cursor Attributes & The %NOTFOUND Placement Trap\n- **4 Cursor Attributes**:\n  | Attribute | Before `OPEN` | Open (Before 1st `FETCH`) | Open (1st `FETCH` succeeds) | Open (`FETCH` hits end) | After `CLOSE` |\n  | :--- | :--- | :--- | :--- | :--- | :--- |\n  | **`%ISOPEN`** | `FALSE` | **`TRUE`** | `TRUE` | `TRUE` | `FALSE` |\n  | **`%FOUND`** | `INVALID_CURSOR` | `NULL` | `TRUE` | `FALSE` | `INVALID_CURSOR` |\n  | **`%NOTFOUND`** | `INVALID_CURSOR` | `NULL` | `FALSE` | `TRUE` | `INVALID_CURSOR` |\n  | **`%ROWCOUNT`** | `INVALID_CURSOR` | **`0`** | `1` (cumulative count) | Stays at final row count | `INVALID_CURSOR` |\n- **The Stale-Buffer / Duplicate Last-Row Trap**:\n  - When `FETCH` reaches the end of the result set and finds no row, it leaves the target variables holding the **previous row's values** and sets `%NOTFOUND := TRUE`.\n  - Therefore, **`EXIT WHEN c_emp%NOTFOUND;` MUST be placed immediately after `FETCH`** and *before* processing logic—putting `EXIT WHEN` at the bottom of the loop processes the final row **twice**!\n\n## 3. Cursor FOR Loops (Implicit Automation)\n- **Syntax**:\n  ```sql\n  FOR r_emp IN c_emp LOOP\n    DBMS_OUTPUT.PUT_LINE(r_emp.employee_id || ': ' || r_emp.last_name);\n  END LOOP;\n  ```\n- **Inline Subquery Form**: `FOR r_emp IN (SELECT employee_id, last_name FROM employees) LOOP ... END LOOP;` (no `CURSOR` declaration needed!).\n- **Automatic Management**: Oracle automatically declares `r_emp` as `c_emp%ROWTYPE`, performs `OPEN`, `FETCH`, exits cleanly when no rows remain, and automatically executes `CLOSE` when the loop ends (or even if an exception aborts the loop!).\n- **Two Classic Traps**:\n  1. Never manually call `OPEN`, `FETCH`, or `CLOSE` on a cursor driven by a Cursor `FOR` loop (causes `ORA-06511: cursor already open`).\n  2. `r_emp` scope exists strictly inside the loop body and disappears after `END LOOP;`.\n\n## 4. Parameterized Cursors\n- **Syntax**:\n  ```sql\n  CURSOR c_dept_emp (p_dept_id NUMBER, p_min_sal NUMBER DEFAULT 5000) IS\n    SELECT last_name, salary\n    FROM employees\n    WHERE department_id = p_dept_id AND salary >= p_min_sal;\n  ```\n- **Benefits & Rules**:\n  - Allows reusing one cursor definition multiple times in a block (`OPEN c_dept_emp(60, 8000); ... CLOSE c_dept_emp; OPEN c_dept_emp(90); ...`).\n  - **Datatype Restriction Trap**: Cursor parameters must specify unconstrained datatypes (`NUMBER`, `VARCHAR2`)—never add a length (`p_job VARCHAR2(10)`) or it fails compilation (`PLS-00103`).\n  - Also compatible with Cursor `FOR` loops: `FOR r IN c_dept_emp(90) LOOP ... END LOOP;`.\n\n## 5. Locking Rows with FOR UPDATE & WHERE CURRENT OF\n- **`FOR UPDATE` Clause**:\n  ```sql\n  CURSOR c_lock IS\n    SELECT employee_id, salary FROM employees WHERE department_id = 60\n    FOR UPDATE OF salary NOWAIT;\n  ```\n  - Acquires exclusive row locks on all qualifying rows at **`OPEN`** time (`NOWAIT` throws `ORA-00054` immediately if locked; `WAIT 5` waits 5 seconds).\n- **`WHERE CURRENT OF <cursor_name>`**:\n  - Used inside `UPDATE` or `DELETE` to modify the exact row currently fetched without re-scanning via primary key (`UPDATE employees SET salary = salary * 1.1 WHERE CURRENT OF c_lock;`).\n- **The `COMMIT` Inside `FOR UPDATE` Loop Trap (`ORA-01002`)**:\n  - Issuing `COMMIT` (or `ROLLBACK`) inside a `FOR UPDATE` cursor loop **releases all acquired locks** and invalidates the active `FOR UPDATE` cursor!\n  - The very next `FETCH` crashes with: **`ORA-01002: fetch out of sequence`**. Keep `COMMIT` *outside* the loop after `CLOSE`.\n\n## 6. Cursor Variables (SYS_REFCURSOR & Strong vs. Weak REF CURSOR)\n- **Why Use Cursor Variables?**: Static cursors are bound to a single fixed query at compile time. A `REF CURSOR` is a dynamic pointer that can be opened for different queries at runtime and returned to external clients (Java, Python, APIs) or other PL/SQL subprograms.\n- **Two Forms**:\n  - **Weak (Predefined `SYS_REFCURSOR`)**: No fixed return type; can point to any `SELECT` query with any column structure (`v_rc SYS_REFCURSOR;`).\n  - **Strong `REF CURSOR`**: Declares a fixed `RETURN` record type (`TYPE t_emp_rc IS REF CURSOR RETURN employees%ROWTYPE;`) for compile-time type safety.\n- **Restrictions Trap**:\n  - A cursor variable **cannot** be used in a Cursor `FOR` loop (must use `OPEN v_rc FOR SELECT ...`, `FETCH`, `CLOSE`).\n  - Cannot be used with `FOR UPDATE` + `WHERE CURRENT OF`.\n",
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
        }
      ],
      "3": [
        {
          "sql": "-- Standard: Inline Cursor FOR loop handles record declaration, OPEN, FETCH, EXIT, and CLOSE\nBEGIN\n  FOR r_dept IN (SELECT department_id, department_name FROM departments WHERE department_id <= 20) LOOP\n    DBMS_OUTPUT.PUT_LINE(r_dept.department_id || ' - ' || r_dept.department_name);\n  END LOOP;\nEND;\n/",
          "output": "10 - Administration\n20 - Marketing"
        }
      ],
      "4": [
        {
          "sql": "-- Standard: Parameterized cursor reused with different inputs\nDECLARE\n  CURSOR c_sal (p_dept NUMBER, p_min NUMBER DEFAULT 15000) IS\n    SELECT last_name, salary FROM employees WHERE department_id = p_dept AND salary >= p_min;\nBEGIN\n  FOR r IN c_sal(90, 20000) LOOP\n    DBMS_OUTPUT.PUT_LINE('High: ' || r.last_name);\n  END LOOP;\n  FOR r IN c_sal(20, 10000) LOOP\n    DBMS_OUTPUT.PUT_LINE('Dept 20: ' || r.last_name);\n  END LOOP;\nEND;\n/",
          "output": "High: King\nDept 20: Hartstein"
        }
      ],
      "5": [
        {
          "sql": "-- Standard: Locking rows with FOR UPDATE NOWAIT and updating via WHERE CURRENT OF\nDECLARE\n  CURSOR c_upd IS\n    SELECT employee_id, salary FROM employees WHERE department_id = 90 FOR UPDATE OF salary NOWAIT;\nBEGIN\n  FOR r IN c_upd LOOP\n    UPDATE employees SET salary = salary + 500 WHERE CURRENT OF c_upd;\n  END LOOP;\n  COMMIT; -- Committed strictly AFTER cursor loop finishes!\nEND;\n/",
          "output": "PL/SQL procedure successfully completed.\nNote: Committing INSIDE a FOR UPDATE loop triggers ORA-01002: fetch out of sequence on next iteration."
        }
      ],
      "6": [
        {
          "sql": "-- Standard: SYS_REFCURSOR opened dynamically for different queries\nDECLARE\n  v_rc   SYS_REFCURSOR;\n  v_name VARCHAR2(50);\nBEGIN\n  OPEN v_rc FOR SELECT last_name FROM employees WHERE employee_id = 100;\n  FETCH v_rc INTO v_name;\n  DBMS_OUTPUT.PUT_LINE('Emp: ' || v_name);\n  CLOSE v_rc;\n\n  OPEN v_rc FOR SELECT department_name FROM departments WHERE department_id = 10;\n  FETCH v_rc INTO v_name;\n  DBMS_OUTPUT.PUT_LINE('Dept: ' || v_name);\n  CLOSE v_rc;\nEND;\n/",
          "output": "Emp: King\nDept: Administration"
        }
      ]
    }
  },
  {
    "id": "plsql_exception_handling",
    "title": "7. Exception Handling & Propagation",
    "folder": "plsql_exception_handling",
    "track": "PLSQL",
    "content": "# Exception Handling & Propagation - Notes\n\n## 1. Exception Section Anatomy & Predefined Exceptions\n- **Syntax**:\n  ```sql\n  EXCEPTION\n    WHEN exception_name1 OR exception_name2 THEN\n      ...\n    WHEN OTHERS THEN\n      ...\n  ```\n- **Essential Predefined Oracle Exceptions Table**:\n  | Exception Name | Error Code | Exact Cause |\n  | :--- | :--- | :--- |\n  | **`NO_DATA_FOUND`** | `ORA-01403` (`SQLCODE = +100`) | `SELECT ... INTO` returns 0 rows or reading missing collection index |\n  | **`TOO_MANY_ROWS`** | `ORA-01422` (`-1422`) | `SELECT ... INTO` returns 2 or more rows |\n  | **`ZERO_DIVIDE`** | `ORA-01476` (`-1476`) | Division by zero (`x / 0`) |\n  | **`VALUE_ERROR`** | `ORA-06502` (`-6502`) | Arithmetic, conversion, truncation, or `NOT NULL` error in **PL/SQL code** |\n  | **`INVALID_NUMBER`** | `ORA-01722` (`-1722`) | Failed string-to-number conversion inside a **SQL statement** |\n  | **`DUP_VAL_ON_INDEX`** | `ORA-00001` (`-1`) | Duplicate key inserted/updated in `PRIMARY KEY` or `UNIQUE` index |\n  | **`CURSOR_ALREADY_OPEN`** | `ORA-06511` (`-6511`) | Opening an already open explicit cursor |\n  | **`INVALID_CURSOR`** | `ORA-01001` (`-1001`) | Fetching or closing an unopened/closed cursor |\n  | **`CASE_NOT_FOUND`** | `ORA-06592` (`-6592`) | `CASE` statement fails all `WHEN` branches without an `ELSE` |\n- **Exam Distinction (`VALUE_ERROR` vs. `INVALID_NUMBER`)**:\n  - `v_n := TO_NUMBER('abc');` (procedural PL/SQL statement) → raises **`VALUE_ERROR`** (`ORA-06502`).\n  - `SELECT TO_NUMBER('abc') INTO v_n FROM DUAL;` (SQL statement) → raises **`INVALID_NUMBER`** (`ORA-01722`).\n\n## 2. Non-Predefined Oracle Exceptions (PRAGMA EXCEPTION_INIT)\n- **Why Needed?**: Thousands of `ORA-` errors (like `ORA-02292: child record found` or `ORA-01400: cannot insert NULL`) have no predefined PL/SQL name.\n- **Syntax**:\n  ```sql\n  DECLARE\n    e_child_exists EXCEPTION;\n    PRAGMA EXCEPTION_INIT(e_child_exists, -2292);\n  BEGIN\n    DELETE FROM departments WHERE department_id = 90;\n  EXCEPTION\n    WHEN e_child_exists THEN\n      DBMS_OUTPUT.PUT_LINE('Cannot delete department while employees exist.');\n  END;\n  ```\n- **Rules**: `PRAGMA EXCEPTION_INIT` is a compiler directive placed immediately after declaring the `EXCEPTION` identifier in `DECLARE`. Note that `-1403` maps to `NO_DATA_FOUND` (prefer predefined names).\n\n## 3. User-Defined Exceptions & RAISE_APPLICATION_ERROR\n- **User-Defined Exceptions (Business Logic Errors)**:\n  - Declare (`e_invalid_sal EXCEPTION;`), trigger explicitly with **`RAISE e_invalid_sal;`**, and catch in `EXCEPTION` with `WHEN e_invalid_sal THEN`.\n  - If unhandled, caller receives generic `ORA-06510: PL/SQL: unhandled user-defined exception`.\n- **`RAISE_APPLICATION_ERROR(error_num, message [, keep_errors])`**:\n  - Built-in procedure that immediately halts execution and returns a **custom error number and message** directly to the caller/SQL client.\n  - **Valid Error Range Trap**: `error_num` **must strictly fall between `-20000` and `-20999`**. Supplying any number outside this range raises:\n    `ORA-21000: error number argument to raise_application_error of ... is out of range`.\n  - Third parameter (`TRUE`/`FALSE`, default `FALSE`): `TRUE` stacks the new error on top of existing errors; `FALSE` replaces the error stack.\n\n## 4. WHEN OTHERS, SQLCODE & SQLERRM\n- **`WHEN OTHERS` Placement Rule**:\n  - Catches any exception not explicitly named above it.\n  - **Strict Position Trap**: `WHEN OTHERS` **must always be the very last handler** in the `EXCEPTION` section. Placing another `WHEN` clause after `WHEN OTHERS` fails compilation with:\n    `PLS-00370: OTHERS handler must be last among the exception handlers of a block`.\n- **`SQLCODE` and `SQLERRM`**:\n  - `SQLCODE`: Returns the numeric Oracle error code (negative integer like `-1422`, `+100` for `NO_DATA_FOUND`, or `0` if no exception active).\n  - `SQLERRM`: Returns the full error message string (`SQLERRM(-1403)` returns the message for that code).\n- **Direct SQL Prohibition Trap**:\n  - You **cannot** call `SQLCODE` or `SQLERRM` directly inside an `INSERT INTO error_log VALUES (SQLCODE, SQLERRM);` SQL statement (`ORA-00904: invalid identifier` / `PLS-00231`).\n  - **Fix**: Assign `v_code := SQLCODE; v_msg := SUBSTR(SQLERRM, 1, 200);` to local variables first, then insert the variables!\n\n## 5. Exception Propagation & The Declaration Trap\n- **Propagation Flow**:\n  - When an exception occurs inside a nested inner block:\n    1. If the inner block **handles** it cleanly, execution skips the rest of the inner block and **resumes normally** at the next statement in the outer block!\n    2. If the inner block does **not** catch it, the exception **propagates outward** to the enclosing block's `EXCEPTION` section.\n    3. If unhandled all the way to the host environment, PL/SQL rolls back any uncommitted DML executed by that failed block and returns the error to the caller.\n- **The Declaration Section Trap (Exam Classic)**:\n  - If an error occurs while initializing a variable inside the **`DECLARE`** section (e.g., `v_code VARCHAR2(2) := 'ABCD';`), **that block's own `EXCEPTION` handler will NOT catch it!**\n  - Reason: The `EXCEPTION` section only guards statements between `BEGIN` and `EXCEPTION`. Declaration errors immediately propagate outward to the enclosing block or caller.\n- **Handler Exception Trap & Re-Raising (`RAISE;`)**:\n  - An error raised inside an `EXCEPTION` handler also skips remaining handlers in the same block and propagates outward.\n  - Bare **`RAISE;`** inside an `EXCEPTION` handler re-throws the exact current exception outward (after logging it).\n",
    "examples": {
      "1": [
        {
          "sql": "-- Exam Distinction: String conversion error in PL/SQL raises VALUE_ERROR; in SQL raises INVALID_NUMBER\nDECLARE\n  v_num NUMBER;\nBEGIN\n  v_num := TO_NUMBER('ABC'); -- Procedural conversion\nEXCEPTION\n  WHEN VALUE_ERROR THEN\n    DBMS_OUTPUT.PUT_LINE('Caught VALUE_ERROR (ORA-06502) in PL/SQL');\n  WHEN INVALID_NUMBER THEN\n    DBMS_OUTPUT.PUT_LINE('Caught INVALID_NUMBER (ORA-01722)');\nEND;\n/",
          "output": "Caught VALUE_ERROR (ORA-06502) in PL/SQL"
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
          "sql": "-- Standard: User-defined exception vs RAISE_APPLICATION_ERROR (-20000..-20999)\nDECLARE\n  v_sal NUMBER := -500;\nBEGIN\n  IF v_sal < 0 THEN\n    RAISE_APPLICATION_ERROR(-20001, 'Salary cannot be negative!');\n  END IF;\nEND;\n/",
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
        }
      ],
      "5": [
        {
          "sql": "-- Exam Trap: Error in DECLARE section bypasses the same block's EXCEPTION handler!\nBEGIN\n  DECLARE\n    v_code VARCHAR2(2) := 'TOOLONG'; -- Fails in DECLARE!\n  BEGIN\n    NULL;\n  EXCEPTION\n    WHEN VALUE_ERROR THEN\n      DBMS_OUTPUT.PUT_LINE('Inner handler NEVER runs!');\n  END;\nEXCEPTION\n  WHEN VALUE_ERROR THEN\n    DBMS_OUTPUT.PUT_LINE('Caught only by the OUTER block handler!');\nEND;\n/",
          "output": "Caught only by the OUTER block handler!"
        }
      ]
    }
  },
  {
    "id": "plsql_procedures",
    "title": "8. Stored Procedures & Parameters",
    "folder": "plsql_procedures",
    "track": "PLSQL",
    "content": "# Stored Procedures & Parameter Modes - Notes\n\n## 1. Creating, Compiling & Invoking Stored Procedures\n- **Syntax**:\n  ```sql\n  CREATE OR REPLACE PROCEDURE raise_salary (\n    p_emp_id IN NUMBER,\n    p_amount IN NUMBER DEFAULT 500\n  ) IS\n    v_old_sal employees.salary%TYPE; -- No DECLARE keyword!\n  BEGIN\n    UPDATE employees SET salary = salary + p_amount WHERE employee_id = p_emp_id;\n  END raise_salary;\n  /\n  ```\n- **Anatomy Rules**:\n  - Uses **`IS` or `AS`** between the parameter header and local variable declarations (never `DECLARE`).\n  - `OR REPLACE` updates an existing procedure without dropping its granted privileges (`GRANT EXECUTE`).\n- **Invocation Methods**:\n  - Inside PL/SQL block: `raise_salary(100, 1000);` (no `EXEC`).\n  - SQL*Plus / SQL Developer command line: `EXECUTE raise_salary(100, 1000);` or `EXEC raise_salary(100);`.\n  - Universal SQL `CALL` statement: `CALL raise_salary(100, 1000);` (parentheses required even with zero arguments).\n- **Checking Compile Errors**: `SHOW ERRORS PROCEDURE raise_salary;` or query `USER_ERRORS`.\n\n## 2. Parameter Modes: IN, OUT, IN OUT\n- **Comparison Matrix**:\n  | Mode | Default? | Passed Value Source | Inside Procedure | Caller Sees Changes? |\n  | :--- | :--- | :--- | :--- | :--- |\n  | **`IN`** | **Yes** | Literal, expression, constant, or variable | **Read-only constant** (cannot assign to it) | N/A |\n  | **`OUT`** | No | **Must be a variable** | Starts uninitialized (`NULL`); write-target | Yes (on normal return) |\n  | **`IN OUT`** | No | **Must be a variable** | Readable initial value AND writable | Yes (on normal return) |\n- **Critical Parameter Traps**:\n  1. **Unconstrained Datatypes Only**: Parameter headers **must omit sizes/precision** (`p_name VARCHAR2`, `p_id NUMBER`). Writing `p_name VARCHAR2(30)` raises `PLS-00103`.\n  2. **Writing to `IN` Parameter**: Assigning `p_emp_id := 200;` inside the procedure fails compilation with: `PLS-00363: expression 'P_EMP_ID' cannot be used as an assignment target`.\n  3. **Passing Literal to `OUT` / `IN OUT`**: Calling `get_dept(10, 'SALES')` when parameter 2 is `OUT` fails with `PLS-00363: expression 'SALES' cannot be used as an assignment target`.\n  4. **`OUT` Variable Wiping Trap**: Regardless of what value the caller's variable holds before invoking an `OUT` parameter, PL/SQL resets it to `NULL` upon entering the procedure.\n\n## 3. Parameter Passing Notations & DEFAULT\n- **Three Passing Notations**:\n  1. **Positional**: `adjust_pay(100, 500, 0.1);` — matched strictly by position.\n  2. **Named (`=>`)**: `adjust_pay(p_pct => 0.1, p_emp_id => 100);` — order independent; great for skipping middle `DEFAULT` parameters.\n  3. **Mixed**: Positional parameters **first**, named parameters **after** (`adjust_pay(100, p_pct => 0.1);`).\n- **Notation Error Trap**: Placing a positional argument *after* a named argument (`adjust_pay(p_emp_id => 100, 500);`) fails compilation with:\n  `PLS-00312: a positional parameter association may not follow a named association`.\n- **`DEFAULT` Rule**: Only `IN` parameters can specify `DEFAULT` or `:=`. Adding `DEFAULT` to `OUT` or `IN OUT` raises `PLS-00230: OUT and IN OUT formal parameters may not have default expressions`.\n\n## 4. NOCOPY Hint & Pass-by-Reference vs. Pass-by-Value\n- **Default Mechanism**:\n  - `IN` passes **by reference** (zero memory copy; fast).\n  - `OUT` and `IN OUT` pass **by value** (PL/SQL copies the value into a local buffer, works on it, and copies back to the caller's variable **only if the procedure finishes without an unhandled exception**).\n- **`NOCOPY` Compiler Hint** (`p_big_tab IN OUT NOCOPY t_large_table`):\n  - Tells Oracle to pass `OUT`/`IN OUT` **by reference** to avoid expensive memory copying on large collections/records.\n- **The Unhandled Exception Caveat**:\n  - With default pass-by-value, an unhandled exception inside the procedure leaves the caller's variable **unchanged**.\n  - With `NOCOPY`, modifications write straight into the caller's memory—so if an unhandled exception aborts halfway, the caller's variable ends up **partially mutated**!\n\n## 5. Invoker Rights vs. Definer Rights (AUTHID) & Dropping\n- **Definer Rights (`AUTHID DEFINER` — Default)**:\n  - Procedure executes with the **privileges of the user who created/owns it**, and unqualified table names resolve in the **owner's schema**.\n  - Roles are **disabled** inside Definer Rights stored units (direct object privileges are required!).\n- **Invoker Rights (`AUTHID CURRENT_USER`)**:\n  - Procedure executes with the **privileges of the calling user**, and unqualified table names resolve in the **caller's schema** (roles remain active).\n- **Dropping**: `DROP PROCEDURE proc_name;`.\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: Creating a stored procedure (uses IS, not DECLARE) and invoking inside PL/SQL\nCREATE OR REPLACE PROCEDURE greet_emp (p_name IN VARCHAR2) IS\n  v_prefix VARCHAR2(10) := 'Hello, ';\nBEGIN\n  DBMS_OUTPUT.PUT_LINE(v_prefix || p_name);\nEND greet_emp;\n/\nBEGIN\n  greet_emp('Steven');\nEND;\n/",
          "output": "Procedure created.\n\nHello, Steven"
        }
      ],
      "2": [
        {
          "sql": "-- Standard: Using IN, OUT, and IN OUT parameter modes properly\nCREATE OR REPLACE PROCEDURE calc_bonus (\n  p_sal   IN NUMBER,\n  p_bonus OUT NUMBER,\n  p_total IN OUT NUMBER\n) IS\nBEGIN\n  p_bonus := p_sal * 0.10;\n  p_total := p_total + p_bonus;\nEND;\n/\nDECLARE\n  v_b NUMBER;\n  v_t NUMBER := 1000;\nBEGIN\n  calc_bonus(5000, v_b, v_t);\n  DBMS_OUTPUT.PUT_LINE('Bonus=' || v_b || ', RunningTotal=' || v_t);\nEND;\n/",
          "output": "Bonus=500, RunningTotal=1500"
        },
        {
          "sql": "-- Exam Trap: Assigning to an IN parameter or passing a literal to OUT raises PLS-00363\nCREATE OR REPLACE PROCEDURE bad_proc (p_in IN NUMBER) IS\nBEGIN\n  p_in := 10; -- Illegal write to IN parameter!\nEND;\n/",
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
      ],
      "4": [
        {
          "sql": "-- Exam Trap: NOCOPY allows partial modification to persist even after an unhandled exception\nCREATE OR REPLACE PROCEDURE test_nocopy (p_val IN OUT NOCOPY NUMBER) IS\nBEGIN\n  p_val := 999;\n  RAISE ZERO_DIVIDE;\nEND;\n/\nDECLARE\n  v_x NUMBER := 10;\nBEGIN\n  test_nocopy(v_x);\nEXCEPTION\n  WHEN ZERO_DIVIDE THEN\n    DBMS_OUTPUT.PUT_LINE('Value after exception with NOCOPY = ' || v_x);\nEND;\n/",
          "output": "Value after exception with NOCOPY = 999\nNote: Without NOCOPY, v_x would have remained 10!"
        }
      ],
      "5": [
        {
          "sql": "-- Syntax: Defining Invoker Rights so unqualified tables resolve in the caller's schema\nCREATE OR REPLACE PROCEDURE purge_local_logs\n  AUTHID CURRENT_USER\nIS\nBEGIN\n  DELETE FROM app_logs WHERE log_date < SYSDATE - 90;\nEND;\n/",
          "output": "Procedure created."
        }
      ]
    }
  },
  {
    "id": "plsql_functions",
    "title": "9. Stored Functions & SQL Callability",
    "folder": "plsql_functions",
    "track": "PLSQL",
    "content": "# Stored Functions & SQL Callability - Notes\n\n## 1. Creating Functions & The Mandatory RETURN Rules\n- **Purpose**: A named PL/SQL subprogram specifically designed to **compute and return a single value**.\n- **Syntax**:\n  ```sql\n  CREATE OR REPLACE FUNCTION get_annual_sal (p_emp_id IN NUMBER)\n    RETURN NUMBER\n  IS\n    v_sal employees.salary%TYPE;\n  BEGIN\n    SELECT salary * 12 INTO v_sal FROM employees WHERE employee_id = p_emp_id;\n    RETURN v_sal;\n  END get_annual_sal;\n  /\n  ```\n- **Two Strict `RETURN` Traps**:\n  1. **Header Return Clause**: Must declare `RETURN datatype` (without size constraints, e.g., `RETURN VARCHAR2`, never `RETURN VARCHAR2(20)`).\n  2. **The `ORA-06503` Runtime Trap**: Every reachable execution path inside the function body **must execute a `RETURN expr;` statement**! If an `IF` condition fails and execution reaches `END;` without returning, Oracle raises:\n     `ORA-06503: PL/SQL: Function returned without value`.\n- **Execution Control**: Executing `RETURN` immediately exits the function back to the caller (skipping any subsequent lines).\n\n## 2. Stored Procedures vs. Stored Functions Comparison\n- | Feature | Stored Procedure | Stored Function |\n  | :--- | :--- | :--- |\n  | **Primary Purpose** | Perform an action / process DML | Compute and return a single value |\n  | **`RETURN` Clause in Header** | Forbidden | **Mandatory** |\n  | **`RETURN` Statement** | Optional (`RETURN;` only exits early without value) | **Mandatory** (`RETURN val;` returns value) |\n  | **Invoked Inside `SELECT` / `WHERE`?** | **No** (never callable in SQL queries) | **Yes** (if purity rules are satisfied) |\n  | **Standalone Call Syntax** | `proc_name(args);` or `EXEC proc_name;` | Must capture return value: `v_x := fn_name(args);` |\n- **Standalone Call Trap**: Calling a function as a standalone statement (`get_annual_sal(100);` or `EXEC get_annual_sal(100);`) fails with: `PLS-00221: 'GET_ANNUAL_SAL' is not a procedure or is undefined`.\n\n## 3. Calling PL/SQL Functions from SQL Statements (Purity & Restrictions)\n- Functions can be invoked directly inside SQL `SELECT`, `WHERE`, `GROUP BY`, `ORDER BY`, `VALUES`, and `SET` clauses (e.g., `SELECT last_name, get_tax(salary) FROM employees;`).\n- **6 Mandatory Rules for SQL-Callable Functions**:\n  1. **SQL-Compatible Return Type**: Must return a valid SQL scalar/object datatype (`NUMBER`, `VARCHAR2`, `DATE`). Functions returning `BOOLEAN`, `RECORD`, or PL/SQL Associative Arrays fail inside SQL (`ORA-00902: invalid datatype` or `PLS-00382`).\n  2. **`IN` Parameters Only**: Functions using `OUT` or `IN OUT` parameters **cannot** be called from SQL queries (`ORA-06572: Function ... has out arguments`).\n  3. **No DML Inside `SELECT` (`ORA-14551`)**: A function invoked from a `SELECT` query cannot execute `INSERT`, `UPDATE`, `DELETE`, or `MERGE` against any table (unless using an autonomous transaction). Violation raises:\n     `ORA-14551: cannot perform a DML operation inside a query`.\n  4. **No DDL or TCL (`COMMIT` / `ROLLBACK`)**: Calling `COMMIT` or `ROLLBACK` inside a SQL-invoked function fails with `ORA-14552: cannot perform a DDL, commit or rollback inside a query or DML`.\n  5. **No Side Effects on Query Table (Mutating Table Trap)**: A function called inside an `UPDATE` or `DELETE` cannot query or modify the same table being modified (`ORA-04091`).\n  6. **Context Switch Overhead**: Calling a PL/SQL function in a `SELECT` over 100,000 rows triggers 100,000 SQL → PL/SQL context switches! (Oracle 12c+ supports `PRAGMA UDF` to optimize SQL-to-PLSQL function calls).\n\n## 4. DETERMINISTIC & Function RESULT_CACHE\n- **`DETERMINISTIC` Keyword**:\n  - Added to function header (`RETURN NUMBER DETERMINISTIC IS`) to assert that identical inputs **always** produce the exact same output (with zero dependence on tables or session state like `SYSDATE`).\n  - **Exam Rule**: Creating a **Function-Based Index** (`CREATE INDEX idx_sal ON emp(calc_tax(salary));`) strictly requires the user function to be marked `DETERMINISTIC` (otherwise fails with `ORA-30553: The function is not deterministic`).\n- **`RESULT_CACHE` Clause** *(Oracle 11g+)*:\n  - Syntax: `RETURN NUMBER RESULT_CACHE IS`\n  - Automatically caches input arguments and return values in the shared SGA Result Cache so repeated calls with matching inputs return instantaneously without re-executing the function body or SQL queries.\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: Function with header RETURN type and guaranteed RETURN on all paths\nCREATE OR REPLACE FUNCTION get_bonus (p_sal IN NUMBER) RETURN NUMBER IS\nBEGIN\n  IF p_sal > 10000 THEN\n    RETURN p_sal * 0.15;\n  ELSE\n    RETURN p_sal * 0.10;\n  END IF;\nEND;\n/\nSELECT get_bonus(20000) AS bonus FROM DUAL;",
          "output": "     BONUS\n----------\n      3000"
        },
        {
          "sql": "-- Exam Trap: Missing RETURN on a reachable path triggers ORA-06503 at runtime\nCREATE OR REPLACE FUNCTION bad_bonus (p_sal IN NUMBER) RETURN NUMBER IS\nBEGIN\n  IF p_sal > 10000 THEN\n    RETURN p_sal * 0.15;\n  END IF;\n  -- Forgot ELSE RETURN!\nEND;\n/\nSELECT bad_bonus(5000) FROM DUAL;",
          "output": "ORA-06503: PL/SQL: Function returned without value"
        }
      ],
      "2": [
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
      ],
      "4": [
        {
          "sql": "-- Standard: DETERMINISTIC enables Function-Based Indexes; RESULT_CACHE caches outputs in SGA\nCREATE OR REPLACE FUNCTION calc_net_pay (p_gross IN NUMBER)\n  RETURN NUMBER DETERMINISTIC RESULT_CACHE\nIS\nBEGIN\n  RETURN p_gross * 0.80;\nEND;\n/",
          "output": "Function created."
        }
      ]
    }
  },
  {
    "id": "plsql_packages",
    "title": "10. Packages (Spec, Body & State)",
    "folder": "plsql_packages",
    "track": "PLSQL",
    "content": "# Packages (Spec, Body & State) - Notes\n\n## 1. Package Specification vs. Package Body\n- **What is a Package?**: A named schema container grouping logically related types, variables, constants, cursors, exceptions, procedures, and functions together.\n- **Two Separate Database Objects**:\n  1. **Package Specification (Spec)**: Declares the **public interface** (header signatures, public variables, public cursors, exceptions). Compiled **first**:\n     ```sql\n     CREATE OR REPLACE PACKAGE emp_pkg IS\n       c_min_sal CONSTANT NUMBER := 3000;\n       PROCEDURE raise_pay (p_emp_id NUMBER, p_amt NUMBER);\n     END emp_pkg;\n     /\n     ```\n  2. **Package Body**: Implements every subprogram declared in the Spec, and can contain **private** variables/helper procedures invisible outside the package:\n     ```sql\n     CREATE OR REPLACE PACKAGE BODY emp_pkg IS\n       v_private_counter NUMBER := 0; -- Private variable\n       PROCEDURE raise_pay (p_emp_id NUMBER, p_amt NUMBER) IS\n       BEGIN\n         UPDATE employees SET salary = salary + p_amt WHERE employee_id = p_emp_id;\n       END;\n     END emp_pkg;\n     /\n     ```\n- **Compilation & Dependency Rule (Major Advantage)**:\n  - Modifying and recompiling **only the Package Body** does **NOT invalidate** any external procedures, functions, or triggers that call the package!\n  - Modifying the **Package Spec** invalidates both its Body and all dependent external callers.\n\n## 2. Bodiless Packages & Global Constants\n- **Definition**: A Package Specification that contains only public constants, scalar variables, custom types, or exceptions (with **zero** procedures, functions, or cursors).\n- **No Body Needed**: A bodiless package requires **no `CREATE PACKAGE BODY`** statement at all.\n- **Use Case**: Centralizing application-wide constants (`global_const_pkg.c_tax_rate`), shared error codes, or `PRAGMA EXCEPTION_INIT` exceptions across all modules.\n\n## 3. Package Session State, Initialization & ORA-04068\n- **Session Persistence Rule**:\n  - Public and private variables declared at the package level persist in user session memory (UGA/PGA) for the **entire lifetime of the session** (until disconnect).\n  - Each connected session gets its own **isolated copy** of package variables; `COMMIT` or `ROLLBACK` does **not** reset package variables!\n  - Adding `PRAGMA SERIALLY_REUSABLE;` resets package state after each server call/block instead of persisting across the session.\n- **One-Time Initialization Block**:\n  - Adding a `BEGIN ... END pkg_name;` block at the very bottom of the Package Body runs automatically **once per session** the very first time any item in the package is referenced (ideal for loading lookup tables into package collections).\n- **The `ORA-04068` Recompilation Trap**:\n  - If an active session already holds state in a stateful package and another DBA/developer recompiles that package, the session's next call fails with:\n    `ORA-04068: existing state of packages has been discarded` (forcing state reset on the next call).\n\n## 4. Subprogram Overloading Rules & Ambiguity Traps\n- **Definition**: Declaring two or more procedures or functions with the **exact same name** inside the same package (or local block), differing in parameter count, order, or datatype **family**.\n- **3 Classic Overloading Traps**:\n  1. **Return Type Only Trap**: Two functions with the same name and identical parameters differing **only** in their `RETURN` datatype fail compilation (`PLS-00305` / ambiguous call).\n  2. **Parameter Name or Mode Only Trap**: Differing only by parameter names (`p_a` vs `p_b`) or modes (`IN` vs `OUT`) is illegal!\n  3. **Same Datatype Family Trap (`PLS-00307`)**: Overloading with types from the **same family** (`NUMBER` vs `INTEGER` vs `PLS_INTEGER`, or `CHAR` vs `VARCHAR2`) compiles cleanly in the Spec—but fails at runtime call with:\n     `PLS-00307: too many declarations of '...' match this call`!\n\n## 5. Forward Declarations & Mutually Recursive Private Procedures\n- **Single-Pass Compiler Rule**: PL/SQL compiles top-to-bottom. A private procedure `proc_a` inside a Package Body **cannot call** private procedure `proc_b` if `proc_b` is physically written below `proc_a` (`PLS-00313: 'PROC_B' not declared in this scope`).\n- **Forward Declaration Fix**:\n  - Write the signature header `PROCEDURE proc_b (p_x NUMBER);` near the top of the Package Body before `proc_a`, then write the full body of `proc_b` later below. Essential for mutual recursion (`proc_a` calls `proc_b` and `proc_b` calls `proc_a`).\n",
    "examples": {
      "1": [
        {
          "sql": "-- Standard: Spec exposes public procedure; Body implements logic and hides private variables\nCREATE OR REPLACE PACKAGE counter_pkg IS\n  PROCEDURE increment_and_show;\nEND counter_pkg;\n/\nCREATE OR REPLACE PACKAGE BODY counter_pkg IS\n  v_calls NUMBER := 0; -- Private state\n  PROCEDURE increment_and_show IS\n  BEGIN\n    v_calls := v_calls + 1;\n    DBMS_OUTPUT.PUT_LINE('Call count: ' || v_calls);\n  END;\nEND counter_pkg;\n/",
          "output": "Package created.\nPackage body created."
        }
      ],
      "2": [
        {
          "sql": "-- Standard: Bodiless package holding global constants across modules\nCREATE OR REPLACE PACKAGE app_constants IS\n  c_gst_rate  CONSTANT NUMBER := 0.18;\n  c_max_retry CONSTANT PLS_INTEGER := 3;\nEND app_constants;\n/\nBEGIN\n  DBMS_OUTPUT.PUT_LINE('GST on 1000 = ' || (1000 * app_constants.c_gst_rate));\nEND;\n/",
          "output": "Package created.\n\nGST on 1000 = 180"
        }
      ],
      "3": [
        {
          "sql": "-- Standard: Package Body one-time initialization block executes once per session\nCREATE OR REPLACE PACKAGE cfg_pkg IS\n  g_tax NUMBER;\n  PROCEDURE show_tax;\nEND cfg_pkg;\n/\nCREATE OR REPLACE PACKAGE BODY cfg_pkg IS\n  PROCEDURE show_tax IS BEGIN DBMS_OUTPUT.PUT_LINE('Tax=' || g_tax); END;\nBEGIN\n  g_tax := 0.12;\n  DBMS_OUTPUT.PUT_LINE('Package initialized once for session!');\nEND cfg_pkg;\n/\nEXEC cfg_pkg.show_tax;\nEXEC cfg_pkg.show_tax;",
          "output": "Package initialized once for session!\nTax=.12\nTax=.12"
        }
      ],
      "4": [
        {
          "sql": "-- Valid Overloading: Parameters from distinct datatype families (NUMBER vs VARCHAR2)\nCREATE OR REPLACE PACKAGE lookup_pkg IS\n  PROCEDURE find_emp (p_id IN NUMBER);\n  PROCEDURE find_emp (p_email IN VARCHAR2);\nEND lookup_pkg;\n/",
          "output": "Package created."
        },
        {
          "sql": "-- Exam Trap: Overloading with NUMBER and PLS_INTEGER (same numeric family) raises PLS-00307 on call!\nCREATE OR REPLACE PACKAGE bad_overload IS\n  PROCEDURE test (p_x IN NUMBER);\n  PROCEDURE test (p_x IN PLS_INTEGER);\nEND bad_overload;\n/\nCREATE OR REPLACE PACKAGE BODY bad_overload IS\n  PROCEDURE test (p_x IN NUMBER) IS BEGIN NULL; END;\n  PROCEDURE test (p_x IN PLS_INTEGER) IS BEGIN NULL; END;\nEND bad_overload;\n/\nEXEC bad_overload.test(10);",
          "output": "PLS-00307: too many declarations of 'TEST' match this call"
        }
      ],
      "5": [
        {
          "sql": "-- Standard: Forward declaration lets private proc_a call proc_b written below it\nCREATE OR REPLACE PACKAGE BODY mutual_pkg IS\n  PROCEDURE proc_b (p_n NUMBER); -- Forward declaration!\n\n  PROCEDURE proc_a (p_n NUMBER) IS\n  BEGIN\n    IF p_n > 0 THEN proc_b(p_n - 1); END IF;\n  END;\n\n  PROCEDURE proc_b (p_n NUMBER) IS\n  BEGIN\n    DBMS_OUTPUT.PUT_LINE('Reached B: ' || p_n);\n  END;\nEND mutual_pkg;\n/",
          "output": "Package body created."
        }
      ]
    }
  },
  {
    "id": "plsql_triggers",
    "title": "11. Database Triggers & Mutating Tables",
    "folder": "plsql_triggers",
    "track": "PLSQL",
    "content": "# Database Triggers & Mutating Tables - Notes\n\n## 1. DML Trigger Anatomy & Execution Sequence\n- **Syntax**:\n  ```sql\n  CREATE OR REPLACE TRIGGER trg_emp_sal_guard\n  BEFORE INSERT OR UPDATE OF salary ON employees\n  FOR EACH ROW\n  WHEN (NEW.salary > 50000) -- Notice: NO ':' colon inside WHEN clause!\n  BEGIN\n    DBMS_OUTPUT.PUT_LINE('High salary audit triggered');\n  END;\n  /\n  ```\n- **Statement-Level vs. Row-Level**:\n  - **Statement-Level** *(Default — omit `FOR EACH ROW`)*: Fires **exactly once** per DML statement (even if the `UPDATE` matches 0 rows or 1,000 rows!).\n  - **Row-Level** *(`FOR EACH ROW`)*: Fires once for **each affected row** (0 times if 0 rows match).\n- **The `WHEN` Clause Colon Trap**:\n  - Inside the `WHEN (...)` header filter, reference `NEW` and `OLD` **without** a colon (`WHEN (NEW.salary > 50000)`). Using `:NEW` in `WHEN` raises `ORA-04076: invalid NEW or OLD specification`. Inside `BEGIN ... END;`, the colon (`:NEW.salary`) is **mandatory**!\n- **4-Stage Multi-Row Trigger Firing Sequence**:\n  1. `BEFORE STATEMENT` triggers fire once.\n  2. For each affected row:\n     - `BEFORE EACH ROW` triggers fire.\n     - The row DML operation runs & constraints check.\n     - `AFTER EACH ROW` triggers fire.\n  3. `AFTER STATEMENT` triggers fire once.\n\n## 2. Correlation Identifiers (:NEW vs. :OLD) & Traps\n- **Value Matrix Across DML Events**:\n  | DML Event | `:OLD` Value | `:NEW` Value |\n  | :--- | :--- | :--- |\n  | **`INSERT`** | All columns are **`NULL`** | Proposed values being inserted |\n  | **`UPDATE`** | Existing row values before change | Proposed new values after change |\n  | **`DELETE`** | Existing row values being deleted | All columns are **`NULL`** |\n- **Two Classic Traps**:\n  1. **Statement-Level `:NEW`/`:OLD` Trap**: Referencing `:NEW` or `:OLD` without `FOR EACH ROW` fails compilation with:\n     `ORA-04082: NEW or OLD references not allowed in table level triggers`.\n  2. **Modifying `:NEW` in `AFTER` Triggers (`ORA-04084`)**: Assigning/modifying `:NEW.col := ...;` (e.g., auto-generating `created_at := SYSDATE` or `UPPER(:NEW.email)`) is **only legal in `BEFORE EACH ROW`** triggers! Attempting to modify `:NEW` in an `AFTER EACH ROW` trigger raises:\n     `ORA-04084: cannot change NEW values for this trigger type`.\n\n## 3. Conditional Predicates (INSERTING, UPDATING, DELETING)\n- Combined multi-event triggers inspect which DML fired the trigger using boolean predicates:\n  ```sql\n  IF INSERTING THEN\n    ...\n  ELSIF UPDATING('SALARY') THEN -- Optional column name in single quotes (uppercase!)\n    ...\n  ELSIF DELETING THEN\n    ...\n  END IF;\n  ```\n- **Caveat**: Inside `UPDATING('col_name')`, the column name check is case-insensitive (`UPDATING('salary')` and `UPDATING('SALARY')` both work).\n\n## 4. Transaction Control Prohibition (ORA-04092) & PRAGMA AUTONOMOUS_TRANSACTION\n- **Strict TCL Prohibition**: Triggers execute as part of the caller's atomic transaction; executing `COMMIT`, `ROLLBACK`, or `SAVEPOINT` inside a trigger is **strictly forbidden** and raises:\n  `ORA-04092: cannot COMMIT in a trigger` (or `cannot ROLLBACK in a trigger`).\n- **`PRAGMA AUTONOMOUS_TRANSACTION` (Audit Logging Exception)**:\n  - Adding `PRAGMA AUTONOMOUS_TRANSACTION;` in the `DECLARE` section of a trigger (or helper procedure) suspends the parent transaction and opens a **completely independent nested transaction**.\n  - **Use Case**: Writing security/error audit logs that persist permanently even if the caller's main DML fails and rolls back!\n  - **Mandatory Commit Rule**: An autonomous transaction **must** explicitly execute `COMMIT;` or `ROLLBACK;` before returning—forgetting raises `ORA-06519: active autonomous transaction detected and rolled back`.\n\n## 5. The Mutating Table Trap (ORA-04091) & Compound Triggers\n- **What is a Mutating Table?**: The table currently being modified by an active `INSERT`, `UPDATE`, or `DELETE` (or affected by `ON DELETE CASCADE`).\n- **The Error (`ORA-04091`)**:\n  - A **row-level (`FOR EACH ROW`) trigger** **cannot query (`SELECT`) or modify (DML)** the same table that is currently mutating!\n  - Doing so immediately raises: **`ORA-04091: table ... is mutating, trigger/function may not see it`** because mid-statement rows are inconsistent.\n  - **Famous Single-Row `INSERT` Exception**: Single-row `INSERT INTO emp VALUES (...)` does **not** raise `ORA-04091` when querying `emp`, whereas `INSERT INTO emp SELECT ...`, `UPDATE`, and `DELETE` always mutate!\n- **The Modern Oracle Fix: Compound Triggers** *(Oracle 11g+)*:\n  - One trigger combines statement-level and row-level timing points sharing local state (`t_ids`), completely eliminating `ORA-04091`:\n    ```sql\n    CREATE OR REPLACE TRIGGER trg_emp_compound\n    FOR UPDATE OF salary ON employees COMPOUND TRIGGER\n      TYPE t_dept_set IS TABLE OF NUMBER INDEX BY PLS_INTEGER;\n      g_depts t_dept_set;\n      AFTER EACH ROW IS BEGIN\n        g_depts(:NEW.department_id) := 1; -- Collect affected keys safely\n      END AFTER EACH ROW;\n      AFTER STATEMENT IS BEGIN\n        -- Querying employees here is 100% legal (table is no longer mutating!)\n        NULL;\n      END AFTER STATEMENT;\n    END trg_emp_compound;\n    ```\n\n## 6. INSTEAD OF Triggers & DDL/System Triggers\n- **`INSTEAD OF` Triggers (Strictly for Views)**:\n  - Placed exclusively on **Views** (making complex non-updatable multi-table join/aggregate views support `INSERT`/`UPDATE`/`DELETE`).\n  - Fires *instead of* the DML statement; PL/SQL runs custom DML on the underlying base tables.\n  - **Two Traps**: (1) `INSTEAD OF` triggers are **implicitly row-level** (`FOR EACH ROW` optional/assumed); (2) Standard `BEFORE`/`AFTER` triggers **cannot** be created on views (`ORA-25001: cannot create this trigger type on views`).\n- **DDL & Database Event Triggers**: Created `ON SCHEMA` or `ON DATABASE` for events like `BEFORE DROP`, `AFTER CREATE`, `AFTER LOGON`, or `AFTER SERVERERROR`.\n",
    "examples": {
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
    }
  },
  {
    "id": "plsql_dynamic_sql",
    "title": "12. Dynamic SQL & Dependencies",
    "folder": "plsql_dynamic_sql",
    "track": "PLSQL",
    "content": "# Dynamic SQL & Object Dependencies - Notes\n\n## 1. Why Static PL/SQL Fails & EXECUTE IMMEDIATE Syntax\n- **When Static PL/SQL Cannot Compile**:\n  1. Executing **DDL** (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`) or **DCL** (`GRANT`, `REVOKE`) inside PL/SQL.\n  2. Supplying table names, column names, or `WHERE` clauses dynamically at runtime.\n- **Native Dynamic SQL (`EXECUTE IMMEDIATE`) Syntax**:\n  ```sql\n  EXECUTE IMMEDIATE dynamic_sql_string\n    [INTO {variable1 [, variable2]... | record}]\n    [USING [IN | OUT | IN OUT] bind_arg1 [, bind_arg2]...];\n  ```\n- **The Trailing Semicolon Trap**:\n  - Never include a trailing `;` at the end of a dynamic SQL statement string (e.g., `'TRUNCATE TABLE temp_log;'` raises `ORA-00911: invalid character`).\n  - **Exception**: Dynamic **PL/SQL blocks** (`'BEGIN my_proc(:1); END;'`) **must** end with `;` inside the string!\n\n## 2. Dynamic Queries (INTO), Bind Variables (USING) & SQL Injection\n- **Using `INTO` & `USING` Safely**:\n  ```sql\n  EXECUTE IMMEDIATE 'SELECT salary FROM employees WHERE employee_id = :id'\n    INTO v_sal\n    USING v_emp_id;\n  ```\n- **Why Bind Variables (`:placeholder` + `USING`) Matter**:\n  1. **Blocks SQL Injection**: Prevents user strings like `'1 OR 1=1'` from altering query structure.\n  2. **Performance (Soft Parses)**: Reuses the same shared SQL cursor in Oracle's Library Cache instead of hard-parsing every literal value.\n- **Positional vs. Name-Based Placeholder Matching Trap**:\n  - In a **dynamic SQL statement**, placeholders (`:a`, `:a`) are matched **strictly by position**—repeating `:a` twice requires passing **two** arguments in `USING`!\n  - In a **dynamic PL/SQL block** (`BEGIN ... END;`), duplicate placeholder names match **by name** (pass once in `USING`).\n- **Multi-Row Dynamic Queries**: Use `EXECUTE IMMEDIATE ... BULK COLLECT INTO coll;` or `OPEN sys_refcursor FOR v_sql USING ...;`.\n\n## 3. The Identifier Binding Trap (Table & Column Names)\n- **Strict Bind Restriction**: Bind placeholders (`:1`, `:tbl`) can **only** substitute **literal data values** (like numbers, dates, strings in `WHERE` or `VALUES`)—never schema object names, table names, column names, or SQL keywords!\n- **Trap Example**:\n  ```sql\n  EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM :tbl_name' INTO v_cnt USING 'EMPLOYEES';\n  ```\n  Raises: **`ORA-00903: invalid table name`** (Oracle treats `:tbl_name` literally, not as table identifier).\n- **Safe Pattern**: Concatenate the table name string AND validate it against injection using `DBMS_ASSERT.SIMPLE_SQL_NAME(p_table_name)` (or `SQL_OBJECT_NAME`):\n  `EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || DBMS_ASSERT.SIMPLE_SQL_NAME(p_tbl) INTO v_cnt;`\n\n## 4. Object Dependencies & Compilation Invalidation\n- **Direct vs. Indirect Dependencies**:\n  - **Direct Dependency**: Procedure `P1` queries table `EMPLOYEES` (`P1` directly depends on `EMPLOYEES`).\n  - **Indirect Dependency**: Procedure `P2` calls `P1` (`P2` indirectly depends on `EMPLOYEES` via `P1`).\n  - Inspected via `USER_DEPENDENCIES` (`NAME`, `TYPE`, `REFERENCED_NAME`, `REFERENCED_TYPE`).\n- **Invalidation Rules**:\n  - Dropping or altering an underlying table column or a **Package Specification** automatically sets dependent procedures/views/triggers to **`INVALID`** status in `USER_OBJECTS`.\n  - **Package Immunity**: Recompiling only a **Package Body** does **not** invalidate external dependents (since the public Spec signature did not change).\n- **Automatic Runtime Recompilation**: When an `INVALID` procedure is next called, Oracle automatically tries to recompile it; if successful, it becomes `VALID` and runs seamlessly; if broken (e.g., referenced column was dropped), the call fails with `ORA-04063` / `ORA-06575`.\n",
    "examples": {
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
    }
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