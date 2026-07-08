# ExaGuru Marketing Scheduler

Enterprise-grade marketing operations platform built on the ExaGuru Command Centre design system.

## Quick Start

ES modules require a local HTTP server (browsers block `fetch` and module imports from `file://`):

```bash
# Python
cd marketing-scheduler
python -m http.server 8080

# Node
npx serve .
```

Open [http://localhost:8080](http://localhost:8080)

## Architecture

```
marketing-scheduler/
├── index.html              Entry point
├── assets/
│   ├── css/                Split stylesheets (variables, layout, calendar, …)
│   └── js/
│       ├── app.js          Application orchestrator
│       ├── config.js       Runtime configuration
│       ├── data/           Provider layer + sample data
│       ├── components/     UI modules (Header, Calendar views, Modal, …)
│       ├── services/       CSV export/import, storage factory
│       └── utils/          Date helpers, constants, shared utilities
```

### Data Layer

All persistence goes through the **provider pattern**:

- `DataProvider` — abstract interface
- `LocalStorageProvider` — current default (loads `sample-data.json` on first run)
- `ClickUpProvider` — placeholder for future API integration

The UI never accesses `localStorage` directly.

Switch providers in `assets/js/config.js`:

```js
export const CONFIG = {
  provider: 'localStorage', // or 'clickup' (future)
};
```

### Calendar Views

`ViewManager` in `components/Calendar.js` delegates to:

- `MonthView.js` — month grid with heatmap intensity
- `WeekView.js` — 7-column week layout
- `AgendaView.js` — chronological list

## Features

### Core (preserved from v2)

- Month / Week / Agenda views
- Add, edit, delete, duplicate activities
- Drag & drop rescheduling
- Search and multi-dimensional filters
- Statistics dashboard
- CSV export
- LocalStorage persistence
- Weekly overview detail panel
- Sample data (27 activities)

### Enterprise additions

| Feature | Description |
|---------|-------------|
| **Campaigns** | OCI Training, Fusion ERP, Exadata, Hiring, Lead Generation — filterable |
| **Recurring** | Daily, weekly, monthly, custom — auto-generates next 3 instances |
| **Templates** | LinkedIn Post, Instagram Reel, Blog, Newsletter, Webinar, etc. |
| **Checklists** | Per-activity progress with bar on cards |
| **Attachments** | Images, videos, PDF, Google Drive, Canva, Figma links |
| **Tags** | Unlimited tags with filter support |
| **Custom fields** | Admin-defined fields via `custom-fields.json` |
| **Approval workflow** | Draft → Review → Approved → Scheduled → Published → Archived |
| **Comments** | Internal comments on activities (detail panel) |
| **Timeline** | Created, updated, status changes, completed |
| **Bulk actions** | Select multiple → delete, assign, move date, export, change status |
| **Enhanced search** | Title, description, notes, campaign, tags, owner, platform, ClickUp |
| **Dashboard stats** | Total, today, week, completed, in progress, overdue, by type |
| **Calendar heatmap** | Busy-day intensity colours in month view |
| **Empty states** | Professional CTAs when no activities match |

## Future Integrations

Architecture is prepared for:

- ClickUp API (`ClickUpProvider`)
- Google Calendar / Sheets
- Slack / Microsoft Teams
- Gmail / Notion
- n8n / Make.com

No live API integrations are implemented yet.

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `N` | New activity |
| `Alt + ←/→` | Previous / next period |
| `Esc` | Close modal, panel, or filter rail |

## Design System

- **Fonts:** IBM Plex Sans, IBM Plex Mono
- **Palette:** Warm surfaces, amber brand (`#b45309`)
- **Responsive:** Mobile filter rail, collapsible chips, stacked week view

## License

Internal ExaGuru tool — not for public distribution.
