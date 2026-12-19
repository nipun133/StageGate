# OIC Orchestration Actions - Notes

## 1. Quick Master Matrix (All 17 Actions at a Glance)
| Category | Actions | Core Purpose |
| :--- | :--- | :--- |
| **Data & Transformation** | **`Assign`**, **`Data Stitch`**, **`Map`**, **`JavaScript`** | Create/update simple or complex variables, transform XML/JSON via XSLT, run custom JS helper functions |
| **Flow Control & Faults** | **`Switch`**, **`For Each`**, **`While`**, **`Scope`**, **`Throw New Fault`** | Branching, loops, localized fault handling, raising custom business faults |
| **Calls & Integrations** | **`Invoke`**, **`Integration`**, **`Process`**, **`B2B`** | Call external apps, local OIC integrations, human approval workflows, EDI/B2B partner docs |
| **Files & Observability** | **`Stage File`**, **`Logger`**, **`Notification`**, **`Note`** | Temporary disk file ops (read/write/segment/zip/PGP), runtime logs, emails, design-time comments |

![OIC 17 Orchestration Actions Grouped by Category](/images/oic/oic_actions_cheatsheet.svg)

## 2. Data & Transformation Actions (`Assign`, `Data Stitch`, `Map`, `JavaScript`)
- **`Assign`**:
  - Creates or updates **simple scalar variables** (strings, numbers, booleans, dates — e.g., `counter`, `status`, `errorMsg`, `loopFlag`) using XPath expressions.
  - **LIMITATION (High-Yield MCQ!)**: **`Assign` CANNOT manipulate complex XML elements or repeating arrays/lists** (e.g., appending line items to an invoice array)! For complex structures, use **`Data Stitch`**.
- **`Data Stitch`**:
  - Modifies **complex XML/JSON schema variables, global variables, and repeating arrays** directly inside the orchestration without building a full `Map`!
  - **3 Operations**:
    1. **`Assign`** — replaces the target node/value completely.
    2. **`Append`** — adds a new item to the end of a **repeating element/array** (classic use case: aggregating items inside a `For Each` loop!).
    3. **`Remove`** — deletes a node/element from the complex variable.
  - *Assign vs. Data Stitch*: Simple scalar (`count = count + 1`) → **`Assign`**. Complex object / append to array (`orders.item[]`) → **`Data Stitch`**.
- **`Map`**:
  - Visual drag-and-drop **XSLT 2.0** transformation engine between source schema(s) and target schema.
  - Supports **functions** (`concat`, `substring`, `sum`, `count`, `number`, `upper-case`, **`dvm:lookupValue`**), **flow control** (`for-each`, `xsl:if`, `xsl:choose/when/otherwise`), **Auto-Map**, and **Test** tab with sample XML!
  - *Note*: Each `Invoke` / `Return` automatically gets a `Map` action, and you can also drop standalone `Map` actions inside flows.
- **`JavaScript`**:
  - Calls reusable custom **`.js` library functions** (uploaded under **Design → Libraries**) for complex string parsing, regex, date math, HMAC/encoding, or calculations awkward in XPath!
  - **Strict Exam Restrictions**:
    - Runs in a **sandboxed, stateless engine** (no DOM, no `window`, no Node.js `require`/`fs`).
    - **NO external network/HTTP/DB calls** allowed!
    - Input/output parameters are **simple primitive types** (string/number/boolean) + short **execution timeout** (few seconds max — not for heavy batch loops!).

## 3. Flow Control & Error Handling (`Switch`, `For Each`, `While`, `Scope`, `Throw New Fault`)
- **`Switch`**:
  - Conditional **IF / ELSE-IF / OTHERWISE** branching using XPath boolean expressions (e.g., `$orderAmount > 10000`).
  - Evaluates routes **top-to-bottom** and takes the **FIRST matching branch**; `Otherwise` is the default fallback.
  - *Trap*: Only available in **Orchestration** styles (`App Driven` / `Scheduled`) — **NOT** in `Basic Routing`!
- **`For Each`**:
  - Iterates through a **repeating XML/JSON element (array)** — e.g., every `<InvoiceLine>` or every file returned by `List Files`.
  - **Sequential vs. Parallel Processing (Classic Exam Trap!)**:
    - **Sequential** *(default)*: Processes one item at a time in order; **safe** to update shared variables (`counter`, `Data Stitch` accumulator).
    - **Parallel**: Processes multiple items **simultaneously** for speed — **NOT safe** to mutate shared global/counter variables *(causes race conditions!)* and **does NOT guarantee output order**!
  - Always defines a **Current Element** variable scoped inside the loop body.
- **`While`**:
  - Condition-driven loop that checks the XPath boolean expression **BEFORE each iteration** (entry-controlled loop — executes **0 times** if initially false!).
  - Classic use case: **REST API pagination** (`while $hasMore = 'true'`).
  - **Infinite Loop Trap**: You **MUST update the loop condition variable** inside the loop body (e.g., via `Assign`), otherwise OIC runs until platform iteration/timeout limits terminate the instance!
- **`Scope`**:
  - Logical grouping container (like a **`try { ... } catch { ... }`** block in Java/PL/SQL) used to organize actions and attach **localized Fault Handling**.
  - **Inside a Scope**:
    - **Scope-level Fault Handler**: Catches a **Specific Fault** (e.g., `APIInvocationError` on just one target call) OR a **Default Handler** (catch-all) — allowing recovery, retries, or fallback without crashing the whole integration!
    - If a Scope has **no matching Fault Handler**, the fault bubbles up to the parent Scope or **Global Fault Handler**.
    - **Variables** defined inside a Scope are visible inside that Scope.
  - *(Exam Tip: Wrap individual `Invoke` calls inside a `Scope` when calling flaky external APIs so you can log/email/continue gracefully!)*
- **`Throw New Fault`**:
  - Explicitly raises a **custom business or validation fault** (e.g., `"Invalid Supplier Status"` or `"Amount cannot be negative"`).
  - Requires: **Code** *(fault identifier)*, **Reason** *(human-readable message)*, and **Details** *(optional extra XML/text context)*.
  - Immediately stops normal execution inside the current branch/scope and jumps straight to the nearest **Fault Handler** (`Scope` or `Global`)!

## 4. Calling & Connectivity Actions (`Invoke`, `Integration`, `Process`, `B2B`)
- **`Invoke`**:
  - Calls an **external system** through a configured **Adapter Connection** (REST, SOAP, ERP Cloud, FTP, DB, ATP, Salesforce, etc.).
  - Automatically pairs with a Request `Map` (and Response variable/schema if request-response).
- **`Integration` (Local Integration Invoke)**:
  - Calls another **Active** integration **inside the SAME OIC instance** directly **in-memory** (no external HTTP round-trip, zero network latency, no separate REST connection needed!).
  - **Use Case**: Modularization / **reusable child integrations** (e.g., a shared `ErrorNotificationFlow` or `TokenHelperFlow` called by 10 parent integrations!).
  - *Constraint*: Target must be an **App Driven Orchestration** (co-located on the same OIC instance) and **must be Active**; calling itself recursively is restricted!
- **`Process`**:
  - Invokes or interacts with an **OIC Process Automation (PCS)** human workflow application (e.g., Manager Expense Approval, Invoice Exception Review).
  - Great for **long-running asynchronous human tasks** bridging API integrations with UI approvals.
- **`B2B`**:
  - Translates, parses, and validates **EDI / B2B trading-partner documents** (such as **ANSI X12**, **EDIFACT**, e.g., `850 Purchase Order`, `810 Invoice`, `856 ASN`) between EDI format and XML/JSON for back-end ERP integration.
  - Supports **inbound (receive & validate)** and **outbound (generate & send)** B2B document flows linked to **Trading Partners & Agreements**.

## 5. Files & Observability Actions (`Stage File`, `Logger`, `Notification`, `Note`)
- **`Stage File`**:
  - Reads, writes, compresses, encrypts, and transforms files using **OIC's temporary local virtual staging filesystem** — critical for handling **large files (up to ~1 GB)** without blowing up integration RAM!
  - **7 Operations (High-Yield MCQ!)**:
    | Operation | Purpose & Key Limit |
    | :--- | :--- |
    | **`Read Entire File`** | Loads whole structured file into memory (**`≤ 10 MB` limit!**) |
    | **`Read File in Segments`** | **Streams HUGE files (up to `1 GB`) in configurable row chunks** (default e.g., **`200` records per segment**) inside an implicit loop — **NO Out-Of-Memory error!** |
    | **`Write File`** | Creates/appends a file on local staging disk (CSV/XML/JSON/Opaque) |
    | **`List Files`** | Lists files inside a local stage directory |
    | **`Zip Files`** | Bundles staged files into a `.zip` archive *(essential for preparing **FBDI `.zip`** packages!)* |
    | **`Unzip File`** | Extracts a `.zip` archive onto local staging disk |
    | **`Encrypt / Decrypt File`** | Applies **PGP** encryption or decryption using uploaded PGP keys |
  - **Lifetime Trap**: Files written to `Stage File` exist **ONLY for the duration of that single integration instance run** — they are automatically deleted when the instance finishes! (For persistent storage, write to FTP/SFTP/Object Storage.)
- **`Logger`**:
  - Writes custom trace/diagnostic text messages (including XPath variable values) into the **Activity Stream** inside OIC Observability.
  - **Log Levels**: Can be set to **`Always`** (logs even in Production mode) or **`Debug`** (logs only when Tracing Level = Debug!).
- **`Notification`**:
  - Sends **emails** (To, CC, From, Subject, Body with HTML/parameters, and **file attachments**!) directly from inside the integration (e.g., fault alerts, batch summary reports).
  - *Best Practice / Trap*: OIC restricts `From` address to approved/configured sender domains and limits **attachment sizes** & daily email volume (not meant for marketing blasts!).
- **`Note`**:
  - A **pure design-time sticky note / comment** pinned on the integration canvas to document logic for other developers.
  - **Zero runtime effect** — does NOT write to logs, does NOT slow down execution, ignored during runtime!
