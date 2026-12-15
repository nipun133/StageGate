# OTBI Dashboards, Custom Layouts & Sharing - Notes

## 1. Dashboard Architecture, Pages & Subpages
- **What Is a Dashboard?**: A multi-page container combining **Analyses**, **Dashboard Prompts**, **Action Links**, **Text/HTML**, **Images**, and **BI Publisher Reports** into one unified operational workspace.
- **Two Dashboard Locations**:
  - **My Dashboard**: Personal default workspace private to the logged-in user.
  - **Shared Dashboards**: Organization-wide dashboards saved under `/Shared Folders/Custom/.../Dashboards` (or seeded module folders) governed by role Permissions.
- **Pages & Subpages**:
  - **Pages**: Top-level navigation tabs across the top of a Dashboard (e.g., `Executive Overview`, `Invoices Detail`, `Supplier Aging`).
  - **Subpages**: Secondary nested sub-tabs organized cleanly underneath a parent Page tab when a section has multiple sub-views.
  - **Page Properties**: Lets you rename/reorder pages, **Hide Page** from casual navigation (reachable via Action Link drill!), or configure **Dashboard Prompts Scope** (`Dashboard` across all pages vs `Page` only).

## 2. Dashboard Builder: Columns, Sections & Conditions
- **Dashboard Builder Grid Model**:
  - **Columns**: Vertical containers placed **side-by-side** across a page (width adjustable via pixel or `%`, break options).
  - **Sections**: Horizontal blocks stacked **vertically inside a Column**, holding analyses, prompts, and objects.
- **Key Section Properties (Exam Classics)**:
  - **Collapsible**: Lets users expand/collapse a section dynamically on the dashboard.
  - **Condition**: Attaches an Analysis/Condition so the **entire Section is hidden** unless the condition evaluates to True (e.g., hide "Overdue Escalations" section completely if overdue row count = 0!).
  - **Horizontal Layout**: Aligns items inside one section side-by-side horizontally instead of stacked vertically.
  - **Drill in Place vs New Window**: Controls whether drilling on an analysis replaces content inside that dashboard frame or opens separately.
- **Dashboard Objects Palette (Left Pane)**: Includes **Column**, **Section**, **Alert Section** *(displays active BI Agent alerts)*, **Action Link**, **Action Link Menu**, **Link or Image**, **Embedded Content** (`iframe`/URL), **Text**, and **Folder** *(embeds a browsable Catalog folder list on the page)*.

![Dashboard Builder Objects Palette: Column, Section, Alert Section, Action Link, Action Link Menu, Embedded Content](/images/otbi/real/obe/action_menu.gif)

## 3. Action Links, Action Link Menus & Custom Layouts
- **Dashboard Action Links & Action Link Menus**:
  - **Action Link**: A clickable standalone navigation/execution link placed directly on a dashboard page (navigate to BI content, external URL/Fusion Deep Link, or run action).
  - **Action Link Menu**: Bundles **multiple Action Links under one single menu button** to save space cleanly (e.g., `"Quick Actions v"` containing 4 sub-links).
- **Creating Custom Print & Export Layouts**:
  - Standard OTBI web layouts can be paired with **Custom Print Layouts** (via BI Publisher integration — click **Create Custom Print Layout** / upload custom `.rtf`/`.xpt` print templates inside the Analysis/Dashboard Print Options) when users need formatted headers/footers, custom page orientation, or pixel-perfect PDF/Excel output instead of raw screen dumps.
  - **Report Links** (*Dashboard Page / Analysis Print & Export Options*): Configure which footer links appear (`Analyze`, `Edit`, `Refresh`, `Print`, `Export`, `Add to Briefing Book`, `Copy`).

## 4. Saved Customizations, Briefing Books & Agents
- **Saved Customizations** *(Page Options Gear -> Saved Customizations)*:
  - Saves the **exact state of a dashboard page**—selected Prompt values, applied Filters, column sorts, and expand/collapse states.
  - **Personal vs. Shared Customization**:
    - **Save Current Customization**: Private to you (can mark **"Make this my default for this page"** so your preferred BU/Year auto-loads every time!).
    - **Save Customization for Others**: Administrators can publish a shared default customization for specific Roles/Users.
- **Briefing Books**:
  - A portable **package/bundle of Dashboard Pages and individual Analyses** compiled for executive distribution or offline reading.
  - **Adding Content**: Users click **`Add to Briefing Book`** (enabled under *Page Options / Report Links*) to add a page or view.
  - **Content Type Modes (CRITICAL MCQ)**:
    - **Snapshot**: Captures a **static point-in-time freeze** of the data as of when added (never changes when underlying DB updates).
    - **Updatable**: Re-executes/refreshes with **live data** every time the Briefing Book is downloaded or delivered by an Agent!
  - **Download / Export Formats**: Downloads as **PDF** *(with auto-generated Table of Contents & timestamps)* or **MHTML** *(Web Archive)*.
- **Agents (BI Delivers)** & **Exporting**:
  - **Agents**: Schedule Analyses, Dashboard Pages, or Briefing Books on a recurring timer or **conditional alert** (deliver only when an Analysis returns rows!) to email/dashboard Alerts.
  - **Export Options**: `PDF`, `Excel (2007+)`, `PowerPoint`, `CSV` *(data only)*, `Tab delimited`, `MHTML`, `XML`.
