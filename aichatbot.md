# Visitor assistant

**The chatbot can use AI to choose an answer. Every reply comes from a predefined FAQ.** Dr Rao Medical Center, Bangalore Stem Cell Foundation and CellDNA India share the same six answers in English and Arabic.

For example, “How can I book a visit?” and “Can I arrange an appointment?” get the same reply when both match `appointment`. The assistant directs the visitor to select **Consultation** on the enquiry form. It cannot check availability or confirm a booking.

## How a question gets answered

```mermaid
flowchart TD
    Visitor["Visitor asks a question"] --> Screen["Check for clinical terms and private details"]
    Screen -->|Pattern match| Review["Local review · select Other"]
    Screen -->|No match| Ready{"AI provider configured?"}
    Ready -->|Yes| Model["Ask the model for one FAQ label"]
    Ready -->|No| Rules["Local rules · match keywords"]
    Model -->|Valid label| FAQ["Look up the predefined reply"]
    Model -->|Error or invalid label| Rules
    Review --> FAQ
    Rules --> FAQ
    FAQ --> Answer["Show the reply in the selected site language"]
```

The [chat widget](frontend/src/Intake.jsx) sends the current question, brand and language to [`POST /api/assist`](backend/main.py) in `chat` mode. The [backend](backend/assistant.py) gives the model the question and permitted FAQ labels. The backend then looks up the answer in the site’s selected language.

Earlier messages remain visible while the page is open. Each request contains only the latest question, so a follow-up such as “What about Saturday?” has no prior booking context. The chatbot does not search the brand pages or save conversations as CRM enquiries.

> Use fictional details only. The local checks catch certain clinical terms, email markers, long digit strings and URLs. Other text can reach the configured provider. The filters can miss sensitive details.

## How to tell whether AI was used

The local app reported **DeepSeek** with model `deepseek-flash` configured when this guide was written. The heading shows configuration status. **Read the label beneath each reply** to see how that particular question was handled.

| Reply label | What happened |
| --- | --- |
| `deepseek` | DeepSeek returned a valid FAQ label. The app displayed the corresponding stored answer. |
| `Local rules` | Keyword matching selected the category because the provider was offline, unavailable or returned an invalid answer. A provider error may appear alongside the label. |
| `Local review` | A local check flagged the question and selected the Other reply without calling the model. This label does not mean a staff member reviewed the message. |

An administrator can use **Settings → AI connection → Test connection** to check the provider. A live test can incur usage charges. A successful test confirms connectivity at that moment. Individual chat requests can still use local handling.

## The six FAQ categories

| Category | Example question | What the reply covers |
| --- | --- | --- |
| `contact` | How do I reach the team? | Select a country and submit the contact form. |
| `referral` | Can I decline a referral? | Sharing requires permission, which the visitor can decline or withdraw. |
| `appointment` | How do I request a visit? | Choose Consultation and wait for a coordinator to arrange a time. |
| `partnership` | Can my institute collaborate with you? | Choose Research or Partnership on the form. |
| `languages` | هل يمكنني استخدام اللغة العربية؟ | Switch between Arabic and English at the top of the page. |
| `other` | Can a clinician answer my question? | Contact a coordinator through the form and leave out medical details. |

## Proposed upgrades for lead generation

These features are proposals. Today, a visitor must submit **Send an enquiry** separately to create a CRM record.

| Phase | Proposed capability | When a person takes over |
| --- | --- | --- |
| 1. Brand-specific answers | Use retrieval-augmented generation (RAG) to find relevant passages in the current brand’s approved content. Generate an English or Arabic answer with a link to its source. | Staff approve the content. If a source is missing or conflicting, offer contact with a coordinator. Route medical questions to a clinician. |
| 2. Conversational follow-up | Remember the current session’s context, ask clarifying questions and suggest an enquiry type based on visitor intent. | The visitor confirms the type and corrects any misunderstanding. A coordinator handles unresolved requests. |
| 3. Consent-based CRM intake | Collect the required fields in a structured form within chat, show a summary and submit through the existing `/api/intake` endpoint after confirmation and contact permission. | The visitor confirms submission. The configured owner follows up. Sharing with another brand requires separate permission. |

**Recommended first step.** Pilot brand-specific administrative answers on one site. Test the same questions in English and Arabic, including a question the approved material cannot answer. Check that each response cites the correct brand or offers a handoff. Keep the existing enquiry form as the route into the CRM during the pilot.
