function plainAnswer(value) {
  return value.replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim()
}
function recallItem(question, explanation, key) {
  return {tag:'На запоминание',q:question,e:explanation,key}
}
function recallItems(index) {
  const seen = new Set()
  const items = []
  for (const [question, answer] of recall[index]) {
    const signature = plainAnswer(question).toLowerCase()
    if (seen.has(signature)) continue
    seen.add(signature)
    const item = recallItem(question, answer, index + ':' + items.length)
    // Compare options only when the questions have the same answer category,
    // for example ECG leads for different infarct locations.
    const category = question.match(/ — ([^?]+)\?$/)?.[1]
    if (category) {
      const clean = html => html.replace(/<b>[^<]+<\/b>(?:<br\s*\/?>)?/gi,'').replace(/<\/p>\s*<p>/g,' · ').replace(/<\/?p>/g,'').trim()
      const correct = clean(answer)
      const alternatives = [...new Set(recall[index].filter(([q])=>q!==question && q.endsWith(' — '+category+'?')).map(([,a])=>clean(a)))]
        .filter(a=>a && plainAnswer(a)!==plainAnswer(correct) && plainAnswer(a).length<=230 && !/<table/i.test(a))
      if (correct && alternatives.length>=2 && plainAnswer(correct).length<=230 && !/<table/i.test(correct)) {
        item.o = mix([correct,...mix(alternatives).slice(0,3)])
        item.a = item.o.indexOf(correct)
      }
    }
    items.push(item)
  }
  return items
}

function quiz(){
  const item=test[at]
  if(!item)return '<h3>Результат · '+score+' из '+test.length+'</h3><button onclick="restartTest()">Пройти ещё раз</button>'
  const input=item.o
    ? '<fieldset class=quiz-options><legend>Выбери ответ</legend>'+item.o.map((option,j)=>'<label><input type=radio name=pick value='+j+'><span>'+option+'</span></label>').join('')+'</fieldset>'
    : '<label for=recallAnswer>Твой ответ</label><textarea id=recallAnswer rows=4 placeholder="Напиши ответ своими словами"></textarea>'
  return '<small>'+item.tag+' · '+(at+1)+' / '+test.length+' · Верно '+score+'</small>'+
    '<progress max="'+test.length+'" value="'+at+'"></progress><h4>'+item.q+'</h4>'+input+
    '<div id=feedback aria-live=polite></div><div class=row><button class=go onclick="checkTest(this)">Проверить</button>'+
    '<button onclick="restartTest()">Начать заново</button></div>'
}
function showTest(){
  const panel=document.getElementById('mcbody')
  panel.innerHTML=quiz()
  panel.scrollIntoView({block:'start'})
}
function nextTest(correct){
  score+=Number(correct)
  at++
  showTest()
}
function checkTest(button){
  const panel=document.getElementById('mcbody')
  const result=document.getElementById('feedback')
  const item=test[at]
  if(item.o){
    const choice=panel.querySelector(':checked')
    if(!choice){result.textContent='Выбери один вариант.';return}
    const correct=Number(choice.value)===item.a
    panel.querySelectorAll('input').forEach((input,index)=>{
      input.disabled=true
      if(index===item.a||input.checked)input.closest('label').classList.add(index===item.a?'quiz-correct':'quiz-wrong')
    })
    result.innerHTML='<strong>'+(correct?'Верно':'Неверно')+'</strong><div class=quiz-explanation>'+item.e+'</div>'
    button.textContent=at===test.length-1?'Результат':'Следующий вопрос →'
    button.onclick=()=>nextTest(correct)
  }else{
    const input=document.getElementById('recallAnswer')
    if(!input.value.trim()){result.textContent='Напиши ответ перед проверкой.';input.focus();return}
    input.readOnly=true
    result.innerHTML='<strong>Ответ и объяснение</strong><div class=quiz-explanation>'+item.e+
      '</div><div class=row><button class=go onclick="nextTest(true)">Ответ совпал</button>'+
      '<button onclick="nextTest(false)">Нужно повторить</button></div>'
    button.hidden=true
  }
}
