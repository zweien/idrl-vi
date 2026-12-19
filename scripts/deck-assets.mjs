import { copyFileSync, readFileSync, readdirSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { resolve, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { isDeepStrictEqual } from 'node:util'
import runtime from './asset-runtime.cjs'

const assets = 'skills/idrl-deck-craft/assets'
const mirrors = ['assets/brand/tokens.json','output/brand/lockup-idrl.png','output/brand/lockup-idrl-reverse.png']
const text = file => readFileSync(file,'utf8').replaceAll('\r\n','\n')
const json = file => JSON.parse(text(file))

export function verifyBrand(root) {
  for(const src of mirrors) {
    const dest = join(root,assets,src.split('/').at(-1))
    const same = src.endsWith('.json') ? isDeepStrictEqual(json(join(root,src)),json(dest))
      : readFileSync(join(root,src)).equals(readFileSync(dest))
    if(!same) throw new Error('Outdated skill asset: '+src+' (run npm run deck:sync)')
  }
}

export function verifyDeckAssets(root,plan) {
  verifyBrand(root)
  for (const key of ['deckSkill','diagramLibrary','presentationGuide','iconPicker','iconCatalog']) {
    if(!existsSync(resolve(root,plan[key]))) throw new Error('Missing '+key)
  }
  for(const key of ['presentation','workPresentation']) {
    const file = join(root,plan[key])
    const receipt = json(join(root,plan[key+'Validation']))
    const dir = dirname(file)
    if(join(dir,receipt.file)!==file || join(dir,receipt.pdf)!==join(root,plan[key+'Preview'])) {
      throw new Error('Inconsistent presentation paths: '+key)
    }
    if(createHash('sha256').update(readFileSync(file)).digest('hex')!==receipt.sha256)
      throw new Error('Presentation checksum mismatch: '+key)
    const gallery = text(join(dir,'index.html'))
    const required = [receipt.file,receipt.pdf,'notes.md',...Array.from({length:receipt.slides},(_,i)=>
      'slide-'+String(i+1).padStart(2,'0')+'.png')]
    for (const name of required) {
      if (!existsSync(join(dir,name)) || !gallery.includes('"'+name+'"')) throw new Error('Missing gallery asset: '+name)
    }
  }
  const catalog = json(join(root,plan.iconCatalog))
  const picker = text(join(root,plan.iconPicker))
  const embedded = JSON.parse(picker.match(/^const DATA = (.*);$/m)?.[1] || 'null')
  const files = ['icons','logos'].flatMap(dir=>readdirSync(join(root,assets,dir))
    .filter(file=>file.endsWith('.svg')).map(file=>dir+'/'+file))
  if(catalog.count!==catalog.items.length || new Set(catalog.items.map(i=>i.id)).size!==catalog.count ||
     !isDeepStrictEqual(files.sort(),catalog.items.map(i=>i.file).sort())) throw new Error('Inconsistent SVG catalog')
  const items = catalog.items.map(item=>{
    if(!item.license || !item.source || !catalog.categories.some(c=>c.id===item.category))
      throw new Error('Missing icon attribution or category: '+item.id)
    return {...item, svg:text(join(root,assets,item.file))}
  })
  if(!isDeepStrictEqual(embedded,{categories:catalog.categories,items})) throw new Error('Rebuild the offline icon picker')
  const {brand,light} = json(join(root,plan.tokens))
  for(const color of [brand.navy,brand.blue,brand.cyan,light.success,light.destructive,light.surface]) {
    if(!picker.includes('data-color="'+color+'"')) throw new Error('Stale picker swatch: '+color)
  }
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const {root} = runtime
  if(process.argv[2]==='sync') {
    for (const src of mirrors) copyFileSync(join(root,src),join(root,assets,src.split('/').at(-1)))
    verifyBrand(root)
    console.log('Synced VI tokens and both IDRL lockups to the portable skill.')
  } else if(process.argv[2]==='pack') {
    execFileSync(runtime.pythonExecutable(),[join(root,'scripts/pack-decks.py')],{stdio:'inherit',windowsHide:true})
  } else throw new Error('Expected sync or pack')
}
