# Web Services, SOAP/REST, XML, XSD & WSDL - Notes

## 1. Web Services, SOAP vs. REST & Testing
- **Web Services**: Set of protocols and standards allowing different apps to exchange data over the internet (**platform-independent** and **programming-language-independent**; `Client ↔ Internet ↔ Server`). Two types: **SOAP** and **REST**.
- **SOAP vs. REST (Core Comparison)**:
  | Feature | **SOAP** *(Simple Object Access Protocol)* | **REST** *(Representational State Transfer)* |
  | :--- | :--- | :--- |
  | **Type** | Lightweight **XML-based protocol** (**W3C recommended**) | **Architectural principles** (no extra messaging layer) |
  | **Data Format** | **XML only** | JSON *(most common)*, XML, plain text |
  | **Contract** | **WSDL** (strict XML contract) | OpenAPI / Swagger *(optional)* |
  | **State / ID** | Stateful or stateless; works over HTTP *(also JMS/SMTP)* | **Stateless**; data/functions are **resources** accessed via **URIs/URLs** |
  | **Operations** | Custom XML operations inside HTTP `POST` | **5 REST Methods in OIC**: **`GET`**, **`PUT`**, **`POST`**, **`DELETE`**, **`PATCH`** |
  | **Security** | **WS-Security** + HTTPS/TLS | HTTPS/TLS, OAuth 2.0, Basic Auth, API Keys |
- **SOAP Envelope Structure (4 Elements)**:
  1. **`<soap:Envelope>`** *(root — declares `xmlns:soap` & optional `soap:encodingStyle`)*
  2. **`<soap:Header>`** *(optional — WS-Security tokens, routing metadata)*
  3. **`<soap:Body>`** *(mandatory — request/response payload)*
  4. **`<soap:Fault>`** *(optional, inside Body — structured error info)*
- **REST Methods in OIC (Idempotency Quick Check)**:
  - **`GET`** (read, idempotent), **`POST`** (create, **NOT idempotent**), **`PUT`** (replace, idempotent), **`PATCH`** (partial update), **`DELETE`** (remove, idempotent).
- **Testing Web Services**: **SoapUI** *(imports WSDL, tests SOAP/WS-Security)* and **Postman** *(tests REST APIs, headers, OAuth)*.

## 2. XML & XSD Overview
- **XML (eXtensible Markup Language)**:
  - Markup language designed to **store and transport data**.
  - **Self-descriptive**, **W3C recommendation**, **case-sensitive** (`<Book>` ≠ `<book>`), **user-defined tags allowed**.
  - **Well-Formed vs. Valid (Exam Trap)**: **Well-formed** = basic syntax OK (single root, properly nested/closed tags, quoted attributes). **Valid** = well-formed **AND** conforms to an **XSD** schema.
- **XSD (XML Schema Definition)**:
  - Defines the **structure of an XML document** — specifically **4 aspects**:
    1. **Elements and attributes** that can appear
    2. **Number and order** of child elements (`<xs:sequence>` = exact order, `<xs:choice>` = pick one, `<xs:all>` = any order once; `minOccurs`/`maxOccurs` default = **`1`**)
    3. **Data types** of elements and attributes (`string`, `integer`, `float`, `decimal`, `boolean`, `date`)
    4. **Default and fixed values** for elements and attributes

## 3. WSDL Introduction & All Elements
- **What Is WSDL?**: XML-based interface describing a web service's **messages, bindings, operations, and endpoint/location**.
- **8 Core Elements (Abstract vs. Concrete)**:
  | Section | Element | Purpose |
  | :--- | :--- | :--- |
  | **Root** | **`<definitions>`** | Root of all WSDL documents; defines service name, `targetNamespace`, `xmlns`, `xmlns:soap`, `xmlns:tns`, `xmlns:xsd` |
  | **Abstract *(What)*** | **`<types>`** | Defines data types shared between sender & receiver via **`<schema>`** (`<element>`, `<complexType>`, `<all>`/`<sequence>`) |
  | **Abstract *(What)*** | **`<message>`** | Input/output/fault message definitions (`<part>` pointing to XSD types) |
  | **Abstract *(What)*** | **`<portType>`** & **`<operation>`** | Logical interface grouping **`<operation>`** elements (Request-Response, One-way) |
  | **Concrete *(How)*** | **`<binding>`** & **`<soap:binding>`** | Links `portType` to **SOAP/HTTP** transport (`style="document"`, `use="literal"`, `soapAction`) |
  | **Concrete *(Where)*** | **`<port>`** | Single endpoint pairing a `binding` with **`<soap:address location="..."/>`** |
  | **Concrete *(Where)*** | **`<service>`** | Groups supported `<port>` elements; also holds **`<documentation>`** (human-readable text) |

![SOAP vs REST and WSDL Abstract vs Concrete Anatomy](/images/oic/oic_wsdl_anatomy.svg)

## 4. Compact Sample WSDL Reading Order (`HelloService`)
```xml
<definitions name="HelloService" targetNamespace="http://examples.com/Hello"
             xmlns:tns="http://examples.com/Hello" xmlns:xsd="http://www.w3.org/2001/XMLSchema"
             xmlns:soap="http://schemas.xmlsoap.org/wsdl/soap/" xmlns="http://schemas.xmlsoap.org/wsdl/">
  <types>
    <schema targetNamespace="http://examples.com/stockquote.xsd" xmlns="http://www.w3.org/2001/XMLSchema">
      <element name="SamplePrice"><complexType><all><element name="price" type="float"/></all></complexType></element>
    </schema>
  </types>
  <message name="sayHelloRequest"><part name="firstName" type="xsd:string"/></message>
  <message name="sayHelloResponse"><part name="greeting" type="xsd:string"/></message>
  <portType name="Hello_PortType"><operation name="sayHello"><input message="tns:sayHelloRequest"/><output message="tns:sayHelloResponse"/></operation></portType>
  <binding name="Hello_Binding" type="tns:Hello_PortType">
    <soap:binding style="document" transport="http://schemas.xmlsoap.org/soap/http"/>
    <operation name="sayHello"><soap:operation soapAction="sayHello"/><input><soap:body use="literal"/></input><output><soap:body use="literal"/></output></operation>
  </binding>
  <service name="Hello_Service">
    <documentation>WSDL File for HelloService</documentation>
    <port name="Hello_Port" binding="tns:Hello_Binding"><soap:address location="http://www.examples.com/SayHello/"/></port>
  </service>
</definitions>
```
- **Exam Cheat Order**: `definitions` → `types` → `message` → `portType` *(operations)* → `binding`/`soap:binding` → `port` *(endpoint URL)* → `service` *(+ `<documentation>`)*.
