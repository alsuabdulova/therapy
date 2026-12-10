const doseChapters={
  0:[11,12,13], 1:[11,12,13], 2:[11,12,13], 3:[8,9,10], 4:[8,9],
  7:[8,9,10], 18:[11,12,13], 26:[0,1,2,3,4,5,6,7], 27:[0,1,2,3,4,5,6,7]
}
const doseTopics=[
  ['ХСН',[0,1,2,3,4,5,6,7]],
  ['Антиагреганты при ОКС',[8,9,10]],
  ['Липидснижающая терапия',[11,12,13]]
]
let selectedDoseTopic='all'
let chapterDoseMode=false

function doseItems(indices){
  return indices.flatMap(i=>{
    const [name,context,start,target,frequency,note]=drugs[i]
    const loading=i>=8&&i<=10
    const statin=i===11||i===12
    const arni=i===4
    const doseUnit=arni?' мг суммарно за приём':' мг'
    const startLabel=loading?'Нагрузочная доза':statin?'Нижняя граница диапазона':i===13?'Стандартная доза':'Стартовая доза'
    const targetLabel=loading?'Поддерживающая доза за приём':statin?'Верхняя граница диапазона':'Целевая доза за приём'
    const schedule=startLabel.toLowerCase()+' '+start+doseUnit+
      (start===target?'':' → '+targetLabel.toLowerCase()+' '+target+doseUnit)+
      ' · '+frequency+' раз(а) в сутки'+(loading?' после нагрузки':'')
    const meaning=arni?'В этой карточке 50 и 200 мг — округлённое обозначение суммарной дозы. ': ''
    const explanation='<p><strong>'+name+'</strong> · '+schedule+'.</p><p>'+meaning+note+'</p>'
    const fields=[
      [startLabel+'?',start,2,start.includes('–')?['75–100','300–600','50–100']:[]],
      [targetLabel+'?',target,3,target.includes('–')?['5–10','25–50','50–100']:[]],
      ['',frequency,4,['1','2','3','4']]
    ]
    return fields.flatMap(([question,correct,column,options],field)=>{
      if(field===1&&start===target)return []
      const source=options.length?options:drugs.map(drug=>drug[column]).filter(value=>!value.includes('–'))
      const distractors=mix([...new Set(source)].filter(value=>value!==correct)).slice(0,3)
      const choices=mix([correct,...distractors])
      const mark=column===4?' раз(а) в сутки':doseUnit
      const frequencyPrompt=loading?'Сколько приёмов в сутки после нагрузки?':'Сколько приёмов в сутки?'
      return [{tag:'Дозировки',q:name+' · '+context+'. '+(field===2?frequencyPrompt:question),
        o:choices.map(value=>value+mark),a:choices.indexOf(correct),e:explanation}]
    })
  })
}

function startDosing(topic=selectedDoseTopic,scroll=false){
  selectedDoseTopic=topic
  const topics=expandedDoseTopics()
  const builtIn=topic==='all'?doseTopics.flatMap(row=>row[1]):(doseTopics[Number(topic)]?.[1]||[])
  const expanded=topic==='all'?additionalDoseItems():Number(topic)>=doseTopics.length
    ?additionalDoseItems(null,Number(topic)-doseTopics.length):[]
  test=[...doseItems(builtIn),...expanded]
  at=score=0
  const options=['Все препараты',...doseTopics.map(row=>row[0]),...topics].map((label,i)=>{
    const value=i===0?'all':String(i-1)
    return '<option value="'+value+'" '+(topic===value?'selected':'')+'>'+label+'</option>'
  }).join('')
  out.innerHTML='<h2>Тест по дозировкам</h2><p>Один вопрос — один параметр схемы. После проверки сверяй весь режим приёма.</p>'+
    '<label for=doseTopic>Тема</label><select id=doseTopic onchange="startDosing(this.value)">'+options+
    '</select><div id=mcbody>'+quiz()+'</div>'
  if(scroll)document.getElementById('mcbody').scrollIntoView({block:'start'})
}
function chapterDoseItems(index){
  return [...doseItems(doseChapters[index]||[]),...additionalDoseItems(index)]
}
function switchChapterTest(doses){
  chapterDoseMode=doses
  if(doses){test=chapterDoseItems(chapter);at=score=0}
  else build(chapter)
  document.getElementById('chapter-test-title').textContent=doses?'Тест по препаратам':'Общий тест по главе'
  document.getElementById('dose-switch').setAttribute('aria-pressed',String(doses))
  document.getElementById('general-switch').setAttribute('aria-pressed',String(!doses))
  showTest()
}
function restartTest(){
  if(mode===1){startDosing(selectedDoseTopic,true);return}
  if(chapterDoseMode){switchChapterTest(true);return}
  build(chapter)
  showTest()
}
