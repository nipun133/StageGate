# OIC Overview, Integration Styles & Lookups - Notes

## 1. Oracle Integration Cloud (OIC) Overview
- **What Is OIC?**: Secure, complete, lightweight integration solution connecting **Cloud and On-Premises** applications.
- **Native Connectivity**: Oracle SaaS (**Oracle Fusion Applications**, Sales Cloud, RightNow, Eloqua, Taleo, BigMachines, Responsys), **third-party** (Salesforce), and **on-premises** (Oracle Apps, SAP, legacy).
- **2 Primary Scenarios**: **`SaaS to SaaS`** and **`SaaS to On-Premises`**.

## 2. All 6 Integration Styles in OIC (High-Yield MCQ)
| Style | Key Slide Facts & Traps | Example |
| :--- | :--- | :--- |
| **1. App Driven Orchestration** | Multi-step flow triggered by App/API; **business-object or event-based**; **sync, async, or fire-and-forget**; Trigger-type connection; **unique WSDL generated upon activation** | Exposing REST/SOAP endpoint; polling local files via File adapter |
| **2. Scheduled Orchestration** | Multi-step flow triggered by a **Schedule** (define frequency) for **batch/bulk or file processing**; **unique integration URL generated upon activation** | Pick/import journal file from FTP every 4 hrs; nightly HCM employee sync |
| **3. File Transfer** | Securely move files across a network; file either **created using `Stage File` utility** or **picked from any file location** | Moving payment files from MFT server to banks' servers |
| **4. Basic Routing** | Basic app-to-app routing with data mapping (empty trigger + invoke); **single routing expression** (request/response enrichments); **CANNOT create multiple routing expressions!** | Simple 1-to-1 pass-through mapping |
| **5. Publish to OIC** | Publishes messages from apps to OIC Pub/Sub channel; uses **Trigger adapter** + **OIC Messaging** *(no Invoke needed!)*; **publishers & subscribers activate/deactivate independently** | Publishing a `NewCustomer` event |
| **6. Subscribe to OIC** | Consumes messages from OIC Pub/Sub channel; uses **Invoke adapter**; **MUST have already created a Publisher** first *(1 Publisher → many Subscribers fan-out)* | Sending published customer to CRM/Billing |

![OIC 6 Integration Styles Matrix and Pub-Sub Fan-Out Pattern](/images/oic/oic_integration_styles.svg)

## 3. Integration Development & Management Workflow (Exact 5 Steps)
1. **Define Connections** — create, test (`100%` Configured), and save reusable connections.
2. **Build Integration Flow Logic** — configure trigger connection + one or more invoke connections.
3. **Map Data** — use the **OIC Data Mapper** to define payload for each invoked connection.
4. **Activate Integration** — define **Business Identifiers / Tracking** (**1 primary mandatory, max 3 total**) and pick **Tracing Level** *(avoid leaving `Debug` on permanently in Production!)*.
5. **Monitor Integrations** — track payload fields in messages at runtime & **Manage Errors**.
- **Lifecycle Trap**: **Deactivate** before editing an active integration (or create a New Version); `Identifier` is **immutable** once created.

## 4. Lookups in OIC
- **Purpose**: Associates values across applications/vocabularies for the same field (e.g., **country codes, city codes, currency codes**).
- **Navigation Path**: **`Home -> Integrations -> Lookups`**.
- **Key Exam Facts**:
  - **Bulk Export/Import**: Uses **`.csv`** files.
  - **Live Runtime Update**: Editing values in a Lookup takes effect **immediately** — **no deactivate/reactivate** required!
  - **Mapper Function (5 exact args)**: `dvm:lookupValue(dvmLocation, srcColumn, srcValue, targetColumn, defaultValue)`
  - **Case-sensitive trap**: `"usa"` ≠ `"USA"` → returns `defaultValue` unless normalized (`upper-case()`).
  - **Use for small static code maps only** — not millions of transactional rows.
