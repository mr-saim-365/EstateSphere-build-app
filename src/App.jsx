import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Shell from './components/Shell'
import Login from './pages/Login'
import Dashboard from './pages/builder/Dashboard'

const L = (imp, name) => lazy(() => imp().then((m) => ({ default: name ? m[name] : m.default })))
const projects = () => import('./pages/builder/Projects')
const project = () => import('./pages/builder/Project')
const estimates = () => import('./pages/builder/Estimates')
const company = () => import('./pages/builder/Company')
const decisions = () => import('./pages/builder/Decisions')
const client = () => import('./pages/client/Client')
const site = () => import('./pages/site/Site')

const P = {
  Projects: L(projects), Project: L(project), Estimates: L(estimates, 'Estimates'), Estimate: L(estimates, 'Estimate'),
  ChangeOrders: L(decisions, 'ChangeOrdersAll'), ChangeOrder: L(decisions, 'ChangeOrderPage'), Approvals: L(company, 'ApprovalsAll'), DailyLogs: L(company, 'DailyLogsAll'),
  Subcontractors: L(company, 'Subcontractors'), Messages: L(company, 'MessagesAll'), Reports: L(company, 'Reports'), Settings: L(company, 'Settings'), Print: L(() => import('./pages/Print')),
  CHome: L(client, 'ClientHome'), CTimeline: L(client, 'ClientTimeline'), CPhotos: L(client, 'ClientPhotos'), CSelections: L(client, 'ClientSelections'), CApprovals: L(client, 'ClientApprovals'),
  CApproval: L(client, 'ClientApproval'), CChange: L(client, 'ClientChangeOrder'), CBudget: L(client, 'ClientBudget'), CDocs: L(client, 'ClientDocuments'), CMessages: L(client, 'ClientMessages'), CWalk: L(client, 'ClientWalkthrough'), CEstimate: L(client, 'ClientEstimate'),
  SHome: L(site, 'SiteHome'), SLog: L(site, 'SiteLog'), SPhotos: L(site, 'SitePhotos'), STasks: L(site, 'SiteTasks'), SPunch: L(site, 'SitePunch'), SChange: L(site, 'SiteChange'),
}
const Loading = () => <div className="py-24 grid place-items-center text-slate">Loading…</div>
const S = (C) => <Suspense fallback={<Loading />}><C /></Suspense>

export default function App() {
  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route path="print/:kind/:id" element={S(P.Print)} />
      <Route path="client" element={<Shell role="client" />}>
        <Route index element={S(P.CHome)} />
        <Route path="timeline" element={S(P.CTimeline)} />
        <Route path="photos" element={S(P.CPhotos)} />
        <Route path="selections" element={S(P.CSelections)} />
        <Route path="approvals" element={S(P.CApprovals)} />
        <Route path="approvals/:id" element={S(P.CApproval)} />
        <Route path="change-orders/:id" element={S(P.CChange)} />
        <Route path="budget" element={S(P.CBudget)} />
        <Route path="documents" element={S(P.CDocs)} />
        <Route path="messages" element={S(P.CMessages)} />
        <Route path="walkthrough" element={S(P.CWalk)} />
        <Route path="estimate/:id" element={S(P.CEstimate)} />
        <Route path="*" element={<Navigate to="/client" replace />} />
      </Route>
      <Route path="site" element={<Shell role="site" />}>
        <Route index element={S(P.SHome)} />
        <Route path="log" element={S(P.SLog)} />
        <Route path="photos" element={S(P.SPhotos)} />
        <Route path="tasks" element={S(P.STasks)} />
        <Route path="punch" element={S(P.SPunch)} />
        <Route path="change" element={S(P.SChange)} />
        <Route path="*" element={<Navigate to="/site" replace />} />
      </Route>
      <Route element={<Shell role="builder" />}>
        <Route index element={<Dashboard />} />
        <Route path="projects" element={S(P.Projects)} />
        <Route path="projects/:id" element={S(P.Project)} />
        <Route path="projects/:id/:tab" element={S(P.Project)} />
        <Route path="estimates" element={S(P.Estimates)} />
        <Route path="estimates/:id" element={S(P.Estimate)} />
        <Route path="change-orders" element={S(P.ChangeOrders)} />
        <Route path="change-orders/:id" element={S(P.ChangeOrder)} />
        <Route path="approvals" element={S(P.Approvals)} />
        <Route path="daily-logs" element={S(P.DailyLogs)} />
        <Route path="subcontractors" element={S(P.Subcontractors)} />
        <Route path="messages" element={S(P.Messages)} />
        <Route path="reports" element={S(P.Reports)} />
        <Route path="settings" element={S(P.Settings)} />
        <Route path="*" element={<div className="py-20 text-center"><h1 className="text-2xl font-semibold">Page not found</h1></div>} />
      </Route>
    </Routes>
  )
}
