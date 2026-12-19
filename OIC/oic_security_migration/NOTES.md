# OIC Security, Roles & Migration - Notes

## 1. Configuring Security & Supported Security Policies by Adapter
- **Security Layers in OIC**:
  - **Transport Layer**: All OIC HTTP traffic enforces **TLS / HTTPS** encryption in transit.
  - **Authentication / Message Layer**: Credentials, OAuth tokens, WS-Security headers, SSH keys, or Wallet mTLS configured inside each **Adapter Connection**.
  - **Authorization (RBAC)**: Controlled via **IAM / IDCS Application Roles** (who can build, monitor, invoke, or administer OIC).
- **Supported Security Policies Based on Adapter (High-Yield Exam Table!)**:
  | Adapter | Supported Security Policies |
  | :--- | :--- |
  | **REST Adapter** | **Basic Authentication**, **OAuth 2.0** *(Client Credentials, Authorization Code, JWT User Assertion, Resource Owner Password)*, **API Key Based Authentication**, **OAuth Custom Two/Three-Legged**, **HMAC Signature**, **AWS Signature v4**, **No Security Policy** *(Trigger uses OAuth/Basic via IDCS/IAM!)* |
  | **SOAP Adapter** | **Basic Authentication**, **Username Password Token** *(WS-Security)*, **Username Password Token with Message Protection** *(sign/encrypt)*, **OAuth 2.0**, **No Security Policy** *(Invoke)* |
  | **Oracle ERP Cloud Adapter** | **Basic Authentication**, **OAuth 2.0** *(Authorization Code, Client Credentials, JWT User Assertion)*, **Security Policy / Username Password Token** *(plus **CSF Key** for Business Event callbacks!)* |
  | **FTP / SFTP Adapter** | **FTP Public Key Authentication** *(SSH Key for SFTP)*, **Username / Password (Basic Auth)**, **Anonymous FTP** *(FTP only — insecure)*, **PGP Encryption/Decryption** *(payload-level!)* |
  | **Oracle Database Adapter** | **Username Password Token** *(DB user/password)* + optional **SSL / TLS Wallet** |
  | **Oracle ATP Adapter** | **JDBC Over SSL** (**Oracle Cloud Wallet `.zip`** — mutual TLS `mTLS` + DB creds) or **Walletless TLS** |
- **Key Trap**: **REST Trigger** endpoints hosted by OIC are protected by **OIC's IAM / IDCS** (requiring **OAuth 2.0** or **Basic Auth** with `ServiceInvoker` / `ServiceDeveloper` / `ServiceAdministrator` role — NOT anonymous public access!).

## 2. Security Certificates in OIC
- **Where Managed**: **Settings → Certificates** (upload, download, delete, check expiration warnings!).
- **3 Certificate Categories in OIC (Classic Stage Gate MCQ!)**:
  | Certificate Type | Contains | Used For |
  | :--- | :--- | :--- |
  | **1. Trust Certificate** | **Public key only** (`.cer`, `.crt`, `.pem`) | Verifying **outbound HTTPS/TLS server identities** (e.g., self-signed / private CA certs on external REST/SOAP endpoints) |
  | **2. Identity Certificate** | **Private key + Public certificate** (`.jks`, `.p12`, `.pfx`) | **Mutual TLS (mTLS)** client authentication, signing outbound messages, authenticating OIC to external servers |
  | **3. Message Protection Certificate** | **Public/Private key pair** | **WS-Security message-level** encryption & digital signatures inside SOAP `<soap:Header>` |
  | *(Plus **PGP Keys**)* | **ASCII-armored Public/Private keys** (`.asc`, `.pgp`) | Encrypting/decrypting files inside **FTP Adapter** & **Stage File** *(Public key encrypts; Private key + passphrase decrypts!)* |
- **Certificate Hygiene Trap**: Always track **expiry dates** — an expired **Trust Certificate** immediately breaks outbound SSL calls with `PKIX path building failed` / TLS handshake errors!

![OIC Security Policies, Certificates, Roles and Migration Workflows](/images/oic/oic_security_migration.svg)

## 3. OIC Roles & Privileges (IDCS / IAM Application Roles)
| Role | Primary Privileges | Can Edit / Build? | Can Administer Security/Certs? |
| :--- | :--- | :---: | :---: |
| **`ServiceAdministrator`** | **Full control**: manage OIC lifecycle, security/certs, user roles, agents, monitoring + all dev/invoke rights | **Yes** | **Yes** |
| **`ServiceDeveloper`** | Create, edit, activate, deactivate, export/import **integrations, connections, lookups, libraries, agents**, monitor & invoke | **Yes** | No |
| **`ServiceMonitor`** | View **dashboards, Activity Stream, tracked instances, errors** *(read-only monitoring; cannot edit design!)* | **No** | No |
| **`ServiceInvoker`** | **Invoke / execute** active integration trigger endpoints (REST/SOAP) — assigned to external service accounts / apps! | **No** | No |
| **`ServiceDeployer`** *(Gen 2)* | Deploy/import, activate/deactivate pre-built integration packages & manage configs (no authoring from scratch) | Activate/Deploy only | No |
| **`ServiceUser`** | Access end-user **Process Automation** tasks/forms & Visual Builder apps | **No** | No |
| **`ServiceViewer`** | **Read-only** view of integration & connection designs (cannot edit, activate, or delete) | **No** | No |

- **Least-Privilege Exam Rule**:
  - External API caller / Postman service account? → Give **`ServiceInvoker`** (NOT `ServiceAdministrator`!).
  - Support engineer checking failed Activity Streams? → Give **`ServiceMonitor`**.
  - Developer building & activating flows? → Give **`ServiceDeveloper`**.

## 4. Migrating OIC Integrations & Processes (Two Methods!)

### Method A: Export & Import Between OIC Instances (Manual / CI-CD)
- **Archive File Formats (High-Yield MCQ!)**:
  - **`.iar` *(Integration Archive)***: Exports **ONE single integration** (includes its mappings, references, schemas, and *metadata* of used connections/lookups).
  - **`.par` *(Package Archive)***: Exports a **Package containing MULTIPLE integrations** bundled together in one file!
  - **`.csv`**: Exports/imports **Lookups** independently.
  - **`.js`**: Exports/imports custom **JavaScript Libraries**.
  - *(Note: Process Automation apps export as **`.exp` / `.zip`** archives.)*
- **Import Steps (`Design → Integrations → Import`)**:
  1. Export **`.iar`** (or **`.par`**) from Source OIC *(optional: choose **"Include Configurations"** / metadata)*.
  2. In Target OIC → click **`Import`** → choose **`Import`** (create/replace inactive) or **`Import and Configure`** (opens Connections immediately!).
  3. **CRITICAL Security Rule**: **Passwords, client secrets, SSH private keys, and Wallet passwords are NEVER exported inside `.iar` / `.par` files!** You **MUST re-enter credentials**, update target endpoint URLs (`DEV → PROD`), click **`Test` → `Save`** on every Connection, verify Lookups/Certificates, and **Activate**!

### Method B: Migrating OIC Integration & Process to Oracle Cloud Infrastructure (OCI Migration Workflow)
- Used for **bulk automated migration** across cloud instances (e.g., **OIC Classic / Gen 2 → OCI OIC Gen 3** — migrating integrations, processes, connections, lookups, certificates, and agents in one coordinated plan!).
- **Exact 3-Phase Migration Workflow**:
  1. **Create a Source**:
     - Register the **Source OIC instance** (source URL, admin credentials / OAuth identity, region).
     - Discover & inventory all eligible artifacts (Integrations, Processes, Connections, Lookups, Libraries, Certificates, Packages).
  2. **Create a Migration**:
     - Create a **Migration definition / plan** pointing to the Source.
     - Select which **Integrations, Processes, and dependencies** to migrate; define environment overrides, conflict policies, and inspect **pre-migration validation warnings** (unsupported legacy features, deprecated adapters).
  3. **Configure Target Instance & Run Migration**:
     - Register the **Target OCI OIC instance** (URL, OCI IAM credentials, compartment/service details).
     - Run **validation / dry run**, then **execute the Migration job**.
     - Monitor progress & download migration logs.
- **Post-Migration Mandatory Checklist**:
  - Re-enter **security credentials / passwords / OAuth secrets / Wallets** (never auto-transferred in clear text!).
  - Re-upload / verify **Certificates & PGP keys** in Target.
  - Download & point **Connectivity Agents** to the new Target OIC URL (re-verify green `Available` status!).
  - Update **ERP Cloud Business Event / Callback URLs** & **external client caller URLs** to the Target instance endpoint.
  - Run smoke tests & **Activate** integrations!
