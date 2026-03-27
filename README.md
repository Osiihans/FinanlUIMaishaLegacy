# Lazaro Mortuary Management System

A production-grade, full-featured mortuary management frontend built with **React + TypeScript + Vite**.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 |
| Language | TypeScript 5 |
| Build Tool | Vite 5 |
| Routing | React Router DOM v6 |
| State | React Context + useReducer |
| HTTP | Axios |
| Fonts | DM Sans + Syne (Google Fonts) |
| Styling | Pure CSS (CSS Variables, no Tailwind) |

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Install & run

```bash
cd mortuary-system
npm install
cp .env.example .env          # set VITE_API_BASE_URL
npm run dev
```

App starts at **http://localhost:3000**

### Build for production

```bash
npm run build
npm run preview   # preview the production build
```

---

## Project Structure

```
src/
├── API/
│   └── BaseApi.ts            # Axios instance with interceptors
├── components/
│   ├── layout/
│   │   ├── Layout.tsx        # Root layout (sidebar + header + outlet)
│   │   ├── Sidebar.tsx       # Collapsible navigation sidebar
│   │   ├── Header.tsx        # Topbar with search, notifications, avatar
│   │   └── NotificationPanel.tsx
│   ├── ui/
│   │   ├── Modal.tsx         # Accessible modal with Escape + outside-click
│   │   ├── Badge.tsx         # Auto-coloured status badges
│   │   ├── StatCard.tsx      # KPI summary card
│   │   ├── PageHeader.tsx    # Page title + breadcrumb + actions
│   │   ├── Tabs.tsx          # Controlled tab switcher
│   │   ├── EmptyState.tsx    # Empty data placeholder
│   │   ├── Avatar.tsx        # Initials avatar with colour palette
│   │   ├── AlertRow.tsx      # Coloured alert banner
│   │   ├── ProgressBar.tsx   # Animated progress bar
│   │   └── FiltersBar.tsx    # Search + select filter row
│   └── forms/
│       └── QuickIntakeForm.tsx
├── data/
│   └── sampleData.ts         # Typed mock data for all modules
├── hooks/
│   ├── useModal.ts           # open/close/toggle hook
│   ├── useLocalStorage.ts    # Persisted state hook
│   └── useSearch.ts          # Generic search/filter hook
├── pages/
│   ├── Dashboard/            # Main KPI dashboard
│   ├── Deceased/             # Deceased records + quick intake
│   ├── CaseTracker/          # Case tracker + single case view
│   ├── Autopsy/              # Autopsy scheduling & management
│   ├── ColdRoom/             # Cold room occupancy & temperature
│   ├── Family/               # Next of kin management
│   ├── Billing/              # Invoices, payments, insurance
│   ├── Inventory/            # Stock management & alerts
│   ├── Transport/            # Vehicle fleet & trips
│   ├── Staff/                # Staff directory & schedule
│   ├── Release/              # Body release workflow
│   ├── Documents/            # Document vault
│   ├── Schedule/             # Calendar & event scheduling
│   ├── Reports/              # Analytics & report generation
│   ├── AuditLog/             # System activity trail
│   ├── Preparation/          # Embalming & prep tracking
│   └── Settings/             # System configuration
├── store/
│   └── AppContext.tsx        # Global app state (sidebar, notifications, user)
├── styles/
│   ├── variables.css         # CSS custom properties
│   ├── globals.css           # Reset + layout utilities
│   └── components.css        # All shared component styles
├── types/
│   └── index.ts              # All TypeScript interfaces & enums
├── App.tsx                   # Route definitions
└── main.tsx                  # Entry point
```

---

## Pages & Features

| Page | Route | Features |
|------|-------|---------|
| Dashboard | `/dashboard` | KPI stats, active cases table, bar charts, cold room occupancy, quick actions, activity feed |
| Deceased | `/deceased` | Searchable/filterable table, status badges, days-in-care progress |
| Quick Intake | `/deceased/intake` | Rapid admission form |
| Case Tracker | `/case-tracker` | Tabbed case list (Active / Autopsy / Released / Urgent) |
| Case Single | `/case-tracker/:id` | Full case detail view |
| Autopsy | `/autopsy` | Autopsy scheduling, pathologist assignment, status workflow |
| Cold Room | `/cold-room` | Room cards with slot grids, temperature history, alerts |
| Family | `/family` | Next of kin registry, authority levels, contact management |
| Billing | `/billing` | Invoices, payments, insurance claims, payment plans |
| Inventory | `/inventory` | Card-based stock view, reorder alerts, movement tracking |
| Transport | `/transport` | Vehicle fleet, driver management, transport requests |
| Staff | `/staff` | Staff directory, department filter, shift info |
| Release | `/release` | Release queue, document checklist, authorization workflow |
| Documents | `/documents` | Categorized vault, upload, verification |
| Schedule | `/schedule` | Monthly calendar, today's events, upcoming items |
| Reports | `/reports` | Admission trends, financial charts, report generator |
| Audit Log | `/audit-log` | Timestamped activity trail, action badges |
| Preparation | `/preparation` | Embalming & prep task tracking |
| Settings | `/settings` | 12 configuration module cards |

---

## Connecting to Your API

Replace sample data with live API calls. The `BaseApi.ts` axios instance is pre-configured.

Example:

```typescript
// src/pages/Deceased/DeceasedManagement.tsx
import api from '../../API/BaseApi'

const { data } = await api.get('/personal-info/')
setRecords(data)
```

Set `VITE_API_BASE_URL=http://127.0.0.1:8005/api` in your `.env` file.

---

## Customisation

- **Colours**: edit `src/styles/variables.css` — all colours are CSS variables
- **Fonts**: change `--font-sans` and `--font-display` in variables.css
- **Sidebar items**: edit the `navSections` array in `Sidebar.tsx`
- **User info**: update `initialState` in `AppContext.tsx`
