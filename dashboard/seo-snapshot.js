// Injeta no index.html, no build, um bloco estático com a última cotação
// (public/data/latest.json). Buscas como "cotação deral" mostravam o painel
// sem cliques: o Google via só o casco do React. O data-pipeline dispara o
// deploy a cada dado novo, então o bloco acompanha a cotação do dia.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const LATEST = fileURLToPath(new URL('./public/data/latest.json', import.meta.url))
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const dataBR = (iso) => iso.split('-').reverse().join('/')

export function renderSnapshot(latest) {
  const items = latest.records
    .map((r) => `<li style="white-space:nowrap">${esc(r.p)}: <strong>${brl.format(r.pm)}</strong>/${esc(r.u)}</li>`)
    .join('')
  return `<section id="cotacao-hoje" aria-labelledby="cotacao-hoje-h" style="max-width:80rem;margin:0 auto;padding:12px 16px 4px;color:#14110c;font:13px/1.5 'IBM Plex Sans',system-ui,sans-serif">
<h2 id="cotacao-hoje-h" style="font-size:15px;font-weight:600;margin:0 0 4px">Cotação DERAL/SEAB de ${dataBR(latest.date)} no Paraná: preço médio ao produtor</h2>
<ul style="list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:2px 18px">${items}</ul>
<p style="margin:4px 0 0;font-size:12px;opacity:.7">Fonte: SIMA/DERAL, Secretaria da Agricultura e do Abastecimento do Paraná. Atualizado a cada dia útil; série diária desde 2001 e previsão no painel abaixo.</p>
</section>`
}

export default function seoSnapshot() {
  return {
    name: 'seo-snapshot',
    transformIndexHtml(html) {
      const latest = JSON.parse(readFileSync(LATEST, 'utf8'))
      if (!latest?.date || !latest.records?.length) throw new Error('seo-snapshot: latest.json sem date/records')
      if (!html.includes('<div id="root"></div>')) throw new Error('seo-snapshot: <div id="root"></div> não encontrado')
      return html.replace('<div id="root"></div>', `${renderSnapshot(latest)}\n    <div id="root"></div>`)
    },
  }
}
