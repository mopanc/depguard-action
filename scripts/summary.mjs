// Writes the depguard results as Markdown for the GitHub job summary. No dependencies.
import { readFileSync } from 'node:fs'

const [kind, file] = process.argv.slice(2)
let r
try { r = JSON.parse(readFileSync(file, 'utf8')) } catch { console.log(`depguard ${kind}: no readable result`); process.exit(0) }
const esc = s => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ')
const out = []

if (kind === 'exposure') {
  const missing = r.incomplete ?? []
  if (!r.exposed && missing.length) {
    out.push('### depguard: INCOMPLETE', '', 'Part of the check could not be done, so this is not a clean result.')
  } else if (!r.exposed) {
    out.push(`### depguard: CLEAN`, '', `No known-malicious npm version in ${r.stats?.lockfiles ?? 0} lock file(s), ${r.stats?.packagesChecked ?? 0} package versions checked against ${Number(r.dbSize ?? 0).toLocaleString('en-US')} advisories.`)
  } else {
    out.push(`### depguard: EXPOSED`, '', '| Package | Version | Where | Advisory |', '|---|---|---|---|')
    for (const f of r.findings ?? []) {
      const where = (f.locations ?? []).map(l => l.path ?? l.kind).slice(0, 3).join(', ')
      out.push(`| ${esc(f.name)} | ${esc(f.version)} | ${esc(where)} | ${esc(f.incidents?.[0]?.description)} |`)
    }
    if (r.nextSteps?.length) out.push('', '**What to do**', '', ...r.nextSteps.map((s, i) => `${i + 1}. ${s}`))
  }
  if (missing.length) out.push('', '**Not checked**', '', ...missing.map(m => `- ${esc(m)}`), ...(r.unreadableLockfiles ?? []).slice(0, 10).map(p => `- \`${esc(p)}\``))
} else if (kind === 'check') {
  if (r.note) { console.log(`### depguard check\n\n${r.note}\n`); process.exit(0) }
  const mark = { ok: 'OK', fix: 'Fix', info: 'Info' }
  out.push(`### depguard check: ${r.summary?.fix ? `${r.summary.fix} to fix` : 'nothing to fix'}`, '', `Package manager: ${esc(r.packageManager)} (${esc(r.detectedFrom)})`, '', '| | Check | Found | Fix |', '|---|---|---|---|')
  for (const i of r.items ?? []) out.push(`| ${mark[i.status] ?? i.status} | ${esc(i.title)} | ${esc(i.fact)} | ${esc(i.fix)} |`)
}
console.log(out.join('\n') + '\n')
