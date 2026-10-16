# SmartRelief SL 🏫
**Intelligent Teacher Relief & Timetable Management System**  
*Course: EER4189 – Software Design in Group (BSE Honours)*

---

## 📌 Project Overview
**SmartRelief SL** is a localized, web-based administrative and decision-support tool designed for Sri Lankan government schools. It digitizes the standard 8-period school timetable, automates daily teacher attendance tracking, immediately detects unattended classes when a teacher is absent or on half-day leave, and ranks available replacement teachers using a 5-factor weighted heuristic algorithm.

---

## ✨ Core Features (Functional Requirements)
- **FR-01 Role-Based Authentication:** Secure JWT & bcrypt login for School Admins/Principals (Desktop Portal) and Teachers (Mobile-First Portal).
- **FR-02 & FR-03 Master Data & CSV Bulk Import:** Full CRUD for Teachers, Subjects, Classes, and the 8-Period Master Timetable with one-click CSV bulk upload.
- **FR-04 & FR-05 Attendance & Automated Relief Trigger:** Logs `Present`, `Absent`, `Morning Half-Day (P1–4)`, and `Afternoon Half-Day (P5–8)`, automatically flagging disrupted periods.
- **FR-06 & FR-07 5-Factor Heuristic Recommendation Engine:** Ranks available teachers in `< 2.0s` based on:
  - **Availability during period:** +30%
  - **Subject expertise match:** +30%
  - **Grade-level experience:** +15%
  - **Weekly relief workload equity:** +15%
  - **No conflicting special duties:** +10%
- **FR-08 Teacher Mobile Dashboard:** Responsive vertical 8-period timeline highlighting assigned relief duties and weekly workload quotas.
- **FR-09 Generative AI Absence Insights:** Integrates the **Google Gemini API** to analyze anonymized monthly attendance JSON logs and recommend timetable optimizations.

---

## 🏗️ Tech Stack & Architecture
| Layer | Technology | Hosting (Rs. 0 Free Tier) |
| :--- | :--- | :--- |
| **Frontend (`/client`)** | React.js (Vite), Tailwind CSS, React Router, Lucide Icons | Vercel |
| **Backend (`/server`)** | Node.js, Express.js, JWT, bcrypt, Multer (`csv-parser`) | Render.com |
| **Database & ORM** | PostgreSQL (Supabase) + Prisma ORM | Supabase |
| **AI Integration** | Google Gemini API (`@google/genai`) | Google AI Studio (Free Tier) |
| **Governance & QA** | Jira Scrum Board, GitHub PR Workflow, Postman | Atlassian Cloud |

---

## 📂 Repository Structure
```text
smartrelif-sl/
├── client/                 # React.js + Tailwind CSS Frontend (Admin & Teacher Portals)
├── server/                 # Node.js + Express REST API, Prisma ORM & Heuristic Engine
├── docs/                   # Project Proposal, Progress Report, Chen ERD & UML Diagrams
├── .gitignore              # Ignored build, dependency, and environment files
└── README.md               # Project documentation
