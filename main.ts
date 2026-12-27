import { cpSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildDossier } from './vendor/makefun-game.ts'

const project = fileURLToPath(new URL('.', import.meta.url))
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output'
// Fail early if any of the four evidence views is missing.
import { statSync } from 'node:fs'
for (const view of ['0','1','2','3']) {
  const size = statSync(join(project,'screenshots',view+'.png')).size
  if (size === 0 || size > 262144) throw Error('Invalid capture size for view '+view)
}
mkdirSync(output, {recursive:true})
for (const part of ['game','screenshots']) {
  cpSync(join(project,part),join(output,part),{recursive:true})
}
const dossier = buildDossier(output,{
  text_max_bytes:163840,
  screenshots:{max:4,max_bytes:262144},
  game_max_files:993,
  game_max_bytes:48*1024*1024,
  game_path_max_bytes:1000
})
writeFileSync(join(output,'dossier.json'),dossier)
