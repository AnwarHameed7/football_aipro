import {exercises} from './workout.js';

const KEY='football-ai-pro-workout-practice-v1';
const LIMIT=20;

export function setupWorkoutPractice() {
  const save=document.getElementById('saveWorkoutFocus');
  const link=document.getElementById('openWorkoutFocus');
  const list=document.getElementById('practiceFocusList');
  const empty=document.getElementById('practiceFocusEmpty');
  const feedback=document.getElementById('workoutFocusStatus');
  const status=document.getElementById('practiceFocusStatus');
  let items=[],focus=null;
  try {
    const stored=JSON.parse(localStorage.getItem(KEY)||'[]');
    if(Array.isArray(stored))items=stored.filter(item=>item&&Object.hasOwn(exercises,item.mode)&&
      typeof item.text==='string'&&item.text.length>0&&item.text.length<=380&&typeof item.done==='boolean').slice(0,LIMIT);
  } catch {}

  function update(next,message,target) {
    try {localStorage.setItem(KEY,JSON.stringify(next));}
    catch {target.textContent='This browser could not save the practice list.';return false;}
    items=next;
    draw();
    target.textContent=message;
    return true;
  }

  function draw() {
    list.replaceChildren();
    empty.hidden=items.length>0;
    link.hidden=!items.length;
    items.forEach((item,index)=>{
      const row=document.createElement('li');
      row.className='practice-item';
      const label=document.createElement('label'),check=document.createElement('input');
      check.type='checkbox';
      check.checked=item.done;
      const description=document.createElement('span'),exercise=document.createElement('strong');
      exercise.textContent=exercises[item.mode].title;
      description.append(exercise,item.text);
      label.append(check,description);
      check.onchange=()=>{
        const saved=update(items.map(other=>other===item?{...item,done:check.checked}:other),
          check.checked?'Marked practiced.':'Returned to your practice list.',status);
        if(saved)list.children[index]?.querySelector('input').focus();
        else check.checked=item.done;
      };
      const remove=document.createElement('button');
      remove.type='button';
      remove.textContent='Remove';
      remove.setAttribute('aria-label',`Remove ${exercise.textContent} practice focus`);
      remove.onclick=()=>{
        if(update(items.filter(other=>other!==item),'Removed from your practice list.',status))
          list.children[Math.min(index,items.length-1)]?.querySelector('input').focus();
      };
      row.append(label,remove);
      list.append(row);
    });
  }

  save.onclick=()=>{
    if(!focus)return;
    if(items.some(item=>item.mode===focus.mode&&item.text===focus.text)) {
      feedback.textContent='This focus is already on your practice list.';
      return;
    }
    if(items.length>=LIMIT) {
      feedback.textContent='Your practice list is full. Remove a focus to add another.';
      return;
    }
    update([{...focus,done:false},...items],'Saved on this device.',feedback);
  };
  draw();
  return (mode,text)=>{
    focus=text?{mode,text}:null;
    save.hidden=!focus;
    feedback.textContent='';
  };
}
