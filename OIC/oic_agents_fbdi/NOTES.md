# Connectivity Agents & Oracle FBDI - Notes

## 1. Connectivity Agents (Bridging Cloud ↔ On-Premises)
- **What Is a Connectivity Agent?**: A lightweight **Java application** installed on a host/VM inside your **on-premises data center** (or **private cloud subnet / VPC**) that lets **OIC Cloud** securely communicate with behind-the-firewall systems (on-prem Oracle DB, EBS, JDE, SAP, File/FTP server, private REST/SOAP) — **without opening ANY inbound firewall ports**!
- **Exact Behavior of a Connectivity Agent (Classic Exam Concept!)**:
  1. Uses a **polling / outbound-initiated architecture** — the agent initiates **OUTBOUND HTTPS connections on port `443`** to OIC Cloud *(zero inbound firewall rules required!)*.
  2. Polls its assigned **Agent Group queue** in OIC for waiting requests.
  3. Receives the request message, executes the local operation against the on-prem DB/App/File server over your LAN.
  4. Sends the response (or fault) back to OIC Cloud over the same secure outbound TLS/HTTPS channel.
  - **High Availability (HA) Rule**: You can install up to **2 Connectivity Agents** inside a **single Agent Group** (active-active / failover pair on separate VMs!). If Agent 1 goes down, Agent 2 seamlessly picks up work.
- **Agent Group & Mapping Adapter Connections**:
  - An **Agent Group** is a logical identifier created in OIC (`Design → Agents → Create`).
  - **Mapping Relationship**:
    - **One Adapter Connection** can be linked to **at most ONE Agent Group**.
    - **One Agent Group** can be shared by **MANY Adapter Connections** (e.g., an on-prem Oracle DB connection, an EBS connection, and an internal FTP connection can all reuse `FINANCE_ONPREM_GRP`!).
  - *Rule*: Do NOT attach an Agent Group to **public cloud / internet-reachable** targets (like Oracle ERP Cloud or Oracle ATP!) — it adds unnecessary hop/latency!
- **Deployment Topology**:
  - **Single-Agent Topology**: Dev/Test environments (1 VM running `connectivityagent.jar`).
  - **High-Availability (HA) Topology**: Production (**2 VMs** running agents registered to the **same Agent Group** — **no load balancer required** because both agents poll OIC!).
  - **Network / Proxy**: Supports corporate **HTTP/HTTPS forward proxy** (`proxy_HOST`, `proxy_PORT`, credentials in `InstallerProfile.cfg`).
  - **Firewall Rule (Exam Gold!)**: **Outbound `HTTPS 443` ONLY** to OIC Cloud URL — **NO inbound ports** opened into the corporate network!
- **End-to-End 7-Step Workflow for Using a Connectivity Agent**:
  1. In OIC Console → **Design → Agents → Create** → create an **Agent Group** (note its **Identifier**).
  2. **Download** the Connectivity Agent installer zip (`oic_connectivity_agent.zip`) to the on-prem Linux/Windows VM (ensure supported **JDK/Java** is installed!).
  3. Unzip and edit **`InstallerProfile.cfg`**: set **`oic_URL`**, **`agent_GROUP_IDENTIFIER`**, and OIC credentials / proxy settings (optional OAuth client creds in newer versions).
  4. Run **`java -jar connectivityagent.jar`** *(prompt/profile authenticates with OIC)*.
  5. Verify in OIC Console → **Agents** that status turns green (**`Available` / Active**) with `1` (or `2`) active agent count.
  6. Open your **Adapter Connection** (e.g., on-prem Oracle Database) → under **Agent Group**, select the created Agent Group → **`Test` → `Save`**.
  7. Use the Connection in an Integration as usual — OIC automatically routes traffic through the Agent Group!

![OIC Connectivity Agent Outbound 443 Topology and 2-Stage Oracle FBDI Pipeline](/images/oic/oic_agent_and_fbdi.svg)

## 2. Oracle FBDI & External Data Integration Services (EDIS)
- **What Is Oracle FBDI?**: **File-Based Data Import** — Oracle Fusion Cloud ERP's official, high-throughput **bulk data loading mechanism** for importing large volumes of transactional & master data (AP Invoices, GL Journals, Suppliers, Customers, Fixed Assets, Purchase Orders, Inventory) — scaling cleanly to **hundreds of thousands or millions of rows**!
- **What Is EDIS?**: **External Data Integration Services** (`ErpIntegrationService` SOAP / REST APIs) — the underlying Oracle Fusion web service layer that accepts uploaded `.zip` files in **UCM** and triggers the background ESS import jobs (used natively by OIC's **Oracle ERP Cloud Adapter → `Import Bulk Data`**!).
- **Key Features of Oracle FBDI**:
  - **Pre-built Excel Templates (`.xlsm`)**: Official Oracle templates downloaded from Oracle Help Center containing data validation hints, column specs, and a **VBA macro button ("Generate CSV File")**.
  - **Standardized `.zip` Bundle**: Contains one or more **CSV data files** (matching interface table layouts — e.g., `ApInvoicesInterface.csv`, `ApInvoiceLinesInterface.csv`) + *(for OIC automation)* a **`.properties` Manifest / job file** specifying target ESS job & params!
  - **UCM (Universal Content Management) Staging**: `.zip` files are uploaded to Fusion's secure content server (`fin$/payables$/import$`, etc.) before ESS reads them.
  - **Decoupled Asynchronous Processing**: Uses **ESS Jobs** + **Callback Events** so OIC never times out waiting for a 500k-row import!
  - **Auditability & Error Logs**: Generates `.log` / `.out` files & rejection tables pinpointing exact failing rows (invalid supplier, closed period, unbalanced journal!).
- **EXACT 2-Stage Load Architecture (Mandatory Stage Gate Exam Question!)**:
  | Stage | ESS Job Name | What Happens | Tables Written |
  | :--- | :--- | :--- | :--- |
  | **Stage 1: Load Interface** | **`Load Interface File for Import`** | Pulls `.zip` from **UCM**, unzips & parses **CSV** files, checks syntax/data-type format, stages raw rows | **Interface Tables** (e.g., `AP_INVOICES_INTERFACE`, `AP_INVOICE_LINES_INTERFACE`, `GL_INTERFACE`) |
  | **Stage 2: Load Product (Base)** | **Module-specific Import Job** *(e.g., `Import Payables Invoices`, `Import Journals`, `Import Suppliers`)* | Runs **business logic validations** (COA, open period, duplicate checks, tax/approval rules); moves valid rows into live production tables & flags invalid rows | **Product / Base Tables** (e.g., `AP_INVOICES_ALL`, `GL_JE_HEADERS`, `GL_JE_LINES`) + **Rejection / Error Tables** (e.g., `AP_INTERFACE_REJECTIONS`) |
- **Critical FBDI Exam Traps**:
  - **Stage 1 ≠ Stage 2**: If **`Load Interface File for Import`** succeeds, your data is **ONLY in the Interface Tables** — it is **NOT live in AP/GL base tables yet** until the **Stage 2 Import ESS Job** finishes cleanly!
  - **Rejections**: Syntax/column-mismatch errors fail in **Stage 1** (`Load Interface`); business-rule errors (closed accounting period, missing supplier site, unbalanced Dr/Cr) fail in **Stage 2** and populate **rejection tables / error logs**!
  - **Automating FBDI End-to-End via OIC ERP Cloud Adapter**:
    1. OIC reads source file (e.g., FTP `Download File` → `Stage File -> Read File in Segments` / transform to Oracle FBDI CSV layout).
    2. `Stage File -> Write File` (writes CSV + **`.properties` manifest**) → **`Stage File -> Zip Files`** into `.zip`.
    3. Invoke **ERP Cloud Adapter → `Import Bulk Data`** *(automatically uploads `.zip` to UCM, runs Stage 1 + Stage 2 ESS jobs!)*.
    4. Separate **ERP Cloud Adapter Trigger** catches the **asynchronous Callback Event** containing Job ID, overall status (`SUCCEEDED` / `WARNING` / `ERROR`), and links to `.log`/`.out` error files → sends **`Notification`** email if errors occurred!
