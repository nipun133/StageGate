const fs = require('fs');
const path = require('path');
const allConceptExamples = require('./concept_examples');

const TOPIC_ORDER = [
  { id: 'general_knowledge', title: '0. General Knowledge', folder: 'general_knowledge' },
  { id: 'select_statement', title: '1. SELECT Statement', folder: 'select_statement' },
  { id: 'where_clause', title: '2. WHERE Clause', folder: 'where_clause' },
  { id: 'order_by_clause', title: '3. ORDER BY Clause', folder: 'order_by_clause' },
  { id: 'character_functions', title: '4. Character Functions', folder: 'character_functions' },
  { id: 'numeric_functions', title: '5. Numeric Functions', folder: 'numeric_functions' },
  { id: 'date_functions', title: '6. Date Functions', folder: 'date_functions' },
  { id: 'conversion_functions', title: '7. Conversion Functions', folder: 'conversion_functions' },
  { id: 'group_functions', title: '8. Group Functions & Aggregations', folder: 'group_functions' },
  { id: 'joins', title: '9. Joins & Relationships', folder: 'joins' },
  { id: 'subqueries', title: '10. Subqueries & EXISTS', folder: 'subqueries' },
  { id: 'set_operators', title: '11. Set Operators', folder: 'set_operators' },
  { id: 'dml_and_transactions', title: '12. DML & Transactions', folder: 'dml_and_transactions' },
  { id: 'ddl_and_constraints', title: '13. DDL & Integrity Constraints', folder: 'ddl_and_constraints' },
  { id: 'views_and_other_objects', title: '14. Views & Schema Objects', folder: 'views_and_other_objects' },
  { id: 'advanced_sql', title: '15. Advanced SQL (Window Functions)', folder: 'advanced_sql' }
];

const PLSQL_TOPIC_ORDER = [
  { id: 'plsql_blocks_architecture', title: '1. PL/SQL Architecture & Blocks', folder: 'plsql_blocks_architecture' },
  { id: 'plsql_variables_datatypes', title: '2. Variables, Constants & Anchored Types', folder: 'plsql_variables_datatypes' },
  { id: 'plsql_control_structures', title: '3. Control Structures (IF, CASE & Loops)', folder: 'plsql_control_structures' },
  { id: 'plsql_sql_and_implicit_cursors', title: '4. SQL in PL/SQL & Implicit Cursors', folder: 'plsql_sql_and_implicit_cursors' },
  { id: 'plsql_records_and_collections', title: '5. Records, Collections & Bulk SQL', folder: 'plsql_records_and_collections' },
  { id: 'plsql_explicit_cursors', title: '6. Explicit Cursors & SYS_REFCURSOR', folder: 'plsql_explicit_cursors' },
  { id: 'plsql_exception_handling', title: '7. Exception Handling & Propagation', folder: 'plsql_exception_handling' },
  { id: 'plsql_procedures', title: '8. Stored Procedures & Parameters', folder: 'plsql_procedures' },
  { id: 'plsql_functions', title: '9. Stored Functions & SQL Callability', folder: 'plsql_functions' },
  { id: 'plsql_packages', title: '10. Packages (Spec, Body & State)', folder: 'plsql_packages' },
  { id: 'plsql_triggers', title: '11. Database Triggers & Mutating Tables', folder: 'plsql_triggers' }
];

const BIP_TOPIC_ORDER = [
  { id: 'bip_catalog_folders_archive', title: '1. BI Catalog, Folders & Archive', folder: 'bip_catalog_folders_archive' },
  { id: 'bip_data_model_datasets', title: '2. Data Model: Data Sets & Sample XML', folder: 'bip_data_model_datasets' },
  { id: 'bip_lov_and_parameters', title: '3. Data Model: LOVs & Parameters', folder: 'bip_lov_and_parameters' },
  { id: 'bip_triggers_flexfields_bursting', title: '4. Event Triggers, Flexfields & Bursting', folder: 'bip_triggers_flexfields_bursting' },
  { id: 'bip_reports_and_layouts', title: '5. Creating Reports & Layout Templates', folder: 'bip_reports_and_layouts' },
  { id: 'bip_scheduling_and_ess_jobs', title: '6. Scheduling Reports & ESS Jobs', folder: 'bip_scheduling_and_ess_jobs' }
];

const OTBI_TOPIC_ORDER = [
  { id: 'otbi_architecture_navigation', title: '1. OTBI Architecture & Navigation', folder: 'otbi_architecture_navigation' },
  { id: 'otbi_analysis_logic', title: '2. Analysis Logic, Filters & Interactivity', folder: 'otbi_analysis_logic' },
  { id: 'otbi_visualizations', title: '3. OTBI Views & Visualizations', folder: 'otbi_visualizations' },
  { id: 'otbi_dashboards_sharing', title: '4. Dashboards, Custom Layouts & Sharing', folder: 'otbi_dashboards_sharing' }
];

const OIC_TOPIC_ORDER = [
  { id: 'oic_web_services_wsdl', title: '1. Web Services, SOAP/REST & WSDL', folder: 'oic_web_services_wsdl' },
  { id: 'oic_overview_styles', title: '2. OIC Overview, Styles & Lookups', folder: 'oic_overview_styles' },
  { id: 'oic_adapters', title: '3. OIC Adapters & Connections', folder: 'oic_adapters' },
  { id: 'oic_actions', title: '4. OIC Orchestration Actions', folder: 'oic_actions' },
  { id: 'oic_agents_fbdi', title: '5. Connectivity Agents & FBDI', folder: 'oic_agents_fbdi' },
  { id: 'oic_security_migration', title: '6. OIC Security, Roles & Migration', folder: 'oic_security_migration' }
];

const topicsData = [];

for (const t of TOPIC_ORDER) {
  const notePath = path.join(__dirname, 'SQL', t.folder, 'NOTES.md');
  if (fs.existsSync(notePath)) {
    const rawContent = fs.readFileSync(notePath, 'utf8');
    topicsData.push({
      id: t.id,
      title: t.title,
      folder: t.folder,
      track: 'SQL',
      content: rawContent,
      examples: allConceptExamples[t.folder] || {}
    });
  } else {
    console.warn(`Warning: ${notePath} not found!`);
  }
}

for (const t of PLSQL_TOPIC_ORDER) {
  const notePath = path.join(__dirname, 'PLSQL', t.folder, 'NOTES.md');
  if (fs.existsSync(notePath)) {
    const rawContent = fs.readFileSync(notePath, 'utf8');
    topicsData.push({
      id: t.id,
      title: t.title,
      folder: t.folder,
      track: 'PLSQL',
      content: rawContent,
      examples: allConceptExamples[t.folder] || {}
    });
  } else {
    console.warn(`Warning: ${notePath} not found!`);
  }
}

for (const t of BIP_TOPIC_ORDER) {
  const notePath = path.join(__dirname, 'BIP', t.folder, 'NOTES.md');
  if (fs.existsSync(notePath)) {
    const rawContent = fs.readFileSync(notePath, 'utf8');
    topicsData.push({
      id: t.id,
      title: t.title,
      folder: t.folder,
      track: 'BIP',
      content: rawContent,
      examples: allConceptExamples[t.folder] || {}
    });
  } else {
    console.warn(`Warning: ${notePath} not found!`);
  }
}

for (const t of OTBI_TOPIC_ORDER) {
  const notePath = path.join(__dirname, 'OTBI', t.folder, 'NOTES.md');
  if (fs.existsSync(notePath)) {
    const rawContent = fs.readFileSync(notePath, 'utf8');
    topicsData.push({
      id: t.id,
      title: t.title,
      folder: t.folder,
      track: 'OTBI',
      content: rawContent,
      examples: allConceptExamples[t.folder] || {}
    });
  } else {
    console.warn(`Warning: ${notePath} not found!`);
  }
}

for (const t of OIC_TOPIC_ORDER) {
  const notePath = path.join(__dirname, 'OIC', t.folder, 'NOTES.md');
  if (fs.existsSync(notePath)) {
    const rawContent = fs.readFileSync(notePath, 'utf8');
    topicsData.push({
      id: t.id,
      title: t.title,
      folder: t.folder,
      track: 'OIC',
      content: rawContent,
      examples: allConceptExamples[t.folder] || {}
    });
  } else {
    console.warn(`Warning: ${notePath} not found!`);
  }
}

const erpNotePath = path.join(__dirname, 'ERP', 'erp_basics', 'NOTES.md');
if (fs.existsSync(erpNotePath)) {
  topicsData.push({
    id: 'erp_basics',
    title: 'ERP Basics (5-Min Cheat Sheet)',
    folder: 'erp_basics',
    track: 'ERP',
    content: fs.readFileSync(erpNotePath, 'utf8'),
    examples: {}
  });
}

const frsNotePath = path.join(__dirname, 'FRS', 'frs_basics', 'NOTES.md');
if (fs.existsSync(frsNotePath)) {
  topicsData.push({
    id: 'frs_basics',
    title: 'FRS Basics (5-Min Cheat Sheet)',
    folder: 'frs_basics',
    track: 'FRS',
    content: fs.readFileSync(frsNotePath, 'utf8'),
    examples: {}
  });
}

const smartviewNotePath = path.join(__dirname, 'SMARTVIEW', 'smartview_basics', 'NOTES.md');
if (fs.existsSync(smartviewNotePath)) {
  topicsData.push({
    id: 'smartview_basics',
    title: 'Smart View Basics (5-Min Cheat Sheet)',
    folder: 'smartview_basics',
    track: 'SMARTVIEW',
    content: fs.readFileSync(smartviewNotePath, 'utf8'),
    examples: {}
  });
}

const publicDir = path.join(__dirname, 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

const practicalsPath = path.join(__dirname, 'sql_drills', 'practicals_master.json');
let practicalsData = [];
if (fs.existsSync(practicalsPath)) {
  practicalsData = JSON.parse(fs.readFileSync(practicalsPath, 'utf8'));
}

const bipMcqsPath = path.join(__dirname, 'BIP', 'bip_mcqs.json');
let bipMcqsData = [];
if (fs.existsSync(bipMcqsPath)) {
  bipMcqsData = JSON.parse(fs.readFileSync(bipMcqsPath, 'utf8'));
}

const sqlMcqsPath = path.join(__dirname, 'sql_drills', 'sql_mcqs.json');
let sqlMcqsData = [];
if (fs.existsSync(sqlMcqsPath)) {
  sqlMcqsData = JSON.parse(fs.readFileSync(sqlMcqsPath, 'utf8'));
}

const plsqlMcqsPath = path.join(__dirname, 'PLSQL', 'plsql_mcqs.json');
let plsqlMcqsData = [];
if (fs.existsSync(plsqlMcqsPath)) {
  plsqlMcqsData = JSON.parse(fs.readFileSync(plsqlMcqsPath, 'utf8'));
}

const erpMcqsPath = path.join(__dirname, 'ERP', 'erp_mcqs.json');
let erpMcqsData = [];
if (fs.existsSync(erpMcqsPath)) {
  erpMcqsData = JSON.parse(fs.readFileSync(erpMcqsPath, 'utf8'));
}

const otbiMcqsPath = path.join(__dirname, 'OTBI', 'otbi_mcqs.json');
let otbiMcqsData = [];
if (fs.existsSync(otbiMcqsPath)) {
  otbiMcqsData = JSON.parse(fs.readFileSync(otbiMcqsPath, 'utf8'));
}

const frsMcqsPath = path.join(__dirname, 'FRS', 'frs_mcqs.json');
let frsMcqsData = [];
if (fs.existsSync(frsMcqsPath)) {
  frsMcqsData = JSON.parse(fs.readFileSync(frsMcqsPath, 'utf8'));
}

const smartviewMcqsPath = path.join(__dirname, 'SMARTVIEW', 'smartview_mcqs.json');
let smartviewMcqsData = [];
if (fs.existsSync(smartviewMcqsPath)) {
  smartviewMcqsData = JSON.parse(fs.readFileSync(smartviewMcqsPath, 'utf8'));
}

const oicMcqsPath = path.join(__dirname, 'OIC', 'oic_mcqs.json');
let oicMcqsData = [];
if (fs.existsSync(oicMcqsPath)) {
  oicMcqsData = JSON.parse(fs.readFileSync(oicMcqsPath, 'utf8'));
}

const buildTimestamp = Date.now();

const dataJsPath = path.join(publicDir, 'topics-data.js');
const jsContent = `window.STAGE_GATE_DATA = ${JSON.stringify(topicsData, null, 2)};\nwindow.STAGE_GATE_PRACTICALS = ${JSON.stringify(practicalsData, null, 2)};\nwindow.STAGE_GATE_BIP_MCQS = ${JSON.stringify(bipMcqsData, null, 2)};\nwindow.STAGE_GATE_SQL_MCQS = ${JSON.stringify(sqlMcqsData, null, 2)};\nwindow.STAGE_GATE_PLSQL_MCQS = ${JSON.stringify(plsqlMcqsData, null, 2)};\nwindow.STAGE_GATE_ERP_MCQS = ${JSON.stringify(erpMcqsData, null, 2)};\nwindow.STAGE_GATE_OTBI_MCQS = ${JSON.stringify(otbiMcqsData, null, 2)};\nwindow.STAGE_GATE_FRS_MCQS = ${JSON.stringify(frsMcqsData, null, 2)};\nwindow.STAGE_GATE_SMARTVIEW_MCQS = ${JSON.stringify(smartviewMcqsData, null, 2)};\nwindow.STAGE_GATE_OIC_MCQS = ${JSON.stringify(oicMcqsData, null, 2)};`;
fs.writeFileSync(dataJsPath, jsContent, 'utf8');

const indexPath = path.join(publicDir, 'index.html');
if (fs.existsSync(indexPath)) {
  let html = fs.readFileSync(indexPath, 'utf8');
  html = html.replace(/src="topics-data\.js(?:\?v=\d+)?"/g, `src="topics-data.js?v=${buildTimestamp}"`);
  fs.writeFileSync(indexPath, html, 'utf8');
}

const swPath = path.join(publicDir, 'sw.js');
if (fs.existsSync(swPath)) {
  let sw = fs.readFileSync(swPath, 'utf8');
  sw = sw.replace(/const CACHE_NAME = 'stage-gate-offline-[^']*';/, `const CACHE_NAME = 'stage-gate-offline-v${buildTimestamp}';`);
  fs.writeFileSync(swPath, sw, 'utf8');
}

console.log(`Successfully compiled ${topicsData.length} topics with clean markdown and concept examples object. Cache-buster: ${buildTimestamp}`);
