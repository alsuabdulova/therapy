const classificationIds = new Set(['1.2','2.1','2.4','3.4','4.1','4.2','4.6','6.1'])
const classificationTitles = /^(CCS|NYHA|Killip|АГ ·|ХСН ·|Острая СН|Аортальный стеноз|Тахикардия|Блокады)/
const isClassification = section => classificationTitles.test(section.title)
const chapterClassNotes = {
  3:'Категории сердечно-сосудистого риска — низкий, умеренный, высокий и очень высокий. Категория и установленная нозология описывают разные характеристики.',
  5:'Рабочий диагноз ОКС без стойкого подъёма ST после обследования уточняют как ИМ без подъёма ST, нестабильную стенокардию или другое состояние.',
  8:'Антиагреганты классифицируют по мишени. К основным группам относятся АСК, ингибиторы P2Y12 и ингибиторы GP IIb/IIIa.',
  15:'ГКМП описывают по морфологии и наличию обструкции выносящего тракта ЛЖ. Учитывают симптомы и функцию ЛЖ.',
  26:'Форма ФП — впервые диагностированная, пароксизмальная, персистирующая, длительно персистирующая или постоянная.',
  9:'Виды антикоагулянтов включают антагонисты витамина K, прямые пероральные средства и парентеральные препараты. В формулировке диагноза указывают заболевание, по поводу которого назначается антикоагуляция.',
}
function diagnosisComponents(index){
  const [, , , structure, example] = lesson(index)
  return '<ol>' + structure.split('→').map(part=>'<li>'+part.trim()+'</li>').join('') +
      '</ol><blockquote><b>Пример формулировки</b><p>'+example+'</p></blockquote>'
}
function classifications(){
  out.innerHTML='<h2>Классификации заболеваний и синдромов</h2><input aria-label="Поиск классификаций" placeholder="Найти заболевание или компонент диагноза" oninput="filterClassifications(this.value)"><div id=classList></div>'
  filterClassifications('')
}
const diseaseTopics = [
  ['Ишемическая болезнь сердца (ИБС)', [1, 4, 5]],
  ['Фибрилляция предсердий (ФП)', [26]],
  ['Сердечная недостаточность (СН)', [27, 29]],
  ['Артериальная гипертензия (АГ)', [10, 12, 13]],
  ['Атеросклероз', [19]],
  ['Кардиомиопатии', [14, 15, 16]],
  ['Миокардит', [17]],
  ['Перикардит', [18]],
  ['Клапанные пороки', [20, 21, 22]],
  ['Нарушения ритма и проводимости', [23, 24, 25]],
  ['Острый аортальный синдром', [7]],
  ['Острая ревматическая лихорадка', [30]],
  ['Инфекционный эндокардит', [31]],
]
function filterClassifications(query){
  const term=query.toLowerCase().trim()
  classList.innerHTML=diseaseTopics.map(([title, numbers])=>{
    const variants=numbers.map(number=>{
      const [,name,overview]=lesson(number-1)
      const classification=chapterClassNotes[number]||overview
      const stages = number === 27 ? book[number-1][1].find(([title]) => title === 'Стадии ХСН по клиническим рекомендациям РФ')[1] : ''
      const content='<h4>'+name+'</h4><p>'+classification+'</p>'+stages+
        '<h4>Из чего состоит диагноз</h4>'+diagnosisComponents(number-1)+
        '<button onclick="openTheory('+(number-1)+')">Открыть тему в теории</button>'
      return content
    }).join('')
    const panels=scales.filter(s=>isClassification(s)&&s.ids.some(n=>numbers.includes(n)))
    const detailed=detailData.scales.filter(s=>classificationIds.has(s.id)&&s.ids.some(n=>numbers.includes(n)))
    const content=variants+detailed.map(detailCard).join('')+distinctScalePanels(panels,detailed).map(s=>panel(s)).join('')
    return (title+content).toLowerCase().includes(term)?'<details><summary>'+title+'</summary>'+uniqueBlocks(content)+'</details>':''
  }).join('')||'Совпадений нет'
}
function openTheory(index){
  chapter=index
  localStorage.chapter=index
  start(5)
  scrollTo(0,0)
}
