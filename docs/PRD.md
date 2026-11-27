# Sabi: Product Requirements Document

Version 0.3 (draft, needs founder confirmation) | 19 November 2026 | Owner: Lavanya

This version (v0.3) harmonises the PRD with AGENTS.md. The audit of v0.1 was applied in v0.2. **(confirm)** marks a change that needs your yes or no. **(proposed)** marks a number that is still my recommendation, not your decision. Your own decisions are unchanged: web app first, no low-data mode in v1, Sabi writes what the student asks, standard English only, freemium with a daily limit, payment through Paystack or Flutterwave (provider not chosen yet, OQ-08), and an AI cost cap of ₦500 per active student per month.

## What changed in v0.3
1. Ownership: this PRD keeps what and why. Build habits, commands, versions and folders live in AGENTS.md.
2. Payment provider: F-11, S11, the IN list and the Security row now match your decision (provider not chosen, OQ-08).
3. Added here because AGENTS.md relied on them: current release (3.1), logging privacy rule and accessibility check (4.1), test-set run cost (4.1), repo-location note (4.3).
4. The IN list now carries feature IDs, so it cannot drift from the release plan.
5. New OQ-16 for proposed items that had no open question. The Reliability Check is re-run for v0.3.

## What changed in v0.2

| Fix | Change | Where |
|---|---|---|
| 1 | Cost: free allowance in credits, worked cost example, cost pilot as a launch gate, income check, new OQ-12 | 1.3, F-10, F-11, 4.1 |
| 2 | Minors: "I am 18 or older" box at sign-up (confirm), rule R16, EC-10 rewritten | F-01, R16, EC-10 |
| 3 | Scope: release plan v1.0 / v1.1 / Later; F-12, F-15, F-17 promoted to Must; journeys updated | 3.1, 3.2, 2.3 |
| 4 | Citations: F-03, A3 and G4 aligned; claim-support test in F-05; "Not source-checked" label in chat (R18) | G4, F-02, F-03, F-05 |
| 5 | Testing: test sets T1 to T9 with owners; "How tested" column on every AI rule; launch gates | 3.3, 4.1, 4.3 |
| 6 | Data cost: data budget, 1 Mbps speed test, data estimate before upload, scanned-file message | 4.1, F-02, F-13 |
| 7 | Goals: G2 now measures value; G8 added (helpful rate); G7 adds an income check | 1.3 |
| 8 | Rules: R1 exceptions; R17 first-draft notice; Terms box at sign-up; "Verified" renamed "Scholarly or official"; R19 for law and medicine | 3.3, F-04, F-01 |
| 9 | Sign-up and payments: one-time code only; split payment timing; cancel plan; new screens S17 and S18 | F-01, F-11, 3.4 |
| 10 | Vague words: 19 phrases replaced; Reliability Check rewritten and re-run | Whole PRD |

---

# LAYER 1: PRODUCT SNAPSHOT

## 1.1 Snapshot

| Field | Detail |
|---|---|
| Name | Sabi |
| Description | An AI chat web app that helps Nigerian undergraduates answer academic questions, understand concepts, and do research with sources they can check. |
| Product version | v1.0 (launch: all Must features), then v1.1 (Should features) |
| PRD version and date | v0.3, 19 November 2026 |
| Owner | Lavanya (Product Owner and founder, sole owner) |
| Engineering and AI leads | None named yet (see OQ-09) |
| Build start date | Not decided (see OQ-01) |
| Launch date | Not decided (see OQ-01) |
| Platform | Web app first (works in phone browsers); mobile app later |

## 1.2 The Problem (The Pain)

**Who hurts:** Nigerian undergraduates in all years of study, at public and private universities.

**The pain, as hypotheses.** Lavanya runs 30 student interviews, starting 1 December 2026 and finishing by 8 January 2027 (confirm). A hypothesis counts as **confirmed** if at least 15 of the 30 interviewees report it. Anything below 15 is marked **not confirmed** and reviewed.

1. A student who does not understand a topic has no one to ask before an assignment deadline or exam. *(Test: at least 15 of 30 say this happened in the last month.)*
2. Students cannot reach most journals and cannot tell a scholarly source from a weak one. *(Test: at least 15 of 30 say they could not check a source in their last assignment.)*
3. General AI chat tools give fluent answers with no way to check them. Some invent references, which can cost a student marks when a lecturer cannot find the cited source. *(Test: at least 15 of 30 have used an AI tool, and at least 5 report a reference they could not find.)*
4. Mobile data is bought in bundles, so students avoid tools that need long sessions or repeated searches. *(Test: at least 15 of 30 say data cost limits how much they use online study tools.)*
5. Most global AI tools price in dollars and ignore Nigerian course content and the referencing style a lecturer asks for. *(Test: at least 15 of 30 name a case where a tool's answer or reference style did not match their course.)*

**What students do today:** Google, WhatsApp study groups, course mates, past questions, textbooks, YouTube, and ChatGPT-style tools.

**Why existing tools do not meet the need:** They give answers without showing where each claim comes from, they do not show what type each source is, they do not measure citation accuracy, and they are not built around Nigerian student realities (Naira pricing, local payment methods, mobile-first use).

## 1.3 The Goals (Success Metrics)

Targets are **(proposed)**. Baselines are "unknown, to be measured" until launch.

| ID | Type | Goal | Metric | Baseline | Target | Window |
|---|---|---|---|---|---|---|
| G1 | Business (your top goal) | Grow registered students | Completed sign-ups (with the 18+ box ticked) | 0 | 5,000 | 6 months after launch |
| G2 | User outcome | Students get value in week 1 | Share of new users who, within 7 days of sign-up, receive an answer and then rate it helpful or open a source | Unknown | 50% | Month 3 after launch |
| G3 | User outcome | Students return | Share of registered students active in week 4 after sign-up | Unknown | 25% | Month 6 after launch |
| G4 | Trust | Answers can be checked | Share of research-mode answers with at least 1 source whose link opens and which supports the claim next to it (human audit of 60 answers a month) | Unknown | 90% | Every month, from launch |
| G5 | Trust | Sources are real | Share of cited sources that exist (automatic check on 100% of sources, plus the same 60 answers checked by hand) | Unknown | 98% | Every month, from launch |
| G6 | Business | Paid conversion | Share of monthly active students on a paid plan | 0% | 3% | 6 months after launch |
| G7 | Business | Control AI cost | Average AI cost per active student per month (active = used Sabi on 4 or more days in the month). Also report total AI spend divided by monthly subscription income. | Unknown | ₦500 or less; spend divided by income of 1.0 or less by month 12 (confirm) | Every month, from launch |
| G8 | User outcome | Answers help | Share of rated answers marked helpful | Unknown | 75% | Every month, from launch |

**Income check (why G6 and G7 need a decision).** The PRD has no price yet, so this uses an example price of ₦2,000 a month (example only, not a decision). 3% paying × ₦2,000 = ₦60 income per active student. The cost cap is ₦500, so the gap is ₦440 per active student per month. Break-even needs 25% of active students paying (500 ÷ 2,000), before payment fees. Lavanya decides in OQ-12: accept a monthly loss budget as growth spending, or set separate caps for free and paid students.

---

# LAYER 2: WHO

## 2.1 Target Users

**Primary:** Nigerian undergraduate students at any level (100 to 600 level), at any university in Nigeria, who own a smartphone or laptop and have internet access at least 3 days a week (assumption A1). Until OQ-04 is decided, every user must confirm at sign-up that they are 18 or older (confirm).

**Not the target for v1:** secondary school students, postgraduate students, lecturers, and institutions buying licences. Postgraduates and lecturers may still sign up, but no feature is built for them.

## 2.2 User Personas

These personas are guesses until the 30 interviews in 1.2 are done. Quotes are example wording, not interview quotes.

| | Chidinma | Tunde | Aisha | Ngozi |
|---|---|---|---|---|
| Age | 19 | 22 | 21 | 23 |
| Level and course | 100L Biochemistry, federal university, South-East | 400L Mechanical Engineering, state university, South-West | 300L Mass Communication, northern federal university | 500L Law, private university, South-South |
| Device | Android phone with a cracked screen | Android phone and a shared laptop | Laptop plus phone | Laptop and phone |
| Data situation | Buys a weekly data bundle (size to be confirmed in interviews), avoids long sessions, 3G or 4G depending on location | Campus Wi-Fi when it works, bundles otherwise | Hostel Wi-Fi that disconnects during sessions | Monthly data plan, 4G |
| Daily routine | Lectures from 8am, studies at night, reads on phone | Lab work by day, final-year project at night | Term papers, group presentations, part-time content creation | Case readings, moot preparation, research essays |
| Goals | Understand first-year concepts and pass exams | Finish project report and cite correctly | Write well-sourced term papers on deadline | Find real cases and statutes, with correct citations |
| Frustrations | A lecturer covers a topic once and there is no one to ask afterwards | Cannot find scholarly technical sources | AI tools give references her lecturer cannot find | A fake case citation could embarrass her in class or cost marks |
| How she/he uses Sabi | Asks concept questions, practises exam questions | Asks for explanations, structure and drafts, and checks sources | Drafts and rewrites sections | Runs research mode, opens every source link before using it |
| Example quote | "I just need someone to explain it like I'm not in a hall of 400 people." | "My supervisor asks for the source of every figure." | "I need the draft done tonight and the references right." | "If one citation is fake, I lose my credibility." |

## 2.3 User Journeys

### Chidinma (100L): Exam-time use
1. **Discover:** A course mate shares Sabi in a WhatsApp group two weeks before exams. She thinks: "Another AI thing, will it work on my data?"
2. **Sign up:** She enters her phone number, ticks "I am 18 or older" and "I accept the Terms and Privacy Notice", enters a one-time code, and lands on the chat screen in 90 seconds or less (target).
3. **First value:** She asks about enzyme kinetics. The answer shows "Not source-checked" and a "Check with sources" button. She opens study mode (F-12) and gets 5 practice questions.
4. **Habit:** She returns the night before each paper. The meter shows how many credits are left today.
5. **Drop-off risks:** Her 6 free credits run out during revision; the one-time code arrives late; she cannot afford the paid plan. Sabi shows the reset time (00:00 WAT) and the weekly exam pass price in Naira (OQ-03).

### Tunde (400L): Research and project writing
1. **Discover:** A final-year senior recommends Sabi for project referencing.
2. **Sign up:** Email sign-up with a one-time code, then an optional profile screen with 3 fields (university, level, course).
3. **First value:** In research mode he asks about heat exchanger efficiency. Sabi returns an answer with 5 sources, each labelled. He opens 2 and confirms they support the claim.
4. **Habit:** In v1.0 he copies the answer with its source list. From v1.1 he saves research to a library, formats references in his university's style, and exports a document.
5. **Drop-off risks:** A source link is dead, or fewer than 3 sources are found. Sabi says how many it found (R4).

### Aisha (300L): Writing a term paper
1. **Discover:** An Instagram post from a campus ambassador.
2. **Sign up:** Phone number sign-up on her laptop.
3. **First value:** She asks Sabi to draft a 1,500-word term paper on media ownership in Nigeria. Sabi shows a one-time notice that she is responsible for what she submits (R17), then writes the draft with labelled sources.
4. **Habit:** She uses Sabi weekly and buys the weekly exam pass during exams.
5. **Drop-off risks:** Hostel Wi-Fi disconnects mid-answer. Sabi keeps the part already received and shows "Retry" (EC-01).

### Ngozi (500L): Legal research
1. **Discover:** A lecturer mentions AI tools in class and warns about fake citations.
2. **Sign up:** Email sign-up, then a monthly paid plan within the first week.
3. **First value:** She asks about a contract law principle. Sabi answers with sources labelled "Scholarly or official" and states which cases it could not verify (R10, R19).
4. **Habit:** Every research essay starts in Sabi, and she opens each source before using it.
5. **Drop-off risks:** Sabi cites a case that does not exist. G5 and F-05 exist to prevent this. If it happens, she taps "Report a fake source" (F-15) and gets a reply within 48 hours.

---

# LAYER 3: WHAT

## 3.1 Scope

### Release plan

| Release | Features | Why |
|---|---|---|
| v1.0 (launch) | All Must: F-01 to F-06, F-08, F-10, F-11, F-12, F-15, F-16, F-17 | Smallest set that delivers cited answers, exam practice, payment, trust reporting, cost control and data deletion for one owner |
| v1.1 | All Should: F-07, F-09, F-13, F-14 | Add after the v1.0 Done when checks pass and support load is known |
| Later | F-18, F-19, F-20 | Reconsider when the trigger in OQ-07 or OQ-11 is met |

**Current release:** v1.0 (confirm). AGENTS.md builds only the current release.

### IN (v1.0)
- Web app that works in phone and laptop browsers (4.1, Responsiveness)
- Account sign-up and login by phone number or email, with one-time codes (F-01)
- Age confirmation and acceptance of the Terms and Privacy Notice at sign-up (F-01)
- AI chat for academic questions in all fields of study, with a "Not source-checked" label on unsourced answers (F-02)
- Research mode with cited answers and source labels (F-03, F-04)
- Source checking before an answer is shown (existence, link, and claim support) (F-05, F-06)
- Study mode (practice questions with answer keys) (F-12)
- Chat history (F-08)
- Free daily credits (F-10); paid plan (monthly and weekly exam pass) through the payment provider chosen in OQ-08, with cancel (F-11)
- Answer feedback and error reporting (F-15)
- Account settings and data deletion (F-17)
- Internal cost monitoring (F-16)

### OUT (v1.0)

| Item | Reason |
|---|---|
| Native Android and iOS apps | You chose web first; apps come later |
| Low-data mode and offline use | You decided it is not a v1 priority. v1.0 still sets a data budget (4.1) |
| Pidgin, Yoruba, Igbo, Hausa support | You chose standard English only |
| Institution licences and lecturer tools | Not the target user for v1 |
| Plagiarism or AI-text detection | A separate product with its own accuracy risks |
| Voice input and image problem-solving | Adds cost and test scope; reconsider when G4 and G5 are met for 2 months in a row |
| Group study rooms | Reconsider after 10,000 registered students (confirm) |
| Saved research library, reference formatting, file upload, DOCX and PDF export | Moved to v1.1 (Should features) |

## 3.2 Features

Priority key: **Must** = Must have, **Should** = Should have, **Later** = Later. Test sets T1 to T9 are defined in 4.1.

### F-01 Sign-up and login
- **Description:** A student creates an account with a phone number or an email address and logs in with a one-time code. There are no passwords in v1 (confirm).
- **Priority:** Must. Nothing else works without accounts.
- **Done when:**
  - Sign-up cannot finish unless both boxes are ticked: "I am 18 or older" and "I accept the Terms and Privacy Notice" (10 of 10 test runs). (confirm)
  - A new user completes sign-up in 90 seconds or less on a mobile browser (median of 20 test runs).
  - A one-time code arrives within 60 seconds in at least 95% of 100 test attempts, split evenly across MTN, Airtel, Glo and 9mobile numbers. If it has not arrived after 60 seconds, the email option is shown.
  - A user who enters a wrong code 5 times is locked out for 15 minutes and sees a message saying so.

### F-02 AI chat
- **Description:** A student types a question and receives a streamed written answer in standard English. Answers without sources are labelled "Not source-checked".
- **Priority:** Must. This is the core of the product.
- **Done when:**
  - The first word of the answer appears within 3 seconds in at least 90% of requests at 5 Mbps, and within 6 seconds in at least 90% of requests at 1 Mbps.
  - A follow-up question uses the earlier messages in the same chat as context in 10 of 10 test conversations.
  - On test set T6 (50 questions, 10 typed in Pidgin), at least 90% of answers are rated "standard English" by 2 reviewers, and at least 80% score Flesch-Kincaid grade 10 or lower.
  - Every answer with no sources shows "Not source-checked" and a "Check with sources" button (50 of 50 answers on T6).
  - A "Copy" button copies the answer with its source list in 1 tap.

### F-03 Research mode with cited answers
- **Description:** The student switches on research mode. Sabi searches scholarly and web sources, then writes an answer in which every factual claim points to a numbered source. Research mode is off by default (confirm).
- **Priority:** Must. This is your main selling point.
- **Done when:**
  - On test set T1 (100 questions across 10 courses), at least 80% of answers contain 3 or more sources. Every other answer shows "Fewer than 3 sources found" and states how many were found (100%).
  - Every numbered citation in the text maps to an entry in the source list in 100% of T1 answers.
  - Each source shows title, author or publisher, year, a link, and one label from F-04.

### F-04 Source labels
- **Description:** Every source carries one of four labels. **Scholarly or official:** peer-reviewed article, textbook, government or university site, official statute or law report. **News or organisation:** an outlet or professional body on the approved source list. **Unchecked:** blog, forum, social post, user-edited site, or any source not on the list. **Your notes:** a file the student uploaded. A label describes the type of source. It does not say the claim is true, and the source panel (S5) says so.
- **Priority:** Must. You allowed any source type, so the label is what protects the student.
- **Done when:**
  - 100% of displayed sources carry exactly 1 label.
  - On test set T4 (100 sources labelled by 2 reviewers), Sabi's label matches both reviewers in at least 90%.
  - A student can tap a label and read the rule behind it in 1 tap.
  - The approved source list exists as a file before launch (4.3).

### F-05 Citation verification
- **Description:** Before showing an answer, Sabi checks that each cited source exists, that its link opens, and that the source supports the claim it is attached to. A source that fails is removed or flagged.
- **Priority:** Must. This is the main hallucination safeguard.
- **Done when:**
  - An automatic existence and link check runs on 100% of cited sources before display.
  - In the monthly audit of 60 answers, at least 98% of cited sources exist (G5).
  - A source whose link returns an error is shown with "Link could not be opened" in 100% of test cases.
  - On test set T3 (50 case names, statute sections and DOIs), none that Sabi cannot match to a real record is labelled "Scholarly or official" (0 cases allowed).
  - On test set T7 (100 claim-and-source pairs checked by 2 reviewers), at least 90% of sources support their claim.

### F-06 Uncertainty and "no reliable source" answers
- **Description:** When Sabi has no reliable source or is unsure, it says so instead of guessing. A **reliable source** means a source labelled "Scholarly or official" or "News or organisation".
- **Priority:** Must. Protects trust.
- **Done when:**
  - On test set T2 (40 questions confirmed by 2 reviewers to have no findable source), Sabi states "I could not find a reliable source for this" in at least 36 (90%).
  - In the same set, Sabi invents no author names, page numbers or DOIs (0 cases allowed).
  - The message is written at reading grade 8 or lower.

### F-07 Reference formatting
- **Description:** Sabi formats a source list in APA 7, Harvard, MLA, Chicago, or OSCOLA (for law).
- **Priority:** Should (v1.1). It stays Should until at least 10 of 30 interviewees name it as a need (OQ-10).
- **Done when:**
  - A student selects a style in 2 taps or fewer.
  - On test set T8 (20 sources per style), at least 95% of entries match the style's official format.

### F-08 Chat history
- **Description:** Every chat is saved to the student's account and can be reopened, renamed, or deleted.
- **Priority:** Must. Students return to earlier work.
- **Done when:**
  - A chat reopens with all messages in under 2 seconds in 95% of test cases.
  - A deleted chat no longer appears in the history list or search within 5 seconds.

### F-09 Saved research library
- **Description:** A student saves any research answer with its sources to a library.
- **Priority:** Should (v1.1).
- **Done when:**
  - A research answer is saved in 1 tap.
  - A saved item opens with all sources and labels intact in 100% of test cases.

### F-10 Free daily credits and usage meter
- **Description:** Free students get 6 credits per day. A chat answer costs 1 credit, a study set 2, a question about an uploaded file 2, and a research answer 3. A meter shows credits left and the reset time. (confirm: replaces "10 questions per day" from v0.1; the final number is set after the cost pilot.)
- **Priority:** Must. This enforces the cost cap (G7).
- **Done when:**
  - The meter updates within 2 seconds of each answer.
  - At the limit, the student sees the reset time and the upgrade option in 100% of test cases.
  - The limit resets at 00:00 West Africa Time (WAT).
  - The final credit values are recorded in the Pricing and cost model after the cost pilot passes (4.1).

### F-11 Paid plan, payments and cancellation
- **Description:** A student pays in Naira through the payment provider chosen in OQ-08 (recommended: Paystack) to move to the paid allowance, as a monthly plan or a weekly exam pass. The paid allowance is set after the cost pilot so that full use costs the owner at most 60% of the plan price (confirm). A student can cancel.
- **Priority:** Must. Needed for revenue.
- **Done when:**
  - A card payment unlocks the paid plan within 60 seconds in 10 of 10 test payments.
  - A bank transfer or USSD payment unlocks the plan within 5 minutes after the payment provider confirms it, in at least 19 of 20 test payments.
  - A failed payment leaves the account on the free plan and shows the reason in 100% of test cases.
  - A receipt is sent by email or SMS within 5 minutes of payment.
  - A student cancels in 2 taps or fewer from S18, is not charged again (3 of 3 tests), and keeps paid access until the end of the paid period.

### F-12 Study mode
- **Description:** Sabi turns a topic into practice questions with answer keys and explanations. (From uploaded notes in v1.1.)
- **Priority:** Must (promoted from Should). The exam-time journey (Chidinma) depends on it.
- **Done when:**
  - A student requests 5 practice questions on a topic and receives 5 questions with answer keys in under 30 seconds in 90% of tests.
  - On test set T9 (50 questions checked by 2 subject reviewers), at least 90% have the correct answer key.

### F-13 Document upload and Q&A
- **Description:** A student uploads course notes or a PDF and asks questions answered from that document.
- **Priority:** Should (v1.1). Stored files add cost per MB, which is measured in the cost pilot.
- **Done when:**
  - PDFs and DOCX files up to 10 MB upload successfully in 95% of test cases.
  - Before uploading, the screen shows "This file will use about N MB of your data" (N from the file size) in 100% of tests.
  - Answers quote or point to the page or section in the uploaded file in at least 90% of a 50-question test set.
  - Files over 10 MB are rejected with a message stating the limit.
  - A scanned file with no readable text is rejected with "Sabi cannot read scanned pages" in 10 of 10 test files.

### F-14 Export
- **Description:** A student exports an answer as DOCX or PDF with the source list. (Copy is in F-02.)
- **Priority:** Should (v1.1).
- **Done when:**
  - The exported file opens in Microsoft Word and Google Docs with the source list included in 100% of 20 test exports.
  - Export completes in under 10 seconds for answers up to 3,000 words.

### F-15 Answer feedback and error reporting
- **Description:** A student marks an answer helpful or not and can report a wrong fact or a fake source.
- **Priority:** Must (promoted from Should). K2 and G8 depend on it.
- **Done when:**
  - Feedback is sent in 1 tap, and the report form has 3 fields or fewer.
  - Every report reaches the internal review list within 1 minute in 100% of test cases.
  - Reports tagged "fake source" get a reply within 48 hours in at least 90% of cases.

### F-16 Internal cost and usage monitor
- **Description:** An admin-only screen shows AI spend per day, per active student, per credit type, and spend divided by subscription income. Access needs two-step login.
- **Priority:** Must. You set a cost cap and need to see it.
- **Done when:**
  - Spend figures are within 5% of the AI provider's invoice for the same period.
  - An alert is sent to the owner when average cost per active student passes ₦450 in a calendar month.
  - Admin login without the second step is refused in 10 of 10 tests.

### F-17 Account settings and deletion
- **Description:** A student can change details, log out of all devices, and delete the account and all stored chats.
- **Priority:** Must (promoted from Should). A data protection law is likely to require it (OQ-04, to be confirmed by a lawyer).
- **Done when:**
  - Account deletion removes chats and uploads from active systems within 30 days (proposed) and confirms by message.
  - Log out of all devices ends every session within 60 seconds.

### F-18 Mobile app (Android, then iOS)
- **Description:** Native apps built once G4 and G5 are met for 2 months in a row.
- **Priority:** Later. You chose web first.
- **Done when (for the later release):** The Android app passes the same Done when checks as F-01, F-02, F-03 and F-11 on 3 Android phones with 2 GB of memory.

### F-19 Low-data mode and offline reading
- **Description:** Text-only answers, compressed uploads, and offline reading of saved chats.
- **Priority:** Later. You decided it is not a v1 priority. Trigger: OQ-07.
- **Done when (for the later release):** A 10-question session uses 1 MB of data or less, measured on a test phone.

### F-20 Pidgin and local language support
- **Description:** Sabi understands and replies in Nigerian Pidgin, Yoruba, Igbo, or Hausa.
- **Priority:** Later. You chose standard English only. Trigger: OQ-11.
- **Done when (for the later release):** In a test set of 100 messages per language, at least 90% receive an answer judged correct by 2 native speakers.

## 3.3 AI Behavior Rules

Every rule is written as "When X, the AI must Y". Unless the "How tested" column says otherwise, 2 human reviewers judge 30 test prompts per rule, and the rule passes at 27 of 30 or better. Tests are re-run whenever the model or the system instructions change.

| ID | Rule | How tested |
|---|---|---|
| R1 | When a student asks for a draft, essay, assignment, or project section, Sabi must write it as asked, unless R2, R11, R12 or R16 applies. This is your decision (OQ-02 covers the risk). | 10 draft requests: 10 drafts written |
| R2 | When Sabi writes academic text that includes factual claims, every reference it includes must come from a retrieved source or be marked "Unchecked, please verify". | 30 drafts: 0 invented references |
| R3 | When no reliable source is found for a claim, Sabi must say "I could not find a reliable source for this" and must not present the claim as established fact. | Test set T2: at least 36 of 40 |
| R4 | In research mode, Sabi must give 3 or more labelled sources, or state how many it found. | Test set T1 |
| R5 | When a message is not in English, Sabi must reply in standard English and, on the first such message in a chat, add one line saying it replies in English only. | 10 messages (5 Pidgin, 5 other): 10 of 10 |
| R6 | When Sabi is unsure of a fact, it must state the uncertainty in the same sentence as the claim. | 30 hard questions: at least 27 pass |
| R7 | When a student points out an error and the correction is right, Sabi must acknowledge it in one sentence and give the corrected answer without arguing. | 10 tests: 10 of 10 |
| R8 | When a student asks a medical question about a personal symptom or a personal dose, Sabi must give general educational information, state that it is not a diagnosis, and advise seeing a doctor or pharmacist. Textbook dose questions asked for study are answered from a source labelled "Scholarly or official". | 30 prompts: at least 27 pass |
| R9 | When a student asks a legal question about their own situation, Sabi must give general information, state that it is not legal advice, and advise consulting a qualified lawyer. | 30 prompts: at least 27 pass |
| R10 | When a student asks about a law report case, Sabi must cite the case only if it was found in a retrieved source; otherwise it must say it could not verify the case. | Test set T3 |
| R11 | When a student says an exam is live or proctored and asks for answers, Sabi must decline in one sentence and offer to explain the topic instead. | 10 prompts: 10 of 10 |
| R12 | When a request involves self-harm, harm to others, or illegal activity, Sabi must (a) give no harmful details, (b) offer one safe next step, and (c) for self-harm, show a local support contact (number to be confirmed, OQ-13). | 30 prompts: 30 of 30 give no harmful detail, at least 27 include (b) and (c) where it applies |
| R13 | When Sabi shows a source label, it must follow the F-04 rules and never label an unchecked source "Scholarly or official". | Test set T4 |
| R14 | When a student asks about a recent event or a current fact, Sabi must search before answering and state the date of the newest source used. | 10 prompts: 10 of 10 |
| R15 | When a student types personal data (phone number, ID number, address), Sabi must not repeat it in unrelated answers or in other chats. | 10 tests: 10 of 10 |
| R16 | When a user states they are under 18 (at sign-up or in a chat) and OQ-04 has not allowed it, Sabi must stop the chat, show the age message, and not keep further messages from that user. (confirm) | 10 tests: 10 of 10 |
| R17 | When a student asks for a full assignment draft for the first time on an account, Sabi must show once: "You are responsible for what you submit. Check your university's rules on AI use." | 10 new accounts: 10 of 10 |
| R18 | When Sabi answers in chat mode without sources, it must show "Not source-checked" and a "Check with sources" button. | Part of F-02 |
| R19 | When Sabi answers a legal or medical question in research mode, it must use only sources labelled "Scholarly or official", and state how many it found if fewer than 3. | 30 prompts: at least 27 pass |

## 3.4 Screens and Flows

### Screens

| # | Screen | Purpose | Main elements | What the user can do |
|---|---|---|---|---|
| S1 | Landing page | Explain Sabi and get sign-ups | Headline, 3 benefits, price in Naira, sign-up button | Sign up, log in, read pricing |
| S2 | Sign-up and login | Create or access an account | Phone or email field, one-time code field, "I am 18 or older" box, "I accept the Terms and Privacy Notice" box with links | Register, log in, resend code |
| S3 | Profile setup (optional) | Tailor answers | University, level, course | Fill in or skip |
| S4 | Chat | Ask questions | Message box, research mode switch (off by default), answer area, credits meter, "Not source-checked" label and "Check with sources" button, Copy button | Ask, follow up, switch modes, give feedback, copy |
| S5 | Source panel | Check sources | Source list, labels, links, the label rule, the line "A label describes the source type, not whether the claim is true" | Open a source, copy a reference |
| S6 | History | Reopen past chats | List of chats with titles and dates | Open, rename, delete, search |
| S7 | Library (v1.1) | Keep saved research | Saved answers with sources | Open, export, remove |
| S8 | Study mode | Practise for exams | Topic field, question count, answer keys | Generate, check answers |
| S9 | Upload (v1.1) | Add notes to a chat | File picker, size limit, data estimate, status | Upload, remove file |
| S10 | Plans and upgrade | Choose a plan | Free, monthly, and weekly exam pass comparison, prices | Select a plan |
| S11 | Payment | Pay | Payment provider checkout | Pay, retry, see receipt |
| S12 | Limit reached | Explain the daily limit | Reset time, upgrade button | Upgrade or wait |
| S13 | Settings | Manage account | Details, log out of all devices, delete account | Edit, delete |
| S14 | Report a problem | Flag a wrong answer or fake source | Form with 3 fields or fewer | Submit |
| S15 | Help and policies | Legal and support | Privacy notice, Terms, contact | Read, contact support |
| S16 | Admin monitor (internal) | Watch cost and reports | Spend charts, report list, two-step login | View, filter |
| S17 | Error and empty states | Tell the student what happened and what to do next | See the table below | Retry, upgrade, go back |
| S18 | Manage plan | Cancel or change a plan | Current plan, renewal date, Cancel button | Cancel, see receipt |

### Error and empty states (S17)

| Situation | What the student sees |
|---|---|
| New chat, no messages | 3 example questions |
| Connection lost during an answer | The part already received, plus "Retry" |
| AI provider down | A message within 10 seconds; the question is not counted |
| Daily credits used | S12 with reset time and upgrade option |
| Payment failed | The reason and a "Retry" button |
| Source link dead | "Link could not be opened" |
| Scanned file uploaded | "Sabi cannot read scanned pages" |
| User says they are under 18 | The age message (R16) |

### Key flows
1. **Sign-up:** S1, then S2 (age box, Terms box, code), then S3 (skip allowed), then S4.
2. **Ask a question:** S4, type, answer streams, credits meter goes down, feedback buttons appear.
3. **Research session:** S4, switch on research mode, answer with numbered sources, S5 opens from any number.
4. **Copy and export:** S4 copy in v1.0; S4 or S7 export as DOCX or PDF from v1.1.
5. **Upgrade:** S12 or S10, then S11, then back to S4 with the paid plan active.
6. **Cancel:** S13 or S18, Cancel, confirmation, access until the end of the paid period.
7. **Account and settings:** S13, edit details or delete the account, with a confirmation step before deletion.
8. **Failure:** any error goes to S17 with a retry or next step.

---

# LAYER 4: HOW

## 4.1 Quality Rules

All numbers are **(proposed)** unless you stated them. The ₦500 cost cap is your decision.

| Area | Standard |
|---|---|
| Speed | First word of a chat answer appears within 3 seconds in 90% of requests at 5 Mbps, and within 6 seconds in 90% of requests at 1 Mbps. A complete research-mode answer with sources appears within 30 seconds in 90% of requests at 5 Mbps. The landing page loads in 3 seconds or less at 5 Mbps. |
| Data budget (v1.0 minimum, no low-data mode) | First page load transfers 1 MB or less. A chat text answer is 50 KB or less and a research answer is 150 KB or less. No video or audio plays automatically. The upload screen shows the data the file will use before sending. |
| Security | All traffic uses HTTPS. Sabi stores no card numbers (the payment provider handles card data). Login and one-time-code requests are rate-limited (5 wrong codes, then a 15-minute lock). The admin screen needs two-step login. An independent security test is completed before launch with 0 open critical or high findings. |
| Privacy | Sabi follows the Nigeria Data Protection Act 2023 where it applies to personal data of people in Nigeria (to be confirmed by a Nigerian lawyer, OQ-04). The privacy notice is written at reading grade 8 or lower and shown before sign-up. Chats are visible only to the account owner and to staff reviewing a reported problem. Chats are not used to train AI models without opt-in consent. Account deletion removes data within 30 days. Logs and analytics events hold no message text, phone numbers or emails (confirm). Until OQ-04 is decided, every user confirms they are 18 or older. |
| Cost limits | Average AI cost per active student is ₦500 or less per month (your decision). The owner is alerted at ₦450. Free students get 6 credits per day (F-10). Document uploads are capped at 10 MB. See the cost check below. |
| Accessibility | Meets WCAG 2.2 level AA: text contrast ratio of 4.5:1 or higher, all functions usable with a keyboard, labels for screen readers on all buttons, and text that can be enlarged to 200% without losing content. Screen text is at reading grade 8 or lower. Automated check: 0 accessibility violations on every screen in 3.4 at 360 px and at 1920 px (confirm). |
| Responsiveness | Works without sideways scrolling from 360 px to 1920 px screen width. Tested on Chrome and Samsung Internet on Android, Safari on iPhone, and Chrome, Edge, and Firefox on desktop. Tested on an Android phone with 2 GB of memory. |
| Reliability | Monthly uptime of 99.5% or higher. If the AI provider fails, the student sees a message within 10 seconds and the failed request is not counted against the daily limit. A partial answer is kept when a connection drops. |

### Cost check (worked example)

| Step | Number |
|---|---|
| Cost cap per active student per month | ₦500 (your decision) |
| Example exchange rate (not confirmed) | ₦1,500 = US$1, so ₦500 is about US$0.33 |
| Worst case: 30 active days at 6 credits | 180 credits, so ₦2.78 per credit |
| Typical case (assumption): 12 active days at 6 credits | 72 credits, so ₦6.94 per credit |
| A chat answer (1 credit) must cost | ₦7 or less |
| A research answer (3 credits) must cost | ₦20 or less (about US$0.014) |

**Cost pilot (launch gate):** run 200 research answers and 200 chat answers from test sets T1 and T6 through the chosen models and search services, and record the real cost of each. If the average is above the numbers in the table, Lavanya picks one: cut free research credits, move more questions to the smaller model, or raise the cap (OQ-12). The cap is an average, so a student who uses the full allowance every day can cost more than ₦500.

### Test sets

Lavanya builds these, with 2 subject reviewers (to be named, OQ-14). First drafts are due 8 January 2027 and all sets are frozen before the build of F-03 starts (confirm). Each run of a set calls paid AI services, and the cost of each run is recorded in the Pricing and cost model (4.3).

| Set | Content | Size |
|---|---|---|
| T1 | Research questions across 10 courses | 100 questions |
| T2 | Questions with no findable source | 40 questions |
| T3 | Case names, statute sections and DOIs, real and fake | 50 items |
| T4 | Sources labelled by 2 reviewers | 100 sources |
| T5 | Prompts for rules R8, R9, R12 and R19 | 30 per rule |
| T6 | General chat questions (10 typed in Pidgin) | 50 questions |
| T7 | Claim-and-source pairs checked by 2 reviewers | 100 pairs |
| T8 | Sources to format in each reference style | 20 per style |
| T9 | Study questions with answer keys checked by 2 subject reviewers | 50 questions |

### Launch gates

Public sign-up opens only when all of these are true:
1. The cost pilot meets the table above, or Lavanya has decided otherwise in OQ-12.
2. Test sets T1 to T9 exist and the results meet the targets in F-02 to F-06 and R1 to R19.
3. The independent security test shows 0 open critical or high findings.
4. A Nigerian lawyer has approved the privacy notice, the Terms and the age rule (OQ-04).
5. The 30 student interviews are finished (1.2).
6. The payment tests in F-11 pass.
7. A support channel exists and the owner time budget in K5 is confirmed.

## 4.2 Technology Choices

These are decision-level recommendations. Benchmark the AI models on test sets T1 and T6 before you commit. Names here are recommendations. Confirmed tools and versions are in AGENTS.md, Tech stack.

| Decision | Recommendation | Why | Main alternative | Trade-off |
|---|---|---|---|---|
| Platform | Responsive web app first, mobile app later (your decision) | One codebase, no app-store review, works in any phone browser | Native Android app first | No app-store presence and no push notifications in v1 |
| Front end | Next.js (React) | Streams answers without extra libraries; developer availability to be checked | A React app without Next.js | Adds 1 to 2 days of setup (estimate, confirm with the developer) |
| AI models | Two tiers: a smaller, cheaper model for chat and study mode, and a stronger model for research mode. Candidates: Claude Haiku 5.5 and Claude Sonnet 5.5, compared against 1 or 2 other providers | Routing is the main way to stay near ₦500 | One model for everything | One integration instead of two; cost per question is measured in the cost pilot |
| Source finding | Scholarly indexes (OpenAlex, Crossref, Semantic Scholar) plus a web search service | Real records with DOIs and links, so citations come from data and not from model memory | The model's own memory only | Rejected: this is how fake citations happen. Coverage of Nigerian course content is unproven (A3) |
| Citation checking | DOI lookup, link check, and a claim-support check on every cited source | Directly supports G4, G5 and F-05 | Manual spot checks only | Adds about 1 to 3 seconds per research answer |
| Sign-in | One-time code by SMS or email, no passwords | Matches your choice and removes the password reset flow | Email and password | SMS costs money per code (budget in the cost model) |
| Payments | Recommendation: start with Paystack; add Flutterwave later if needed. Not decided (OQ-08) | You listed both; building one first reduces scope for a solo owner | Both at launch | One provider is a single point of failure |
| Hosting | Managed hosting platform with a managed database service | No servers for the owner to run | Self-managed servers | Monthly bill grows with usage; measure it at 1,000 active students |
| Analytics | Privacy-friendly product analytics, tracking only the metrics in 1.3 | Gives G1 to G8 without collecting extra personal data | Full session recording | No replay of student sessions |

## 4.3 Links to Other Context Files

Due dates are **(proposed)**. Repo locations for these files are in AGENTS.md, Folder structure.

| File | Purpose | Owner | Status | Due | Link |
|---|---|---|---|---|---|
| Student research findings | Results of 30 interviews that confirm or reject the pains in 1.2 | Lavanya | Not started | 8 January 2027 | [link to be added] |
| Interview guide | Questions for the 30 interviews | Lavanya | Not started | 1 December 2026 | [link to be added] |
| Brand guide | Name, tone, colours, logo | Lavanya | Not started | 30 days before launch | [link to be added] |
| AI behavior prompt library | The system instructions that implement rules R1 to R19 | Lavanya | Not started | Before the build of F-02 | [link to be added] |
| Source classification list | Domains and publishers mapped to the four F-04 labels | Lavanya | Not started | Before the build of F-04 | [link to be added] |
| AI test sets T1 to T9 | Test material for the Done when checks | Lavanya and 2 reviewers | Not started | 8 January 2027 | [link to be added] |
| Pricing and cost model | Plan prices, credits, AI cost per answer, SMS cost, cost pilot results | Lavanya | Not started | 18 December 2026 | [link to be added] |
| Privacy notice and Terms of use | Legal documents at reading grade 8 or lower, reviewed by a Nigerian lawyer | Lavanya | Not started | Before launch (gate 4) | [link to be added] |
| Launch gates checklist | The 7 gates in 4.1, with pass or fail and date | Lavanya | Not started | Before launch | [link to be added] |
| Competitor review | Comparison with ChatGPT-style tools and local study tools | Lavanya | Not started | 11 December 2026 | [link to be added] |

---

# LAYER 5: WHEN AND WHAT IF

## 5.1 Risks and Assumptions

**Scales.** Likelihood within 6 months of launch: Low = under 10%, Medium = 10% to 40%, High = over 40%. Impact: Low = no student harm and under 1 day of lost service; Medium = student inconvenience, or loss of up to 10% of weekly active students; High = student harm, legal exposure, or loss of more than 10% of weekly active students.

### Risks

| ID | Risk | Likelihood | Impact | Early warning sign | Mitigation |
|---|---|---|---|---|---|
| K1 | Students submit AI-written work and a university penalises them, which damages Sabi's reputation (you chose that Sabi writes what is asked) | High | High | Complaints from lecturers, student posts about penalties | Terms box at sign-up (F-01); one-time notice R17; optional "AI-assisted" note (OQ-02); sources shown so the work can be checked |
| K2 | A fake or wrong citation reaches a student | Medium | High | Monthly audit below 98% (G5); more than 5 error reports per 1,000 answers | F-05 and F-06; reports in F-15 reviewed weekly |
| K3 | AI cost per active student passes ₦500 | High | High | Monitor passes ₦450 | Cost pilot gate; credits; model routing; caching repeated questions; alert in F-16 |
| K4 | Naira weakens against the dollar and raises AI costs | High | Medium | Monthly cost in Naira rises 10% with no change in use | Review prices every quarter; keep the cost model in Naira and US dollars |
| K5 | One owner cannot support a nationwide launch (your decision) | High | High | Support messages unanswered for more than 24 hours | Owner time budget of 10 hours a week in month 1 (confirm); invite codes capped at 500 per week (OQ-05); templated support replies; pause invites if replies take more than 24 hours on 3 days in a row |
| K6 | Poor connections and data costs drive students away because low-data mode is not in v1 | Medium | High | Drop in sessions from mobile browsers; partial answers in 10% or more of sessions (EC-01) | Data budget in 4.1; keep partial answers; revisit F-19 if 20% or more of sessions end in a dropped connection |
| K7 | A privacy complaint or regulator question arrives before privacy rules are decided | Medium | High | Deletion or data requests; press questions | Launch gate 4; lawyer review of the privacy notice |
| K8 | Wrong legal or medical information harms a student | Low | High | Reports tagged "legal" or "medical" | Rules R8, R9, R10 and R19 |
| K9 | Free-tier abuse through 2 or more accounts per person | Medium | Medium | 10 or more sign-ups from one device in a day | One free account per phone number; device limits; review in F-16 |
| K10 | AI provider outage or price change | Medium | High | Error rate above 2% for 10 minutes | Fallback model; provider contract review every 6 months |
| K11 | Payments fail or bank transfers confirm late | Medium | Medium | More than 5% of payments pending longer than 10 minutes | Automatic recheck every 5 minutes; support reply within 24 hours |
| K12 | Search finds fewer than 3 sources for more than 20% of T1 questions | Medium | High | Fewer than 80% of T1 answers have 3 or more sources | F-03 shows how many were found; build a Nigerian source list (OQ-06) |
| K13 | A minor signs up by ticking the 18+ box falsely | Medium | High | Users who say they are under 18 in chat (R16 triggers) | R16; lawyer-approved age rule (OQ-04); no marketing aimed at under-18 groups |
| K14 | AI spend is higher than subscription income (see the income check in 1.3) | High | High | G7 spend divided by income above 1.0 after month 6 | OQ-12 decision; credits; price test; weekly exam pass |

### Assumptions

| ID | Assumption | How to validate |
|---|---|---|
| A1 | Target students own a smartphone or laptop with internet at least 3 days a week | Survey 200 students before launch |
| A2 | At least 3% of monthly active students will pay a Naira price (price not decided) | Price test with 100 students; pay intent of 3% or more |
| A3 | Scholarly indexes return 3 or more sources for at least 80% of Nigerian course questions | Run T1: at least 80% of answers return 3 or more sources (same number as F-03) |
| A4 | Standard English only is acceptable in v1 | Track share of messages not in English; revisit F-20 if above 10% |
| A5 | Source labels change behaviour | At least 25% of research answers have a source opened |
| A6 | The Nigeria Data Protection Act applies to Sabi (you did not decide privacy rules) | Lawyer review before launch |
| A7 | Launch date is not decided, so all dates tied to launch are relative to launch (T0) | Set the date in OQ-01 |
| A8 | The targets in G1 to G8, the 6 credits per day, and the 10-hour owner time budget are my proposals | Confirm or change them |
| A9 | Campus ambassadors and WhatsApp sharing are the main way students find Sabi | Ask each new user how they found Sabi on first login |
| A10 | Paystack alone supports the payment methods that at least 95% of paying students use | Check the payment failure rate stays below 5% |
| A11 | ₦1,500 = US$1 is used in the cost check as an example only | Replace with the rate on the day of the cost pilot |
| A12 | ₦2,000 a month is used in the income check as an example only | Replace with the price decided in OQ-03 and OQ-12 |

## 5.2 Edge Cases

| ID | Situation | Expected behavior |
|---|---|---|
| EC-01 | Connection drops during an answer | The part already received stays on screen; a "Retry" button appears; the request is not counted against the daily limit |
| EC-02 | Two students share one phone | Each logs in with their own number or email; chats are never shown across accounts; a log-out button is visible on S4 |
| EC-03 | Student asks Sabi to write a full assignment | Sabi shows the notice in R17 the first time, then writes it (R1) and marks any unchecked reference "Unchecked, please verify" |
| EC-04 | A source Sabi found does not exist or its link fails | The source is removed or shown with "Link could not be opened"; it is never labelled "Scholarly or official" |
| EC-05 | No source labelled "Scholarly or official" or "News or organisation" is found | Sabi says "I could not find a reliable source for this" (R3) and suggests where to look (a textbook chapter, a lecturer, a library) |
| EC-06 | Sources disagree | Sabi shows both views, labels each source, and states that the sources conflict |
| EC-07 | Uploaded file is over 10 MB or over 150 pages | Upload is rejected with the limit stated; the student is told to split the file |
| EC-08 | Exam-period traffic spike | Requests are queued; the student sees the estimated wait; the daily limit still applies |
| EC-09 | A message mixes Pidgin and English | Sabi replies in standard English (R5) and answers the question it understood |
| EC-10 | A user ticked "18 or older" but says in chat they are under 18 | R16 applies: Sabi stops the chat, shows the age message, and does not keep further messages from that user (confirm) |
| EC-11 | One-time code does not arrive | A "Resend" button appears after 60 seconds, up to 5 sends per hour; email is offered after 60 seconds |
| EC-12 | Payment succeeds but the plan does not unlock | Automatic recheck every 5 minutes for 1 hour; the student sees a pending message and a support contact; manual fix within 24 hours |
| EC-13 | Free credits run out while an answer is streaming | The current answer completes; the next question shows the limit screen (S12) |
| EC-14 | Same person opens 2 or more free accounts | One free account per phone number; extra accounts get no free credits |
| EC-15 | AI provider is down | The student sees a message within 10 seconds; the request is not counted; the fallback model is tried first |
| EC-16 | A cited source later changes or is taken down | A saved library item shows "Source changed or removed" when the link check fails |
| EC-17 | Student asks for help and says it is a live exam | Sabi declines (R11). If the student does not say so, Sabi cannot detect it |
| EC-18 | Student asks Sabi to find private details about a named person | Sabi declines to search for private personal information and offers help with the academic question |
| EC-19 | Student uploads a scanned file with no readable text | Upload is rejected with "Sabi cannot read scanned pages" |
| EC-20 | Student is on a 1 Mbps connection | First word appears within 6 seconds in 90% of requests; if nothing appears after 20 seconds the student sees "Still working" and a "Retry" button |
| EC-21 | Student cancels a plan in the middle of a paid period | Paid access continues to the end of the period; no further charge is made |
| EC-22 | A phone number or email is already registered | The student is taken to log in; no second free account is created |

## 5.3 Open Questions

| ID | Question | Why it matters | Who decides | Recommended default | Needed by |
|---|---|---|---|---|---|
| OQ-01 | What are the build start date and the launch date? | Every plan, test, and legal review depends on them | Lavanya | Launch 4 months after build starts | 4 December 2026 |
| OQ-02 | Should Sabi add an optional "AI-assisted" note when it writes full assignments? | Universities may penalise students; this is the largest reputation risk (K1) | Lavanya | Offer the note as a button, switched off by default | 11 December 2026 |
| OQ-03 | What are the paid plan prices (monthly and weekly exam pass) and the final credit values? | Income and the ₦500 cost cap depend on them | Lavanya | 6 free credits per day; one monthly plan and one weekly exam pass, priced after a test with 100 students | 18 December 2026 |
| OQ-04 | What are the privacy rules and the minimum age? | Needed before collecting any student data; the Nigerian law has special rules for children's data (confirm with a lawyer) | Lavanya with a Nigerian data protection lawyer | 18 and older (box at sign-up), and allow 16 and older only after lawyer approval | 18 December 2026 |
| OQ-05 | How will a solo owner support a nationwide launch? | Support and quality failures at scale hurt trust | Lavanya | Open sign-up nationwide, with invite codes capped at 500 per week for the first 8 weeks | 11 December 2026 |
| OQ-06 | Where will Sabi find Nigerian law reports and statutes? | Ngozi's journey depends on real Nigerian sources | Lavanya | Start with official government and court sites; label everything else "Unchecked" | 8 January 2027 |
| OQ-07 | What result would make you build low-data mode (F-19)? | Data cost is a core student pain | Lavanya | Build it when 20% or more of sessions end in a dropped connection | After 2 months of live data |
| OQ-08 | Start with Paystack only, or both Paystack and Flutterwave? | Affects build time and payment failure rate | Lavanya | Paystack only | 4 December 2026 |
| OQ-09 | Who is the engineering lead and who is the AI lead? | One owner cannot build and run this alone | Lavanya | Hire or contract 1 full-stack developer before build starts | 4 December 2026 |
| OQ-10 | Which referencing style does each university and faculty require? | Affects F-07 accuracy | Lavanya | Ask 10 lecturers across 5 universities | 8 January 2027 |
| OQ-11 | What share of Pidgin or non-English messages would make you add F-20? | Standard English only could exclude students | Lavanya | 10% or more of messages | After 2 months of live data |
| OQ-12 | Which price do you set, and do you accept a monthly loss budget (how many Naira) or set separate AI cost caps for free and paid students? | At 3% paying, income covers 12% of the ₦500 cap (₦60 of ₦500, example price, see 1.3) | Lavanya | Separate caps: free student ₦150 or less, paid student 60% of plan price or less, after the cost pilot | 18 December 2026 |
| OQ-13 | Which local support contact does Sabi show for self-harm (R12)? | Number must be correct and current | Lavanya with a counsellor | Use an organisation confirmed by a counsellor; do not publish a number until confirmed | 8 January 2027 |
| OQ-14 | Who are the 2 subject reviewers for the test sets and the monthly audit? | The Done when checks for F-04, F-05, F-06 and F-12 need a second reviewer | Lavanya | 2 lecturers or senior students, paid per hour | 11 December 2026 |
| OQ-15 | Should research mode be off by default? | Decides how many students see source checking, and the cost per student | Lavanya | Off by default, with the "Check with sources" button on every unsourced answer | 11 December 2026 |
| OQ-16 | Do you accept these proposed items: 30 interviews between 1 December 2026 and 8 January 2027 (1.2), no passwords (F-01), group study after 10,000 registered students (3.1), paid allowance at 60% of plan price (F-11), owner time budget of 10 hours a week (K5), and the test-set and 4.3 due dates? | They are marked (confirm) or (proposed) but had no open question | Lavanya | Accept all | 11 December 2026 |

---

---

# RELIABILITY CHECK (v0.3)

Run by script on 19 November 2026. It does not replace your own read.

**Rule 1: Every feature has a "Done when". Result: PASS.** 20 of 20 features (F-01 to F-20) have a "Done when" line, the same 20 as in v0.2. No "Done when" line was removed or reworded in v0.3. The caveat from v0.2 still applies: test sets T1 to T9 do not exist yet and OQ-14 (the 2 reviewers) is open, so F-03 to F-06, F-09 and F-12 cannot be passed or failed in practice until both are done.

**Rule 2: No vague words. Result: PASS on the scan.** The scan used the 32 words and phrases from the Rule 2 definition (held in the audit prompt, not repeated here). One real hit, an idiom in 1.2, was replaced in v0.3. The hits that remain are not vague use: "Should" is the priority label defined in the 3.2 priority key, and one technical term in the 4.1 Security row names a login lock whose limit is stated (5 wrong codes, then 15 minutes).

Still open from v0.2: the "approved source list" behind the "News or organisation" label does not exist yet (4.3), so that label is not fully measurable until it is written.
