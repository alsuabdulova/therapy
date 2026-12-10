const referenceNote = 'Материал для подготовки к экзамену. Российские КР и международные версии обозначены в источниках. Дозы зависят от клинической ситуации, лекарственной формы и функции органов. Полный аудит актуальности редакций и зарегистрированных инструкций не проводился.'

function detailSources(kind) {
  return '<details class="reference-detail"><summary>Источники и ограничения</summary>' + detailData.sources[kind] + '</details>'
}

function detailCard(section) {
  return '<details class="reference-detail"><summary>' + section.title + '</summary><div class="reference-body">' + section.body + '</div></details>'
}

function detailForChapter(kind, chapterNumber) {
  const sections = detailData[kind].filter(section => section.ids.includes(chapterNumber))
  if (!sections.length) return ''
  const title = kind === 'therapy' ? 'Подробная тактика лечения' : 'Критерии, расчёт и интерпретация'
  return '<h4>' + title + '</h4>' + sections.map(detailCard).join('') + detailSources(kind)
}

function detailMatches(kind, query) {
  const normalize = value => value.toLowerCase().replace(/[₀-₉]/g, digit => '₀₁₂₃₄₅₆₇₈₉'.indexOf(digit)).replace(/<[^>]*>/g, ' ').replace(/[^а-яёa-z0-9]/g, '')
  const needle = normalize(query.trim())
  return detailData[kind].filter(section => normalize(section.title + section.body).includes(needle))
}
