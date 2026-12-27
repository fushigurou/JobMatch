# JobMatch TN

**An AI-powered job and freelance matching platform for the Tunisian labour market.**

> **Project status: work in progress.**
> Only the **authentication** and **profile** modules are built so far. Everything else in this document under *Project goals* and *Roadmap* is planned, not implemented.

JobMatch TN is an integration project developed at **ISET Kairouan** (Computer Systems Development, 2025–2026).

---

## Project goals

Tunisia has a persistent graduate unemployment problem, yet job seekers and employers struggle to find each other. Global platforms such as LinkedIn do not account for Tunisia's 24 governorates, its legal framework around geolocation, or the needs of public-sector recruitment.

JobMatch TN aims to:

- Give job seekers a structured professional profile and a location-aware way to find opportunities.
- Give employers a simple way to publish jobs and communicate with applicants.
- Provide a dedicated local space for freelance work.
- Support three account types: **Job Seeker**, **Company**, and **Government**.

### Privacy by design

Location is stored and used at **city level only** (governorate and city). The platform does not store GPS positions or home addresses, in line with Tunisian data-protection rules.

---

## What is implemented

### 1. Authentication

- Login and registration for Job Seeker and Company accounts
- JWT-based sessions
- Passwords hashed server-side
- Governorate and city dropdowns using the 24 Tunisian governorates (the city field unlocks only after a governorate is chosen)

### 2. User profile

Users can build their profile in two ways:

**A. Manually** — by filling in each section by hand:

- About, headline, and location
- Skills (grouped by category)
- Experience
- Education
- Certificates
- Projects
- Languages
- Social links (LinkedIn, GitHub, portfolio)

**B. With AI, from a CV** — by uploading a PDF:

1. The backend extracts the text from the PDF (`smalot/pdfparser`).
2. The text is sent to the DeepSeek API, which returns structured JSON.
3. The user reviews and edits the extracted data in a form.
4. The confirmed data is saved to the profile.

---

## Roadmap (not implemented yet)

- Location-aware job search with proximity ranking
- Job posting and applications
- Freelance marketplace with bidding
- Text chat and video calls between applicants and employers
- Government portal (organised by sector and governorate)
- Admin dashboard (user management, moderation, reports, settings)
- AI skills assessment

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, React Router, Axios, Lucide React |
| Backend | Symfony 7, API Platform, Doctrine ORM |
| Authentication | JWT (`lexik/jwt-authentication-bundle`) |
| Database | MySQL |
| AI service | DeepSeek API (`deepseek-chat`, JSON output, temperature 0) |
| PDF reading | `smalot/pdfparser` |

---

## Architecture

```
React SPA  ──HTTP/JSON──►  Symfony API (API Platform)  ──►  MySQL
                                   │
                                   └──HTTPS──►  DeepSeek API (CV parsing)
```

- **Presentation tier** — the React app talks to the backend only through REST calls and sends the JWT token with every request.
- **Application tier** — Symfony exposes the API, handles authentication, and runs the CV parsing workflow.
- **Data tier** — MySQL stores all relational data.

---

## Database design

The schema was designed for the full project, so it already includes tables for features that are still on the roadmap.

| Domain | Tables | Used by the current build |
|---|---|---|
| Core | `users` | Yes |
| Profiles | `youth_profiles`, `company_profiles`, `resumes` | Yes |
| Skills | `skills`, `user_skills`, `skill_assessments` | `skills`, `user_skills` |
| Profile sections | `certificates`, `experiences`, `projects`, `languages` | Yes |
| Jobs | `job_listings`, `applications` | Not yet |

Key design decisions:

- `users` holds authentication data only. Profile data lives in separate tables, so login checks stay lightweight.
- `youth_profiles`, `company_profiles`, and `resumes` have a **OneToOne** relation with `users`.
- `user_skills` is a **many-to-many junction table** between users and the shared `skills` dictionary, with a `category` column for grouping.
- Project technologies are stored as JSON, since they are display-only.
- `applications` link to `youth_profiles` (not `users`) so a company can read applicant details without an extra join.

---

## Author

**Saif Eddine Ben Salem**
Computer Systems Development — ISET Kairouan, 2025–2026
