// Vérifie, après la fabrication du site, que toutes les adresses de fichiers de dist/index.html
// commencent par le préfixe du dépôt (GitHub Pages sert le site sous /EngiSim-Lab/) et que ces fichiers existent.
import { existsSync, readFileSync } from 'node:fs'
import { error, log } from 'node:console'
import process from 'node:process'

const BASE = '/EngiSim-Lab/'
const INDEX = 'dist/index.html'

if (!existsSync(INDEX)) {
  error(`Contrôle impossible : ${INDEX} est introuvable. Lancez d'abord « npm run build ».`)
  process.exit(1)
}

const html = readFileSync(INDEX, 'utf8')
const references = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((match) => match[1] ?? '')
// Adresses internes : celles qui commencent par « / » mais pas par « // » (adresses externes sans protocole).
const internal = references.filter((reference) => reference.startsWith('/') && !reference.startsWith('//'))

const problems = []
for (const reference of internal) {
  if (!reference.startsWith(BASE)) {
    problems.push(`Adresse hors du préfixe ${BASE} : ${reference}`)
    continue
  }
  const file = `dist/${reference.slice(BASE.length).split(/[?#]/)[0]}`
  if (!existsSync(file)) problems.push(`Fichier référencé introuvable : ${file}`)
}
if (!internal.some((reference) => reference.endsWith('.js'))) {
  problems.push('Aucun script JavaScript référencé dans index.html.')
}

if (problems.length > 0) {
  for (const problem of problems) error(problem)
  process.exit(1)
}
log(`Contrôle du préfixe ${BASE} : ${internal.length} adresses internes vérifiées.`)
