/**
 * Host half of the TIA Portal HMI design bundle.
 *
 * Reads the bundled `hmi-design` skill from skills/hmi-design/SKILL.md and
 * registers it on the skill registry when the plugin is applied.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const SKILL_DIR = fileURLToPath(new URL('./skills/hmi-design/', import.meta.url))
const SKILL_FILE = fileURLToPath(new URL('./skills/hmi-design/SKILL.md', import.meta.url))

/** Cordis plugin name. */
export const name = 'tia-portal-hmi'

/** Service required to register the skill. */
export const inject = ['skills']

const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/

function parseSkill(text) {
  const match = FRONT_MATTER.exec(text)
  if (!match) throw new Error('tia-portal-hmi: skills/hmi-design/SKILL.md has no YAML front matter')
  const metadata = {}
  for (const line of match[1].split(/\r?\n/)) {
    const field = /^([A-Za-z][A-Za-z0-9_-]*):\s*(.*)$/.exec(line)
    if (!field) continue
    const raw = field[2].trim()
    if (raw.startsWith('"')) metadata[field[1]] = JSON.parse(raw)
    else metadata[field[1]] = raw
  }
  if (typeof metadata.name !== 'string' || typeof metadata.description !== 'string') {
    throw new Error('tia-portal-hmi: SKILL.md front matter requires name and description')
  }
  return { metadata, content: text.slice(match[0].length).trim() }
}

/** Register the bundled `hmi-design` skill on `ctx.skills`. */
export function apply(ctx) {
  const { metadata, content } = parseSkill(readFileSync(SKILL_FILE, 'utf8'))
  ctx.skills.register({
    name: metadata.name,
    description: metadata.description,
    ...(typeof metadata.whenToUse === 'string' ? { whenToUse: metadata.whenToUse } : {}),
    content,
    source: 'bundled',
    path: SKILL_FILE.replaceAll('\\', '/'),
    resourceBase: { kind: 'directory', path: SKILL_DIR.replaceAll('\\', '/') },
    invocation: { modelInvocable: true, userInvocable: true },
  })
}
