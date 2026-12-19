# Web Services, SOAP/REST, XML, XSD & WSDL - Notes

## 1. Web Services Overview, SOAP vs. REST & Testing
- **What Is a Web Service?**: A standardized, platform-independent software interface that lets two applications exchange structured data over a network (usually HTTP/HTTPS) regardless of programming language or OS (e.g., Java talking to Oracle Fusion Cloud).
- **SOAP vs. REST (High-Yield Stage Gate Comparison)**:
  | Feature | **SOAP** *(Simple Object Access Protocol)* | **REST** *(Representational State Transfer)* |
  | :--- | :--- | :--- |
  | **Type** | Strict **protocol** with rigid rules | Lightweight **architectural style** |
  | **Data Format** | **XML only** (`Envelope` / `Header` / `Body` / `Fault`) | **JSON** *(most common)*, XML, plain text, HTML, binary |
  | **Contract / Metadata** | **WSDL** *(XML contract — strictly enforced)* | **OpenAPI / Swagger** *(JSON/YAML, optional)* or **WADL** |
  | **Transport Protocols** | **HTTP/HTTPS**, JMS, SMTP, TCP | **HTTP/HTTPS only** |
  | **Operations / Methods** | Custom operation names inside XML body (sent via HTTP `POST`) | Standard HTTP verbs: **`GET`, `POST`, `PUT`, `PATCH`, `DELETE`** |
  | **Security** | **WS-Security** (message-level encryption/signing) + SSL/TLS | **HTTPS/TLS**, OAuth 2.0, JWT, Basic Auth, API Keys |
  | **Caching & Payload** | Not HTTP-cacheable; heavier XML envelope | **`GET` is cacheable**; lighter JSON payload, faster |
  | **Statefulness** | Can be **stateless or stateful** | Strictly **stateless** (each request carries full context) |
  | **Best For** | Enterprise/banking transactions, strict contracts, legacy ERP | Cloud/mobile apps, microservices, modern Fusion Cloud APIs |
- **SOAP Message Structure (4 Elements)**:
  1. **`<soap:Envelope>`** *(Mandatory root)* — identifies the XML document as a SOAP message.
  2. **`<soap:Header>`** *(Optional)* — carries metadata such as WS-Security credentials, tokens, routing info, or transaction IDs.
  3. **`<soap:Body>`** *(Mandatory)* — carries the actual request/response payload data.
  4. **`<soap:Fault>`** *(Optional, inside Body)* — returns structured error details (`faultcode`, `faultstring`, `faultactor`, `detail`).
- **REST HTTP Verbs & Idempotency**:
  | Verb | Action | Safe? | Idempotent? |
  | :--- | :--- | :--- | :--- |
  | **`GET`** | Read resource(s) | Yes | **Yes** |
  | **`POST`** | Create a new resource | No | **No** *(repeating creates duplicates)* |
  | **`PUT`** | Replace entire resource | No | **Yes** |
  | **`PATCH`** | Partially update resource | No | Not guaranteed |
  | **`DELETE`** | Remove resource | No | **Yes** |
- **Common REST HTTP Status Codes (Classic MCQ)**:
  - **`2xx` Success**: `200 OK`, `201 Created` (`POST`), `202 Accepted` (async queued), `204 No Content` (`DELETE`/`PUT`).
  - **`4xx` Client Error**: `400 Bad Request`, `401 Unauthorized` *(missing/invalid auth)*, `403 Forbidden` *(authenticated but lacks permission)*, `404 Not Found`, `405 Method Not Allowed`, `409 Conflict`, `429 Too Many Requests`.
  - **`5xx` Server Error**: `500 Internal Server Error`, `502 Bad Gateway`, `503 Service Unavailable`, `504 Gateway Timeout`.
- **Testing Web Services**:
  - **SoapUI**: Industry-standard tool for **SOAP** (imports WSDL, auto-generates XML requests, tests WS-Security & SOAP Faults) — also supports REST.
  - **Postman / Insomnia**: Industry-standard GUI tools for **REST** (collections, OAuth tokens, environments, status assertions, `curl` export) — also supports raw SOAP `POST`.
  - **cURL**: Lightweight CLI tool for quick HTTP/API testing (`curl -X GET -u user:pass <url>`).
  - **OIC Built-In Test Console**: Directly execute active Trigger endpoints (`Test` button) inside OIC and inspect request/response payloads + Activity Stream!

## 2. XML & XSD Fundamentals
- **XML (eXtensible Markup Language)**: Self-descriptive hierarchical text format for storing and transporting structured data (tags are user-defined, **case-sensitive**).
  - **Well-Formed XML Rules** *(syntax validity — mandatory)*:
    1. Exactly **one single root element**.
    2. Every opening tag must have a matching closing tag (`<name>...</name>` or `<empty/>`).
    3. Tags are **case-sensitive** (`<Emp>` ≠ `<emp>`).
    4. Properly **nested** (no overlapping tags like `<a><b></a></b>`).
    5. All **attribute values must be quoted** (`id="101"`).
  - **Special Escaped Entities**: `&lt;` (`<`), `&gt;` (`>`), `&amp;` (`&`), `&quot;` (`"`), `&apos;` (`'`). Raw text blocks with symbols can be wrapped in **`<![CDATA[ ... ]]>`**.
  - **Namespaces (`xmlns`)**: Prevent tag-name collisions when combining multiple schemas (e.g., `xmlns:emp="http://example.com/hr"` → `<emp:ID>`).
  - **Well-Formed vs. Valid XML (Classic Trap!)**:
    - **Well-formed**: Follows XML syntax rules only.
    - **Valid**: Well-formed **AND** conforms to an **XSD** (or DTD) schema (correct element order, data types, mandatory fields, cardinality).
- **XSD (XML Schema Definition)**: XML-based schema language that defines the **structure, data types, element order, and constraints** of an XML document (file extension `.xsd`).
  - **Core XSD Elements & Compositors**:
    | Element / Attribute | Purpose |
    | :--- | :--- |
    | **`<xs:schema>`** | Root element; defines **`targetNamespace`** and namespace prefixes |
    | **`<xs:element>`** | Declares an XML element (`name`, `type`, `minOccurs`, `maxOccurs="unbounded"`) |
    | **`<xs:complexType>`** | Element containing **child elements and/or attributes** |
    | **`<xs:simpleType>`** | Leaf value with **restrictions** (e.g., `minLength`, `maxLength`, `pattern` regex, `enumeration`) |
    | **`<xs:sequence>`** | Child elements **MUST appear in the exact specified order** |
    | **`<xs:choice>`** | **Only ONE** of the listed child elements may appear |
    | **`<xs:all>`** | All child elements may appear in **any order**, each at most once (`maxOccurs="1"`) |
    | **`minOccurs` / `maxOccurs`** | Default is **`1`** for both (`minOccurs="0"` = optional; `maxOccurs="unbounded"` = repeating array) |
  - **Built-in XSD Data Types**: `xs:string`, `xs:integer`, `xs:decimal`, `xs:boolean`, `xs:date` (`YYYY-MM-DD`), `xs:dateTime` (`YYYY-MM-DDTHH:MM:SSZ`), `xs:time`.

## 3. WSDL Introduction & Document Anatomy
- **What Is WSDL?**: **Web Services Description Language** — XML-based machine-readable **contract** describing *what* a SOAP web service does, *where* it lives, and *how* to call it (extension `.wsdl`).
  - **WSDL 1.1** *(most common in Oracle Fusion/SOAP Adapter)* uses **`<definitions>`** and **`<portType>`**.
  - *(Note: WSDL 2.0 renamed `<definitions>` → `<description>` and `<portType>` → `<interface>`, `<port>` → `<endpoint>` — rare in legacy SOAP, good trivia).*
- **Abstract vs. Concrete Sections (Critical Stage Gate Exam Concept!)**:
  | Section | WSDL Elements | Defines |
  | :--- | :--- | :--- |
  | **Abstract *(What)*** | **`types`**, **`message`**, **`portType`** | Data structures, input/output messages, and logical operations (protocol-independent!) |
  | **Concrete *(How & Where)*** | **`binding`**, **`soap:binding`**, **`port`**, **`service`** | Wire protocol (`SOAP/HTTP`), encoding (`document/literal`), and live endpoint URL |
- **All 7+1 WSDL Elements in Exact Order**:
  1. **`<definitions>`** *(Root Element)*: Wraps the entire WSDL; declares `name`, **`targetNamespace`**, and XML namespaces (`xmlns:soap`, `xmlns:xsd`, `xmlns:tns`).
  2. **`<types>`**: Embeds or imports **`<xsd:schema>`** definitions specifying exact data types for request/response/fault payloads.
  3. **`<message>`**: Abstract definition of data communicated (request, response, or fault); contains one or more **`<part>`** elements pointing to an XSD type or element.
  4. **`<portType>`**: Defines the logical **interface** — a group of **`<operation>`** elements combining `<input>`, `<output>`, and `<fault>` messages.
     - **4 WSDL Operation Patterns**: **One-way** (input only), **Request-Response** *(most common: input → output)*, **Solicit-Response** (output → input), **Notification** (output only).
  5. **`<binding>`**: Links an abstract **`portType`** to a **concrete protocol** (e.g., SOAP over HTTP) and specifies how each operation's input/output is formatted.
  6. **`<soap:binding>`**: Child inside `<binding>` specifying **`transport`** (`http://schemas.xmlsoap.org/soap/http`) and **`style`** (**`document`** vs `rpc`).
     - **Style / Use Trap**: Modern SOAP/WS-I & Oracle Fusion use **`document` / `literal`** (clean XSD validation, wrapped payloads) — **NOT** legacy `rpc` / `encoded`.
     - Inside each `<operation>`, **`<soap:operation soapAction="..."/>`** sets the HTTP `SOAPAction` header, and `<soap:body use="literal"/>` defines literal XML serialization.
  7. **`<port>`**: Defines a **single concrete endpoint** by pairing a **`binding`** with a network address (**`<soap:address location="https://..."/>`**).
  8. **`<service>`**: Groups one or more related **`<port>`** elements into the published web service name.

![SOAP vs REST and WSDL Abstract vs Concrete Anatomy](/images/oic/oic_wsdl_anatomy.svg)

## 4. Annotated Sample WSDL Document
```xml
<definitions name="EmployeeService"
             targetNamespace="http://example.com/emp"
             xmlns:tns="http://example.com/emp"
             xmlns:xsd="http://www.w3.org/2001/XMLSchema"
             xmlns:soap="http://schemas.xmlsoap.org/wsdl/soap/"
             xmlns="http://schemas.xmlsoap.org/wsdl/">

  <!-- 1. ABSTRACT: Data types (XSD) -->
  <types>
    <xsd:schema targetNamespace="http://example.com/emp">
      <xsd:element name="GetEmpReq" type="xsd:string"/>
      <xsd:element name="GetEmpRes" type="xsd:string"/>
    </xsd:schema>
  </types>

  <!-- 2. ABSTRACT: Message definitions -->
  <message name="GetEmpInput"><part name="body" element="tns:GetEmpReq"/></message>
  <message name="GetEmpOutput"><part name="body" element="tns:GetEmpRes"/></message>

  <!-- 3. ABSTRACT: Logical operations (interface) -->
  <portType name="EmpPortType">
    <operation name="getEmployee">
      <input message="tns:GetEmpInput"/>
      <output message="tns:GetEmpOutput"/>
    </operation>
  </portType>

  <!-- 4. CONCRETE: Protocol & encoding binding -->
  <binding name="EmpSoapBinding" type="tns:EmpPortType">
    <soap:binding style="document" transport="http://schemas.xmlsoap.org/soap/http"/>
    <operation name="getEmployee">
      <soap:operation soapAction="http://example.com/emp/getEmployee"/>
      <input><soap:body use="literal"/></input>
      <output><soap:body use="literal"/></output>
    </operation>
  </binding>

  <!-- 5. CONCRETE: Service & endpoint URL -->
  <service name="EmployeeService">
    <port name="EmpSoapPort" binding="tns:EmpSoapBinding">
      <soap:address location="https://host.example.com/soa/EmployeeService"/>
    </port>
  </service>
</definitions>
```
- **Quick Reading Cheat Rule (Top-Down)**: `types` *(shape)* → `message` *(envelope parts)* → `portType` *(operations)* → `binding` + `soap:binding` *(HTTP/SOAP rules)* → `port` *(URL)* → `service` *(published name)*.
