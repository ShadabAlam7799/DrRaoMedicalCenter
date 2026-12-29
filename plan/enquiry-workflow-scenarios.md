# Enquiry workflow scenarios

Use this guide to trace what happens to **one enquiry** after a visitor, coordinator or admin takes an action. The examples show choices staff can make. A coordinator can also close an open enquiry at any stage. You can combine scenarios without creating a new enquiry.

For example, follow a CellDNA visitor from [automatic assignment](#3-consultation-owner-assignment) through [a transfer to Dr Rao](#16-the-receiving-team-accepts), [booking](#20-booking-with-or-without-qualification) and [payment](#24-an-admin-records-payment).

| Find a scenario | What it covers |
| --- | --- |
| [Intake and routing](#intake-and-routing) | 1–7 · Consent, retries and all five enquiry types |
| [Contact and follow-ups](#contact-and-follow-ups) | 8–14 · Replies, qualification, WhatsApp, deadlines and escalation |
| [Cross-brand referrals](#cross-brand-referrals) | 15–19 · Sharing, transfer, refusal, cancellation and booking restrictions |
| [Appointments and payment](#appointments-and-payment) | 20–25 · Direct booking, rescheduling, missed visits, attendance and conversion |
| [Closure and privacy](#closure-and-privacy) | 26–30 · Four closure reasons, record retention, withdrawal and privacy review |
| [Access and updates](#access-and-updates) | 31–32 · Role restrictions and conflicting edits |

**How to read the diagrams**

- **Stage** tracks progress. **Owner** identifies the person or desk responsible. **Referral status** tracks a separate sharing decision.
- An enquiry has **one current task**. A new task replaces the previous one. Clearing the task removes the record from Follow-ups while keeping its enquiry history.
- **Two staffed hours** count Monday–Friday, 09:00–18:00 IST. **24 hours** includes nights and weekends.
- The diagrams describe the current demo. The manual assignment option in the [workflow overview](enquiry-workflow.md#proposed-option-for-manual-assignment) remains a proposal.

## Intake and routing

### 1. A visitor submits an enquiry

```mermaid
flowchart TD
    A["Visitor submits form"] --> B{"Contact permission given?"}
    B -->|No| C["Stop · no enquiry created"]
    B -->|Yes| D{"Valid form and contact details?"}
    D -->|No| E["Correct the form and resubmit"]
    E --> A
    D -->|Yes| T{"New ticket?"}
    T -->|No| U["Check for a retry in scenario 2"]
    T -->|Yes| F["Create New enquiry"]
    F --> G["Assign owner and log permission"]
    G --> H["First response due in two staffed hours"]
```

The originating brand becomes the current team. Selecting **Referral** as the source records how the visitor found the brand. A cross-brand handoff requires a separate decision in scenario 15.

### 2. The form is submitted twice

```mermaid
flowchart TD
    A["Valid submission"] --> B{"Has this ticket been used?"}
    B -->|No| C["Create a new enquiry"]
    B -->|Yes| D{"Submitted details match the stored record?"}
    D -->|Yes| E["Return the existing enquiry ID"]
    D -->|No| F["Reject the conflicting submission"]
    F --> G["Use a fresh form for a different request"]
```

The ticket identifies a retry. A new ticket can create a separate enquiry for the same contact.

### 3. Consultation owner assignment

```mermaid
flowchart TD
    A["New consultation"] --> B{"Which brand received it?"}
    B -->|Dr Rao Medical Center| C["Ananya Rao"]
    B -->|Bangalore Stem Cell Foundation| D["Kiran Das"]
    B -->|CellDNA India| E["Maya Shah"]
    C --> F["Owner handles first response"]
    D --> F
    E --> F
```

The backend uses fixed names. It does not check availability, rotate assignments or prompt staff to choose an owner.

### 4. A research enquiry reaches the Research desk

```mermaid
flowchart TD
    A["Research enquiry from any brand"] --> B["Research desk"]
    B --> C["Record contact"]
    C --> D{"More information needed?"}
    D -->|Yes| E["Set follow-up"]
    E --> C
    D -->|No| F["Close as Completed"]
```

This is one example of handling a research request. Research, Partnership, Clinical question and General enquiries can use follow-ups and referrals. Only consultations can be qualified or booked.

### 5. A partnership request needs another team

```mermaid
flowchart TD
    A["Partnership enquiry"] --> B["Business desk records contact"]
    B --> C{"Can this brand handle it?"}
    C -->|Yes| D["Coordinate next steps and follow up"]
    C -->|No| E["Ask permission for a cross-brand referral"]
    E -->|Permission granted| I["Pending transfer"]
    I -->|Receiving team accepts| F["New brand · still Business desk"]
    E -->|Permission refused| G["Original brand keeps the request"]
    D --> H["Close when complete"]
```

### 6. A visitor asks a clinical question

```mermaid
flowchart TD
    A["Clinical question"] --> B["Clinical reviewer"]
    B --> C["Human review"]
    C --> D["Record contact"]
    D --> E{"Further coordination needed?"}
    E -->|Yes| F["Schedule a follow-up"]
    E -->|No| G["Close with the appropriate reason"]
```

The enquiry drawer excludes clinical questions from message classification. For other types, a classification suggestion leaves the saved type and owner unchanged.

### 7. A general enquiry needs manual review

```mermaid
flowchart TD
    A["General enquiry"] --> B["System assigns Manual review"]
    B --> C["Current team reviews the request"]
    C --> D{"Can the team help?"}
    D -->|Yes| E["Record contact and follow up"]
    D -->|Another brand may help| F["Request referral permission"]
    D -->|Outside scope| G["Close as Out of scope"]
```

**Manual review** is the assigned owner label. There is no unassigned queue or manual owner picker.

## Contact and follow-ups

### 8. A coordinator responds for the first time

```mermaid
flowchart TD
    A["New enquiry"] --> B{"Coordinator action"}
    B -->|Record contact| C["Save first response time"]
    B -->|Record first reply on task| C
    C --> D["Contacted · follow up in 24 hours"]
    D -->|Record contact again before booking| E["Keep first response time"]
    E --> F["Reset follow-up to 24 hours from latest contact"]
```

### 9. A coordinator qualifies a consultation

```mermaid
flowchart TD
    A["Unbooked consultation"] --> B["Mark qualified"]
    B --> C{"First response already recorded?"}
    C -->|No| D["Record first response and set 24-hour follow-up"]
    C -->|Yes| E["Keep existing task or lack of task"]
    D --> F["Qualified"]
    E --> F
    F -->|Record contact again| G["Still Qualified · follow up in 24 hours"]
```

Qualification can be the first recorded action. It does not reserve a visit.

### 10. A WhatsApp enquiry receives an acknowledgement

```mermaid
flowchart TD
    A["WhatsApp intake"] --> B["Save visitor message"]
    B --> C["Simulate acknowledgement in English or Arabic"]
    C --> D["Still New · first response task remains"]
    D --> E["Team saves a reply"]
    E --> F["Contacted · follow up in 24 hours"]
```

The automatic acknowledgement does not count as the first staff response. The demo sends no external messages.

### 11. A new WhatsApp message arrives during follow-up

```mermaid
flowchart TD
    A["Open WhatsApp enquiry"] --> B["Simulate incoming message"]
    B --> C["Replace task with Reply to message"]
    C --> D["Due in two staffed hours"]
    D --> E["Save team reply"]
    E --> F["Follow up in 24 hours"]
    F -->|Visitor writes again| B
```

If a visit is already booked, these messages can replace its check-in reminder. The appointment time stays the same. After an accepted transfer, the destination cannot see the original chat and only an admin can save new messages.

### 12. A coordinator sets or moves a reminder

```mermaid
flowchart TD
    A["Open enquiry with or without a task"] --> B["Set follow-up"]
    B --> C{"Future time less than 366 days away?"}
    C -->|No| D["Keep current task and choose another time"]
    D --> B
    C -->|Yes| E["Replace task with Follow up at chosen time"]
    E --> F["Stage and appointment time stay unchanged"]
```

Scheduling before first contact replaces the first response reminder. The enquiry remains New until a response is recorded.

### 13. A coordinator finishes the current task

```mermaid
flowchart TD
    A["Task with a due time"] --> B{"First response on record?"}
    B -->|No| C["Record first reply"]
    C --> D["Contacted · follow up in 24 hours"]
    B -->|Yes| E["Complete task"]
    E --> F["Clear task and leave Follow-ups"]
    F --> G["Enquiry stays open at its current stage"]
```

This rule also applies to **Confirm handoff**. Completing an appointment check-in leaves attendance unchanged.

### 14. Nobody responds by the deadline

```mermaid
flowchart TD
    A["Friday 17:00 IST · new enquiry"] --> B["One staffed hour remains on Friday"]
    B --> C["First response due Monday 10:00 IST"]
    C --> D{"Task still pending past deadline?"}
    D -->|No| E["No escalation for this task"]
    D -->|Yes| F["Log a backup notification in the demo inbox"]
    F --> G["Same owner and overdue task remain"]
    G --> H["A replacement task can escalate again"]
```

The scheduler checks about every 30 seconds and flags each overdue task once. It does not close the enquiry or reassign the owner.

## Cross-brand referrals

### 15. A visitor permits sharing with another brand

```mermaid
flowchart TD
    A["Open enquiry before booking"] --> B["Select another organisation"]
    B --> C["Visitor agrees · Grant permission"]
    C --> D["Referral Pending"]
    D --> E["Origin keeps ownership and current task"]
    D --> F["Destination can review limited details"]
    D --> G["Booking waits for acceptance or cancellation"]
```

This can happen before first contact. The receiving team can see contact and coordination details. The original note, chat, activity history, city and campaign stay hidden from that team.

### 16. The receiving team accepts

```mermaid
flowchart TD
    A["CellDNA consultation · Maya Shah"] --> B["Pending referral to Dr Rao Medical Center"]
    B --> C["Destination team or admin selects Accept handoff"]
    C --> D["Accepted · Dr Rao team takes over"]
    D --> E["Owner becomes Ananya Rao"]
    E --> F["Confirm handoff due in two staffed hours"]
    F --> G{"First response already recorded?"}
    G -->|No| H["Record first reply · follow up in 24 hours"]
    G -->|Yes| I["Complete task · clear reminder"]
```

Acceptance preserves the stage, origin and source. It immediately allows booking, even before the handoff task is complete. The new owner comes from the same routing rules as intake. An accepted referral cannot be forwarded again.

### 17. The visitor refuses referral permission

```mermaid
flowchart TD
    A["Visitor refuses sharing"] --> B["Coordinator selects Record refusal"]
    B --> C["Referral Declined · no destination access"]
    C --> D["Same owner, stage and task"]
    D -->|Continue locally| E["Follow up or book a consultation"]
    D -->|Visitor later agrees before booking| F["Grant permission · Pending"]
```

**Declined** here describes the referral. Closing the enquiry as Declined is a separate action.

### 18. The sending team cancels a pending handoff

```mermaid
flowchart TD
    A["Pending · destination has limited access"] --> B["Current team or admin selects Cancel handoff"]
    B --> C["Referral Declined · remove destination access"]
    C --> D["Current team keeps the enquiry"]
    D --> E{"Next step?"}
    E -->|Continue locally| F["Resume coordination or book"]
    E -->|Try another transfer| G["Select destination and record a new decision"]
```

The receiving team can accept a pending handoff. The sender records a visitor refusal or cancels the handoff.

### 19. A coordinator tries to book during a transfer

```mermaid
flowchart TD
    A["Unbooked consultation"] --> B{"Referral status?"}
    B -->|Pending| C["Book consultation unavailable"]
    C -->|Destination accepts| D["Receiving team can book"]
    C -->|Sender cancels| E["Original team can book"]
    B -->|Accepted| D
    B -->|None or Declined| E
    D --> F["Booked · no new referral available"]
    E --> F
```

While the referral is pending, the original team can still record contact, qualify the consultation and schedule follow-ups. Closure and permission withdrawal also end a pending transfer, but both stop booking.

## Appointments and payment

### 20. Booking with or without qualification

```mermaid
flowchart TD
    A{"Consultation stage?"} -->|New| B["Book directly · record first response"]
    A -->|Contacted| C["Book without qualifying"]
    A -->|Qualified| D["Book after qualification"]
    B --> E["Booked"]
    C --> E
    D --> E
    E --> F["Appointment check-in due at visit time"]
```

Choose a future time less than 366 days away. A direct booking leaves the qualification flag unset. Once booked, the drawer hides **Record contact** and **Mark qualified**.

### 21. A visitor changes the visit time

```mermaid
flowchart TD
    A["Booked for Tuesday · not yet attended"] --> B["Select a future Thursday slot"]
    B --> C{"Which action?"}
    C -->|Reschedule| D["Visit moves to Thursday"]
    D --> E["Check-in now due Thursday"]
    C -->|Set follow-up| F["Visit stays on Tuesday"]
    F --> G["Thursday reminder replaces Tuesday check-in"]
```

### 22. A visitor misses or cancels a visit

```mermaid
flowchart TD
    A["Booked · no attendance recorded"] --> B{"Coordinator decision"}
    B -->|Try again| C["Set follow-up · keep booking"]
    B -->|Agree on another visit| D["Reschedule · replace booking time"]
    B -->|Stop pursuing request| E["Close enquiry with appropriate reason"]
    E --> F["Remove unattended appointment and clear task"]
    B -->|No action| G["Stage stays Booked"]
    G --> H["Pending check-in becomes overdue after visit time"]
```

There is no dedicated no-show status or standalone appointment cancellation action. Closing the enquiry also ends normal coordination.

### 23. A visitor attends the consultation

```mermaid
flowchart TD
    A["Booked consultation"] --> B{"Coordinator action"}
    B -->|Complete task| C["Still Booked · check-in cleared"]
    C --> D["Simulate attendance"]
    B -->|Simulate attendance| D
    D --> E["Attended · keep appointment"]
    E --> F["Post-visit follow-up due in 24 hours"]
```

Attendance is simulated manually. The demo checks that a booking exists and has no prior attendance. It does not wait for the booked time.

### 24. An admin records payment

```mermaid
flowchart TD
    A["Open enquiry after attendance"] --> B{"Admin and no prior payment?"}
    B -->|No| C["Payment unavailable"]
    B -->|Yes| D["Enter simulated payment in INR"]
    D --> E{"Whole amount from 1 to 10,000,000?"}
    E -->|No| D
    E -->|Yes| F["Converted · clear current task"]
    F --> G["Credit the delivering brand and retain visit"]
    G -->|Optional| H["Close as Completed"]
```

For the transfer in scenario 16, CellDNA keeps the enquiry origin and Dr Rao receives the revenue credit. **Converted** stays open until explicitly closed, so a coordinator can still schedule another follow-up.

### 25. The visit ends without a payment

```mermaid
flowchart TD
    A["Attended · no payment recorded"] --> B{"Next step?"}
    B -->|More coordination| C["Set another follow-up"]
    B -->|Complete task| D["Attended · no task pending"]
    B -->|Finish enquiry| E["Close as Completed"]
    C --> G2["Attended · follow-up pending"]
    G2 -->|Complete task| D
    D -->|Admin records payment later| F["Converted"]
    E --> G["Retain visit · payment entry unavailable"]
```

## Closure and privacy

### 26. A team chooses a closure reason

```mermaid
flowchart TD
    A["Close enquiry"] --> B{"Why stop coordination?"}
    B -->|Request handled| C["Completed"]
    B -->|Visitor unreachable| D["No response"]
    B -->|Service unavailable| E["Out of scope"]
    B -->|Visitor declines to proceed| F["Declined"]
    C --> G["Closed · reason saved and task cleared"]
    D --> G
    E --> G
    F --> G
```

Each reason is a manual choice. The application does not require a fixed number of contact attempts. There is no reopen action.

### 27. An enquiry closes during a referral or after booking

```mermaid
flowchart TD
    A["Close enquiry and clear task"] --> B{"Referral pending?"}
    B -->|Yes| C["Mark Declined · remove pending access"]
    B -->|No| D["Keep existing referral status"]
    C --> E{"Appointment status?"}
    D --> E
    E -->|None| F["No appointment to keep"]
    E -->|Booked only| G["Remove appointment"]
    E -->|Attended| H["Keep visit and any payment"]
```

Normal closure keeps the current team, including an accepted destination. Contact permission can still be withdrawn after closure.

### 28. A visitor withdraws contact permission

```mermaid
flowchart TD
    A["Permission still on record"] --> B["Withdraw contact and sharing permission"]
    B --> C{"Confirm withdrawal?"}
    C -->|Cancel| D["Leave record unchanged"]
    C -->|Confirm| E["Closed · Permission withdrawn"]
    E --> F["Stop outreach and clear task"]
    F --> G{"Did the visitor attend?"}
    G -->|Yes| H["Keep visit and any payment"]
    G -->|No| I["Remove any booking"]
    H --> J["Original brand · Privacy desk"]
    I --> J
```

The current team, origin team or admin can record withdrawal. The action applies even if the enquiry was already closed for another reason.

### 29. Permission is withdrawn after a referral

```mermaid
flowchart TD
    A{"Referral before withdrawal?"} -->|Pending| B["Stop sharing before acceptance"]
    A -->|Accepted| C["Remove receiving team ownership and access"]
    A -->|Declined| D["No active sharing to stop"]
    B --> E["Referral Withdrawn"]
    C --> E
    D --> E
    E --> F["Closed · return to original brand for privacy review"]
```

Withdrawal closes the whole enquiry. To stop only a pending transfer while continuing local contact, use **Cancel handoff** in scenario 18.

### 30. An admin completes the privacy review

```mermaid
flowchart TD
    A["Withdrawn · privacy review pending"] --> B["Admin selects Complete privacy task"]
    B --> C["Record review time and activity"]
    C --> D["Privacy review complete"]
    D --> E["Enquiry remains Closed · no outreach"]
```

Privacy review is tracked separately from the regular Follow-ups list. An admin can record completion once.

## Access and updates

### 31. A staff member opens an enquiry

```mermaid
flowchart TD
    A{"Staff role?"} -->|Admin| B["Full access subject to workflow rules"]
    A -->|Management| C["Read only"]
    A -->|Marketing| D["Aggregate reporting only"]
    A -->|Brand team| E{"Relationship to enquiry?"}
    E -->|Current team| F["Coordinate active enquiry"]
    E -->|Pending destination| G["Limited details and Accept handoff"]
    E -->|Origin after transfer| H["View history and record withdrawal"]
    E -->|Unrelated| I["No access"]
```

A receiving team keeps its limited view even after acceptance. The origin can see the original history after transfer but cannot manage the receiving team's ordinary tasks.

### 32. Two people update the same enquiry

```mermaid
sequenceDiagram
    participant A as Coordinator
    participant S as CRM
    participant B as Admin
    A->>S: Open enquiry
    S-->>A: Version 4
    B->>S: Save an update to version 4
    S-->>B: Saved as version 5
    A->>S: Submit changes based on version 4
    S-->>A: Conflict · refresh required
    A->>S: Refresh and review version 5
    A->>S: Submit if the action still applies
    S-->>A: Save if version and permissions still match
```

The overdue scheduler also changes the record version. Refreshing protects a more recent update from being overwritten.

## Implementation references

- [Intake and workflow rules](../backend/domain.py) define owner selection, stages, task deadlines, visibility and transfer decisions.
- [API and scheduler](../backend/main.py) handle ticket retries, version conflicts and overdue notifications.
- [Enquiry drawer](../frontend/src/Detail.jsx) shows which actions are available at each step. [Screen filters](../frontend/src/main.jsx) determine which lists include the record.
- [Workflow tests](../tests/test_workflow.py) cover consent, handoffs, payment attribution, WhatsApp, permissions and weekend deadlines.
