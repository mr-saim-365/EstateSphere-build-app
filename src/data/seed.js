// EstateSphere Build demo data. Everything is fictional and placed relative to today,
// so schedules, overdue items and deadlines always look current.
// Planted for the demo: Malik Residence Electrical is 12% over budget, Tariq House roofing is
// two days behind, and the Meridian fit-out is delayed by a late glass partition delivery.
const M = '/media'
const DAY = 864e5

export const dk = (n = 0) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) }
export const at = (n = 0, h = 10, m = 0) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(h, m, 0, 0); return d.toISOString() }

export const users = [
  { id: 'u-bilal', role: 'builder', name: 'Bilal Rashid', title: 'Project manager and director', email: 'bilal@estatesphere.demo', phone: '+92 300 455 8102', tone: '#B0512B' },
  { id: 'u-mehwish', role: 'builder', name: 'Mehwish Anwar', title: 'Project manager', email: 'mehwish@estatesphere.demo', phone: '+92 321 778 2041', tone: '#8A5F28' },
  { id: 'u-asif', role: 'site', name: 'Asif Mehmood', title: 'Site supervisor', email: 'asif@estatesphere.demo', phone: '+92 333 610 4471', tone: '#4A3426', projects: ['p-askari', 'p-bahria'] },
  { id: 'u-kamran', role: 'site', name: 'Kamran Ali', title: 'Site supervisor', email: 'kamran.site@estatesphere.demo', phone: '+92 345 219 9030', tone: '#6B5444', projects: ['p-f11', 'p-meridian'] },
]

export const clients = [
  { id: 'c-malik', name: 'Omar and Ayesha Malik', short: 'Omar', email: 'omar.malik@example.com', phone: '+92 300 812 6650', city: 'Lahore', tone: '#3D6F8A' },
  { id: 'c-saima', name: 'Dr. Saima Qureshi', short: 'Saima', email: 'saima.qureshi@example.com', phone: '+92 321 504 1180', city: 'Islamabad', tone: '#8A5F28' },
  { id: 'c-hamza', name: 'Hamza Tariq', short: 'Hamza', email: 'hamza.tariq@example.com', phone: '+92 333 290 7714', city: 'Lahore', tone: '#4A3426' },
  { id: 'c-meridian', name: 'Meridian Logistics (Pvt) Ltd', short: 'Rehan', contact: 'Rehan Siddiqui, Admin Manager', email: 'rehan@meridian.example.com', phone: '+92 21 3456 7780', city: 'Karachi', tone: '#3F7A4F' },
  { id: 'c-nida', name: 'Nida Farooq', short: 'Nida', email: 'nida.farooq@example.com', phone: '+92 300 145 3329', city: 'Lahore', tone: '#6B5444' },
]

export const PHASE_TEMPLATES = {
  'New home': ['Pre-construction', 'Foundation', 'Grey structure', 'Roof', 'MEP services', 'Plaster', 'Finishing', 'External works', 'Handover'],
  'Remodel': ['Design and approvals', 'Strip-out', 'Services first fix', 'Plaster and tiling', 'Cabinets and fixtures', 'Finishing', 'Snagging and handover'],
  'Commercial fit-out': ['Design sign-off', 'Strip-out', 'Ceilings and services', 'Partitions', 'Floors and finishes', 'Furniture and IT', 'Handover'],
  'Apartment renovation': ['Survey and design', 'Strip-out', 'Services', 'Plaster and tiling', 'Joinery', 'Paint and finishes', 'Handover'],
}
export const COST_CATEGORIES = ['Materials', 'Labour', 'Subcontractors', 'Equipment', 'Electrical', 'Plumbing', 'Finishes', 'Permits and fees', 'Contingency']

export const projects = [
  { id: 'p-askari', code: 'BLD-2401', name: 'Malik Residence', type: 'New home (1 kanal)', template: 'New home', clientId: 'c-malik', city: 'Lahore', address: 'Plot 112, Block R, DHA Phase 7, Lahore', contractOriginal: 65000000, start: dk(-210), end: dk(75), pmId: 'u-bilal', supervisorId: 'u-asif', status: 'Active',
    cover: `${M}/site/house-plaster.jpg`, design: `${M}/exteriors/house-0.jpg`, current: `${M}/site/house-plaster.jpg`, stageLabel: 'Plaster done, services in progress',
    tour: [
      { id: 'r1', name: 'Lounge', img: `${M}/t-marina/photo-living.jpg`, x: 30, y: 62, links: ['r2', 'r3'] },
      { id: 'r2', name: 'Kitchen', img: `${M}/t-marina/photo-kitchen.jpg`, x: 70, y: 62, links: ['r1'] },
      { id: 'r3', name: 'Drawing room', img: `${M}/t-garden/photo-drawing.jpg`, x: 30, y: 25, links: ['r1', 'r4'] },
      { id: 'r4', name: 'Master bedroom', img: `${M}/t-marina/photo-master.jpg`, x: 70, y: 25, links: ['r3', 'r5'] },
      { id: 'r5', name: 'Master bath', img: `${M}/t-marina/photo-bath.jpg`, x: 88, y: 12, links: ['r4'] },
    ],
    compare: [
      { id: 'cmp1', label: 'Front elevation: design and today', before: `${M}/exteriors/house-0.jpg`, beforeLabel: 'Design', after: `${M}/site/house-plaster.jpg`, afterLabel: 'Today' },
      { id: 'cmp2', label: 'Front elevation: grey structure and today', before: `${M}/site/house-structure.jpg`, beforeLabel: '4 months ago', after: `${M}/site/house-plaster.jpg`, afterLabel: 'Today' },
    ] },
  { id: 'p-f11', code: 'BLD-2405', name: 'Qureshi kitchen and bath remodel', type: 'Remodel', template: 'Remodel', clientId: 'c-saima', city: 'Islamabad', address: 'House 31, Street 7, F-11/2, Islamabad', contractOriginal: 4850000, start: dk(-35), end: dk(28), pmId: 'u-mehwish', supervisorId: 'u-kamran', status: 'Active',
    cover: `${M}/site/kitchen-primer.jpg`, design: `${M}/t-marina/photo-kitchen.jpg`, current: `${M}/site/kitchen-primer.jpg`, stageLabel: 'Cabinets going in',
    tour: [
      { id: 'r1', name: 'New kitchen', img: `${M}/t-marina/photo-kitchen.jpg`, x: 35, y: 45, links: ['r2'] },
      { id: 'r2', name: 'Guest bath', img: `${M}/t-marina/photo-bath.jpg`, x: 72, y: 45, links: ['r1'] },
    ],
    compare: [
      { id: 'cmp1', label: 'Kitchen: before and design', before: `${M}/p-stone/photo-kitchen.jpg`, beforeLabel: 'Before', after: `${M}/t-marina/photo-kitchen.jpg`, afterLabel: 'Design' },
      { id: 'cmp2', label: 'Kitchen: design and today', before: `${M}/t-marina/photo-kitchen.jpg`, beforeLabel: 'Design', after: `${M}/site/kitchen-primer.jpg`, afterLabel: 'Today' },
      { id: 'cmp3', label: 'Guest bath: before and today', before: `${M}/p-oak/photo-bath.jpg`, beforeLabel: 'Before', after: `${M}/site/bath-first-fix.jpg`, afterLabel: 'Today' },
    ] },
  { id: 'p-bahria', code: 'BLD-2403', name: 'Tariq House', type: 'New home (10 marla)', template: 'New home', clientId: 'c-hamza', city: 'Lahore', address: 'House 418, Sector C, Bahria Town, Lahore', contractOriginal: 28500000, start: dk(-120), end: dk(110), pmId: 'u-bilal', supervisorId: 'u-asif', status: 'Active',
    cover: `${M}/site/house-structure.jpg`, design: `${M}/exteriors/house-1.jpg`, current: `${M}/site/house-structure.jpg`, stageLabel: 'Grey structure, first floor roof',
    tour: [
      { id: 'r1', name: 'Living room', img: `${M}/t-garden/photo-living.jpg`, x: 35, y: 55, links: ['r2', 'r3'] },
      { id: 'r2', name: 'Kitchen', img: `${M}/p-oak/photo-kitchen.jpg`, x: 72, y: 55, links: ['r1'] },
      { id: 'r3', name: 'Bedroom', img: `${M}/p-family/photo-master.jpg`, x: 50, y: 20, links: ['r1'] },
    ],
    compare: [{ id: 'cmp1', label: 'Front elevation: design and today', before: `${M}/exteriors/house-1.jpg`, beforeLabel: 'Design', after: `${M}/site/house-structure.jpg`, afterLabel: 'Today' }] },
  { id: 'p-meridian', code: 'BLD-2404', name: 'Meridian Logistics office fit-out', type: 'Commercial fit-out (6,200 sq ft)', template: 'Commercial fit-out', clientId: 'c-meridian', city: 'Karachi', address: '9th floor, Horizon Tower, Shahrah-e-Faisal, Karachi', contractOriginal: 19200000, start: dk(-60), end: dk(21), pmId: 'u-mehwish', supervisorId: 'u-kamran', status: 'Active',
    cover: `${M}/exteriors/commercial-0.jpg`, design: `${M}/t-oakwood/photo-drawing.jpg`, current: `${M}/site/office-partitions.jpg`, stageLabel: 'Waiting for glass partitions',
    tour: [
      { id: 'r1', name: 'Reception', img: `${M}/t-oakwood/photo-drawing.jpg`, x: 30, y: 50, links: ['r2'] },
      { id: 'r2', name: 'Directors lounge', img: `${M}/p-oak/photo-living.jpg`, x: 70, y: 50, links: ['r1'] },
    ],
    compare: [{ id: 'cmp1', label: 'Breakout area: design and today', before: `${M}/t-garden/photo-living.jpg`, beforeLabel: 'Design', after: `${M}/site/office-partitions.jpg`, afterLabel: 'Today' }] },
  { id: 'p-gulberg', code: 'BLD-2406', name: 'Farooq apartment renovation', type: 'Apartment renovation (3-bed)', template: 'Apartment renovation', clientId: 'c-nida', city: 'Lahore', address: 'Apartment 5A, Gulberg Heights, Gulberg III, Lahore', contractOriginal: 0, start: dk(20), end: dk(80), pmId: 'u-mehwish', supervisorId: 'u-asif', status: 'Planning',
    cover: `${M}/p-oak/photo-living.jpg`, design: `${M}/p-oak/photo-living.jpg`, current: `${M}/p-oak/photo-living.jpg`, stageLabel: 'Estimate with client',
    tour: [{ id: 'r1', name: 'Lounge (proposed)', img: `${M}/p-oak/photo-living.jpg`, x: 50, y: 50, links: [] }], compare: [] },
]

// [key, name, startOffset, endOffset, progress, { phase, deps, milestone, actualStart, actualEnd, client }]
const T = (projectId, phase, key, name, s, e, progress, o = {}) => ({
  id: `${projectId}-${key}`, projectId, phase, name, plannedStart: dk(s), plannedEnd: dk(e), progress,
  actualStart: progress > 0 ? dk(o.as ?? s) : null, actualEnd: progress >= 100 ? dk(o.ae ?? e) : null,
  deps: (o.deps || []).map((d) => `${projectId}-${d}`), milestone: !!o.milestone, clientVisible: o.client !== false, assignee: o.assignee || null,
})

export const tasks = [
  // Malik Residence
  T('p-askari', 'Pre-construction', 'survey', 'Site survey and soil test', -210, -203, 100),
  T('p-askari', 'Pre-construction', 'permit', 'Building permit approved (DHA)', -190, -190, 100, { milestone: true, deps: ['survey'] }),
  T('p-askari', 'Foundation', 'excav', 'Excavation', -195, -185, 100),
  T('p-askari', 'Foundation', 'footing', 'Footings and plinth beam', -185, -165, 100, { deps: ['excav'] }),
  T('p-askari', 'Grey structure', 'gf', 'Ground floor columns and walls', -165, -135, 100, { deps: ['footing'] }),
  T('p-askari', 'Grey structure', 'gfslab', 'Ground floor roof slab', -135, -125, 100, { deps: ['gf'] }),
  T('p-askari', 'Grey structure', 'ff', 'First floor columns and walls', -125, -100, 100, { deps: ['gfslab'], ae: -98 }),
  T('p-askari', 'Grey structure', 'ffslab', 'First floor roof slab', -98, -90, 100, { deps: ['ff'] }),
  T('p-askari', 'Grey structure', 'structure', 'Grey structure complete', -90, -90, 100, { milestone: true, deps: ['ffslab'] }),
  T('p-askari', 'Roof', 'proof', 'Roof waterproofing and insulation', -90, -80, 100, { deps: ['ffslab'] }),
  T('p-askari', 'Plaster', 'iplaster', 'Internal plaster', -55, -15, 100),
  T('p-askari', 'Plaster', 'eplaster', 'External plaster', -30, -5, 100),
  T('p-askari', 'MEP services', 'elec', 'Electrical first fix: conduits, boxes and DB', -40, 8, 85, { assignee: 'Volt Electric Works' }),
  T('p-askari', 'MEP services', 'plumb', 'Plumbing first fix and pressure test', -45, 2, 96, { assignee: 'AquaFlow Plumbing' }),
  T('p-askari', 'MEP services', 'gas', 'Gas and drainage lines', 3, 15, 0, { deps: ['plumb'] }),
  T('p-askari', 'Finishing', 'windows', 'Doors, windows and glazing', 15, 30, 0, { deps: ['eplaster'] }),
  T('p-askari', 'Finishing', 'floor', 'Flooring installation', 10, 35, 0, { deps: ['plumb', 'elec'] }),
  T('p-askari', 'Finishing', 'kitchen', 'Kitchen and wardrobes', 25, 50, 0, { deps: ['floor'], ...{} }),
  T('p-askari', 'Finishing', 'paint', 'Paint and polish', 35, 60, 0, { deps: ['floor'] }),
  T('p-askari', 'External works', 'gate', 'Boundary wall and main gate', 20, 40, 0),
  T('p-askari', 'External works', 'land', 'Landscaping and driveway', 45, 65, 0, { deps: ['gate'] }),
  T('p-askari', 'Handover', 'snag', 'Snagging and deep cleaning', 62, 72, 0, { deps: ['paint', 'kitchen'] }),
  T('p-askari', 'Handover', 'handover', 'Handover to the Malik family', 75, 75, 0, { milestone: true, deps: ['snag', 'land'] }),
  // Qureshi remodel
  T('p-f11', 'Design and approvals', 'design', 'Design and selections sign-off', -35, -28, 100),
  T('p-f11', 'Strip-out', 'strip', 'Strip-out of old kitchen and bath', -28, -24, 100, { deps: ['design'] }),
  T('p-f11', 'Services first fix', 'services', 'Plumbing and electrical first fix', -24, -16, 100, { deps: ['strip'] }),
  T('p-f11', 'Plaster and tiling', 'tiling', 'Plaster and wall tiling', -16, -6, 100, { deps: ['services'] }),
  T('p-f11', 'Cabinets and fixtures', 'cabinets', 'Kitchen cabinet installation', -6, 4, 75, { deps: ['tiling'], assignee: 'Woodline Kitchens' }),
  T('p-f11', 'Cabinets and fixtures', 'quartz', 'Quartz countertops template and fit', 4, 9, 0, { deps: ['cabinets'] }),
  T('p-f11', 'Cabinets and fixtures', 'fixtures', 'Appliances, sink and bath fixtures', 9, 14, 0, { deps: ['quartz'] }),
  T('p-f11', 'Finishing', 'paint', 'Painting and touch-ups', 12, 18, 0, { deps: ['quartz'] }),
  T('p-f11', 'Snagging and handover', 'snag', 'Snagging and handover', 20, 28, 0, { deps: ['fixtures', 'paint'] }),
  T('p-f11', 'Snagging and handover', 'handover', 'Handover to Dr. Qureshi', 28, 28, 0, { milestone: true, deps: ['snag'] }),
  // Tariq House
  T('p-bahria', 'Pre-construction', 'permit', 'Map approval and permit (Bahria Town)', -120, -105, 100),
  T('p-bahria', 'Foundation', 'excav', 'Excavation', -105, -95, 100, { deps: ['permit'] }),
  T('p-bahria', 'Foundation', 'footing', 'Footings and plinth beam', -95, -75, 100, { deps: ['excav'] }),
  T('p-bahria', 'Grey structure', 'gf', 'Ground floor columns and walls', -75, -40, 100, { deps: ['footing'] }),
  T('p-bahria', 'Grey structure', 'gfslab', 'Ground floor roof slab', -40, -30, 100, { deps: ['gf'] }),
  T('p-bahria', 'Grey structure', 'ff', 'First floor columns and walls', -30, -6, 100, { deps: ['gfslab'] }),
  T('p-bahria', 'Roof', 'roof', 'Roofing: first floor roof slab', -6, 4, 40, { deps: ['ff'], assignee: 'Al-Noor Steel Fixers' }),
  T('p-bahria', 'Roof', 'proof', 'Roof waterproofing', 4, 10, 0, { deps: ['roof'] }),
  T('p-bahria', 'Roof', 'structure', 'Grey structure complete', 10, 10, 0, { milestone: true, deps: ['proof'] }),
  T('p-bahria', 'MEP services', 'mep', 'Electrical and plumbing first fix', 10, 40, 0, { deps: ['proof'] }),
  T('p-bahria', 'Plaster', 'plaster', 'Internal and external plaster', 30, 60, 0, { deps: ['mep'] }),
  T('p-bahria', 'Finishing', 'finish', 'Flooring, joinery and paint', 55, 95, 0, { deps: ['plaster'] }),
  T('p-bahria', 'External works', 'ext', 'Boundary wall, gate and driveway', 80, 100, 0),
  T('p-bahria', 'Handover', 'handover', 'Handover to Hamza Tariq', 110, 110, 0, { milestone: true, deps: ['finish', 'ext'] }),
  // Meridian fit-out
  T('p-meridian', 'Design sign-off', 'design', 'Layout and design sign-off', -60, -50, 100),
  T('p-meridian', 'Strip-out', 'strip', 'Strip-out and demolition', -50, -40, 100, { deps: ['design'] }),
  T('p-meridian', 'Ceilings and services', 'ceiling', 'Ceiling grid, ducting and sprinklers', -40, -15, 100, { deps: ['strip'] }),
  T('p-meridian', 'Ceilings and services', 'cabling', 'Electrical and data cabling', -30, -5, 100, { deps: ['strip'] }),
  T('p-meridian', 'Partitions', 'glass', 'Glass partitions (ClearView delivery)', -9, 6, 0, { deps: ['ceiling'], assignee: 'ClearView Glass and Aluminium' }),
  T('p-meridian', 'Floors and finishes', 'carpet', 'Carpet tiles and vinyl flooring', 6, 14, 0, { deps: ['glass'] }),
  T('p-meridian', 'Furniture and IT', 'furniture', 'Workstations and furniture', 12, 18, 0, { deps: ['carpet'] }),
  T('p-meridian', 'Furniture and IT', 'it', 'IT, AV and access control', 14, 19, 0, { deps: ['cabling', 'carpet'] }),
  T('p-meridian', 'Handover', 'handover', 'Handover to Meridian Logistics', 21, 21, 0, { milestone: true, deps: ['furniture', 'it'] }),
  // Farooq apartment (planning)
  T('p-gulberg', 'Survey and design', 'survey', 'Measured survey and design', 20, 27, 0),
  T('p-gulberg', 'Strip-out', 'strip', 'Strip-out', 27, 32, 0, { deps: ['survey'] }),
  T('p-gulberg', 'Services', 'services', 'Electrical and plumbing upgrades', 32, 42, 0, { deps: ['strip'] }),
  T('p-gulberg', 'Plaster and tiling', 'tiling', 'Plaster repairs and tiling', 42, 54, 0, { deps: ['services'] }),
  T('p-gulberg', 'Joinery', 'joinery', 'Wardrobes and kitchen', 50, 64, 0, { deps: ['tiling'] }),
  T('p-gulberg', 'Paint and finishes', 'paint', 'Paint and finishes', 62, 74, 0, { deps: ['joinery'] }),
  T('p-gulberg', 'Handover', 'handover', 'Handover', 80, 80, 0, { milestone: true, deps: ['paint'] }),
]

// Budget lines: budget is the planned cost; actual and committed come from cost entries below.
const L = (projectId, category, budget) => ({ id: `${projectId}-${category}`, projectId, category, budget })
export const budgetLines = [
  ...[['Materials', 18500000], ['Labour', 9500000], ['Subcontractors', 6200000], ['Equipment', 1800000], ['Electrical', 2800000], ['Plumbing', 2400000], ['Finishes', 11000000], ['Permits and fees', 650000], ['Contingency', 2500000]].map(([c, b]) => L('p-askari', c, b)),
  ...[['Materials', 950000], ['Labour', 680000], ['Subcontractors', 1400000], ['Electrical', 260000], ['Plumbing', 320000], ['Finishes', 420000], ['Contingency', 150000]].map(([c, b]) => L('p-f11', c, b)),
  ...[['Materials', 8500000], ['Labour', 4800000], ['Subcontractors', 2200000], ['Equipment', 900000], ['Electrical', 1400000], ['Plumbing', 1200000], ['Finishes', 3800000], ['Permits and fees', 400000], ['Contingency', 1200000]].map(([c, b]) => L('p-bahria', c, b)),
  ...[['Materials', 2600000], ['Labour', 2100000], ['Subcontractors', 5800000], ['Equipment', 400000], ['Electrical', 2200000], ['Finishes', 2800000], ['Contingency', 800000]].map(([c, b]) => L('p-meridian', c, b)),
]

// [category, actual, committed] per project; split into realistic entries.
const SPEND = {
  'p-askari': [['Materials', 17200000, 600000], ['Labour', 7100000, 1200000], ['Subcontractors', 3800000, 2200000], ['Equipment', 1450000, 200000], ['Electrical', 2100000, 1036000], ['Plumbing', 1550000, 700000], ['Finishes', 800000, 4500000], ['Permits and fees', 650000, 0]],
  'p-f11': [['Materials', 720000, 120000], ['Labour', 490000, 0], ['Subcontractors', 840000, 560000], ['Electrical', 240000, 0], ['Plumbing', 305000, 0], ['Finishes', 110000, 210000]],
  'p-bahria': [['Materials', 6200000, 800000], ['Labour', 3000000, 600000], ['Subcontractors', 600000, 500000], ['Equipment', 640000, 100000], ['Electrical', 150000, 200000], ['Plumbing', 100000, 150000], ['Permits and fees', 400000, 0]],
  'p-meridian': [['Materials', 1800000, 300000], ['Labour', 1500000, 200000], ['Subcontractors', 3000000, 2600000], ['Electrical', 2050000, 100000], ['Equipment', 180000, 0], ['Finishes', 400000, 2000000]],
}
const NOTES = {
  Materials: [['Cement, 600 bags', 'Maple Leaf dealer, Raiwind Road'], ['Steel bars, Grade 60', 'Amreli Steels distributor'], ['Bricks, first class', 'Khan Bricks kiln'], ['Sand and crush', 'Ravi sand supplier'], ['Blocks and plaster mix', 'Builders Mart']],
  Labour: [['Mason and labour team, fortnightly wages', 'Site payroll'], ['Shuttering carpenters', 'Site payroll'], ['Helpers and night watch', 'Site payroll']],
  Subcontractors: [['Steel fixing package, stage payment', 'Al-Noor Steel Fixers'], ['Cabinet package, stage payment', 'Woodline Kitchens'], ['Glass partition package, advance', 'ClearView Glass and Aluminium'], ['Waterproofing package', 'DryShield Waterproofing']],
  Equipment: [['Concrete mixer and vibrator hire', 'City Plant Hire'], ['Scaffolding hire, monthly', 'City Plant Hire'], ['Water tankers', 'Local tanker service']],
  Electrical: [['Conduits, boxes and DB enclosures', 'Volt Electric Works'], ['Copper wiring, 7/29 and 3/29', 'Pakistan Cables dealer'], ['Electrical labour, first fix', 'Volt Electric Works']],
  Plumbing: [['PPR pipes and fittings', 'AquaFlow Plumbing'], ['Plumbing labour, first fix', 'AquaFlow Plumbing'], ['Water tank and motor', 'AquaFlow Plumbing']],
  Finishes: [['Tile and marble advance', 'Stonecraft Marble and Tiles'], ['Paint order, first batch', 'ShadeRight Paints'], ['Door and window frames', 'Woodline Kitchens']],
  'Permits and fees': [['Building plan approval fee', 'Housing authority'], ['Water and sewerage connection', 'Housing authority']],
}
export function makeCosts() {
  const out = []
  let n = 1
  Object.entries(SPEND).forEach(([pid, rows]) => {
    const p = projects.find((x) => x.id === pid)
    const span = Math.max(10, Math.round((Date.now() - new Date(p.start)) / DAY))
    rows.forEach(([cat, actual, committed]) => {
      const notes = NOTES[cat]
      const parts = Math.min(notes.length, actual > 3e6 ? 5 : actual > 5e5 ? 3 : 1)
      let left = actual
      for (let i = 0; i < parts; i++) {
        const amt = i === parts - 1 ? left : Math.round((actual / parts) * (0.8 + 0.4 * ((i * 37) % 10) / 10) / 1000) * 1000
        left -= amt
        const [note, vendor] = notes[i % notes.length]
        out.push({ id: `cost-${n++}`, projectId: pid, category: cat, type: 'Actual', amount: amt, note, vendor, date: dk(-Math.round(span * (1 - (i + 0.5) / parts))) })
      }
      if (committed) { const [note, vendor] = notes[(parts) % notes.length]; out.push({ id: `cost-${n++}`, projectId: pid, category: cat, type: 'Committed', amount: committed, note: `${note} (purchase order)`, vendor, date: dk(-3) }) }
    })
  })
  return out
}

const B = (projectId, i, name, pct, base, due, status, invoiceNo) => ({ id: `${projectId}-bill-${i}`, projectId, name, amount: Math.round(base * pct / 100), pct, due: dk(due), status, invoiceNo })
export const billing = [
  B('p-askari', 1, 'Booking and mobilisation', 10, 65000000, -205, 'Paid', 'INV-4101'), B('p-askari', 2, 'Foundation complete', 15, 65000000, -160, 'Paid', 'INV-4108'), B('p-askari', 3, 'Grey structure complete', 25, 65000000, -85, 'Paid', 'INV-4121'),
  B('p-askari', 4, 'Roof and external plaster', 15, 65000000, -20, 'Paid', 'INV-4133'), B('p-askari', 5, 'Services first fix complete', 15, 65000000, 6, 'Invoiced', 'INV-4140'), B('p-askari', 6, 'Finishing complete', 15, 65000000, 62, 'Upcoming'), B('p-askari', 7, 'Handover', 5, 65000000, 75, 'Upcoming'),
  B('p-f11', 1, 'Advance on signing', 30, 4850000, -35, 'Paid', 'INV-4151'), B('p-f11', 2, 'Strip-out and first fix', 30, 4850000, -15, 'Paid', 'INV-4158'), B('p-f11', 3, 'Cabinets installed', 30, 4850000, 5, 'Upcoming'), B('p-f11', 4, 'Handover', 10, 4850000, 28, 'Upcoming'),
  B('p-bahria', 1, 'Booking and mobilisation', 10, 28500000, -118, 'Paid', 'INV-4112'), B('p-bahria', 2, 'Foundation complete', 20, 28500000, -73, 'Paid', 'INV-4125'), B('p-bahria', 3, 'Ground floor slab', 20, 28500000, -28, 'Overdue', 'INV-4137'), B('p-bahria', 4, 'Grey structure complete', 15, 28500000, 12, 'Upcoming'), B('p-bahria', 5, 'Plaster and services', 15, 28500000, 60, 'Upcoming'), B('p-bahria', 6, 'Finishing', 15, 28500000, 95, 'Upcoming'), B('p-bahria', 7, 'Handover', 5, 28500000, 110, 'Upcoming'),
  B('p-meridian', 1, 'Mobilisation advance', 25, 19200000, -58, 'Paid', 'INV-4129'), B('p-meridian', 2, 'Ceilings and services', 35, 19200000, -10, 'Invoiced', 'INV-4142'), B('p-meridian', 3, 'Partitions and flooring', 25, 19200000, 14, 'Upcoming'), B('p-meridian', 4, 'Handover', 15, 19200000, 21, 'Upcoming'),
]

const O = (id, name, price, desc, look) => ({ id, name, price, desc, ...look })
export const selections = [
  { id: 'sel-askari-floor', projectId: 'p-askari', name: 'Flooring: ground floor', area: 'Lounge, drawing and dining', allowance: 2200000, deadline: dk(6), status: 'Pending', chosenId: null,
    options: [O('o1', 'Botticino Italian marble', 2650000, 'Polished 20 mm marble with a light beige tone. Timeless and cool underfoot.', { swatch: 'marble' }), O('o2', 'Porcelain tile 60x120, matt', 1980000, 'Large format porcelain with a stone look. Hard wearing and easy to clean.', { swatch: 'tile' }), O('o3', 'Engineered oak, natural', 2400000, 'Warm oak planks on a stable core. Softer feel and quieter rooms.', { swatch: 'oak' })] },
  { id: 'sel-askari-kitchen', projectId: 'p-askari', name: 'Kitchen cabinets', area: 'Kitchen', allowance: 1800000, deadline: dk(12), status: 'Pending', chosenId: null,
    options: [O('o1', 'Sage matt lacquer with oak island', 1850000, 'Soft sage doors, oak island top and handleless pulls.', { img: '/media/t-marina/photo-kitchen.jpg' }), O('o2', 'Navy shaker with walnut island', 2150000, 'Classic shaker doors in deep navy with a walnut island.', { img: '/media/p-oak/photo-kitchen.jpg' }), O('o3', 'Charcoal high gloss', 1690000, 'Sleek dark gloss doors, black quartz and integrated lights.', { img: '/media/p-charcoal/photo-kitchen.jpg' })] },
  { id: 'sel-askari-bath', projectId: 'p-askari', name: 'Bathroom sanitary fittings', area: 'All five bathrooms', allowance: 1500000, deadline: dk(-10), status: 'Approved', chosenId: 'o2', decidedAt: at(-12, 16), decidedBy: 'Omar Malik',
    options: [O('o1', 'German premium range', 2100000, 'Premium mixers and wall-hung WCs with concealed cisterns.', { img: '/media/t-marina/photo-bath.jpg' }), O('o2', 'Local premium range', 1420000, 'Good quality local range with a five year warranty.', { img: '/media/p-oak/photo-bath.jpg' })] },
  { id: 'sel-askari-paint', projectId: 'p-askari', name: 'Exterior paint colour', area: 'Front and side elevations', allowance: 450000, deadline: dk(-20), status: 'Approved', chosenId: 'o1', decidedAt: at(-24, 11), decidedBy: 'Ayesha Malik',
    options: [O('o1', 'Warm white with charcoal trims', 430000, 'Weather-shield emulsion in warm white, charcoal fascia.', { swatch: 'white' }), O('o2', 'Sand stone texture', 520000, 'Textured coat in a sandstone colour.', { swatch: 'sand' })] },
  { id: 'sel-f11-counter', projectId: 'p-f11', name: 'Kitchen countertop', area: 'Kitchen', allowance: 420000, deadline: dk(2), status: 'Chosen', chosenId: 'o2', decidedAt: at(-1, 19), decidedBy: 'Dr. Saima Qureshi',
    options: [O('o1', 'White quartz, 20 mm', 395000, 'Bright white quartz with a subtle vein.', { swatch: 'quartzWhite' }), O('o2', 'Grey concrete-look quartz', 455000, 'Soft grey quartz with a honed finish.', { swatch: 'quartzGrey' }), O('o3', 'Black granite, local', 260000, 'Hard wearing polished black granite.', { swatch: 'granite' })] },
  { id: 'sel-f11-backsplash', projectId: 'p-f11', name: 'Backsplash tile', area: 'Kitchen', allowance: 120000, deadline: dk(-12), status: 'Approved', chosenId: 'o1', decidedAt: at(-14, 12), decidedBy: 'Dr. Saima Qureshi',
    options: [O('o1', 'Sage zellige tile', 138000, 'Handmade look glazed tile.', { swatch: 'sage' }), O('o2', 'White metro tile', 82000, 'Classic white gloss metro.', { swatch: 'white' })] },
  { id: 'sel-bahria-tiles', projectId: 'p-bahria', name: 'Bathroom wall tiles', area: 'Three bathrooms', allowance: 650000, deadline: dk(25), status: 'Pending', chosenId: null,
    options: [O('o1', 'Light grey porcelain 30x60', 610000, 'Calm and easy to keep clean.', { swatch: 'tile' }), O('o2', 'Marble-look porcelain', 720000, 'Large format with soft veining.', { swatch: 'marble' })] },
]

const A = (id, projectId, type, title, description, status, n, extra = {}) => ({ id, projectId, type, title, description, status, requestedAt: at(n, 11), requestedBy: 'Bilal Rashid', comments: [], ...extra })
export const approvals = [
  A('apr-1', 'p-askari', 'Payment milestone', 'Payment milestone: services first fix (15%)', 'Electrical and plumbing first fix is nearly complete. Invoice INV-4140 for PKR 97,50,000 is due in 6 days once you approve this milestone.', 'Pending', -1, { amount: 9750000 }),
  A('apr-2', 'p-askari', 'Design', 'Main gate design', 'Option B: horizontal mild steel slats in charcoal with a pedestrian door. Height 2.4 m. Drawing GT-02 attached.', 'Pending', -3, { attachments: ['GT-02 Main gate elevation.pdf'], comments: [{ who: 'Ayesha Malik', at: at(-2, 21), text: 'Can the slats be a little closer together for privacy?' }, { who: 'Bilal Rashid', at: at(-2, 22), text: 'Yes, we can reduce the gap from 40 mm to 25 mm at no extra cost. Drawing will be updated before fabrication.' }] }),
  A('apr-3', 'p-askari', 'Drawing', 'Elevation drawings, revision R3', 'Updated front elevation with the stair skylight and revised window sizes.', 'Approved', -40, { decidedAt: at(-38, 18), decidedBy: 'Omar Malik', attachments: ['A-201 R3 Elevations.pdf'] }),
  A('apr-4', 'p-askari', 'Material', 'Brick supplier change', 'Switch to Khan Bricks kiln, first class bricks at the same rate, because the original supplier had a 3 week backlog.', 'Approved', -150, { decidedAt: at(-149, 10), decidedBy: 'Omar Malik' }),
  A('apr-5', 'p-f11', 'Material', 'Cabinet handle finish', 'Brushed brass pulls instead of black, to match the sage zellige backsplash. Same price.', 'Pending', -2, { requestedBy: 'Mehwish Anwar', attachments: ['Handle sample photo.jpg'] }),
  A('apr-6', 'p-bahria', 'Payment milestone', 'Payment milestone: ground floor slab (20%)', 'Ground floor slab was cast and cured. Invoice INV-4137 for PKR 57,00,000.', 'Approved', -30, { amount: 5700000, decidedAt: at(-29, 12), decidedBy: 'Hamza Tariq' }),
  A('apr-7', 'p-meridian', 'Design', 'Revised reception layout', 'Reception desk moved 1.5 m to the left to keep the fire exit route clear.', 'Approved', -20, { requestedBy: 'Mehwish Anwar', decidedAt: at(-19, 15), decidedBy: 'Rehan Siddiqui' }),
]

const CO = (id, projectId, title, reason, description, category, cost, days, status, n, extra = {}) => ({ id, projectId, title, reason, description, category, costImpact: cost, daysImpact: days, status, createdAt: at(n, 10), raisedBy: 'Asif Mehmood', attachments: [], comments: [], taskId: null, ...extra })
export const changeOrders = [
  CO('CO-2401-01', 'p-askari', 'Skylight over the stairwell', 'Client request', 'Add a 1.2 x 2.4 m fixed skylight with double glazing over the main stair, including curb, waterproofing and blinds.', 'Finishes', 385000, 4, 'Approved', -60, { sentAt: at(-58, 12), decidedAt: at(-56, 20), decidedBy: 'Omar Malik', raisedBy: 'Bilal Rashid', taskId: 'p-askari-proof', applied: true }),
  CO('CO-2401-02', 'p-askari', 'Extra window in the guest bedroom', 'Client request', 'Add one 1.2 x 1.5 m aluminium window on the east wall of the ground floor guest bedroom, with lintel, frame, double glazing and finishing around the opening.', 'Finishes', 145000, 2, 'Sent', -4, { sentAt: at(-3, 17), taskId: 'p-askari-windows',
    clientSummary: 'You asked for a second window in the guest bedroom. It adds PKR 1,45,000 and 2 days to the doors and windows work. Handover stays within the planned month.' }),
  CO('CO-2401-03', 'p-askari', 'Three-phase electricity supply', 'Design improvement', 'Upgrade the incoming supply from single to three phase to run the central AC and solar inverter, including new meter panel and cabling.', 'Electrical', 220000, 1, 'Draft', -1, { raisedBy: 'Asif Mehmood', taskId: 'p-askari-elec' }),
  CO('CO-2405-01', 'p-f11', 'Relocate the sink to the island', 'Client request', 'Move the sink and dishwasher to the island, with new drain, water lines and floor channel.', 'Plumbing', 95000, 3, 'Approved', -27, { sentAt: at(-27, 15), decidedAt: at(-26, 19), decidedBy: 'Dr. Saima Qureshi', raisedBy: 'Kamran Ali', taskId: 'p-f11-services', applied: true }),
  CO('CO-2405-02', 'p-f11', 'Under-cabinet LED lighting', 'Client request', 'Warm white LED strips under the wall cabinets with a dimmer switch.', 'Electrical', 62000, 1, 'Sent', -2, { raisedBy: 'Kamran Ali', sentAt: at(-1, 16), taskId: 'p-f11-cabinets', clientSummary: 'Soft lighting under the wall cabinets with a dimmer. It adds PKR 62,000 and one day. Handover date does not change.' }),
  CO('CO-2403-01', 'p-bahria', 'Basement waterproofing upgrade', 'Site condition', 'Ground water found at 2.1 m. Upgrade to a crystalline waterproofing system with a sump pit.', 'Subcontractors', 480000, 5, 'Approved', -92, { sentAt: at(-92, 18), decidedAt: at(-91, 13), decidedBy: 'Hamza Tariq', taskId: 'p-bahria-footing', applied: true }),
  CO('CO-2404-01', 'p-meridian', 'Additional meeting room partition', 'Client request', 'Add a fourth meeting room with a full height glass partition and door.', 'Subcontractors', 310000, 6, 'Rejected', -25, { raisedBy: 'Mehwish Anwar', sentAt: at(-25, 12), decidedAt: at(-23, 10), decidedBy: 'Rehan Siddiqui', comments: [{ who: 'Rehan Siddiqui', at: at(-23, 10), text: 'Not in this year\'s budget. We will keep the open breakout area.' }] }),
  CO('CO-2404-02', 'p-meridian', 'Server room cooling', 'Design improvement', 'Dedicated 2 ton inverter split unit with backup power for the server room.', 'Electrical', 750000, 4, 'Approved', -35, { raisedBy: 'Mehwish Anwar', sentAt: at(-35, 12), decidedAt: at(-34, 16), decidedBy: 'Rehan Siddiqui', applied: true }),
]

const LOG = (id, projectId, n, o) => ({ id, projectId, date: dk(n), author: 'Asif Mehmood', status: 'Approved', shared: true, photos: [], issues: '', safety: 'Helmets and boots worn. No incidents.', materials: '', ...o })
export const dailyLogs = [
  LOG('log-1', 'p-askari', 0, { weather: 'Sunny', temp: 19, crew: 14, workDone: 'Electrical first fix on the first floor: conduits in the master bedroom and study finished. Plumbing pressure test on the ground floor passed at 10 bar for 2 hours.', materials: '40 rolls of 3/29 cable delivered by Volt Electric Works.', issues: 'Two DB boxes delivered in the wrong size. Supplier will swap them tomorrow.', status: 'Submitted', shared: false, photos: ['/media/site/bath-first-fix.jpg'], raw: 'sunny 19 deg. 14 workers. elec first fix 1st floor master bed + study done. plumbing pressure test GF passed 10 bar 2 hr. 40 rolls 3/29 cable delivered. 2 DB box wrong size, swap tmrw. helmets ok' }),
  LOG('log-2', 'p-askari', -1, { weather: 'Partly cloudy', temp: 18, crew: 16, workDone: 'Conduits in the ground floor kitchen and lounge. Plumbing first fix in the upper bathrooms finished.', materials: 'PPR fittings batch 2.', status: 'Approved', shared: true, photos: ['/media/site/bath-first-fix.jpg'] }),
  LOG('log-3', 'p-askari', -2, { weather: 'Foggy morning, clear later', temp: 16, crew: 15, workDone: 'External plaster touch-ups on the east side. Electrical chasing in the dining room.', issues: 'Fog delayed the start by one hour.', status: 'Approved', shared: true }),
  LOG('log-4', 'p-askari', -4, { weather: 'Sunny', temp: 20, crew: 17, workDone: 'External plaster finished. Scaffolding removed from the front elevation.', status: 'Approved', shared: true, photos: ['/media/site/house-plaster.jpg'] }),
  LOG('log-5', 'p-bahria', 0, { weather: 'Sunny', temp: 19, crew: 22, workDone: 'Shuttering for the first floor roof slab, 60% done. Steel fixing of beams B1 to B6.', issues: 'Steel fixers arrived late two days this week. Slab casting now expected 2 days later than planned.', materials: '6 tons of Grade 60 steel delivered.', status: 'Approved', shared: false, photos: ['/media/site/house-structure.jpg'] }),
  LOG('log-6', 'p-bahria', -2, { weather: 'Sunny', temp: 18, crew: 18, workDone: 'Shuttering props installed for the first floor roof.', issues: 'Steel fixing team short by 4 people.', status: 'Approved', shared: false }),
  LOG('log-7', 'p-f11', -1, { author: 'Kamran Ali', weather: 'Clear', temp: 14, crew: 5, workDone: 'Base cabinets fixed and levelled. Island carcass assembled. Wall cabinets 4 of 7 hung.', materials: 'Cabinet doors batch 1 from Woodline Kitchens.', safety: 'Dust sheets over the lounge furniture. No incidents.', status: 'Approved', shared: true, photos: ['/media/site/kitchen-primer.jpg'] }),
  LOG('log-8', 'p-meridian', -1, { author: 'Kamran Ali', weather: 'Humid', temp: 29, crew: 9, workDone: 'Final ceiling tiles fitted in the open office. Snag check of lighting circuits.', issues: 'ClearView confirmed the glass panels will reach Karachi port 9 days late. Partitions cannot start until then.', safety: 'Ladders inspected.', status: 'Approved', shared: false, photos: ['/media/site/office-partitions.jpg'] }),
]

const PH = (id, projectId, src, caption, phase, area, n, o = {}) => ({ id, projectId, src, caption, phase, area, date: dk(n), tags: o.tags || [], clientVisible: o.client !== false, by: o.by || 'Asif Mehmood' })
export const photos = [
  PH('ph-1', 'p-askari', '/media/site/house-structure.jpg', 'Grey structure finished, scaffolding up on both floors', 'Grey structure', 'Front elevation', -120, { tags: ['milestone'] }),
  PH('ph-2', 'p-askari', '/media/site/house-plaster.jpg', 'External plaster complete. Window openings ready for frames', 'Plaster', 'Front elevation', -4, { tags: ['plaster'] }),
  PH('ph-4', 'p-askari', '/media/site/bath-first-fix.jpg', 'Upper bathroom plumbing first fix, before tiling', 'MEP services', 'Upper bathroom', -1, { client: false }),
  PH('ph-5', 'p-askari', '/media/exteriors/house-0.jpg', 'Approved design render, front elevation', 'Design', 'Front elevation', -200, { tags: ['design'], by: 'Bilal Rashid' }),
  PH('ph-6', 'p-f11', '/media/p-stone/photo-kitchen.jpg', 'Kitchen before the remodel', 'Design and approvals', 'Kitchen', -35, { tags: ['before'], by: 'Kamran Ali' }),
  PH('ph-7', 'p-f11', '/media/site/kitchen-primer.jpg', 'Cabinets fixed, island carcass assembled', 'Cabinets and fixtures', 'Kitchen', -1, { by: 'Kamran Ali' }),
  PH('ph-8', 'p-f11', '/media/site/bath-first-fix.jpg', 'Guest bath after wall tiling', 'Plaster and tiling', 'Guest bath', -8, { by: 'Kamran Ali' }),
  PH('ph-9', 'p-f11', '/media/p-oak/photo-bath.jpg', 'Guest bath before the remodel', 'Design and approvals', 'Guest bath', -35, { tags: ['before'], by: 'Kamran Ali' }),
  PH('ph-10', 'p-bahria', '/media/site/house-structure.jpg', 'First floor walls complete, shuttering for the roof slab', 'Grey structure', 'Front elevation', 0),
  PH('ph-11', 'p-bahria', '/media/exteriors/house-1.jpg', 'Approved design render', 'Design', 'Front elevation', -115, { tags: ['design'], by: 'Bilal Rashid' }),
  PH('ph-12', 'p-meridian', '/media/site/office-partitions.jpg', 'Breakout area: sample furniture in place for sign-off, floor ready', 'Ceilings and services', 'Breakout area', -1, { by: 'Kamran Ali' }),
  PH('ph-13', 'p-meridian', '/media/exteriors/commercial-0.jpg', 'Horizon Tower, 9th floor site', 'Design sign-off', 'Building', -60, { by: 'Mehwish Anwar' }),
]

export const punch = [
  { id: 'pu-1', projectId: 'p-f11', title: 'Wall cabinet door 3 sits 2 mm proud', location: 'Kitchen, left wall', owner: 'Woodline Kitchens', due: dk(3), status: 'Open', photo: '/media/site/kitchen-primer.jpg', createdAt: at(-1, 15) },
  { id: 'pu-2', projectId: 'p-f11', title: 'Grout haze on the backsplash corner', location: 'Kitchen, behind hob', owner: 'Kamran Ali', due: dk(5), status: 'In progress', createdAt: at(-2, 12) },
  { id: 'pu-3', projectId: 'p-f11', title: 'Silicone gap at the shower tray', location: 'Guest bath', owner: 'AquaFlow Plumbing', due: dk(-1), status: 'Ready for check', createdAt: at(-6, 10) },
  { id: 'pu-4', projectId: 'p-askari', title: 'Hairline crack near the stair landing', location: 'Stair, first landing', owner: 'Asif Mehmood', due: dk(7), status: 'Open', createdAt: at(-3, 11) },
  { id: 'pu-5', projectId: 'p-askari', title: 'Switch box not flush with plaster', location: 'Lounge, north wall', owner: 'Volt Electric Works', due: dk(4), status: 'Open', createdAt: at(-2, 16) },
  { id: 'pu-6', projectId: 'p-askari', title: 'Chipped edge on parapet coping', location: 'Roof, south side', owner: 'Asif Mehmood', due: dk(-5), status: 'Closed', createdAt: at(-12, 9), closedAt: at(-6, 17) },
]

export const issues = [
  { id: 'RFI-031', kind: 'RFI', projectId: 'p-askari', title: 'Height of kitchen sockets above the counter', question: 'Drawing E-04 shows sockets at 1050 mm, but the kitchen design shows a 600 mm backsplash. Confirm socket height.', assignedTo: 'Bilal Rashid', due: dk(-6), status: 'Answered', answer: 'Fix at 1100 mm above finished floor so they sit just above the backsplash.', createdAt: at(-9, 10), raisedBy: 'Asif Mehmood' },
  { id: 'ISS-018', kind: 'Issue', projectId: 'p-askari', title: 'Water tanker deliveries irregular', question: 'Curing of the external plaster was affected on two days. Need a second tanker supplier.', assignedTo: 'Bilal Rashid', due: dk(2), status: 'Open', createdAt: at(-5, 9), raisedBy: 'Asif Mehmood' },
  { id: 'RFI-034', kind: 'RFI', projectId: 'p-bahria', title: 'Beam B4 depth clashes with the AC duct route', question: 'Beam B4 is 600 mm deep. The AC duct needs 350 mm below the slab. Can we sleeve the beam or reroute the duct?', assignedTo: 'Structural engineer (Engr. Faraz)', due: dk(1), status: 'Open', createdAt: at(-2, 14), raisedBy: 'Asif Mehmood' },
  { id: 'ISS-021', kind: 'Issue', projectId: 'p-meridian', title: 'Glass partition delivery late', question: 'ClearView says the toughened glass shipment arrives 9 days late. Ask about a partial delivery for the meeting rooms first.', assignedTo: 'Mehwish Anwar', due: dk(1), status: 'Open', createdAt: at(-8, 11), raisedBy: 'Kamran Ali' },
  { id: 'RFI-029', kind: 'RFI', projectId: 'p-f11', title: 'Island overhang depth', question: 'Client wants stools on two sides. Confirm 300 mm overhang on the long side only.', assignedTo: 'Mehwish Anwar', due: dk(-10), status: 'Closed', answer: '300 mm on the long side, 250 mm on the short end.', createdAt: at(-14, 10), raisedBy: 'Kamran Ali' },
]

const DOC = (id, projectId, name, category, version, n, o = {}) => ({ id, projectId, name, category, version, uploadedAt: at(n, 12), by: o.by || 'Bilal Rashid', size: o.size || '1.2 MB', clientVisible: !!o.client, expiry: o.expiry || null, history: o.history || [] })
export const documents = [
  DOC('doc-1', 'p-askari', 'Architectural drawings set.pdf', 'Drawing', 'R3', -40, { client: true, size: '8.4 MB', history: [{ version: 'R2', at: at(-120, 10) }, { version: 'R1', at: at(-200, 10) }] }),
  DOC('doc-2', 'p-askari', 'Structural drawings.pdf', 'Drawing', 'R1', -200, { size: '5.1 MB' }),
  DOC('doc-3', 'p-askari', 'Electrical layout E-01 to E-06.pdf', 'Drawing', 'R2', -45, { client: true, size: '3.3 MB', history: [{ version: 'R1', at: at(-90, 10) }] }),
  DOC('doc-4', 'p-askari', 'DHA building permit.pdf', 'Permit', '1', -190, { client: true, expiry: dk(40), size: '640 KB' }),
  DOC('doc-5', 'p-askari', 'Construction contract, signed.pdf', 'Contract', '1', -212, { client: true, size: '1.9 MB' }),
  DOC('doc-6', 'p-askari', 'Soil investigation report.pdf', 'Report', '1', -204, { client: true, size: '2.2 MB' }),
  DOC('doc-7', 'p-f11', 'Kitchen design and elevations.pdf', 'Drawing', 'R2', -30, { client: true, by: 'Mehwish Anwar', size: '4.0 MB', history: [{ version: 'R1', at: at(-36, 10) }] }),
  DOC('doc-8', 'p-f11', 'Remodel contract, signed.pdf', 'Contract', '1', -36, { client: true, by: 'Mehwish Anwar' }),
  DOC('doc-9', 'p-bahria', 'Bahria Town approved map.pdf', 'Permit', '1', -106, { client: true, expiry: dk(12), size: '2.8 MB' }),
  DOC('doc-10', 'p-bahria', 'Structural drawings.pdf', 'Drawing', 'R2', -80, { size: '6.0 MB', history: [{ version: 'R1', at: at(-110, 10) }] }),
  DOC('doc-11', 'p-meridian', 'Fit-out layout and reflected ceiling plan.pdf', 'Drawing', 'R4', -22, { client: true, by: 'Mehwish Anwar', size: '7.6 MB' }),
  DOC('doc-12', 'p-meridian', 'Building management NOC for works.pdf', 'Permit', '1', -55, { client: true, expiry: dk(25), by: 'Mehwish Anwar' }),
]

export const subcontractors = [
  { id: 's-volt', name: 'Volt Electric Works', trade: 'Electrical', contact: 'Shahid Iqbal', phone: '+92 300 401 7720', rating: 4.5, compliance: [{ name: 'Contractor licence', expiry: dk(210) }, { name: 'Insurance certificate', expiry: dk(12) }] },
  { id: 's-aqua', name: 'AquaFlow Plumbing', trade: 'Plumbing', contact: 'Naeem Butt', phone: '+92 321 668 0213', rating: 4.6, compliance: [{ name: 'Insurance certificate', expiry: dk(160) }] },
  { id: 's-alnoor', name: 'Al-Noor Steel Fixers', trade: 'Steel fixing', contact: 'Ustad Rafique', phone: '+92 333 712 0098', rating: 3.9, compliance: [{ name: 'Labour registration', expiry: dk(-8) }] },
  { id: 's-woodline', name: 'Woodline Kitchens', trade: 'Joinery and kitchens', contact: 'Imran Sheikh', phone: '+92 51 2290 4410', rating: 4.8, compliance: [{ name: 'Insurance certificate', expiry: dk(300) }] },
  { id: 's-stone', name: 'Stonecraft Marble and Tiles', trade: 'Flooring and tiling', contact: 'Khalid Mehmood', phone: '+92 42 3577 1009', rating: 4.4, compliance: [{ name: 'Insurance certificate', expiry: dk(95) }] },
  { id: 's-clear', name: 'ClearView Glass and Aluminium', trade: 'Glazing and partitions', contact: 'Faisal Abbasi', phone: '+92 21 3240 8812', rating: 3.7, compliance: [{ name: 'Insurance certificate', expiry: dk(140) }] },
  { id: 's-shade', name: 'ShadeRight Paints', trade: 'Painting', contact: 'Arif Hussain', phone: '+92 300 919 2261', rating: 4.2, compliance: [{ name: 'Insurance certificate', expiry: dk(60) }] },
]
export const packages = [
  { id: 'wp-1', subId: 's-volt', projectId: 'p-askari', scope: 'Electrical first and second fix, DB and earthing', value: 2350000, paid: 1500000, status: 'In progress' },
  { id: 'wp-2', subId: 's-aqua', projectId: 'p-askari', scope: 'Plumbing first and second fix, tanks and pumps', value: 1950000, paid: 1150000, status: 'In progress' },
  { id: 'wp-3', subId: 's-stone', projectId: 'p-askari', scope: 'Flooring and bathroom tiling (after selection)', value: 4100000, paid: 500000, status: 'Not started' },
  { id: 'wp-4', subId: 's-alnoor', projectId: 'p-bahria', scope: 'Steel fixing, all slabs and beams', value: 1100000, paid: 600000, status: 'In progress' },
  { id: 'wp-5', subId: 's-woodline', projectId: 'p-f11', scope: 'Kitchen cabinets, island and vanity', value: 1400000, paid: 840000, status: 'In progress' },
  { id: 'wp-6', subId: 's-clear', projectId: 'p-meridian', scope: 'Full height glass partitions and doors', value: 5600000, paid: 3000000, status: 'Delayed' },
  { id: 'wp-7', subId: 's-shade', projectId: 'p-f11', scope: 'Painting and touch-ups', value: 180000, paid: 0, status: 'Not started' },
]
export const purchaseOrders = [
  { id: 'PO-7721', projectId: 'p-askari', supplier: 'Volt Electric Works', items: 'Distribution boards (2), MCBs, earthing kit', amount: 436000, ordered: dk(-6), deliveryDue: dk(1), status: 'Ordered' },
  { id: 'PO-7718', projectId: 'p-askari', supplier: 'Stonecraft Marble and Tiles', items: 'Bathroom wall tiles, 420 sq m', amount: 1260000, ordered: dk(-10), deliveryDue: dk(9), status: 'Ordered' },
  { id: 'PO-7709', projectId: 'p-bahria', supplier: 'Amreli Steels distributor', items: 'Grade 60 steel, 6 tons', amount: 1560000, ordered: dk(-5), deliveryDue: dk(0), status: 'Delivered', deliveredAt: dk(0) },
  { id: 'PO-7702', projectId: 'p-meridian', supplier: 'ClearView Glass and Aluminium', items: 'Toughened glass panels, 38 pcs', amount: 2600000, ordered: dk(-30), deliveryDue: dk(-9), status: 'Late' },
  { id: 'PO-7715', projectId: 'p-f11', supplier: 'Woodline Kitchens', items: 'Cabinet doors batch 2', amount: 210000, ordered: dk(-7), deliveryDue: dk(2), status: 'Ordered' },
]

// Estimates: line = section, description, qty, unit, material rate, labour rate
const EL = (id, section, desc, qty, unit, mat, lab) => ({ id, section, desc, qty, unit, mat, lab })
export const ESTIMATE_TEMPLATES = [
  { id: 'tpl-kitchen', name: 'Kitchen remodel', lines: [EL('a', 'Strip-out', 'Remove old cabinets, tiles and debris', 1, 'lot', 15000, 35000), EL('b', 'Services', 'Plumbing re-route for sink and dishwasher', 1, 'lot', 28000, 22000), EL('c', 'Services', 'Electrical points for appliances', 8, 'point', 2500, 1800), EL('d', 'Joinery', 'Base and wall cabinets, lacquer finish', 18, 'r ft', 32000, 6000), EL('e', 'Joinery', 'Quartz countertop 20 mm', 42, 'sq ft', 6500, 900), EL('f', 'Tiling', 'Backsplash tile supply and fix', 60, 'sq ft', 1100, 350), EL('g', 'Finishes', 'Paint walls and ceiling', 1, 'lot', 18000, 14000)] },
  { id: 'tpl-bath', name: 'Bathroom remodel', lines: [EL('a', 'Strip-out', 'Remove fittings and tiles', 1, 'lot', 8000, 20000), EL('b', 'Services', 'Concealed pipes and drains', 1, 'lot', 45000, 25000), EL('c', 'Tiling', 'Wall and floor porcelain tiles', 180, 'sq ft', 650, 180), EL('d', 'Fittings', 'WC, basin, mixers and shower', 1, 'set', 165000, 15000), EL('e', 'Finishes', 'Vanity with mirror', 1, 'nos', 58000, 6000)] },
  { id: 'tpl-apartment', name: 'Apartment renovation (3-bed)', lines: [EL('a', 'Strip-out', 'Remove old flooring, kitchen and fittings', 1, 'lot', 30000, 90000), EL('b', 'Services', 'Rewiring with new DB', 1, 'lot', 260000, 120000), EL('c', 'Services', 'Plumbing upgrade, PPR pipes', 1, 'lot', 140000, 80000), EL('d', 'Flooring', 'Porcelain tiles 60x120', 1450, 'sq ft', 420, 85), EL('e', 'Joinery', 'Kitchen cabinets and wardrobes', 1, 'lot', 820000, 140000), EL('f', 'Finishes', 'Paint, ceilings and polish', 1, 'lot', 210000, 160000)] },
  { id: 'tpl-grey', name: 'Grey structure, 10 marla double storey', lines: [EL('a', 'Foundation', 'Excavation and footings', 1, 'lot', 650000, 280000), EL('b', 'Structure', 'Covered area grey structure', 4200, 'sq ft', 1850, 550), EL('c', 'Roof', 'Roof waterproofing and insulation', 2300, 'sq ft', 160, 45)] },
]
export const estimates = [
  { id: 'EST-1042', projectId: 'p-gulberg', clientId: 'c-nida', title: 'Apartment 5A renovation, Gulberg Heights', status: 'Sent', version: 2, markupPct: 15, taxPct: 0, createdAt: at(-9, 11), sentAt: at(-2, 18), by: 'Mehwish Anwar', notes: 'Price valid for 30 days. Payment: 30% advance, 30% after services, 30% after joinery, 10% at handover.',
    lines: [EL('a', 'Strip-out', 'Remove old flooring, kitchen and bathroom fittings', 1, 'lot', 30000, 90000), EL('b', 'Services', 'Complete rewiring with new DB and earthing', 1, 'lot', 260000, 120000), EL('c', 'Services', 'Plumbing upgrade with PPR pipes', 1, 'lot', 140000, 80000), EL('d', 'Flooring', 'Porcelain tiles 60x120, matt', 1450, 'sq ft', 420, 85), EL('e', 'Joinery', 'Kitchen cabinets and three wardrobes', 1, 'lot', 820000, 140000), EL('f', 'Bathrooms', 'Two bathrooms: tiles and fittings', 2, 'nos', 240000, 45000), EL('g', 'Finishes', 'Paint, false ceiling in lounge and polish', 1, 'lot', 210000, 160000)],
    history: [{ version: 1, at: at(-9, 11), total: 4120000, note: 'First issue' }, { version: 2, at: at(-2, 18), total: null, note: 'Removed lounge wood panelling, added false ceiling' }] },
  { id: 'EST-1039', projectId: null, prospect: { name: 'Zaidi family', site: 'House 9, Model Town Extension, Lahore' }, title: 'Kitchen remodel, Zaidi residence', status: 'Draft', version: 1, markupPct: 18, taxPct: 0, createdAt: at(-1, 15), by: 'Bilal Rashid', notes: '',
    lines: ESTIMATE_TEMPLATES[0].lines.map((l) => ({ ...l })), history: [] },
  { id: 'EST-1031', projectId: 'p-f11', clientId: 'c-saima', title: 'Kitchen and guest bath remodel, F-11/2', status: 'Approved', version: 3, markupPct: 16, taxPct: 0, createdAt: at(-50, 11), sentAt: at(-44, 12), approvedAt: at(-40, 20), approvedBy: 'Dr. Saima Qureshi', by: 'Mehwish Anwar', notes: '',
    lines: [...ESTIMATE_TEMPLATES[0].lines, ...ESTIMATE_TEMPLATES[1].lines].map((l, i) => ({ ...l, id: `l${i}` })), history: [{ version: 1, at: at(-50, 11), total: 4600000, note: 'First issue' }, { version: 2, at: at(-47, 11), total: 4980000, note: 'Added guest bath' }, { version: 3, at: at(-44, 12), total: null, note: 'Local sanitary range in the guest bath' }] },
]

export const updates = [
  { id: 'up-1', projectId: 'p-askari', title: 'Week of plaster finishing and services', publishedAt: at(-5, 17), by: 'Bilal Rashid', ai: true, photos: ['/media/site/house-plaster.jpg', '/media/site/bath-first-fix.jpg'],
    body: 'External plaster is finished and the scaffolding is down at the front, so you can now see the full shape of the house. Inside, the electrical team has finished conduits on the ground floor and is now on the first floor. Plumbing first fix is almost done and the pressure test on the upper floor passed.\n\nNext week: plumbing pressure test on the ground floor and electrical first fix in the bedrooms.\n\nFrom you: please choose the ground floor flooring before the deadline so the tiles can be ordered on time.' },
  { id: 'up-2', projectId: 'p-f11', title: 'Your cabinets are going in', publishedAt: at(-3, 18), by: 'Mehwish Anwar', ai: true, photos: ['/media/site/kitchen-primer.jpg'],
    body: 'All base cabinets are fixed and levelled, and the island is assembled. Wall cabinets are being hung this week. The quartz templating is booked for the day the cabinets are complete.\n\nFrom you: please confirm the countertop choice so we can order the slab.' },
  { id: 'up-3', projectId: 'p-bahria', title: 'First floor walls complete', publishedAt: at(-7, 17), by: 'Bilal Rashid', ai: false, photos: ['/media/site/house-structure.jpg'],
    body: 'All first floor columns and brick walls are complete. Shuttering for the first floor roof slab has started.' },
]

export const messages = [
  { id: 'm-1', projectId: 'p-askari', from: 'client', who: 'Ayesha Malik', text: 'Salam Bilal, when will the kitchen be finished? We want to plan the move.', at: at(-2, 20, 15) },
  { id: 'm-2', projectId: 'p-askari', from: 'ai', who: 'Project assistant', text: 'Kitchen and wardrobes are planned to finish on the date shown in your schedule, about 7 weeks from now. Handover is planned about 11 weeks from now. Bilal will confirm the move-in date once flooring is underway.', at: at(-2, 20, 16) },
  { id: 'm-3', projectId: 'p-askari', from: 'team', who: 'Bilal Rashid', text: 'That is right. A realistic move-in is the first week after handover, once the deep clean is done.', at: at(-2, 21, 2) },
  { id: 'm-4', projectId: 'p-f11', from: 'client', who: 'Dr. Saima Qureshi', text: 'The grey quartz looks lovely in the sample. Please go ahead.', at: at(-1, 19, 5) },
  { id: 'm-5', projectId: 'p-f11', from: 'team', who: 'Mehwish Anwar', text: 'Thank you. I will approve it today and book the templating.', at: at(-1, 19, 40) },
  { id: 'm-6', projectId: 'p-meridian', from: 'client', who: 'Rehan Siddiqui', text: 'Is the glass delivery sorted? Our move is planned for the start of next month.', at: at(-1, 11, 30) },
]

export const teamTasks = [
  { id: 'tt-1', projectId: 'p-askari', title: 'Swap the two wrong-size DB boxes with Volt', assignee: 'u-asif', due: dk(1), status: 'To do' },
  { id: 'tt-2', projectId: 'p-askari', title: 'Book a second water tanker supplier', assignee: 'u-bilal', due: dk(2), status: 'Doing' },
  { id: 'tt-3', projectId: 'p-askari', title: 'Mark tile setting-out lines in the lounge', assignee: 'u-asif', due: dk(8), status: 'To do' },
  { id: 'tt-4', projectId: 'p-bahria', title: 'Get two extra steel fixers on site', assignee: 'u-asif', due: dk(0), status: 'Doing' },
  { id: 'tt-5', projectId: 'p-bahria', title: 'Cube test results for ground floor slab', assignee: 'u-asif', due: dk(-1), status: 'To do' },
  { id: 'tt-6', projectId: 'p-f11', title: 'Confirm quartz templating date', assignee: 'u-kamran', due: dk(3), status: 'To do' },
  { id: 'tt-7', projectId: 'p-meridian', title: 'Ask ClearView for partial delivery', assignee: 'u-mehwish', due: dk(1), status: 'Doing' },
  { id: 'tt-8', projectId: 'p-meridian', title: 'Re-sequence flooring around the meeting rooms', assignee: 'u-kamran', due: dk(2), status: 'To do' },
  { id: 'tt-9', projectId: 'p-askari', title: 'Weekly safety walk', assignee: 'u-asif', due: dk(-2), status: 'Done' },
]

export function makeActivity() {
  return [
    { at: at(0, 18, 20), who: 'Asif Mehmood', text: 'Submitted the daily log for Malik Residence', ref: { type: 'project', id: 'p-askari' } },
    { at: at(0, 16, 5), who: 'Asif Mehmood', text: 'Uploaded a photo to Tariq House: first floor walls complete', ref: { type: 'project', id: 'p-bahria' } },
    { at: at(-1, 19, 5), who: 'Dr. Saima Qureshi', text: 'Chose Grey concrete-look quartz for the kitchen countertop', ref: { type: 'project', id: 'p-f11' } },
    { at: at(-1, 16, 0), who: 'Kamran Ali', text: 'Sent change order CO-2405-02 Under-cabinet LED lighting to the client', ref: { type: 'project', id: 'p-f11' } },
    { at: at(-3, 17, 0), who: 'Bilal Rashid', text: 'Sent change order CO-2401-02 Extra window in the guest bedroom to the client', ref: { type: 'project', id: 'p-askari' } },
    { at: at(-5, 17, 0), who: 'Bilal Rashid', text: 'Published the weekly update for Malik Residence', ref: { type: 'project', id: 'p-askari' } },
    { at: at(-8, 11, 0), who: 'Kamran Ali', text: 'Raised issue ISS-021 Glass partition delivery late', ref: { type: 'project', id: 'p-meridian' } },
  ]
}

export const settings = {
  companyName: 'Qila Construction (Pvt) Ltd', address: 'Office 4, 2nd floor, 88 MM Alam Road, Gulberg III, Lahore', phone: '+92 42 3578 2200', email: 'projects@qila.example.com', hours: 'Mon to Sat, 9:00 to 18:00',
  budgetWarnPct: 10, autoShareLogs: false, signature: 'Regards,\nQila Construction project team',
}
