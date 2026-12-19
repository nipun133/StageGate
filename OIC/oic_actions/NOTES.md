# OIC Orchestration Actions - Notes

## 1. All 18 OIC Actions (Exact Slide Table + High-Yield Traps)
| Action | Slide Description | Key Exam Trap |
| :--- | :--- | :--- |
| **`Assign`** | Assigns values to variables using **Expression Builder**; usable throughout the integration | Scalar variables only — for complex XML/arrays use **`Data Stitch`** |
| **`Stage File`** | Performs ops on files downloaded by FTP Adapter: **read, write, zip, unzip, list** in OIC local stage | Temp per-run disk; `Read Entire` ≤ **`10 MB`** vs `Read in Segments` (up to `1 GB`) |
| **`Integration`** | Invokes another **active** integration from an orchestrated integration | Co-located in-memory call inside the same OIC instance |
| **`Invoke`** | Invokes another connection, integration, or functionality | Outbound adapter call to external system |
| **`Logger`** | Logs static or variable messages to the **Activity Stream** via Expression Builder | Set to **`Always`** to log in Production tracing mode |
| **`Notification`** | Sends an **email or notification** to single or multiple users | Supports HTML & attachments (restricted sender/volume limits) |
| **`B2B`** | Supports **EDI** document processing (incoming EDI → OIC XML; outgoing XML → **EDI X12**) | Linked to trading partners & agreements |
| **`JavaScript`** | Adds and invokes **JavaScript functions** in an integration | Sandboxed: **NO HTTP/DB calls**, no DOM/Node, short timeout |
| **`Process`** | Invokes a **process** (application workspace) from an orchestrated integration | Human approval / long-running workflow |
| **`Switch`** | Defines 1+ branches with routing expressions; **`Otherwise`** runs if none match | Evaluates top-to-bottom — takes the **FIRST** matching branch |
| **`For Each`** | Iterates over a **repeating element**; loop count = number of elements | **Parallel mode**: avoid mutating shared global variables! |
| **`Scope`** | Manages a group of child actions with its **own fault handlers**; vars visible inside scope | Like `try/catch` for localized error handling |
| **`While`** | Iterates over actions/invokes until condition is met (via Expression Builder) | Checked **before** each iteration (0 times if false); update loop var! |
| **`Note`** | Adds placeholder **sticky notes** to an integration | **Zero runtime impact** — design-time comment only |
| **`Wait`** | **Delays execution** for a specified time period (e.g., invoke at a certain time) | **NOT valid for immediate (synchronous) integrations!** |
| **`Throw New Fault`** | Creates & throws custom faults (define condition + integration point) | Jumps straight to nearest `Scope` or Global Fault Handler |
| **`Data Stitch`** | Incrementally builds message payload using **`assign`, `append`, and `remove`** | Use for **complex XML/JSON & repeating arrays** |
| **`Map`** | Defines data transfer/mapping between apps (auto-added for triggers, invokes, some actions) | Generates **XSLT 2.0**; supports `dvm:lookupValue(...)` |

![OIC 17 Orchestration Actions Grouped by Category](/images/oic/oic_actions_cheatsheet.svg)
