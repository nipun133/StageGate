# OIC Adapters & Connections - Notes

## 1. Advantages, Creating Connections & Integration Flow
- **Advantages of OIC Adapters**:
  - Integrate Oracle & third-party apps; extensive integration types; **secure username/password-driven auth**; **multiple EBS versions** from same adapter instance; **abstracts transport/protocol complexity**; **auto-discovers application assets**; **standard & custom objects**; point-and-click wizards; improves developer productivity.
- **Creating a Connection (Exact 5 Steps)**:
  1. **Select an adapter** → 2. **Fill required details** → 3. **Configure connection properties** → 4. **Configure security** → 5. **Test the connection** *(must hit `100%` Configured & Save; normally 1 connection per external system)*.
- **OIC Connection Roles**:
  - **`Trigger (Inbound)`**: Exposes SOAP/REST interface, subscribes to SaaS event (SOAP), or polls files/messages upstream.
  - **`Invoke (Outbound)`**: Calls an external service or system from inside the integration.
  - **`Trigger and Invoke`**: Reusable in either slot *(Exception: **FTP Adapter is Invoke-only**!)*.
- **OIC Integration Flow**: `Trigger Connection (Public Cloud → Adapter)` → **`Mapping`** → `Invoke Connection (Adapter → Private Cloud)`.
- **Types of OIC Adapters**: `Application`, `HCM/HRMS`, `Database` (**`Oracle ATP`**), `Social Productivity`, `Technology` (**`SOAP`**, **`REST`**, **`Oracle ERP Cloud`**, **`FTP`**), `E-Commerce`, `SOA Connectivity`.

![OIC Adapter Roles (Trigger vs Invoke) and 6 Core Adapters Overview](/images/oic/oic_adapter_roles.svg)

## 2. SOAP & REST Adapters (Trigger vs. Invoke)
| Adapter | As **Trigger (Inbound)** | As **Invoke (Outbound)** |
| :--- | :--- | :--- |
| **SOAP Adapter** | • **HTTPS only**<br>• Incoming XML payload max **`50 MB`**<br>• Standard & custom SOAP/HTTP headers<br>• Sync req/res, one-way, **async w/ callback** | • Outgoing XML payload max **`50 MB`**<br>• Incoming unstructured **MTOM max `1 GB`** (send/receive binary & non-binary)<br>• HTTPS + TLS encryption<br>• Sync, one-way, **async callback (WS-Addressing)** |
| **REST Adapter** | • Relative resource **URI**<br>• Methods: **`GET, PUT, POST, DELETE, PATCH`**<br>• **Template** (`/id/{x}`) & **Query** (`?k=v`) params<br>• Auth: **Basic, OAuth token, JWT** | • Attachments & unstructured (`multipart-form data`, `binary/octet-stream`) max **`1 GB`**<br>• Sample **JSON** upload; complex **XSD as `.zip`**<br>• JSON, XML, binary, URL-form-encoded<br>• Publishes REST integrations as **OpenAPI** docs |

- *Quick Trap*: **`GET` / `DELETE`** carry no request body. REST Adapter **does not filter or change** APIs exposed by the connected app.

## 3. Oracle ERP Cloud Adapter (Capabilities & Restrictions)
- **Capabilities**:
  - Integrates on-prem/SaaS apps with Oracle ERP Cloud; simplifies WSDL into integration-centric WSDL; **auto-maps business objects, REST APIs, or event subscriptions**; auto-identifies service catalog WSDL.
  - **Dynamically invokes REST endpoint/URL at runtime** without extra invoke config.
  - Security: **OAuth Authorization Code**, **Username Password Token**, **Username Password Token with PGP Key Support** *(plus **CSF Key** for Business Event callbacks!)*.
  - File upload in **`BASE64/MTOM` format only** to a secure FTP location.
- **Restrictions (Exact Slide Traps!)**:
  - **`SubmitJobwithOutput`** operation is **being deprecated soon**.
  - **Downloading files from Oracle WebCenter Content is NOT supported**.
  - *(No raw SQL directly against GL/AP tables — use BIP/OTBI/REST/FBDI.)*

## 4. FTP Adapter (Capabilities & Restrictions)
- **Role Trap**: Supports **FTP and SFTP** — **Invoke-only** in OIC *(pair with Scheduled Orchestration to poll)*.
- **Capabilities**:
  - Read/write **binary or ASCII** to public servers; private servers via **Connectivity Agent**; **encryption/decryption with Connectivity Agent**; **streaming** for large files; schema file format; **public key, host key, and multilevel auth**.
- **Restrictions (Exact Slide Traps!)**:
  - Does **NOT** support verifying a **signed file using a detached signature**.
  - Does **NOT** support **IBM FTP server**.
  - Uses **`ssh-keygen`** tool to generate SSH keys in **PEM format** for on-prem SFTP.
  - Supports **homogeneous arrays in JSON only** (**NO heterogeneous arrays**!).
  - Does **NOT** support file processing by **2+ integrations in the same folder**.
  - *(Size rule: `Read File` ≤ **10 MB**; `Download File` ≤ **1 GB** + `Stage File`.)*

## 5. Oracle Database Adapter vs. Oracle ATP Adapter
- **Oracle Database Adapter**: Uses an **on-premises Connectivity Agent** to connect an **on-prem Oracle DB behind a firewall** with OIC.
- **Oracle ATP (Autonomous Transaction Processing) Adapter**:
  - Connects via **Wallet `.zip`** (**direct connectivity**, **NO agent required** for direct mode); supports **ATP-S (Shared)** and **ATP-D (Dedicated)** *(also via agent + wallet if private)*.
  - Executes **SQL queries, DML (`Insert`, `Update`, `Delete`, `Select`), bulk upsert/multi-record in single request, and stored procedures**.
  - Supports **non-JDBC datatypes** (**`PL/SQL record`** and **`PL/SQL table`**) in outbound stored procedure invocations!
  - **Bulk Data Import (3 exact conditions required!)**:
    1. **Direct connectivity** *(no Connectivity Agent)*
    2. **Oracle ATP-S** database
    3. **CSV data format only**
