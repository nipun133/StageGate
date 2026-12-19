# OIC Overview, Integration Styles & Lookups - Notes

## 1. Oracle Integration Cloud (OIC) Overview
- **What Is OIC?**: Oracle's cloud-native **iPaaS (Integration Platform as a Service)** that connects SaaS apps (Fusion ERP/HCM/SCM/CX, Salesforce, Workday), PaaS services, and on-premises systems with pre-built adapters, low-code orchestration, monitoring, and built-in security.
- **Core Pillars / Capabilities**:
  - **Application Integration**: Connect apps, transform payloads, orchestrate workflows via **Connections, Integrations, Lookups, Libraries, Packages, Agents**.
  - **Process Automation (PCS)**: Human-centric approval workflows, forms, and long-running tasks.
  - **Visual Builder (VB)**: Low-code web & mobile app UI builder.
  - **B2B for OIC**: EDI (X12, EDIFACT) trading partner management & translation.
  - **Integration Insight**: Real-time business milestone dashboards & KPIs.
  - **File Server**: Built-in managed **SFTP** server bundled with OIC (great for staging/partner drops!).
- **OIC Gen 2 vs. Gen 3 (Exam Awareness)**:
  - **Gen 2**: Classic standalone styles (`App Driven`, `Scheduled`, `File Transfer`, `Basic Routing`, `Publish`, `Subscribe`).
  - **Gen 3**: Introduces **Projects** (unified deployment/RBAC containers), **Application** + **Schedule** styles (consolidating legacy styles like Basic Routing / File Transfer into richer flows), and **Events** replacing standalone Pub/Sub integrations!

## 2. All 6 Integration Styles in OIC (High-Yield MCQ!)
| Style | Trigger Type | Best For / Behavior | Can Have Multiple Actions / Mapping? |
| :--- | :--- | :--- | :--- |
| **1. App Driven Orchestration** | **External Event / API** (REST, SOAP, ERP Business Event, DB Polling) | Real-time **sync or async** end-to-end process with conditional branching, loops, fault handling, multiple target calls | **Yes** *(full orchestration)* |
| **2. Scheduled Orchestration** | **Built-in Schedule** *(Simple frequency, iCal cron, or manual Submit Now)* | Batch/periodic jobs (e.g., hourly file pull, nightly DB sync, FBDI import) — **no external request payload** | **Yes** *(full orchestration)* |
| **3. File Transfer** | **Schedule or API** *(Gen 2 style)* | High-volume scheduled **file move** between source & target servers (FTP/SFTP/Object Storage) with optional **PGP encrypt/decrypt, zip/unzip, minimal transform** | Limited *(focused on file transfer)* |
| **4. Basic Routing** | **External Request** | Ultra-simple **point-to-point pass-through** (1 Trigger → Map → 1 Invoke); **NO** Switch, For Each, Scope, Assign, or multi-target orchestration! | **No** *(Map only!)* |
| **5. Publish to OIC** | **External App / Event** | **Publisher** in OIC's internal **Pub-Sub** messaging broker; validates/maps payload and publishes to an OIC channel — **NO external Invoke needed!** | Minimal *(Map/enrich only)* |
| **6. Subscribe to OIC** | **A `Publish to OIC` Integration** | **Subscriber** in OIC's **Pub-Sub** pattern; consumes messages published by a Publisher and pushes them to a target app (e.g., CRM, DB, Slack) | Yes *(routes to target)* |

- **Key Exam Traps Across Styles**:
  - **App Driven vs. Scheduled**: If the integration must expose a REST/SOAP URL or react immediately to an ERP Business Event → **App Driven**. If it runs *"every night at 2 AM"* or *"every 15 minutes"* → **Scheduled**.
  - **Basic Routing Trap**: Need an `IF`/`Switch` condition, a `Logger`, or two target calls? **Basic Routing CANNOT do it** — you must use **App Driven Orchestration**. *(Also: in OIC, you cannot directly convert Basic Routing into App Driven; you recreate/clone appropriately.)*
  - **Pub-Sub Fan-Out Rule**: **ONE** `Publish to OIC` integration can have **MANY** `Subscribe to OIC` integrations (loose coupling — e.g., 1 `NewCustomer` publisher feeds CRM, Billing, and Data Warehouse simultaneously!).
  - **Scheduled Runs & Overlapping**: If a Scheduled run is still executing when the next cron tick arrives, OIC **skips/queues** depending on schedule settings rather than corrupting state; you can also trigger a Scheduled integration **manually ("Submit Now")** or via OIC **REST API**.

![OIC 6 Integration Styles Matrix and Pub-Sub Fan-Out Pattern](/images/oic/oic_integration_styles.svg)

## 3. Integration Development & Management Workflow
- **End-to-End 8-Step Lifecycle**:
  1. **Create Connections**: Configure reusable source & target adapter connections (`Trigger` / `Invoke` / `Trigger and Invoke`) and click **`Test` → `Save`** (must reach **`Configured`** status!).
  2. **Create Integration**: Pick the **Style** (e.g., App Driven, Scheduled), enter Name, **Identifier** *(auto-generated uppercase, immutable!)*, **Version** (`01.00.0000`), and optional **Package** name.
  3. **Design Canvas Flow**: Drop Trigger connection, add Invoke connections, Orchestration Actions (`Switch`, `For Each`, `Stage File`, `Assign`, etc.), and configure **`Map`** XSLT transformations.
  4. **Define Tracking (Business Identifiers)**: **MANDATORY before Activation!** Select **1 primary** *(required)* and up to **2 secondary** (**max 3 total** Business Identifiers) so runtime instances are searchable in Monitoring (e.g., `OrderID`, `InvoiceNumber`, `CustomerEmail`).
  5. **Activate Integration**: Choose **Tracing Level**:
     - *Production* (normal monitoring, minimal payload overhead)
     - *Audit* (wire/action audit trail)
     - *Debug* (full payloads logged — **temporary only, impacts performance!**)
     - *(Option: Include Payload / Enable Tracing).*
  6. **Test & Execute**: Test active endpoint via **OIC Test Console**, Postman, SoapUI, or **Submit Now** (for Scheduled).
  7. **Monitor & Recover**: Check **Observability → Integrations → Tracking / Instances / Errors**; inspect **Activity Stream**; **Resubmit** failed async/scheduled instances or **Abort** stuck runs.
  8. **Manage Lifecycle**: **Deactivate** (must deactivate before editing!), **Clone** (copy), **Create New Version** *(supports minor/major versions — only one version can be active per same endpoint!)*, **Export (`.iar`) / Import**, or **Delete**.
- **Classic State Machine Trap**:
  - `Draft` → `Configured` *(all connections, mappings, and **Tracking ID** complete!)* → `Active` *(live & listening)* → `Deactivated` *(required to edit or delete!)*.
  - **Cannot Edit Active Integration**: You must **Deactivate** it first (or create a **New Version** for zero-downtime replacement!).
  - **Locking**: Active integrations **lock** their used Connections and Lookups from deletion.

## 4. Lookups in OIC (Cross-Reference / DVM Tables)
- **What Is a Lookup?**: A reusable, tabular **key-value mapping table** stored inside OIC (equivalent to SOA **DVM — Domain Value Map**) used to translate code values between systems without hardcoding `IF/ELSE` logic inside maps!
  - *Example*: `CountryCode` Lookup maps `ERP ("USA")` ↔ `Salesforce ("US")` ↔ `LegacyDB ("840")`.
- **Operations & Management**:
  - Found under **Design → Lookups**.
  - Can be **created manually in UI** or **imported/exported as `.csv`** files (easy bulk editing in Excel!).
  - Columns represent **Domains / Applications** (e.g., `SourceSystem`, `TargetSystem`, `ERP_Code`, `CRM_Code`).
  - **Update Without Redeploying!**: Editing values inside an **active** Lookup **takes effect immediately at runtime** — you do **NOT** need to deactivate, remap, or reactivate the integration! *(Note: Adding/renaming **columns** affects integrations using them.)*
  - **Cannot Delete In-Use Lookup**: OIC blocks deletion if any integration references it.
- **Exact Mapper Function (`lookupValue`)**:
  ```xpath
  dvm:lookupValue(
    "tenant/resources/dvms/COUNTRY_MAP",
    "ERP_CODE",
    /ns:input/ns:country,
    "SFDC_CODE",
    "UNKNOWN"
  )
  ```
  - **5 Mandatory Arguments (Exact Order Trap!)**:
    1. **Lookup Name / DVM location**
    2. **Source Column Name** *(match column)*
    3. **Source Value** *(input XPath or literal)*
    4. **Target Column Name** *(output column)*
    5. **Default Value** *(returned if no match is found — prevents blank/failure!)*
- **Lookup Traps**:
  - **Case-sensitive matching** (`"usa"` ≠ `"USA"` unless normalized with `upper-case()` first).
  - **Static/small reference data only**: Lookups are meant for **small code mappings** (countries, statuses, currencies, BU codes) — **NOT** transactional tables with millions of rows (use a Database/ATP table instead!).
  - **Unique match**: Duplicate source keys return the **first match** unpredictably / cause validation errors.
