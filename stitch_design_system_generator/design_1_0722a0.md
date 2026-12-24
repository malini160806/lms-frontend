---
name: C3 One Professional
colors:
  primary: "#4F35DD"
  primary-hover: "#4128C4"
  primary-soft: "#EEEAFF"
  primary-border: "#D5C6FF"
  accent: "#F59E0B"
  success: "#12B76A"
  success-soft: "#E7F8F0"
  danger: "#F04438"
  danger-soft: "#FEECEB"
  info: "#2E90FA"
  background: "#F3F3F5"
  surface: "#FFFFFF"
  surface-muted: "#F7F7F9"
  border: "#E7E7EC"
  text: "#0E0E1A"
  text-muted: "#6B6B7B"
  text-faint: "#A0A0AE"
  icon-notes: "#E5484D"
  icon-test: "#F5A623"
  icon-video: "#2E90FA"
  icon-assignment: "#4F35DD"
  icon-chat: "#12B76A"
  icon-course: "#D6409F"
typography:
  display: { fontFamily: "Plus Jakarta Sans", fontSize: 28px, fontWeight: 800 }
  title: { fontFamily: "Plus Jakarta Sans", fontSize: 22px, fontWeight: 700 }
  heading: { fontFamily: "Plus Jakarta Sans", fontSize: 17px, fontWeight: 700 }
  body: { fontFamily: "Plus Jakarta Sans", fontSize: 15px, fontWeight: 500 }
  caption: { fontFamily: "Plus Jakarta Sans", fontSize: 12px, fontWeight: 600 }
  mono: { fontFamily: "JetBrains Mono", fontSize: 14px, fontWeight: 500 }
rounded:
  chip: 999px
  input: 12px
  card: 20px
  sheet: 28px
  shell: 32px
spacing:
  unit: 4px
  screen-padding: 20px
  card-padding: 16px
---

# C3 One Platform: professional design system

An LMS for Civil Engineering competitive exams (GATE Civil, SSC JE). Students study notes,
practise questions, take timed tests, do a daily challenge, watch lectures and chat with their batch.
Admins and employees manage content on a web panel.

The look should feel like a premium, modern SaaS learning product: airy, rounded, colourful in
small doses, never plain or boxy.

## 1. Overall feel

- White and soft grey surfaces with one confident violet-indigo accent.
- Very large corner radius. Everything feels soft and friendly but precise.
- Whitespace is generous. Content breathes. One idea per card.
- Colour comes from small coloured icon tiles and pastel illustrated thumbnails, not from big colour blocks.
- Headings are bold and tight. Secondary text is quiet grey.
- Icons are outline style, 1.75 px stroke, rounded caps, consistent size (20 or 24).

## 2. Shell and navigation

**Admin web (1440 px):** the whole app sits inside a large rounded white shell (32 px radius) on a light grey page.
- Far left: a narrow **icon rail** (72 px): logo mark at top, then icons for Home, Search, Analytics, Learning Content (selected, soft grey rounded square), Users, Reports, Plugins. Settings and profile at the bottom.
- Next to it: a **secondary sidebar** (260 px, #F3F3F5) with a section title ("Learning Content"), a collapse button on its right edge, links (Recents, Shared, Archived, Templates), then a **Favorites** group with a count badge and coloured square icons.
- Main area: header with workspace name, small avatar stack and a "+" button; **text tabs** (Folder, Page, Course, Quiz, Assignment, Learning Path) with a violet underline on the active tab; then a filter row.
- Primary actions top right: outlined "Upload" and filled violet "New Content".

**Student mobile (390 px):** content sits on a soft grey background with white rounded cards. Bottom tab bar with 5 items (Home, Study, Tests, Chat, Profile), the active one in a violet pill with label. Top app bar is transparent with a greeting and a notification bell.

**Full-screen creation wizard (admin):** for building a Test, Daily Challenge, Batch or Content. A slim top bar with a close "X", title, centered step text ("Step 1: Overview"), "Next: Add Content" in grey, a back chevron and a violet "Continue" button. Under it a **segmented progress bar** (violet = done, grey = remaining). The form sits in a narrow centered column (about 680 px) on a plain white page.

## 3. Colour usage

| Use | Colour |
|---|---|
| Primary buttons, active tab underline, progress, links | primary #4F35DD |
| Selected filter chips and soft highlights | primary-soft background, primary text, primary-border outline |
| Page background | #F3F3F5 |
| Cards and sheets | #FFFFFF with a 1 px #E7E7EC border |
| Sidebar panel | #F3F3F5 |
| Correct, published, completed | success with success-soft background |
| Wrong, failed, delete | danger with danger-soft background |
| Streaks, countdown, warnings | accent amber |

Content type icon tiles (a 36 to 40 px rounded square, 10 px radius, solid colour, white outline icon):
Notes red, Test amber, Video blue, Assignment violet, Chat green, Course pink, Folder teal.

## 4. Typography

Plus Jakarta Sans everywhere (a geometric, friendly sans). Formulas and numeric answers use JetBrains Mono.
Titles are bold (700 to 800) with slightly tight letter spacing. Body is medium weight. Muted text uses #6B6B7B.
Placeholder text in large inline fields (such as a learning path title) is a large light grey (#A0A0AE).

## 5. Components

**Content card (thumbnail card):**
- 20 px radius, white, 1 px border.
- Top: a wide **pastel illustrated thumbnail** (soft peach, lilac or mint background with flat isometric illustrations of laptops, rulers, beams, cranes, bridges and calculators). A dark translucent pill sits in its top-left corner, for example "21 Assigned" or "Week 3".
- Body: bold title (2 lines max), a row of small grey pill tags, then a footer with "Edited 29 Apr" and a small circular completion ring with the percentage.

**Tags and chips:** fully rounded, 28 px tall, light grey (#F0F0F3) with dark grey text. Selected filters are violet-soft with a close "x". Status chips use soft colour backgrounds with a small dot.

**Inline metadata rows (property list):** icon + label on the left, value on the right (Category, Estimated duration, Language, Batch). Empty values show "Empty" in faint grey. Tapping opens a small floating popover with chips or a number stepper.

**Cover block:** a wide rounded banner image with a floating "Update thumbnail" button, and a coloured icon tile overlapping the bottom-left edge of the banner, followed by a very large editable title.

**List item row (draggable):** drag handle on the left, coloured icon tile, bold title with a tiny type tag ("Page", "Quiz", "Course"), a meta line with a book icon and "Updated 28 Aug 2022", one line of grey description, a green "Published" badge, and "Edit" plus a three-dot menu on the right. Rows sit in a soft rounded card. Between rows a small circular "+" insert button appears on a thin vertical connector line.

**Stage dividers:** a section label with an icon, such as "Junior", "Intermediate", with a "+ Add stage name" ghost row between stages.

**Modal ("Select from Library"):** two panes. Left: searchable tree of folders and content with checkboxes and a "Add Filter" button. Right: "Selected content" with a count badge and an empty state (illustration and "No content"). Footer: hint text on the left, "Cancel" outline and violet "Add" on the right.

**Buttons:** primary filled violet, 44 px (mobile 52 px), radius 12. Secondary white with border. Ghost text. Disabled is a washed violet. Use a leading icon where helpful.

**Inputs:** white or #F7F7F9 fill, 1 px border, 12 px radius, label above in medium weight. Focus shows a violet 2 px ring. Placeholders are faint grey.

**Progress:** segmented step bar, circular completion ring (thin, violet), linear bar with rounded ends.

**Avatars:** circles with initials on pastel yellow, plus dashed outline circles for "add person".

**Floating helper:** small round dark button bottom right for help or chat.

**Empty states:** a soft illustration or icon in a circle, one short line, and a primary action.

## 6. Question and test components

- MCQ options: large rounded cards (16 px radius) with a letter badge A to D. Selected is violet-soft with a violet border. After checking, correct turns green-soft with a tick, wrong turns red-soft with a cross.
- Test player: sticky top bar with a pill timer (amber when under 5 minutes), section tabs as a segmented control, question palette as a bottom sheet with a 5-column grid of round number chips (answered green, not answered red, marked purple, not visited grey), bottom bar with Previous, Mark for review, Save and next.
- Result: a large circular score ring, a stat row (Correct, Wrong, Unanswered, Time), a section-wise bar chart, rank chip, and "Review answers" button.
- Daily challenge card: gradient violet card (violet to indigo), flame icon, countdown pill, "Start" button in white.

## 7. Depth and motion

- Prefer borders over shadows. Use soft shadows only for modals, popovers and floating buttons (0 12 32 rgba(20,16,50,0.10)).
- Frosted blur behind open modals.
- 180 to 240 ms ease-out transitions. Subtle hover lift on cards. Celebrate with a short confetti only when a topic unlocks or a test is passed.

## 8. Layout rules

- 8 px grid. Mobile screen padding 20. Web content max width 1100 in lists and 680 in forms.
- Cards in a 3-column grid on web and a single column on mobile.
- Keep forms short: group fields into cards with a heading, 2 columns only for short fields (Relationship and Phone).
- Always show the primary action in a fixed bottom bar on mobile.

## 9. Login and profile screens (improve the current draft)

- **Login:** full-bleed soft violet gradient top with the logo mark, a large friendly illustration (a student with books, beams and a bridge), headline "Learn civil engineering the smart way", then a white rounded sheet (28 px radius) rising from the bottom with Sign in / Sign up segmented control, email, password, "Forgot password?", big violet button, and a quiet line with support contact. Remove placeholder-looking data.
- **Complete profile:** keep the 3-step bar but style it as the segmented bar above, with a friendly icon per step, a short helper line ("This helps your batch mentors reach you"), and a fixed bottom bar with Previous and Save and continue.

## 10. Content rules

Use realistic Civil Engineering sample data: Strength of Materials, Structural Analysis, Surveying, Fluid Mechanics,
Geotechnical, shear force and bending moment, Mohr's circle. Batches are named by intake month (January batch, April batch).
Thumbnails use calm pastel illustrations of engineering subjects.

## 11. Screens

### Student mobile
1 Login and Sign up, 2 Complete profile, 3 Home, 4 My course, 5 Syllabus (locked and cleared subtopics),
6 Notes reader, 7 Practice question, 8 Topic result, 9 Test list, 10 Test instructions, 11 Test player,
12 Test result, 13 Answer review, 14 Daily challenge, 15 Leaderboard, 16 Lectures and assignments,
17 Batch chat, 18 Notifications, 19 Bookmarks, 20 Progress and profile.

### Admin web
21 Dashboard, 22 Users and roles, 23 Courses, 24 Batches and enrolments, 25 Syllabus manager,
26 Study content editor, 27 Question bank and editor, 28 Review queue, 29 Test builder wizard,
30 Daily challenge scheduler, 31 Results and analytics, 32 Feedback inbox, 33 Chat moderation.

## 12. Rules the screens must show

- A student sees only the tests of their own batch.
- A student with no batch sees "No batch assigned yet" instead of chat and tests.
- Explanations stay locked until the test is submitted.
- Negative marking is shown on instructions and results.
- A student who leaves a batch loses access to its chat.
- The daily challenge shows time left and attempts left.
