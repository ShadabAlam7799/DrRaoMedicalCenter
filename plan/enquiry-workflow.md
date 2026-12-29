# How enquiries, follow-ups, appointments and referrals work

**One enquiry can appear in all four screens at once.** Each screen reads the same record. The enquiry stage tells you how far the request has progressed. The task tells you what to do next. The referral tells you which team has been asked to take over.

| Screen | Which enquiries appear? |
| --- | --- |
| Enquiries | All records visible to your role, including closed ones |
| Follow-ups | Records with a task due time, including first responses and appointment check-ins |
| Appointments | Records with an appointment time, including attended visits |
| Referrals | Records with a referral, including pending, accepted, declined and withdrawn referrals |

## From intake to a visit

The diagram shows a typical consultation. A coordinator can also book directly from **New** or **Contacted**. Booking records the first response if needed. Only consultations can be qualified or booked.

```mermaid
flowchart TD
    Intake["Submit enquiry with contact permission"] --> New["New · assign owner and first response"]
    New -->|Record first contact| Contacted["Contacted · follow up in 24 hours"]
    Contacted --> Kind{"Consultation?"}
    Kind -->|No| Other["Handle request and follow up as needed"]
    Other -->|Work complete| Closed["Closed · clear task"]
    Kind -->|Yes| Choice{"Confirm qualification?"}
    Choice -->|Yes| Qualified["Qualified · agree on next step"]
    Choice -->|Skip| Gate
    Qualified --> Gate{"Referral pending?"}
    Gate -->|Yes| Resolve["Receiving team accepts or current team cancels"]
    Resolve --> Book
    Gate -->|No| Book["Booked · check in at appointment time"]
    Book -->|Reschedule visit| Book
    Book -->|Record attendance| Visit["Attended · follow up in 24 hours"]
    Visit -->|Admin records payment| Paid["Converted · clear task"]
    Visit -->|Close as completed| Closed
```

The current team can close an open enquiry as **Completed**, **No response**, **Out of scope** or **Declined**. Closing clears the task, cancels a pending referral and removes an unattended appointment. An attended visit stays in Appointments.

## How referrals change ownership

A referral can start before booking, even before first contact. The person must give separate permission to share with another brand. The original source stays on the enquiry throughout.

```mermaid
flowchart TD
    Start["Current team selects another brand"] --> Permission{"Person permits sharing?"}
    Permission -->|No| Declined["Declined · current team keeps ownership"]
    Permission -->|Yes| Pending["Pending · current team still owns enquiry"]
    Pending -->|Current team cancels| Declined
    Pending -->|Destination or admin accepts| Accepted["Accepted · destination takes ownership"]
    Accepted --> Confirm["Replace current task with Confirm handoff"]
    Confirm --> Continue["Continue at the same enquiry stage"]
    Declined --> Continue
    Declined -->|Try again before booking| Start
```

While pending, the receiving team gets limited details. Original notes, conversations and event history stay private. Acceptance unblocks booking immediately. Completing **Confirm handoff** is a separate task.

**Withdrawing contact permission** closes the enquiry, stops outreach and sharing, marks any referral **Withdrawn**, and returns the record to the original brand’s Privacy desk. The same task and appointment cleanup applies as for closure.

## What moves an enquiry in and out of Follow-ups?

Each enquiry has **one current task**. Assigning a new task replaces the previous task and deadline. Scheduling a follow-up changes the reminder only. To change the visit time, reschedule the appointment.

| Action | Result in Follow-ups |
| --- | --- |
| Receive enquiry, receive a WhatsApp message or accept a referral | First response, Reply to message or Confirm handoff, respectively, due in two staffed hours |
| Record contact or send a staff WhatsApp reply | Follow up in 24 hours |
| Schedule a follow-up | Follow up at the selected future time |
| Book or reschedule | Appointment check-in at the visit time |
| Record attendance | Post-visit follow-up in 24 hours |
| Complete a task before any first response | Record first contact and set a 24-hour follow-up |
| Complete a task after first response, record payment or close | Clear the task and remove the enquiry from Follow-ups |

Staffed hours are Monday to Friday, 09:00–18:00 IST. For example, a Friday 17:00 enquiry is due Monday at 10:00. The 24-hour reminders use elapsed time, including weekends. The demo flags overdue tasks for a backup coordinator without changing ownership.

**Example** — A coordinator refers a consultation to another brand. Once that team accepts and books the visit, the same enquiry appears in all four screens. The referral shows **Accepted**, the stage shows **Booked**, and Follow-ups shows the check-in. After attendance and payment, the record leaves Follow-ups but remains in the other three screens.

## Implementation references

- [Screen filters](../frontend/src/main.jsx) determine which records appear in each view.
- [Enquiry rules](../backend/domain.py) define assignment, deadlines, permissions and stage changes in `make`, `staff_due`, `scoped` and `update`.
- [API and scheduler](../backend/main.py) handle intake, updates and overdue checks.

## Why enquiries get an owner automatically

Every time the backend creates an enquiry, [`make` assigns an owner](../backend/domain.py) using the originating brand and enquiry type. It logs the assignment and creates a **First response** task due within two staffed hours. This gives the team someone responsible for the first response as soon as the enquiry arrives.

### Current assignment rules

Administrators can set a person or desk for each brand and enquiry type under **Settings → Owner assignments**. Saving changes affects new enquiries and future referral acceptances. Existing owners stay in place. The diagram shows the defaults available through **Restore defaults**.

```mermaid
flowchart TD
    New["New enquiry"] --> Kind{"Enquiry type?"}
    Kind -->|Research| Research["Research desk"]
    Kind -->|Partnership| Business["Business desk"]
    Kind -->|Clinical question| Clinical["Clinical reviewer"]
    Kind -->|General| Review["Manual review"]
    Kind -->|Consultation| Brand{"Originating brand?"}
    Brand -->|Dr Rao Medical Center| Rao["Ananya Rao"]
    Brand -->|Bangalore Stem Cell Foundation| Foundation["Kiran Das"]
    Brand -->|CellDNA India| CellDNA["Maya Shah"]
```

**Manual review** is an owner label assigned automatically to general enquiries. It does not prompt anyone to choose an owner.

Intake offers no manual owner selection. The system does not check availability, balance workloads or rotate assignments among coordinators.

When a [referral is accepted](../backend/domain.py), the backend looks up the destination brand’s current rule. With the defaults above, a consultation transferred from Dr Rao Medical Center to CellDNA India changes from Ananya Rao to Maya Shah. A research enquiry keeps the **Research desk** label unless the destination brand has a different research owner.

### Proposed option for manual assignment

This proposal is **not implemented**. Management could configure whether a new enquiry waits for an admin to choose an owner or uses automatic routing rules.

```mermaid
flowchart TD
    New["New enquiry"] --> Unassigned["Unassigned"]
    Unassigned --> Mode{"Configured assignment mode?"}
    Mode -->|Manual| Admin["Admin selects an owner"]
    Mode -->|Automatic| Rules["Apply configured routing rules"]
    Admin --> Assigned["Owner assigned"]
    Rules --> Assigned
    Assigned --> Response["First response"]
    Response --> Follow["Follow-up"]
```
