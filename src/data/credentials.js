// EstateSphere Build sign-in accounts.
// One account per person in the sample data. Each person signs in with their own
// email and password and only sees what their role allows (builder, site supervisor or client).
// A readable copy of this list is in DEMO_CREDENTIALS.md at the project root.
// Note: these are sample accounts for a front-end demo. In production, passwords must be
// checked on a server and stored hashed, never shipped in the browser bundle.

export const ACCOUNTS = [
  { role: 'builder', id: 'u-bilal', name: 'Bilal Rashid', label: 'Project manager and director', email: 'bilal@estatesphere.demo', password: 'Bilal@4821' },
  { role: 'builder', id: 'u-mehwish', name: 'Mehwish Anwar', label: 'Project manager', email: 'mehwish@estatesphere.demo', password: 'Mehwish@7364' },
  { role: 'site', id: 'u-asif', name: 'Asif Mehmood', label: 'Site supervisor: Malik Residence, Tariq House', email: 'asif@estatesphere.demo', password: 'Asif@2957' },
  { role: 'site', id: 'u-kamran', name: 'Kamran Ali', label: 'Site supervisor: Qureshi remodel, Meridian fit-out', email: 'kamran.site@estatesphere.demo', password: 'Kamran@6102' },
  { role: 'client', id: 'c-malik', name: 'Omar and Ayesha Malik', label: 'Client: Malik Residence, DHA Phase 7', email: 'omar.malik@example.com', password: 'Omar@3846' },
  { role: 'client', id: 'c-saima', name: 'Dr. Saima Qureshi', label: 'Client: kitchen and bath remodel, F-11/2', email: 'saima.qureshi@example.com', password: 'Saima@5179' },
  { role: 'client', id: 'c-hamza', name: 'Hamza Tariq', label: 'Client: Tariq House, Bahria Town', email: 'hamza.tariq@example.com', password: 'Hamza@8430' },
  { role: 'client', id: 'c-meridian', name: 'Rehan Siddiqui (Meridian Logistics)', label: 'Client: office fit-out, Karachi', email: 'rehan@meridian.example.com', password: 'Rehan@1695' },
  { role: 'client', id: 'c-nida', name: 'Nida Farooq', label: 'Client: apartment renovation (estimate stage)', email: 'nida.farooq@example.com', password: 'Nida@9218' },
]

/** Returns the account for this email and password, or null. Email is not case sensitive. */
export function findAccount(email, password) {
  const m = String(email || '').trim().toLowerCase()
  return ACCOUNTS.find((a) => a.email.toLowerCase() === m && a.password === password) || null
}
