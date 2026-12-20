# HU Clubs

HU Clubs is an Android app for Haigazian University clubs, built for students and club officers. Club events are currently scattered across social media pages and posters, so students can't easily tell what's on. HU Clubs puts every club's events in one place. Students browse clubs and events, request to join clubs and register for events. Officers manage their own club's events, join requests and members.

The app is full-stack: this Expo app talks to its own **Express + Prisma API**, which stores everything in a PostgreSQL database on Supabase.

- This repo (mobile app): https://github.com/andrewkeom/HUClubs
- Backend repo: https://github.com/andrewkeom/HUClubs-api. Its README has the database setup, the full API endpoint list and the database description.

## Tech stack

| Part | Library |
|------|---------|
| App | Expo SDK 58, React Native 0.88, Expo Router (Stack, Tabs, protected routes) |
| Forms | Zod 4 (validation on the phone; the server validates again) |
| Login state | React Context (`AuthContext`), token saved with `expo-secure-store` |
| Data | React Context (`DataContext`), loaded from the API with `fetch` |
| Backend | Node.js, Express 5, Zod, Prisma 7, PostgreSQL (Supabase), bcrypt, JWT |

## Setup

### 1. Start the backend

Follow the setup in the backend repo's README: install, fill in its `.env`, prepare the database, seed it, then run `npm run dev`. The API must be running before the app can log in.

### 2. Install the app's dependencies

```bash
npm install
```

### 3. Set the API address

Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL`:

| Where the app runs | Value |
|--------------------|-------|
| A phone with Expo Go | `http://<your computer's Wi-Fi IPv4 address>:3000`, e.g. `http://192.168.1.7:3000`. Find it with `ipconfig` (under **Wireless LAN adapter Wi-Fi**). The phone and the computer must be on the **same Wi-Fi**. |
| The Android emulator | `http://10.0.2.2:3000` |

To check the address, open it in the phone's browser: it should show `{"message":"HU Clubs API is running!"}`. If it doesn't, allow Node.js through the Windows Firewall (see the backend README).

The IP address can change when you switch networks, so check it again if the app suddenly says "Can't reach the server". `EXPO_PUBLIC_` variables are built into the app, so this file only contains the address and no secrets.

### 4. Start Expo

```bash
npx expo start -c
```

Scan the QR code with **Expo Go**. The `-c` clears the cache, which is needed after changing `.env`.

Tested with **Expo Go** on Android: **Samsung Galaxy A35 (SM-A356E/DS)**, Android **14**, with the backend running locally on Windows 11 (Node.js 24).

## Test accounts

Create a student account in the app with **Create account**, or use the seeded accounts:

| Role | Name | Email | Password |
|------|------|-------|----------|
| Officer (CS3 president) | Karim | `cs3.president@students.haigazian.edu.lb` | `karim@123` |
| Officer (Heritage president) | Aram | `heritage.president@students.haigazian.edu.lb` | `aram@123` |
| Student | Lara | `lara.hajjar@students.haigazian.edu.lb` | `lara@123` |
| Student | Shant | `shant.avedissian@students.haigazian.edu.lb` | `shant@123` |

The backend README lists every officer account. Officers can only be created by the backend's seed script; accounts created in the app are always students. These are fictional demo accounts.

## Features

**Accounts**
- Create an account (name, email, password, confirm password), with validation on the phone and on the server. An email that's already used gets a clear message.
- Log in with an email and password checked by the server. Wrong details show "Wrong email or password."
- You stay logged in after closing the app (the token is saved and checked again on startup).
- Logout returns to the Welcome screen, and the back button can't reopen the app's screens.
- If the token expires, the app logs out automatically.

**Events** (the main records)
- Events list with **Upcoming / Past** filters, plus **Registered** for students, and search by title, club or location
- Event details
- Officers add, edit and delete events for their own club only (checked on the server)
  - Form validation with Zod, date and time picker, confirmation before deleting, success messages
- Students register for upcoming events or cancel; officers see the list of registered students

**Clubs**
- Clubs list with search, a category filter, and **My clubs** for students
- Club details: description, meeting place, officers, and the club's events with an **Upcoming / Past** filter
- A Join button with four states: **Request to join**, **Request pending** (with Cancel), **Member** (with Leave, after a confirmation), and **Request again** after a rejection
- Officers of the club approve or reject join requests and remove members (with a confirmation)

**Feedback**
- Loading spinners while data loads, and "Saving…" / "Logging in…" on buttons while a request runs
- Different messages for an empty list, a search with no results, and a failed load (with a **Try again** button)
- Pull down to refresh on the Events, Clubs and club details screens
- Server error messages are shown in alerts (for example "You can only edit your own club's events.")

## How the app stores data

- The **database** (through the API) is the only source of the app's data: events, clubs, memberships and registrations. The app never connects to Supabase directly.
- `AuthContext` shares the logged-in **user and token** with every screen. The token and the user are saved on the phone with **`expo-secure-store`** (encrypted storage), only so you stay logged in after closing the app. Logout deletes them.
- `DataContext` loads the events, clubs and your memberships after login, and every action (add event, request to join, …) calls the API and then updates the shared lists, so all screens show the same data.
- Form values and screen-only state (filters, search text, loading flags) stay inside each screen.

## Project structure

```
src/
├── app/           Screens and routes (Expo Router)
├── components/    Reusable UI components (AppButton, EventCard, PersonRow, …)
├── context/       AuthContext (user, token, login, register, logout) and DataContext (data and actions)
├── lib/
│   ├── api.js     The only file that calls fetch: adds the API address and the token, and turns errors into messages
│   ├── session.js Saves, loads and clears the token with SecureStore
│   └── format.js  Date formatting
└── constants/
    └── theme.js   Colors, spacing, and fonts
```

## Known limitations

- The backend isn't deployed. It runs on a computer, so the phone must be on the same Wi-Fi.
- Clubs and officers can't be created or changed in the app; they come from the backend's seed script.
- There is no "forgot password" and no way to edit your account.
- Students are not notified when a request is approved or rejected. They see the new status when they open or refresh the club.
- Lists don't update by themselves when another user changes something; pull down to refresh.
- Success messages use `ToastAndroid`, so they only appear on Android.
- Past events cannot be edited.

## Screenshots and diagrams

Final Project screenshots (Samsung Galaxy A35, Expo Go, backend running locally):

| # | Screenshot | Shows |
|---|------------|-------|
| 1 | [Welcome.png](./docs/screenshotsProj2/Welcome.png) | The new Welcome screen with **Log in** and **Create account** |
| 2 | [Signup.png](./docs/screenshotsProj2/Signup.png) | The Create account form (student sign up) |
| 3 | [serverError.png](./docs/screenshotsProj2/serverError.png) | Create account with an email that's already used: the server answers 409 and the app shows "An account with this email already exists." |
| 4 | [Login.png](./docs/screenshotsProj2/Login.png) | Logging in while the backend is stopped: "Can't reach the server" |
| 5 | [EventRegistration.png](./docs/screenshotsProj2/EventRegistration.png) | A student (Lara) registered for a CS3 event, with the success message and **Cancel registration** |
| 6 | [EventOfficer.png](./docs/screenshotsProj2/EventOfficer.png) | The same event as a CS3 officer: the registered students, **Edit** and **Delete** |
| 7 | [clubs.png](./docs/screenshotsProj2/clubs.png) | The Clubs tab as a student: search, category filter and **My Clubs** |
| 8 | [Club.png](./docs/screenshotsProj2/Club.png) | Another club's page (Heritage) as a student: **Request to join**, officers, and the **Past** events filter |
| 9 | [JoinClub.png](./docs/screenshotsProj2/JoinClub.png) | CS3 after a join request: **Request pending** with **Cancel request** |
| 10 | [ClubOfficer.png](./docs/screenshotsProj2/ClubOfficer.png) | CS3 as its officer (Karim): pending request with **Approve / Reject**, and members with **Remove** |
| 11 | [YourClubOfficer.png](./docs/screenshotsProj2/YourClubOfficer.png) | The Clubs tab as an officer: the **Your club** badge and the logout button |

Project 1 screenshots:

| # | Screenshot | Shows |
|---|------------|-------|
| 1 | [welcome.png](./docs/screenshotsProj1/welcome.png) | Welcome screen (Project 1 version) |
| 2 | [login-error.png](./docs/screenshotsProj1/login-error.png) | Login with a validation error |
| 3 | [events-officer.png](./docs/screenshotsProj1/events-officer.png) | Events list as an officer (Karim), with the Add event button |
| 4 | [search-no-results.png](./docs/screenshotsProj1/search-no-results.png) | The "No events match" empty state |
| 5 | [event-details.png](./docs/screenshotsProj1/event-details.png) | Details of an upcoming CS3 event, with Edit and Delete |
| 6 | [event-form.png](./docs/screenshotsProj1/event-form.png) | The event form with a validation error |
| 7 | [delete-confirm.png](./docs/screenshotsProj1/delete-confirm.png) | The delete confirmation dialog |
| 8 | [clubs.png](./docs/screenshotsProj1/clubs.png) | The Clubs tab |
| 9 | [events-student.png](./docs/screenshotsProj1/events-student.png) | The Registered filter as a student (Lara) |

- Screen-flow diagram: [screen-flow.png](./docs/screen-flow.png)
- Database relationship diagram: [database-diagram.png](./docs/database-diagram.png)
- Project 1 diagram: [diagram.png](./docs/screenshotsProj1/diagram.png)

## Video

**TODO: link to the video**

## AI use statement

I used Claude (Claude Code in VS Code) in two different ways.

**Project 1 (until the submission, commit `514a7ab`):** only as a learning and review tool. It explained concepts (protected routes, callbacks, `filter`/`find`/`sort`, dates, Zod) and error messages, reviewed my code by describing problems in words, summarized the date picker documentation, and helped plan the schedule. The project plan (CLAUDE.md), the mock data and the Project 1 diagram were made with AI help. Running `npx expo lint` through the assistant made Expo install ESLint and create `eslint.config.js`. Apart from the mock data, I wrote all Project 1 code myself, with AI autocomplete turned off.

**After 16 December 2026 (Final Project):** again only as a learning and review tool. It explained concepts (API requests, tokens and sessions, connecting the app to the backend) and error messages, and reviewed my code by describing problems in words. The database seeders were made with AI help. Apart from the seeders, I wrote the code myself with AI autocomplete turned off, including the Join button and officer tools that finished Project 1, `api.js`, `session.js`, the token in `AuthContext`, the Create account screen, and the connection between `DataContext`, the screens and the API. I tested every step on my phone and made every commit myself.

## Final commit

Submitted commit: **TODO: commit hash**

Project 1 submission: `514a7ab`.
