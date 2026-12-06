# BI Catalog, Folders, Archive & Unarchive - Notes

## 1. Reports & Analytics & BI Catalog Basics (`/xmlpserver`)
- **What is Oracle BI Publisher (BIP)?**: Oracle Fusion's pixel-perfect reporting tool used to extract data via SQL (**Data Model**) and display/deliver it in formatted layouts (**Reports**: PDF, Excel, CSV, RTF, eText).
- **How to Open It in Oracle Fusion**:
  - **Quick Panel**: **Navigator -> Tools -> Reports and Analytics** (good for viewing/running existing reports).
  - **Full Builder Workspace**: Click **Browse Catalog** inside Reports and Analytics (or open `/xmlpserver` / `/analytics`) to create Data Models, design Reports, Archive/Unarchive, and manage Schedules.
- **Core Catalog File Extensions (High-Yield MCQ)**:
  | Object Type | Extension (Individual / Archived) | Purpose |
  | :--- | :--- | :--- |
  | **Data Model** | **`.xdm`** / **`.xdmz`** | Holds SQL queries, Parameters, LOVs, Event Triggers, and Bursting logic |
  | **Report** | **`.xdo`** / **`.xdoz`** | Points to a Data Model and holds Layout templates (RTF, XPT, Excel, eText) + properties |
  | **Folder Archive** | **`.xdrz`** / `.catalog` | Packaged folder backup containing multiple Data Models/Reports |

## 2. Shared Folders vs. My Folders & The Custom Folder Rule
- **Two Top-Level Areas in BI Catalog**:
  - **My Folders** *(Local / Personal Folder)*:
    - Private workspace visible **only to you** (other users, schedules shared with teams, and **ESS Jobs cannot reliably access** someone's private `My Folders`!).
    - Best used only for personal drafts or quick testing before publishing.
  - **Shared Folders**:
    - Central workspace visible across users based on role permissions.
    - Contains Oracle's out-of-the-box seeded folders (e.g., `/Shared Folders/Financials`, `Supply Chain Management`, `Human Capital Management`).
- **The Golden `/Shared Folders/Custom` Rule (MCQ Classic)**:
  - **Never directly edit a seeded Oracle report** inside `/Shared Folders/Financials/...` (or any seeded folder)—future Oracle Fusion patches/upgrades **overwrite** standard folders and wipe your changes!
  - **Correct Practice**: Click **More -> Customize** on a seeded report (which automatically copies it into `/Shared Folders/Custom/...`), OR copy/save your own custom Data Models & Reports inside **`/Shared Folders/Custom/...`**.
- **Folder Permissions**: Controlled via **More -> Permissions** on any folder/object to grant **Read**, **Run**, **Write**, or **Full Control** to specific Fusion roles/users.

## 3. Archive & Unarchive (Migrating Reports Between Environments)
- **What Are Archive and Unarchive?**: Built-in BI Catalog export/import actions used to back up or move Data Models, Reports, and entire folders from one pod/environment to another (e.g., **DEV -> TEST -> PROD**).
- **How Archive Works**:
  - Select a Data Model, Report, or Folder -> click **More -> Archive**.
  - Downloads a single compressed catalog file (`.xdmz` for Data Model, `.xdoz` for Report, or folder archive `.xdrz` / `.catalog`) containing the object metadata and permissions/timestamps if checked (`Keep Permissions`, `Keep Timestamps`).
- **How Unarchive Works**:
  - Open the destination folder (e.g., `/Shared Folders/Custom/Finance`) -> click **Tasks -> Unarchive**.
  - Choose the downloaded archive file and set the **Replace** conflict option:
    - **`All`**: Overwrites all existing objects with the same name.
    - **`Old`**: Overwrites only if the existing object is older than the archived one.
    - **`None`**: Skips objects that already exist in the target folder.
- **The Broken-Link Migration Trap (CRITICAL MCQ)**:
  - A Report (`.xdo`) only stores a **path reference** to its Data Model (`.xdm`), NOT the Data Model itself!
  - If you **Archive** and **Unarchive** *only* the Report (`.xdoz`) into another environment without migrating its Data Model to the exact expected folder path, running the report fails with **`Data model not found`** (you must migrate **both**, or archive the shared folder holding both!).

## 4. Oracle BI / BIP Application Roles
- **Hierarchy**: **`BI Consumer`** → **`BI Author`** → **`BI Administrator`** *(each higher role inherits everything below it)*.
  | Role | What It Can Do |
  | :--- | :--- |
  | **BI Consumer** | **Run, view, and schedule** existing reports only *(cannot create or edit)* |
  | **BI Author** | Inherits Consumer + **create/edit reports & layout templates** *(cannot edit Data Models or admin settings)* |
  | **BI Publisher Data Model Developer** | **Create/edit Data Models** (SQL queries, XML datasets, parameters, bursting) |
  | **BI Administrator** | **Superuser** — inherits all roles + manages **catalog permissions/ACLs, data sources, delivery channels, & server config** |
