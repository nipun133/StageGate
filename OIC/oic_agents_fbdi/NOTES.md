# Connectivity Agents & Oracle FBDI - Notes

## 1. Connectivity Agents (Bridging On-Premises ↔ OIC)
- **What Are Connectivity Agents?**: Key OIC components acting as a **gateway** to communicate/exchange messages between **OIC** and **on-premises applications** (Oracle DB, E-Business Suite, Siebel, etc.).
  - **2 Components**:
    1. **`SaaS Agent`** — runs inside **Oracle Integration**, supports communication with on-prem apps.
    2. **`On-premises Agent`** — runs in the **on-premises network** alongside internal systems (Oracle DB, EBS, Siebel).
- **Behavior of a Connectivity Agent (High-Yield MCQ)**:
  - All communications are **SSL-secured** and **initiated by the agent to OIC** *(outbound HTTPS `443` — **NO inbound firewall ports**!)*.
  - Sends regular **`Heartbeat`** to OIC signaling health status.
  - Continuously polls for **Design-Time (`DT`)** and **Run-Time (`RT`)** work requests **asynchronously** (pulls requests, pushes responses).
  - Uses **separate threads** for internal **synchronous requests**.
- **Mapping Adapter Connections & Connectivity Agents (Exact Slide Table!)**:
  | Adapter Type (via Agent) | **Invoke Role** | **Trigger Role** |
  | :--- | :---: | :---: |
  | **`JMS`** | **No** | **Yes** |
  | **`File`, `DB2`, `SQL Server`, `MySQL`, `Oracle DB`, `Oracle EBS`, `Siebel`, `SAP`** | **Yes** | **Yes** |
  | **`FTP`, `REST`, `SOAP`, `Kafka`** | **Yes** | **No** |
- **Deployment Topology**:
  - Installed on any host machine establishing TCP/IP to internal apps.
  - **1 or 2 agents per Agent Group** for **High Availability (HA)** *(no load balancer needed)*.
  - **Multiple Agent Groups** for functional, process, or organizational isolation.
  - **Multiple Connectivity Agents** allowed on the same machine.
  - *Connection rule*: **1 connection → 1 Agent Group**; **1 Agent Group → many connections**.
- **Workflow for Using Connectivity Agent (Exact 5 Steps)**:
  1. **Create an Agent Group** → 2. **Download & run on-premises agent installer** on host (`InstallerProfile.cfg`) → 3. **Create adapter connection & associate with Agent Group** → 4. **Design Integration** using this connection → 5. **Activate the Integration**.

![OIC Connectivity Agent Outbound 443 Topology and 2-Stage Oracle FBDI Pipeline](/images/oic/oic_agent_and_fbdi.svg)

## 2. External Data Integration Service (EDIS) & Oracle FBDI
- **Purpose (EDIS / FBDI)**: Loads large volumes of data from external/third-party or other Fusion sources into **Oracle Fusion Cloud Applications** (create new or update large volumes).
- **3 EDIS Components**: (1) **Templates** to structure/format/generate data files, (2) **File-based load process** to load into interface tables, (3) **Application-specific import process** to transfer interface → product tables.
- **4 FBDI Operations**: Load data into **interface tables**, load data into **product tables**, **manage data in interface tables**, **use web services to automate inbound flow**.
- **Stage 1 — Load Data into Interface Tables (8 Steps)**:
  1. Download FBDI template (`.xlsm`) → 2. Enter data → 3. Click button to **generate CSV & `.zip`** → 4. Save locally → 5. Sign in to Oracle Cloud → 6. Go to **Scheduled Processes** → 7. Run **`Load Interface File for Import`** *(uploads `.zip` to **UCM** & stages in `*_INTERFACE`)* → 8. Choose import process + local file & submit.
- **Stage 2 — Load Data into Product Tables (4 Steps)**:
  1. Go to **Scheduled Processes** → 2. Verify **`Load Interface File for Import`** succeeded → 3. Submit **product-specific import process** *(e.g., Import Payables Invoices / Import Journals)* → 4. Verify import completed successfully.
- **EXACT Error Recovery Loops (Classic Exam Trap!)**:
  - **Error in Stage 1** *(loading into interface table)*: Run **`Load purge interface table process`** → **correct data in data file** → re-upload to **UCM**!
  - **Error in Stage 2** *(importing to product table)*: **Correct data in interface table using `ADFdi` spreadsheet** → re-run import job!
