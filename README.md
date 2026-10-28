# AI-SEC Endpoint Protection

AI-SEC Endpoint Protection is a modern security operations dashboard for monitoring endpoints, exploring security events, and managing quarantined files.

This repository contains a responsive frontend prototype built with React, TypeScript, Vite, Tailwind CSS, and Lucide icons.

## Features

- Security overview dashboard with endpoint health, alert severity, trends, and recent alerts
- Endpoint inventory with health, connectivity, operating system, and open alert information
- Quarantine & Restoration workspace for reviewing detected threats
- On-demand request detail panel with:
  - Threat metadata
  - Detection source and timestamp
  - Endpoint and file details
  - Release and remove actions
- Event Explorer with:
  - Search across processes, files, endpoints, and event summaries
  - Endpoint, event type, and severity filters
  - Hunt Query mode
  - CSV export for filtered events
  - Accessible event selection and actions
- Add New Enrollment workflow with:
  - Agent download placeholder
  - Management server configuration
  - One-time enrollment token generation
  - Token copy action
  - New endpoint registration
- Administrator settings and audit log views
- Responsive layouts for desktop, tablet, and smaller screens

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Lucide React
- ESLint

## Getting Started

### Requirements

- Node.js 18 or newer
- npm

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

### Build for production

```bash
npm run build
```

### Type-check the project

```bash
npm run typecheck
```

### Run lint checks

```bash
npm run lint
```

## Project Structure

```text
src/
├── components/
│   ├── layout/       Shared sidebar, header, and page layout
│   └── ui/           Reusable cards, buttons, charts, badges, and controls
├── data/             Prototype data and browser endpoint storage
├── pages/            Application screens
├── assets/           Project images and visual assets
├── App.tsx           Page navigation
└── index.css         Global styles and design tokens
```

## Prototype Data

The dashboard currently uses representative local data so the interface can be explored without a backend connection.

New endpoints created through the enrollment flow are stored in the browser for the current project environment and appear in the endpoint list after enrollment. This is intended for prototype demonstrations and is not a replacement for server-side persistence in production.

## Design Direction

The interface uses a clean security operations aesthetic with:

- Blue-focused security branding
- High-contrast status colors for threat severity and endpoint health
- Consistent spacing and rounded cards
- Responsive tables and detail panels
- Clear action states and accessible focus styles

## Production Considerations

Before using this as a production security platform, connect the screens to a secure backend and add:

- Authenticated administrator access
- Server-side authorization and audit logging
- Persistent endpoint, event, and quarantine records
- Secure agent package hosting and checksum verification
- Real enrollment token issuance and expiration
- API validation and rate limiting
- Production monitoring and error reporting

## License

No license has been specified yet. Add a license before distributing or reusing this project publicly.
