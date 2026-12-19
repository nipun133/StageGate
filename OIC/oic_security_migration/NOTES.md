# OIC Security, Roles & Migration - Notes

## 1. Configuring Security & Supported Security Policies by Adapter
- Security policies differ depending on the selected adapter *(examples: Basic Authentication, Username Password Token, SAML, and more)*.
- **Supported Security Policies (Exact Slide Lists)**:
  | Adapter | Supported Security Policies |
  | :--- | :--- |
  | **SOAP** | `Basic Authentication`, `Username Password Token`, `No Security Policy`, **`SAML` *(Security Assertion Markup Language)***, `OAuth 2.0` |
  | **REST** | `Basic Authentication`, `OAuth Client Credentials`, `OAuth Resource Owner Password Credentials`, `OAuth Custom Three Legged Flow`, `OAuth Custom Two Legged Flow`, `API Key Based Authentication`, **`OAuth 1.0 One Legged Authentication`**, **`AWS Signature Version 4`**, **`OCI Signature Version 1`**, `No Security Policy` |
  | **FTP** | **`FTP Server Access Policy`**, `FTP Public Key Authentication`, **`FTP Multi Level Authentication`** |
  | **Oracle ATP** | **`JDBC Over SSL`**, **`JDBC Basic Authentication`**, **`JDBC With OCI Signature`** |
  | **Oracle ERP Cloud** | `Username Password Token With PGP Key Support`, `Username Password Token`, `OAuth Authorization Code Credentials` |
- **Quick Trap**: OIC-hosted **REST Trigger** endpoints are secured by OIC IAM/IDCS (OAuth 2.0 or Basic Auth with a role like `ServiceInvoker`).

## 2. Security Certificates
- Allows OIC to connect to external services and **validate outbound SSL connections**.
- **Navigation Path**: **`Home -> Settings -> Certificate`**.
- **3 Certificate Types (+ PGP)**:
  - **Trust Certificate** *(public key only — outbound HTTPS/TLS)*
  - **Identity Certificate** *(private + public key — mTLS / signing)*
  - **Message Protection Certificate** *(WS-Security SOAP header sign/encrypt)*
  - **PGP Keys** *(FTP / Stage File encryption — partner's Public Key encrypts; Private Key decrypts)*

![OIC Security Policies, Certificates, Roles and Migration Workflows](/images/oic/oic_security_migration.svg)

## 3. OIC Roles & Privileges (Exact 7 Predefined Roles)
| Role | Primary Privileges |
| :--- | :--- |
| **`ServiceAdministrator`** | Full control: lifecycle, security, certs, agents, users, monitoring + all dev/invoke |
| **`ServiceDeveloper`** | Create, edit, activate, deactivate, export/import integrations, connections, lookups, monitor |
| **`ServiceMonitor`** | Read-only dashboards, Activity Stream, tracked instances, errors (cannot edit design) |
| **`ServiceDeployer`** | Deploy/import, activate/deactivate pre-built packages & manage configs |
| **`ServiceUser`** | End-user access to Process Automation tasks/forms & Visual Builder apps |
| **`ServiceInvoker`** | **Invoke active REST/SOAP trigger endpoints** *(least-privilege for external API callers!)* |
| **`ServiceViewer`** | Read-only design-time viewing of integrations/connections (no edit/activate/delete) |

## 4. Migration Workflows (OCI Service & Export/Import)
### Method A: Migrate OIC Integrations & Processes to OCI (`Application Migration Service`)
- Accessed from **`OCI One Console`** (`Solutions and Platform -> Application Migration`).
- Requires creating **compartments, policies, groups, and storage buckets** in OCI; user **MUST hold tenancy Administrator role (`Administrators` group)**.
- **Exact 4-Step Flow**:
  1. **Create Source**: Maps OIC Classic account & region to OCI tenancy (**create a different source for each region!**). Path: `OCI One Console -> hamburger -> Solutions and Platform -> Application Migration -> Sources -> compartment -> Create Source`.
  2. **Create a Migration**: Open source → find applications with type **`OIC`** → row far-right menu → **`Create Migration`** → Create.
  3. **Configure Target Instance**: Automatically creates an **Object Storage bucket + new instance**. Click **`Configure`** → verify overview → **`Configure`** → enter details → **`Save and Run`**.
  4. **Start the Migration**: Click **`Start`** → track progress via the **`Percent Complete`** column!

### Method B: Migrate OIC to Another OIC (Export & Import)
- Export OIC data objects as an archive (`.iar` = 1 integration, `.par` = package of many) and import into another OIC instance *(flow: `Export API` → **`Oracle Cloud Storage`** → `Import API`)*.
- **Exact Slide Facts**:
  - **Inactive integrations don't require manual configurations**.
  - Automation REST APIs: **`exportServiceInstanceArchive`** and **`importServiceInstanceArchive`**.
  - Status Reports: **`"View Export Migration Report"`** and **`"View Import Migration Report"`**.
  - **Security Trap**: Passwords, OAuth secrets, SSH private keys & Wallet passwords **never export** — always re-enter, test connections, and activate on Target!
