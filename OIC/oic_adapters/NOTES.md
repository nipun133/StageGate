# OIC Adapters & Connections - Notes

## 1. OIC Adapters, Advantages & Creating Connections
- **What Is an OIC Adapter?**: A pre-built, pluggable connector component in OIC that knows how to communicate with a specific **application** (Oracle ERP Cloud, Salesforce, SAP) or **technology** (REST, SOAP, FTP, Oracle DB, ATP) — abstracting away low-level protocols, auth handshakes, pagination, and XML/JSON schema parsing.
- **Key Advantages of OIC Adapters**:
  1. **Zero boilerplate coding**: Auto-discovers business objects, WSDLs, OpenAPI specs, DB tables, and ERP Business Events.
  2. **Built-in Security & Auth**: Handles OAuth 2.0, WS-Security, Wallet mTLS, SSH keys, and CSF tokens natively.
  3. **Reusable Connections**: Configure a connection once and reuse it across multiple integrations.
  4. **Standardized Error Handling & Retries**: Surfaces faults cleanly into OIC Scope/Global Fault Handlers.
  5. **On-Premises Reachability**: Seamlessly pairs with the **Connectivity Agent** for private-network sources.
- **Adapter Roles (Critical Exam Concept!)**:
  | Role | Direction | Example Usage |
  | :--- | :--- | :--- |
  | **`Trigger`** | **Inbound** *(starts the integration)* | External client calls OIC REST API; ERP fires Business Event |
  | **`Invoke`** | **Outbound** *(target call inside flow)* | OIC sends invoice to ERP Cloud; writes file to SFTP; inserts into ATP |
  | **`Trigger and Invoke`** | **Both** *(reusable in either slot!)* | Same connection definition can trigger one flow and be invoked in another |
  - *Note*: Some adapters are **Invoke-only** (e.g., **FTP Adapter** cannot be a Trigger!).
- **Creating a Connection Workflow**:
  1. Navigate to **Design → Connections → Create**.
  2. Select **Adapter** type (e.g., REST, Oracle ERP Cloud, ATP).
  3. Enter **Name**, **Identifier**, **Role** (`Trigger` / `Invoke` / `Trigger and Invoke`), optional Package.
  4. Fill **Connection Properties** (URL, WSDL, Wallet, Host/Port) & **Security Policy** (Basic Auth, OAuth, SSH key, etc.) — attach **Agent Group** if on-prem/private.
  5. Click **`Test`** (must hit **`100%` Configured**) → **`Save`**. *(Connection cannot be used in an integration until Tested & Saved at 100%!).*
- **Connection vs. Integration (Flow Relationship)**:
  - **Connection** = *Where & how to connect* (endpoint URL + auth + Agent Group — **reusable** across many integrations!).
  - **Integration Flow** = *What to do with the data* (Trigger Connection → Actions/Maps/Lookups → Invoke Connection(s) → Response/Fault).
  - **OIC Locking Rule**: Deleting a Connection is **blocked** if any integration uses it; updating credentials on a Connection used by active integrations takes effect cleanly after saving/testing (reactivate if schema changed).

## 2. Types of OIC Adapters (Categories)
- **Application / SaaS Adapters**: **Oracle ERP Cloud**, Oracle HCM Cloud, Oracle CX/Sales, Salesforce, Workday, ServiceNow, SAP, Oracle EBS, NetSuite.
- **Technology / Protocol Adapters**: **REST**, **SOAP**, **FTP/SFTP**, **File** *(via Connectivity Agent)*, **Kafka**, **JMS**, **AS2**, **GraphQL**.
- **Database / Cloud Data Adapters**: **Oracle Database**, **Oracle ATP** *(Autonomous Transaction Processing)*, **Oracle ADW**, MySQL, SQL Server, PostgreSQL, Snowflake.
- **Productivity / Notification / Misc**: Microsoft Teams, Slack, Mail, Twilio, Jira, OCI Object Storage, OCI Functions, RPA.

![OIC Adapter Roles (Trigger vs Invoke) and 6 Core Adapters Overview](/images/oic/oic_adapter_roles.svg)

## 3. Core Technology Adapters: SOAP & REST
- **SOAP Adapter**:
  - Connects to any SOAP/WSDL web service (uses WSDL URL or uploaded `.wsdl` + dependent `.xsd` archive `.zip`).
  - **As `Trigger`**: Exposes an OIC-hosted SOAP endpoint generated from your WSDL (supports **Request-Response**, **One-Way**, and **Asynchronous Callback**; validates WS-Security / Basic Auth / OAuth).
  - **As `Invoke`**: Calls an external SOAP service (select Port & Operation from WSDL, supports **attachments/MTOM**, custom HTTP headers, **Suppress insertion of timestamp**, dynamic endpoint override if needed).
  - *Trap*: WSDLs referencing external XSD imports must be bundled inside a **`.zip` archive** or be publicly accessible URLs!
- **REST Adapter**:
  - Connects to REST APIs via **OpenAPI / Swagger**, **RAML**, **JSON/XML sample payload**, or manual resource definition.
  - **As `Trigger`**: Exposes an OIC REST endpoint (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`); defines **relative resource URI** with **template params** (`/employees/{empId}`) and **query params** (`?dept=FIN`), request/response JSON/XML payloads, and **custom HTTP headers / status codes**.
  - **As `Invoke`**: Calls external REST APIs; supports **dynamic base/endpoint URL override** via connectivity properties, pagination, query/template/header mapping, **multipart/form-data** & binary attachments!
  - **Template Param vs. Query Param**: `/orders/{orderId}` identifies a specific resource (**Template** — mandatory path segment); `/orders?status=OPEN&limit=50` filters/modifies the request (**Query** — optional key=value after `?`).
  - *Trap*: `GET` and `DELETE` requests **normally do NOT carry a request body** in REST Trigger/Invoke configs!

## 4. Oracle ERP Cloud Adapter
- **Primary Role**: Deep, purpose-built integration with **Oracle Fusion Cloud ERP** (Financials, Procurement, Projects, Risk).
- **Capabilities**:
  - **Business Events (`Trigger`)**: Subscribe natively to real-time Fusion events (e.g., *Purchase Order Approved*, *Supplier Created*, *Invoice Validated*, *Journal Posted*) — supports **XPath filter expressions** right on the trigger!
  - **SOAP & REST Services (`Invoke`)**: Browse and invoke **Oracle Fusion Business Objects**, SOAP web services, and REST resources without manually hunting WSDLs.
  - **FBDI Bulk Import (`Invoke`)**: Automates **`Import Bulk Data`** — uploads `.zip` to UCM, submits `Load Interface File for Import`, submits target Import ESS job, and **delivers async Callback event** with job status & logs!
  - **OTBI / BI Publisher Reports (`Invoke`)**: Run scheduled/sync ERP Integration Service jobs or extract data via **BICC / External Report WSS Service**.
  - **Dynamic Role/Security**: Supports Basic Auth, OAuth 2.0, JWT User Assertion, and **CSF Key** (`OA_CSF_KEY` required for receiving signed ERP Business Event callbacks!).
- **Restrictions & Exam Traps**:
  - **Direct SQL Not Allowed**: You **cannot** execute raw SQL (`SELECT * FROM AP_INVOICES_ALL`) through the ERP Cloud Adapter! Use **BIP Report**, **OTBI**, **REST/SOAP API**, or **BICC** for reads.
  - **Payload Size Limits**: Synchronous REST/SOAP calls are bounded (~**10 MB** payload limit); for high-volume bulk loads (**100k+ rows / MBs–GBs**), you **MUST use FBDI** (`Import Bulk Data`).
  - **Trigger Role Limitation**: ERP Cloud Adapter **Trigger** is for **receiving Business Events & FBDI Callbacks** (it does NOT poll arbitrary database tables!).
  - **Callback URL / CSF Key Requirement**: Business Event subscriptions and FBDI callbacks require the **Service URL** + **`Integration Administrator` / `SOA Operator` / CSF Key** setup in Fusion SOA Composer / Manage Applications Core!

## 5. FTP Adapter
- **Primary Role**: Connect to external **FTP, SFTP (SSH), or FTPS** servers (or OIC's built-in **File Server**) for batch file exchange.
- **Role Trap (`Invoke`-Only!)**: In OIC, the **FTP Adapter is `Invoke`-ONLY** — it **cannot** act as a `Trigger` to poll files automatically! To poll an FTP server, use a **Scheduled Orchestration** + FTP **`List Files` / `Read File` / `Download File`**!
- **Core Operations**: `Read File`, `Write File`, `Download File`, `List Files`, `Move a File`, `Delete a File`, `Append` (write mode).
- **Key Capabilities**:
  - Supports **ASCII, Binary, XML, JSON, CSV/delimited (Opaque / NXSD)** schemas.
  - Built-in **PGP Encryption / Decryption** & **Zip / Unzip** compression.
  - **Dynamic filename / directory override** at runtime via mapper!
  - Supports **SSH Key Authentication** (SFTP) & Basic Auth.
- **Restrictions & File Size Traps (High-Yield MCQ!)**:
  - **`Read File` operation limit**: **`≤ 10 MB`** *(loads directly into integration memory — use only for small structured files!)*.
  - **`Download File` operation**: Writes file to OIC's **local Stage File disk** — supports files up to **`1 GB`** *(pair with `Stage File -> Read File in Segments` to process huge files without Out-Of-Memory!)*.
  - **No Trigger Role**: Cannot auto-start an integration when a file lands — **Scheduled Orchestration** is mandatory (unless using a File Server trigger pattern in newer Gen 3).
  - **On-Prem FTP**: Requires a **Connectivity Agent** if the FTP/SFTP server sits behind a private corporate firewall (not internet-reachable).

## 6. Oracle Database Adapter vs. Oracle ATP Adapter
| Feature | **Oracle Database Adapter** | **Oracle ATP Adapter** *(Autonomous Transaction Processing)* |
| :--- | :--- | :--- |
| **Target DB** | **On-Premises Oracle DB**, DBCS / OCI VM DB System (IaaS/on-prem) | **Oracle Autonomous Database (ATP / ADW)** in OCI Cloud |
| **Connectivity Agent?** | **REQUIRED** for on-premises / private-subnet DBs | **NOT required** *(cloud-accessible over TLS/mTLS Wallet!)* |
| **Auth / Security** | DB Username/Password (+ optional SSL) | **Cloud Wallet `.zip`** (`mTLS` mutual TLS — Wallet file + DB creds) or **Walletless TLS** |
| **Roles Supported** | **`Trigger`** *(poll table for new/updated rows)* & **`Invoke`** | **`Trigger`** *(polling)* & **`Invoke`** |
| **Operations** | Pure **SQL query**, **Insert/Update/Merge/Delete**, **Stored Procedures / Packages / Functions**, Polling (`Logical Delete` / `Sequencing`) | Pure **SQL query**, **DML (Insert/Update/Merge/Delete)**, **Stored Procedures / Functions**, **Bulk Load from Object Storage (`COPY_DATA`)**, Polling |
| **Classic Exam Trap** | Needs **Agent Group** to reach behind firewall | Needs **Client Credentials Wallet `.zip`** (downloaded from OCI Console!) — **no Agent needed!** |
