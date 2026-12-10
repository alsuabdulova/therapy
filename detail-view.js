function detailCard(section) {
  return '<details class="reference-detail"><summary>' + section.title + '</summary><div class="reference-body">' + section.body + '</div></details>'
}

function detailForChapter(kind, chapterNumber) {
  const sections = detailData[kind].filter(section => section.ids.includes(chapterNumber))
  if (!sections.length) return ''
  const title = kind === 'therapy' ? 'Подробная тактика лечения' : 'Критерии, расчёт и интерпретация'
  return '<h4>' + title + '</h4>' + sections.map(detailCard).join('')
}

function detailMatches(kind, query) {
  const normalize = value => value.toLowerCase().replace(/[₀-₉]/g, digit => '₀₁₂₃₄₅₆₇₈₉'.indexOf(digit)).replace(/<[^>]*>/g, ' ').replace(/[^а-яёa-z0-9]/g, '')
  const needle = normalize(query.trim())
  return detailData[kind].filter(section => normalize(section.title + section.body).includes(needle))
}

// Prefer the detailed reference when it covers the same named instrument.
const equivalentScale = [
  [/^CCS/, '2.1'], [/^NYHA/, '4.1'], [/^Killip/, '2.4'], [/^GRACE/, '2.3'],
  [/^CHA₂DS₂-VASc/, '3.1'], [/^HAS-BLED/, '3.3'], [/^SCORE2/, '1.1'],
  [/^ХСН ·/, '4.2'], [/^Острая СН/, '4.6'],
]
function distinctScalePanels(panels, detailed) {
  return panels.filter(panel=>{
    const match=equivalentScale.find(([name])=>name.test(panel.title))
    return !match || !detailed.some(section=>section.id===match[1])
  })
}
function uniqueBlocks(markup){
  const seen=new Set()
  return markup.replace(/<table\b[^>]*>[\s\S]*?<\/table>|<p\b[^>]*>[\s\S]*?<\/p>/gi,block=>{
    const key=plainAnswer(block).toLowerCase()
    if(!key || (!/^<table/i.test(block)&&key.length<55))return block
    const signature=(/^<table/i.test(block)?'table:':'paragraph:')+key
    if(seen.has(signature))return ''
    seen.add(signature)
    return block
  }).replace(/<div class="scroll">\s*<\/div>/g,'')
}
