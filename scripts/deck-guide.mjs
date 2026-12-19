import fs from 'node:fs/promises'
import path from 'node:path'

export async function writeGuide({out,work,outline,revision,finalPath,pdfPath,C}) {
  const title = work ? '综合工作汇报' : '科研学术汇报'
  const total = outline.length
  const num = n => String(n).padStart(2,'0')
  const script = outline.map(({title,cue},i)=>`## ${num(i+1)}  ${title}\n\n${cue}`).join('\n\n')
  await fs.writeFile(path.join(out,'notes.md'),`# IDRL ${title}讲解提纲\n\n与 PPT 备注同步。示例情境和数值仅用于演示。\n\n${script}\n`)
  const figures = outline.map(({title},i)=>`<figure><img src="slide-${num(i+1)}.png" alt="${title}" loading="lazy"><figcaption>${num(i+1)} / ${total}　${title}</figcaption></figure>`)
  await fs.writeFile(path.join(out,'index.html'),`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>IDRL ${title}</title><style>body{margin:0;background:${C.pale};color:${C.navy};font:16px system-ui}main{max-width:1200px;margin:auto;padding:40px 20px}a{color:${C.blue}}figure{margin:28px 0}img{width:100%;height:auto}figcaption{padding:10px 0;color:${C.muted}}</style>
<main><h1>IDRL ${title}模板</h1><p>${total} 页 · ${revision} · 示例内容与合成数据均可替换</p>
<p><a href="${path.basename(finalPath)}">下载 PPTX</a>　<a href="${path.basename(pdfPath)}">PDF 预览</a>　<a href="notes.md">讲解提纲</a>　<a href="../../docs/design/presentations.md">演示规范</a></p>
${figures.join('\n')}
</main></html>\n`)
}
