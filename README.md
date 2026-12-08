<div align="center">

# FinCollab

### Transparent, collaborative funding for nonprofits and donors

A nonprofit finance prototype that brings grant tracking, budget visibility, expense approvals, donor reporting and AI-assisted financial insights into a single interface.

![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Cloudflare](https://img.shields.io/badge/Cloudflare_Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white)
![Status](https://img.shields.io/badge/Status-Hackathon_Prototype-6366F1?style=flat-square)

</div>

## Overview

Nonprofit teams and their funders often rely on disconnected spreadsheets, reports and approval processes to understand where funding goes. FinCollab explores how a shared financial interface can make grant utilization, spending decisions and reporting easier to understand.

Built as a collaborative hackathon prototype, it provides separate experiences for nonprofit members and donors, combining financial dashboards with interactive approval workflows and natural-language insights.

## Key features

| Nonprofit member dashboard | Donor dashboard |
| --- | --- |
| Grant award, spending and remaining balance | Funding, grant count and utilization KPIs |
| Category-level budgets and funding sources | Interactive allocation and utilization charts |
| Expense approval, rejection and co-sign workflows | Transaction filtering by year and grant |
| Program manager, director and finance officer role simulation | CSV transaction export and PDF impact report |
| Activity feed and quick notes | Impact metrics, feedback and simulated donations |
| Rule-based financial question answering | Cloudflare Worker-backed insights with local summary |

## Engineering highlights

### 1. Expense approval workflow

The member interface models multi-role financial oversight. Expenses marked as requiring co-signature need signatures from two distinct roles before approval. Duplicate signatures from the same role are prevented, and approval actions are recorded in a local activity feed.

The demo uses an example policy for expenses above $500. This is a client-side simulation, not server-enforced authorization.

### 2. Financial insights with graceful degradation

FinCollab has two distinct question-answering approaches:

- **Member dashboard:** A deterministic JavaScript helper answers questions about remaining grant balances, expenses requiring co-signature and spending thresholds using local data.
- **Donor dashboard:** Displays an immediate local funding summary, then sends a question and a limited selection of sample financial data to an external Cloudflare Worker for additional insights. The local summary remains available if the remote request fails.

This design separates straightforward calculations from remote AI-assisted interpretation, while reducing the amount of data sent with each donor request.

### 3. Client-side reporting

Recharts powers financial visualizations. Filtered transaction records can be exported as CSV, and the donor dashboard can be captured as a downloadable PDF report using html2canvas and jsPDF.

## Architecture

```mermaid
flowchart TD
    A[React + Vite application] --> B[Demo role selection]
    B --> C[Member dashboard]
    B --> D[Donor dashboard]
    C --> E[Local sample budgets and expenses]
    C --> F[Approval logic and activity feed]
    C --> G[Rule-based insights]
    D --> H[Local sample funding data]
    D --> I[Recharts visualizations]
    D --> J[CSV and PDF exports]
    D --> K[Instant local summary]
    D --> L[External Cloudflare Worker]
```

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, JavaScript, Vite |
| Styling | Tailwind CSS, PostCSS |
| Navigation | React Router |
| State and derived calculations | React hooks |
| Visualization | Recharts |
| Reporting | jsPDF, html2canvas, browser Blob APIs |
| Financial insights | JavaScript rule-based logic, external Cloudflare Worker |
| Code quality tooling | ESLint |

## Getting started

### Prerequisites

- Node.js 20.19+ or 22.12+ (compatible with Vite 7)
- npm

```bash
git clone https://github.com/FnuRuchika/fincollab.git
cd fincollab
npm ci
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Explore the demo

1. Choose **Member** or **Donor** on the login screen. Use fictional email and password values only; this screen does not authenticate users.
2. As a member, review budget categories, switch between roles and test the two-role co-sign workflow on a sample expense.
3. Ask the member assistant a question such as "remaining balance" or "expenses needing co-sign".
4. As a donor, explore funding charts, filter transaction history and export a CSV or PDF.
5. Try the donor insights panel. Remote AI responses depend on the availability of the external Worker.

### Other commands

```bash
npm run build    # Create a production build
npm run preview  # Preview the production build
npm run lint     # Run ESLint
```

## Project structure

```text
fincollab/
├── public/
├── src/
│   ├── components/
│   │   ├── AskAIBox.jsx
│   │   ├── DonateModal.jsx
│   │   └── FinCollabLayout.jsx
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── MemberPage.jsx
│   │   └── FunderPage.jsx
│   ├── util/
│   │   └── aiClient.js
│   ├── App.jsx
│   └── main.jsx
├── package.json
└── vite.config.js
```

## Prototype scope and limitations

- Financial records and impact metrics are sample data, not real nonprofit results.
- Login and role switching are simulated; there is no production authentication or server-enforced access control.
- Approval changes and activity notes are held in local component state; there is no persistent shared database or immutable audit log in this repository.
- Donation and donor feedback actions are simulated. No real payments are processed. Do not enter real payment details or sensitive data.
- The external Worker implementation is not included in this repository; its current availability is not guaranteed.

## Potential next steps

- Add a persistent backend with authenticated role-based access control and server-side approval validation.
- Introduce a shared grant and expense data model and persistent audit events.
- Add automated tests for approval rules, calculations and exports.
- Move the Worker endpoint into configurable environment settings and add request validation and privacy controls.
- Expand reporting with accessible, paginated PDF exports.

---

FinCollab was co-built as a hackathon project to explore more transparent nonprofit funding workflows.

[GitHub profile](https://github.com/FnuRuchika) · [Devpost profile](https://devpost.com/FnuRuchika)
