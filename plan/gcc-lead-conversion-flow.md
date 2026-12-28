# How a GCC visitor becomes a qualified lead

A visitor becomes an **enquiry** when they request a reply and give permission to contact them. The team counts a **qualified lead** when it confirms the request fits an available service and agrees on a next step with the person.

```mermaid
graph TD
    Social["Social media<br/>Posts and approved ads"] --> Page
    Search["Search engines<br/>SEO and paid search"] --> Page
    Answers["Direct answers and AI citations<br/>AEO and GEO"] --> Page

    Page["Visitor opens the relevant<br/>Arabic or English service page"]
    Page --> Request{"Requests a reply and<br/>permits contact?"}
    Request -->|No| Browse["Visitor can keep reading<br/>No outreach"]
    Request -->|Yes| Contact["Sends a short form or<br/>an approved WhatsApp message"]
    Contact --> Enquiry["New CRM enquiry<br/>Record permission and original source"]

    Enquiry --> Route{"What does the person need?"}
    Route -->|Appointment| Medical["Dr Rao Medical Center<br/>Coordinator checks the request<br/>and service availability"]
    Route -->|Research| Research["Bangalore Stem Cell Foundation<br/>Research team checks the institution<br/>and collaboration question"]
    Route -->|Partnership| Business["CellDNA India<br/>Business team checks the contact's<br/>role and shared objective"]

    Medical --> Reply
    Research --> Reply
    Business --> Reply
    Reply{"Did the team reach the person?"}
    Reply -->|Yes| Check
    Reply -->|No| Follow["Follow up once after 24 hours<br/>if permission is still active"]
    Follow -->|Replies| Check
    Follow -->|Still no reply| Close
    Check{"Has the team confirmed a fit<br/>and agreed on a next step?"}
    Check -->|Yes| Lead["Qualified lead<br/>Count the enquiry once"]
    Check -->|No| Close["Close as unqualified<br/>Record the reason"]
    Lead --> Outcome["Arrange the consultation or meeting<br/>Track booking and attendance separately"]

    classDef source fill:#EFF6FF,stroke:#2563EB,color:#1E3A8A
    classDef decision fill:#FFFBEB,stroke:#B45309,color:#78350F
    classDef intake fill:#E0F2FE,stroke:#0369A1,color:#0C4A6E,stroke-width:2px
    classDef qualified fill:#DCFCE7,stroke:#15803D,color:#14532D,stroke-width:3px
    classDef stopped fill:#F1F5F9,stroke:#64748B,color:#334155
    class Social,Search,Answers source
    class Request,Route,Reply,Check decision
    class Enquiry intake
    class Lead qualified
    class Browse,Close stopped
```

## Example journey

A visitor in Riyadh finds an Arabic appointment guide on Instagram and requests a reply through WhatsApp. The CRM records **Instagram** as the discovery source and **WhatsApp** as the contact method. When the Dr Rao coordinator confirms the requested service is available and the visitor agrees to discuss appointment times, the enquiry becomes **one qualified lead**. A confirmed booking and attendance are later outcomes.

## Rules for every route

- Aim to reply within two staffed hours. Stop outreach and sharing immediately if the person withdraws permission.
- Obtain separate permission before sharing an enquiry with another organisation. Keep the same enquiry ID and original source.
- Keep medical reports out of public forms and chats. Route clinical questions to an authorised reviewer through a secure channel. Lead qualification does not establish clinical suitability.

This diagram follows the [GCC lead generation strategy](gcc-lead-generation-strategy.md). The current demo supports qualification for consultations only. Research and partnership qualification are proposed business steps.
