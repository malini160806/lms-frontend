---
name: "C3 One Platform"
description: "Calm, focused learning and exam-prep design system for Civil Engineering competitive exam students (GATE Civil, SSC JE) and admins."
---

# DESIGN.md: C3 One Platform

A learning app for Civil Engineering competitive exam students (GATE Civil, SSC JE).
Students read notes, practise questions, take timed tests, do a daily challenge,
watch lectures and chat with their batch.

## 1. Platforms and roles

| Platform | Width | Users |
|---|---|---|
| Student mobile app (primary) | 390 px | Student |
| Admin web panel | 1440 px | Admin, Employee (adds and checks content) |

No institutions. No trainers. One group chat per course batch.

## 2. Principles

1. Calm and focused. Studying comes first, so no clutter.
2. One main action per screen.
3. Always show progress (rings, bars, ticks).
4. Exam screens (test player) hide everything that is not needed.
5. Every screen has empty, loading and error states.

## 3. Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| primary | #1F4FD8 | #7C9BFF | Buttons, links, active tab |
| primary-container | #E3EAFF | #1B2A5C | Selected cards, chips |
| accent | #F59E0B | #FBBF24 | Streaks, warnings, countdown |
| success | #16A34A | #4ADE80 | Correct, cleared, passed |
| danger | #DC2626 | #F87171 | Wrong, failed, delete |
| info | #0284C7 | #38BDF8 | Hints, notices |
| background | #F7F8FC | #0F1220 | Screen background |
| surface | #FFFFFF | #181C2F | Cards, sheets |
| border | #E2E5EF | #2A2F47 | Dividers, outlines |
| text | #12162B | #ECEEF8 | Main text |
| text-muted | #5B6180 | #9AA0BD | Secondary text |

Question palette colours (test player):

| State | Colour |
|---|---|
| Answered | success |
| Not answered | danger |
| Marked for review | #7C3AED (purple) |
| Not visited | border grey |

Text on primary or success must pass 4.5:1 contrast.

```yaml
colors:
  review: "#7C3AED"
  on-review: "#FFFFFF"
  light:
    primary: "#1F4FD8"
    on-primary: "#FFFFFF"
    primary-container: "#E3EAFF"
    on-primary-container: "#12162B"
    accent: "#F59E0B"
    on-accent: "#12162B"
    success: "#16A34A"
    on-success: "#272727"
    danger: "#DC2626"
    on-danger: "#FFFFFF"
    info: "#0284C7"
    on-info: "#131313"
    background: "#F7F8FC"
    on-background: "#12162B"
    surface: "#FFFFFF"
    on-surface: "#12162B"
    border: "#E2E5EF"
    text: "#12162B"
    text-muted: "#5B6180"
  dark:
    primary: "#7C9BFF"
    on-primary: "#0F1220"
    primary-container: "#1B2A5C"
    on-primary-container: "#ECEEF8"
    accent: "#FBBF24"
    on-accent: "#0F1220"
    success: "#4ADE80"
    on-success: "#0F1220"
    danger: "#F87171"
    on-danger: "#0F1220"
    info: "#38BDF8"
    on-info: "#0F1220"
    background: "#0F1220"
    on-background: "#ECEEF8"
    surface: "#181C2F"
    on-surface: "#ECEEF8"
    border: "#2A2F47"
    text: "#ECEEF8"
    text-muted: "#9AA0BD"
```

## 4. Typography

Font: Inter. Use JetBrains Mono for formulas and numeric answers.

| Style | Size / weight | Use |
|---|---|---|
| Display | 28 / 700 | Scores, result headline |
| Title | 22 / 600 | Screen titles |
| Heading | 18 / 600 | Card titles, section titles |
| Body | 16 / 400 | Notes, questions |
| Body small | 14 / 400 | Descriptions, options |
| Caption | 12 / 500 | Labels, timestamps |

Notes reader lets the student change font size (S, M, L, XL).

```yaml
typography:
  display:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  title:
    fontFamily: "Inter"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.25px
  heading:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
  body:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  body-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  caption:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
  mono:
    fontFamily: "JetBrains Mono"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
```

## 5. Spacing, shape, elevation

- Spacing scale: 4, 8, 12, 16, 24, 32, 48.
- Screen padding: 16 (mobile), 32 (web).
- Radius: 8 inputs and chips, 12 cards, 16 bottom sheets, 999 pills.
- Elevation: cards use a 1 px border, not shadow. Only sheets and dialogs use a soft shadow.
- Tap targets are at least 48 px.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
  screen-mobile: 16px
  screen-web: 32px
```

```yaml
rounded:
  DEFAULT: 8px
  input: 8px
  chip: 8px
  card: 12px
  sheet: 16px
  full: 999px
```

## 6. Components

**Buttons:** primary (filled), secondary (outlined), text, danger. Height 48 mobile, 40 web. Loading state shows a spinner and disables the button.

**Inputs:** label above, helper text below, error in danger colour. Variants: text, password with show toggle, date, dropdown, file upload, numeric answer.

**Cards:** course card, subject card with progress bar, test card (duration, questions, marks), challenge card with countdown, lecture row, notification row.

**Progress:** ring (course completion), bar (subject, topic), step bar (profile steps), streak flame.

**Badges:** Locked, Cleared, Mastered, Live, Upcoming, Completed, Pending review, Verified, Rejected.

**Question blocks:**
- MCQ: radio options A to D.
- MSQ: checkbox options.
- Numerical: number field with unit label.
- Options show correct (green) and wrong (red) after checking.
- Question image above options, explanation image below.

**Test player parts:** sticky timer, section tabs, question palette drawer, bottom bar (Previous, Mark for review, Clear, Save and next), submit confirm dialog.

**Chat:** message bubble (own right, others left), sender name, reply preview, attachment chip, unread divider, composer with attach.

**Navigation (mobile):** bottom tabs Home, Study, Tests, Chat, Profile.
**Navigation (web):** left sidebar with sections Dashboard, Users, Courses, Batches, Syllabus, Content, Questions, Review, Tests, Daily Challenge, Results, Feedback, Chat.

**Tables (web):** sticky header, search, filters, pagination (25 rows), row actions menu, bulk select.

**Feedback:** toast for success, inline banner for errors, dialog for destructive actions.

## 7. Motion

- 150 to 250 ms ease-out for most transitions.
- Celebration animation only when a subtopic unlocks or a test is passed.
- Respect reduced motion settings.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: ease-out
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
```

## 8. Accessibility

- Contrast 4.5:1 for text.
- Never use colour alone: add icons or labels (tick, cross, lock).
- Screen reader labels on icon buttons.
- Dark mode supported everywhere.

## 9. Content rules

Use realistic Civil Engineering sample data: Strength of Materials, Structural Analysis, Surveying, Fluid Mechanics, shear force, bending moment, Mohr's circle. Batches are named by intake month (January batch, April batch).

## 10. Screens

### Student mobile
1. Login, forgot password, first login change password
2. Complete profile (personal, education, current status and documents)
3. Home
4. My course
5. Syllabus (subject, unit, topic, subtopic, with locks)
6. Notes reader
7. Practice question (MCQ, MSQ, numerical)
8. Topic result
9. Test list (Upcoming, Live, Completed)
10. Test instructions
11. Test player
12. Test result
13. Answer review
14. Daily challenge (intro, player, result, history)
15. Leaderboard
16. Lectures (modules, video player, assignment submission)
17. Batch chat
18. Notifications
19. Bookmarks (questions and notes)
20. Progress and profile, feedback

### Admin web
21. Dashboard
22. Users, roles and permissions
23. Courses
24. Batches and enrolments
25. Syllabus manager
26. Study content editor with version history
27. Question bank and question editor
28. Review queue
29. Test builder (sections, negative marking, questions)
30. Daily challenge scheduler
31. Results and analytics
32. Feedback inbox
33. Chat moderation

## 11. Key rules to show in the UI

- A student sees only the tests of their own batch.
- A student with no batch sees a "No batch assigned yet" state instead of chat and tests.
- Test explanations stay locked until the attempt is submitted.
- Negative marking is shown on instructions and results (for example 1/3 mark).
- A student who leaves a batch loses access to its chat.
- Daily challenge shows time left and attempts left.

## 12. Data the screens read

| Screen group | Main tables |
|---|---|
| Login, profile | users, user_profiles, student_profiles, user_documents |
| Course, syllabus | courses, course_batches, course_enrolments, course_subjects, subjects, units, topics, subtopics |
| Notes | contents, content_progress, content_bookmarks, section_checks |
| Practice | question_bank, topic_progress, practised_questions, question_bookmarks |
| Tests, results | tests, test_sections, test_questions, attempts, attempt_answers |
| Daily challenge | daily_challenges, daily_challenge_questions, attempts |
| Lectures | modules, lectures, lecture_progress, assignment_submissions |
| Chat | chat_rooms, chat_members, chat_messages, chat_reports |
| Notifications, feedback | notifications, push_deliveries, feedback |
| Admin | roles, permissions, role_permissions, user_roles, question_audit_log |

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
