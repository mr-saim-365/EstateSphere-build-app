# EstateSphere Build

Deliverable 3 of the EstateSphere platform (Pen Technologies): construction project management for builders, site teams and clients. It is a standalone app, separate from EstateSphere Sales and EstateSphere Manage, with the same design family and a terracotta Build accent.

## Run it

```bash
npm install
npm run dev      # http://localhost:5175
```

Sales runs on 5173 and Manage on 5174, so all three can run side by side. `npm run build` makes a production build in `dist/`.

Sign-in accounts for every person are in **DEMO_CREDENTIALS.md** (the app reads them from `src/data/credentials.js`).

## What is in it

**Builder workspace** (BLD-01 to BLD-17): company dashboard with project health and risks; projects and project setup from phase templates; schedule as a timeline chart, calendar and list with progress, dependencies and delay flags; budget versus actual with committed costs, forecast and variance warnings, cost log, billing and invoices, purchase orders; estimates with templates, versions, a PDF quote and client approval, turned into the project budget; selections; approvals; change orders that update contract value, budget, billing and schedule when approved; daily logs; photo log with before and after sliders; punch list and handover checklist; issues and RFIs; documents with versions, client sharing and permit expiry; subcontractors, work packages and compliance; team tasks; weekly updates and client messages; printable reports (weekly client report, budget, change order log, schedule); settings.

**Client portal** (BLD-20 to BLD-28): home with progress, next milestone, photos and everything waiting for the client; plain-language timeline; photos, weekly updates and shared site reports; selections with budget impact; approvals and change orders with recorded decisions; budget and payments; documents; messages with the AI assistant; 3D walkthrough with design versus progress sliders; estimate approval for projects in planning.

**Site supervisor view** (BLD-30): phone-first screens for the daily log (with voice notes and the AI tidy-up), photos, tasks, punch list and change requests.

**AI agents** (rule-based, using only the app's own data, with a person approving anything that goes out): B1 progress update writer, B2 change order assistant, B3 site report summariser, B4 client Q&A assistant, B5 budget and schedule risk watcher, B6 estimate assistant.

## Planted demo data

- Malik Residence: Electrical is 12% over budget (At risk). Change order CO-2401-02 (extra window) is waiting for the client.
- Tariq House: first floor roof slab is 2 days behind (At risk).
- Meridian fit-out: glass partitions delivered late, handover about 9 days late (Delayed).
- Farooq apartment: estimate EST-1042 waiting for the client's approval.

## Notes

- All people, projects and money are sample data. No real payments are made.
- Progress photos in `public/media/site/` are made from the design renders as placeholders. Replace them with real site photos when available.
- Data is kept in the browser (localStorage). Settings has a "Reset sample data" button.
- Sign-in is front-end only for the demo. A real release needs server-side authentication with hashed passwords.
