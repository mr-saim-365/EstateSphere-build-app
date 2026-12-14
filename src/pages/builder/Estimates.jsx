import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Plus, Trash2, Sparkles, Send, Printer, Copy, ArrowLeft, CheckCircle2, Wand2 } from 'lucide-react'
import clsx from 'clsx'
import { useBuild } from '../../store'
import { Title, RTable, Badge, Section, AiBox, Empty } from '../../components/kit'
import { Modal, Field } from '../../components/ui'
import { estimateTotals, projectById, clientById } from '../../lib/calc'
import { estimateAssist } from '../../lib/ai'
import { ESTIMATE_TEMPLATES } from '../../data/seed'
import { pkr, fmtDate, fmtDateTime, uid } from '../../lib/format'

const ST = { Draft: 'grey', Sent: 'blue', Approved: 'green', Declined: 'red' }
const who = (s, e) => (e.projectId ? clientById(s, projectById(s, e.projectId)?.clientId)?.name : e.prospect?.name)

export function Estimates() {
  const s = useBuild()
  const nav = useNavigate()
  const [add, setAdd] = useState(false)
  return (
    <div className="animate-rise">
      <Title title="Estimates and quotations" text="Build quotes from line items and templates. An approved estimate becomes the project budget."><button className="btn bg-bld text-white hover:bg-bld-dark" onClick={() => setAdd(true)}><Plus className="h-4 w-4" />New estimate</button></Title>
      <RTable rows={s.estimates} onRow={(e) => nav(`/estimates/${e.id}`)} columns={[
        { h: 'Estimate', cell: (e) => <span><span className="font-semibold">{e.id}</span><span className="block text-sm">{e.title}</span></span> },
        { h: 'Client', cell: (e) => who(s, e) },
        { h: 'Version', cell: (e) => `v${e.version}` },
        { h: 'Total', right: true, num: true, cell: (e) => pkr(estimateTotals(e).total, { compact: false }) },
        { h: 'Updated', cell: (e) => fmtDate(e.sentAt || e.createdAt, { day: 'numeric', month: 'short' }) },
        { h: 'Status', cell: (e) => <Badge tone={ST[e.status]}>{e.status === 'Sent' ? 'With client' : e.status}</Badge> },
      ]} />
      <NewEstimate open={add} onClose={() => setAdd(false)} />
    </div>
  )
}

function NewEstimate({ open, onClose }) {
  const s = useBuild()
  const nav = useNavigate()
  const [v, setV] = useState({ title: '', link: 'prospect', projectId: '', name: '', site: '', tpl: 'tpl-kitchen' })
  const [err, setErr] = useState('')
  if (!open) return null
  const submit = (e) => {
    e.preventDefault()
    if (!v.title.trim()) return setErr('Give the estimate a title.')
    if (v.link === 'prospect' && !v.name.trim()) return setErr('Add the prospect name.')
    const t = ESTIMATE_TEMPLATES.find((x) => x.id === v.tpl)
    const p = projectById(s, v.projectId)
    const id = s.saveEstimate({ title: v.title.trim(), projectId: v.link === 'project' ? v.projectId : null, clientId: p?.clientId || null, prospect: v.link === 'prospect' ? { name: v.name.trim(), site: v.site.trim() } : null, lines: t ? t.lines.map((l) => ({ ...l, id: uid('l') })) : [] })
    onClose(); nav(`/estimates/${id}`)
  }
  const planning = s.projects.filter((p) => p.status === 'Planning' || p.status === 'Active')
  return (
    <Modal open onClose={onClose} title="New estimate">
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Title" id="ne-t"><input id="ne-t" className="field" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} placeholder="For example: bathroom remodel, Johar Town" /></Field>
        <fieldset><legend className="label">For</legend><div className="flex gap-4 text-[15px]"><label className="flex items-center gap-2"><input type="radio" checked={v.link === 'prospect'} onChange={() => setV({ ...v, link: 'prospect' })} />A new prospect</label><label className="flex items-center gap-2"><input type="radio" checked={v.link === 'project'} onChange={() => setV({ ...v, link: 'project', projectId: planning[0]?.id })} />An existing project</label></div></fieldset>
        {v.link === 'prospect' ? <div className="grid grid-cols-2 gap-3"><Field label="Prospect name" id="ne-n"><input id="ne-n" className="field" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field><Field label="Site" id="ne-s"><input id="ne-s" className="field" value={v.site} onChange={(e) => setV({ ...v, site: e.target.value })} /></Field></div>
          : <Field label="Project" id="ne-p"><select id="ne-p" className="field" value={v.projectId} onChange={(e) => setV({ ...v, projectId: e.target.value })}>{planning.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>}
        <Field label="Start from a template" id="ne-tpl"><select id="ne-tpl" className="field" value={v.tpl} onChange={(e) => setV({ ...v, tpl: e.target.value })}>{ESTIMATE_TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}<option value="">Blank</option></select></Field>
        {err && <p className="text-sm text-bad" role="alert">{err}</p>}
        <div className="flex gap-2 justify-end"><button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn bg-bld text-white hover:bg-bld-dark">Create</button></div>
      </form>
    </Modal>
  )
}

export function Estimate() {
  const { id } = useParams()
  const s = useBuild()
  const e = s.estimates.find((x) => x.id === id)
  const [lines, setLines] = useState(e?.lines || [])
  const [meta, setMeta] = useState({ markupPct: e?.markupPct ?? 15, taxPct: e?.taxPct ?? 0, notes: e?.notes || '' })
  const [ai, setAi] = useState(null)
  const [desc, setDesc] = useState('')
  const [ver, setVer] = useState(false)
  useEffect(() => { if (e) { setLines(e.lines); setMeta({ markupPct: e.markupPct, taxPct: e.taxPct, notes: e.notes }) } }, [e?.id, e?.version, e?.status]) // eslint-disable-line
  if (!e) return <Empty title="Estimate not found" action={<Link to="/estimates" className="btn btn-outline">All estimates</Link>} />
  const editable = e.status === 'Draft'
  const t = estimateTotals({ ...e, ...meta, lines })
  const dirty = JSON.stringify(lines) !== JSON.stringify(e.lines) || meta.markupPct !== e.markupPct || meta.taxPct !== e.taxPct || meta.notes !== e.notes
  const save = () => { s.saveEstimate({ id: e.id, lines, ...meta }); s.toast('Estimate saved.') }
  const setL = (i, k, val) => setLines(lines.map((l, j) => (j === i ? { ...l, [k]: ['qty', 'mat', 'lab'].includes(k) ? +String(val).replace(/[^\d.]/g, '') || 0 : val } : l)))
  const p = projectById(s, e.projectId)
  const sections = [...new Set(t.lines.map((l) => l.section))]
  return (
    <div className="animate-rise">
      <Link to="/estimates" className="inline-flex items-center gap-1 text-sm text-slate hover:text-ink mb-3"><ArrowLeft className="h-4 w-4" />Estimates</Link>
      <Title title={`${e.id}: ${e.title}`} text={`For ${who(s, e)}${p ? `, ${p.name}` : e.prospect?.site ? `, ${e.prospect.site}` : ''}. Version ${e.version}, prepared by ${e.by}.`}>
        <Badge tone={ST[e.status]}>{e.status === 'Sent' ? 'With client' : e.status}</Badge>
      </Title>
      <div className="grid xl:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
        <div className="space-y-6 min-w-0">
          {editable && (
            <AiBox title="Estimate assistant">
              <div className="flex flex-col sm:flex-row gap-2"><label htmlFor="ea-d" className="sr-only">Describe the job</label><input id="ea-d" className="field" value={desc} onChange={(x) => setDesc(x.target.value)} placeholder="Describe the job, for example: kitchen remodel and two bathrooms, 1,400 sq ft" /><button className="btn btn-tour shrink-0" disabled={!desc.trim()} onClick={() => setAi(estimateAssist(desc))}><Wand2 className="h-4 w-4" />Suggest lines</button></div>
              {ai && <div className="mt-3"><p className="text-sm">{ai.note}</p>
                {ai.lines.length > 0 && <><ul className="mt-2 space-y-1 text-sm">{ai.lines.map((l) => <li key={l.id} className="flex justify-between gap-3 rounded-lg bg-white px-3 py-1.5 border border-line"><span>{l.section}: {l.desc}</span><span className="num shrink-0">{l.qty.toLocaleString()} {l.unit} × {(l.mat + l.lab).toLocaleString('en-PK')}</span></li>)}</ul>
                  <button className="btn btn-sm bg-bld text-white hover:bg-bld-dark mt-2" onClick={() => { setLines([...lines, ...ai.lines.map(({ ai: _a, ...l }) => l)]); setAi(null); setDesc(''); s.toast('Lines added. Check every quantity and rate.') }}><Plus className="h-4 w-4" />Add these lines</button></>}
              </div>}
            </AiBox>
          )}
          <Section title="Line items" action={editable && <button className="btn btn-sm btn-outline" onClick={() => setLines([...lines, { id: uid('l'), section: sections.at(-1) || 'General', desc: '', qty: 1, unit: 'lot', mat: 0, lab: 0 }])}><Plus className="h-4 w-4" />Add line</button>}>
            <div className="overflow-x-auto -mx-5">
              <table className="w-full text-sm min-w-[760px]">
                <thead className="text-left text-slate"><tr className="border-b border-line"><th className="px-3 py-2 pl-5 font-medium w-28">Section</th><th className="px-2 py-2 font-medium">Description</th><th className="px-2 py-2 font-medium w-16 text-right">Qty</th><th className="px-2 py-2 font-medium w-16">Unit</th><th className="px-2 py-2 font-medium w-24 text-right">Material</th><th className="px-2 py-2 font-medium w-24 text-right">Labour</th><th className="px-2 py-2 font-medium w-28 text-right">Total</th>{editable && <th className="w-10 pr-5" />}</tr></thead>
                <tbody>{t.lines.map((l, i) => (
                  <tr key={l.id} className="border-b border-line/70 align-top">
                    {editable ? <>
                      <td className="px-3 py-1.5 pl-5"><input className="field h-9 text-sm" aria-label="Section" value={l.section} onChange={(x) => setL(i, 'section', x.target.value)} /></td>
                      <td className="px-2 py-1.5"><input className="field h-9 text-sm" aria-label="Description" value={l.desc} onChange={(x) => setL(i, 'desc', x.target.value)} /></td>
                      <td className="px-2 py-1.5"><input className="field h-9 text-sm num text-right" aria-label="Quantity" inputMode="decimal" value={l.qty} onChange={(x) => setL(i, 'qty', x.target.value)} /></td>
                      <td className="px-2 py-1.5"><input className="field h-9 text-sm" aria-label="Unit" value={l.unit} onChange={(x) => setL(i, 'unit', x.target.value)} /></td>
                      <td className="px-2 py-1.5"><input className="field h-9 text-sm num text-right" aria-label="Material rate" inputMode="numeric" value={l.mat} onChange={(x) => setL(i, 'mat', x.target.value)} /></td>
                      <td className="px-2 py-1.5"><input className="field h-9 text-sm num text-right" aria-label="Labour rate" inputMode="numeric" value={l.lab} onChange={(x) => setL(i, 'lab', x.target.value)} /></td>
                    </> : <><td className="px-3 py-2 pl-5">{l.section}</td><td className="px-2 py-2">{l.desc}</td><td className="px-2 py-2 num text-right">{l.qty.toLocaleString()}</td><td className="px-2 py-2">{l.unit}</td><td className="px-2 py-2 num text-right">{l.mat.toLocaleString('en-PK')}</td><td className="px-2 py-2 num text-right">{l.lab.toLocaleString('en-PK')}</td></>}
                    <td className="px-2 py-2 num text-right font-medium">{l.total.toLocaleString('en-PK')}</td>
                    {editable && <td className="pr-5 py-1.5"><button className="grid h-9 w-9 place-items-center rounded-md text-slate hover:text-bad hover:bg-bad/10" onClick={() => setLines(lines.filter((_, j) => j !== i))} aria-label="Delete line"><Trash2 className="h-4 w-4" /></button></td>}
                  </tr>
                ))}</tbody>
              </table>
            </div>
            {!lines.length && <p className="py-6 text-center text-slate">No lines yet. Add a line or use the assistant.</p>}
          </Section>
          <Section title="Notes and terms"><label htmlFor="es-n" className="sr-only">Notes</label><textarea id="es-n" rows={3} className="field" disabled={!editable} value={meta.notes} onChange={(x) => setMeta({ ...meta, notes: x.target.value })} placeholder="Validity, payment plan and exclusions" /></Section>
        </div>
        <div className="space-y-4 xl:sticky xl:top-20">
          <Section title="Totals">
            <dl className="space-y-2 text-[15px]">
              <div className="flex justify-between"><dt className="text-slate">Materials</dt><dd className="num">{t.material.toLocaleString('en-PK')}</dd></div>
              <div className="flex justify-between"><dt className="text-slate">Labour</dt><dd className="num">{t.labour.toLocaleString('en-PK')}</dd></div>
              <div className="flex justify-between border-t border-line pt-2"><dt>Cost</dt><dd className="num font-medium">{t.cost.toLocaleString('en-PK')}</dd></div>
              <div className="flex justify-between items-center"><dt className="flex items-center gap-2">Markup <input className="field h-8 w-16 text-sm num" aria-label="Markup percent" disabled={!editable} value={meta.markupPct} onChange={(x) => setMeta({ ...meta, markupPct: +x.target.value.replace(/[^\d.]/g, '') || 0 })} />%</dt><dd className="num">{t.markup.toLocaleString('en-PK')}</dd></div>
              <div className="flex justify-between items-center"><dt className="flex items-center gap-2">Tax <input className="field h-8 w-16 text-sm num" aria-label="Tax percent" disabled={!editable} value={meta.taxPct} onChange={(x) => setMeta({ ...meta, taxPct: +x.target.value.replace(/[^\d.]/g, '') || 0 })} />%</dt><dd className="num">{t.tax.toLocaleString('en-PK')}</dd></div>
              <div className="flex justify-between border-t border-ink/30 pt-2 text-lg font-semibold"><dt>Total (PKR)</dt><dd className="num">{t.total.toLocaleString('en-PK')}</dd></div>
            </dl>
            <div className="mt-4 grid gap-2">
              {editable && <button className="btn btn-outline" disabled={!dirty} onClick={save}>{dirty ? 'Save changes' : 'Saved'}</button>}
              {editable && <button className="btn bg-bld text-white hover:bg-bld-dark" disabled={!lines.length} onClick={() => { if (dirty) s.saveEstimate({ id: e.id, lines, ...meta }); s.sendEstimate(e.id) }}><Send className="h-4 w-4" />{e.clientId ? 'Send to client portal' : 'Mark as sent'}</button>}
              <Link to={`/print/quote/${e.id}`} className="btn btn-outline"><Printer className="h-4 w-4" />PDF quote</Link>
              {e.status !== 'Draft' && e.status !== 'Approved' && <button className="btn btn-outline" onClick={() => setVer(true)}><Copy className="h-4 w-4" />New version</button>}
              {e.status === 'Sent' && !e.clientId && <button className="btn btn-outline" onClick={() => s.decideEstimate(e.id, 'Approved')}><CheckCircle2 className="h-4 w-4" />Record client approval</button>}
              {e.status === 'Approved' && e.projectId && (projectById(s, e.projectId)?.status === 'Planning' ? <button className="btn bg-bld text-white hover:bg-bld-dark" onClick={() => s.estimateToBudget(e.id)}><Sparkles className="h-4 w-4" />Make this the project budget</button> : <p className="text-sm text-ok">Approved by {e.approvedBy}, {fmtDateTime(e.approvedAt)}. This is the budget for {p?.name}.</p>)}
              {e.status === 'Approved' && !e.projectId && <p className="text-sm text-ok">Approved. Create a project to turn it into a budget.</p>}
            </div>
          </Section>
          {e.history.length > 0 && <Section title="Versions"><ul className="space-y-2 text-sm">{[...e.history].reverse().map((h) => <li key={h.version} className="flex justify-between gap-3"><span><span className="font-medium">v{h.version}</span> {h.note}</span><span className="text-slate shrink-0">{fmtDate(h.at, { day: 'numeric', month: 'short' })}{h.total ? `, ${pkr(h.total)}` : ''}</span></li>)}<li className="flex justify-between gap-3 font-semibold"><span>v{e.version} current</span><span>{pkr(t.total)}</span></li></ul></Section>}
        </div>
      </div>
      <Modal open={ver} onClose={() => setVer(false)} title="Start a new version">
        <VersionForm onSave={(note) => { s.newEstimateVersion(e.id, note); setVer(false); s.toast(`Version ${e.version + 1} started. The previous version is kept.`) }} onClose={() => setVer(false)} />
      </Modal>
    </div>
  )
}
function VersionForm({ onSave, onClose }) {
  const [n, setN] = useState('')
  return <div className="space-y-3"><label htmlFor="vf" className="label">What is changing?</label><input id="vf" className="field" value={n} onChange={(e) => setN(e.target.value)} placeholder="For example: client removed the false ceiling" /><div className="flex gap-2 justify-end"><button className="btn btn-outline" onClick={onClose}>Cancel</button><button className={clsx('btn bg-bld text-white hover:bg-bld-dark')} onClick={() => onSave(n.trim())}>Start new version</button></div></div>
}
