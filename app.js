
const defaults = {
  morning: {
    scriptureRef: "Isaiah 40:31",
    scriptureText: "Those who hope in the Lord will renew their strength.",
    reflectionText: "You do not have to carry the whole week today. Choose the next faithful step, then let that be enough.",
    quoteText: "“Great things are done by a series of small things brought together.”",
    factText: "A group of flamingos is called a flamboyance."
  },
  agenda: [
    {time:"10:00", title:"Morning check-in", note:"Start gently"},
    {time:"", title:"Add today’s plans", note:"Tap + Add"}
  ],
  priorities: [
    {text:"Choose the one thing that matters most", done:false},
    {text:"Protect some energy for later", done:false},
    {text:"Make space for something joyful", done:false}
  ],
  notes: [],
  spaces: {}
};

const state = JSON.parse(localStorage.getItem("michelleHQ") || "null") || structuredClone(defaults);
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

function save(){ localStorage.setItem("michelleHQ", JSON.stringify(state)); }
function setText(id,val){ document.getElementById(id).textContent=val; }

function setDate(){
  const now = new Date();
  setText("dateText", now.toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"}));
  setText("dayLabel", now.toLocaleDateString(undefined,{weekday:"long"}).toUpperCase());
  const h=now.getHours();
  setText("greeting", `${h<12?"Good morning":h<18?"Good afternoon":"Good evening"}, Michelle`);
  const m=now.getMonth()+1;
  setText("seasonText", [12,1,2].includes(m)?"Winter":[3,4,5].includes(m)?"Spring":[6,7,8].includes(m)?"Summer":"Fall");
}

function renderMorning(){
  Object.entries(state.morning).forEach(([k,v])=>setText(k,v));
}

function renderAgenda(){
  const list=$("#agendaList"); list.innerHTML="";
  state.agenda.forEach((item,i)=>{
    const el=document.createElement("div");
    el.className="agenda-item";
    el.innerHTML=`<div class="agenda-time">${item.time||"Anytime"}</div><div class="item-main"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.note||"")}</small></div><button class="delete-btn" aria-label="Delete">✕</button>`;
    el.querySelector(".delete-btn").onclick=()=>{state.agenda.splice(i,1);save();renderAgenda()};
    list.appendChild(el);
  });
  $("#agendaEmpty").style.display=state.agenda.length?"none":"block";
}

function renderPriorities(){
  const list=$("#priorityList"); list.innerHTML="";
  state.priorities.forEach((item,i)=>{
    const el=document.createElement("div");
    el.className=`priority-item ${item.done?"done":""}`;
    el.innerHTML=`<input type="checkbox" ${item.done?"checked":""}><div class="item-main" contenteditable="true">${escapeHtml(item.text)}</div>`;
    el.querySelector("input").onchange=e=>{item.done=e.target.checked;save();renderPriorities()};
    el.querySelector(".item-main").onblur=e=>{item.text=e.target.textContent.trim();save()};
    list.appendChild(el);
  });
}

function renderNotes(){
  const box=$("#savedNotes"); box.innerHTML="";
  state.notes.slice(-8).reverse().forEach(n=>{
    const chip=document.createElement("span"); chip.className="note-chip"; chip.textContent=n; box.appendChild(chip);
  });
}

function escapeHtml(str=""){return str.replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}

function field(label,name,value,type="text"){
  return `<label for="${name}">${label}</label><${type==="textarea"?"textarea":"input"} id="${name}" name="${name}">${type==="textarea"?escapeHtml(value):""}</${type==="textarea"?"textarea":"input"}>`;
}

function openMorningEditor(){
  $("#dialogTitle").textContent="Morning with Arden";
  $("#dialogFields").innerHTML=
    `<label>Scripture reference</label><input id="eRef" value="${escapeHtml(state.morning.scriptureRef)}">
     <label>Scripture text</label><textarea id="eScripture">${escapeHtml(state.morning.scriptureText)}</textarea>
     <label>Reflection</label><textarea id="eReflection">${escapeHtml(state.morning.reflectionText)}</textarea>
     <label>Quote</label><textarea id="eQuote">${escapeHtml(state.morning.quoteText)}</textarea>
     <label>Fun fact</label><textarea id="eFact">${escapeHtml(state.morning.factText)}</textarea>`;
  $("#editDialog").showModal();
  $("#editForm").onsubmit=e=>{
    e.preventDefault();
    state.morning={
      scriptureRef:$("#eRef").value,
      scriptureText:$("#eScripture").value,
      reflectionText:$("#eReflection").value,
      quoteText:$("#eQuote").value,
      factText:$("#eFact").value
    };
    save();renderMorning();$("#editDialog").close();
  };
}

$('[data-edit="morning"]').onclick=openMorningEditor;

$("#addAgendaBtn").onclick=()=>{
  $("#dialogTitle").textContent="Add to agenda";
  $("#dialogFields").innerHTML=
    `<label>Time</label><input id="aTime" placeholder="10:00 AM">
     <label>Title</label><input id="aTitle" placeholder="What is happening?">
     <label>Note</label><input id="aNote" placeholder="Optional detail">`;
  $("#editDialog").showModal();
  $("#editForm").onsubmit=e=>{
    e.preventDefault();
    const title=$("#aTitle").value.trim();
    if(title) state.agenda.push({time:$("#aTime").value.trim(),title,note:$("#aNote").value.trim()});
    save();renderAgenda();$("#editDialog").close();
  }
};

$("#resetPrioritiesBtn").onclick=()=>{
  state.priorities.forEach(p=>p.done=false); save(); renderPriorities();
};

$("#saveCaptureBtn").onclick=()=>{
  const value=$("#captureText").value.trim();
  if(!value)return;
  state.notes.push(value); $("#captureText").value=""; save();renderNotes();
  $("#saveStatus").textContent="Saved just now";
};

const spaceDescriptions={
  "Notes":"A simple catch-all for brain dumps, lists, meeting notes, and anything you do not want to lose.",
  "Faith":"Scripture notes, prayer, questions, gratitude, and reflections.",
  "Girl Scouts":"Meeting ideas, supply reminders, volunteer notes, badge thoughts, and big dreams.",
  "Homeschool":"Plans, observations, resources, wins, and notes for each child.",
  "Work":"Projects, systems, questions, improvements, and portfolio-worthy wins.",
  "Adventure":"Trips, places to explore, packing thoughts, trail notes, and future adventures."
};

let activeSpace="";
$$(".quick-link").forEach(btn=>btn.onclick=()=>{
  activeSpace=btn.dataset.space;
  $("#spaceTitle").textContent=activeSpace;
  $("#spaceCopy").textContent=spaceDescriptions[activeSpace];
  $("#spaceText").value=state.spaces[activeSpace]||"";
  $("#spaceDialog").showModal();
});
$("#closeSpaceBtn").onclick=()=>$("#spaceDialog").close();
$("#saveSpaceBtn").onclick=()=>{
  state.spaces[activeSpace]=$("#spaceText").value;
  save();$("#spaceStatus").textContent="Saved just now";
};

$("#settingsBtn").onclick=()=>{
  $("#dialogTitle").textContent="About Michelle HQ";
  $("#dialogFields").innerHTML=`<p>This version saves everything locally on this tablet. It works offline after the first successful load when hosted as a PWA.</p><p><strong>Tip:</strong> use your browser menu and choose “Add to Home screen” or “Install app” once the site is hosted.</p>`;
  $("#editDialog").showModal();
  $("#editForm").onsubmit=e=>{e.preventDefault();$("#editDialog").close()};
};

setDate();renderMorning();renderAgenda();renderPriorities();renderNotes();

if("serviceWorker" in navigator){
  window.addEventListener("load",()=>navigator.serviceWorker.register("service-worker.js").catch(()=>{}));
}
