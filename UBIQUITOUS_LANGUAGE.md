# Ubiquitous Language

## People

| Term | Definition | Aliases to avoid |
| --- | --- | --- |
| **User** | An authenticated identity in the system. | Account, login |
| **Learner** | A user building a portfolio for a programme. | Trainee, student |
| **Assessor** | A person invited to submit an assessment or appraisal form. | Appraiser, reviewer |
| **Reviewer** | A user who reviews portfolio evidence and records ARCP outcomes. | Panel member, assessor |
| **Admin** | A user who configures programmes, frameworks, templates, and memberships. | Manager, owner |

## Portfolio Structure

| Term | Definition | Aliases to avoid |
| --- | --- | --- |
| **Organisation** | The deployment boundary for users, programmes, and data. | Tenant, customer |
| **Programme** | A training route, specialty, course, or work programme that defines portfolio expectations. | Course, track |
| **Programme Member** | A user's enrolment or role assignment inside a programme. | Enrolment, participant |
| **Portfolio** | A learner's evidence record for one programme membership. | File, profile |
| **Template** | A structured form definition used to capture activities, assessments, or appraisals. | Form schema, proforma |

## Evidence And Curriculum

| Term | Definition | Aliases to avoid |
| --- | --- | --- |
| **Activity** | A portfolio entry that records evidence, reflection, work, or an upload. | Evidence item, log entry |
| **Activity File** | File metadata attached to an activity. | Upload, document |
| **Competency Framework** | A structured curriculum or capability model that activities and goals can map to. | Curriculum, framework |
| **Competency** | One node inside a competency framework. | Outcome, capability |
| **Coverage** | The view of which competencies have mapped activities, goals, or assessments. | Progress, completion |
| **PDP Goal** | A personal development plan goal owned by a learner. | Learning goal, development objective |

## Assessment And Review

| Term | Definition | Aliases to avoid |
| --- | --- | --- |
| **Assessment Request** | An invitation for an assessor to complete a template for a learner. | Invite, appraisal request |
| **Assessment** | A submitted or requested assessment/appraisal instance. | Form, appraisal |
| **Assessment Response** | Structured answers submitted for an assessment. | Submission, answers |
| **ARCP Review** | A reviewer-led review of a portfolio for a review period. | Review panel, annual review |
| **ARCP Decision** | The recorded review outcome, conditions, and notes. | Outcome, result |

## System Records

| Term | Definition | Aliases to avoid |
| --- | --- | --- |
| **Audit Log** | An append-only record of user or system actions. | History, activity log |
| **Outbox Event** | A durable event waiting for worker dispatch. | Event, message |
| **Job Run** | A recorded background job execution. | Worker task, queue item |

## Relationships

- A **User** can have many **Programme Memberships**.
- A **Programme Member** has one **Portfolio** per programme enrolment.
- A **Portfolio** contains many **Activities**, **PDP Goals**, **Assessments**, and **ARCP Reviews**.
- An **Activity** can link to many **Competencies**.
- A **PDP Goal** can link to many **Competencies**.
- An **Assessment Request** produces one **Assessment Response** when submitted.
- An **ARCP Review** records zero or one final **ARCP Decision**.

## Example Dialogue

> **Dev:** "When a **Learner** uploads a document, is that an **Activity File** or an **Activity**?"
> **Domain expert:** "The **Activity** is the portfolio entry. The **Activity File** is metadata attached to that entry."
> **Dev:** "And if the learner maps it to curriculum, do we link the file to a **Competency**?"
> **Domain expert:** "No. Link the **Activity** to the **Competency** so text evidence and uploaded files behave the same."
> **Dev:** "For ARCP, does the **Reviewer** create a new portfolio?"
> **Domain expert:** "No. The **Reviewer** creates an **ARCP Review** against the existing **Portfolio** and records an **ARCP Decision**."

## Flagged Ambiguities

- **Assessor vs Reviewer**: Use **Assessor** for invited assessment submitters and **Reviewer** for ARCP portfolio reviewers.
- **Evidence vs Activity**: Use **Activity** for the saved portfolio record; use "evidence" as a plain-language category only.
- **Tenant vs Organisation**: Use **Organisation** because this MVP is single-organisation per database.
- **Form vs Template vs Response**: Use **Template** for the definition, **Assessment** for the instance, and **Assessment Response** for submitted answers.
