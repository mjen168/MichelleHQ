
const seedMorning = {
  scriptureRef:"Isaiah 40:31",
  scriptureText:"Those who hope in the Lord will renew their strength.",
  reflectionText:"You do not have to carry the whole week today. Choose the next faithful step, then let that be enough.",
  quoteText:"“Great things are done by a series of small things brought together.”",
  factText:"A group of flamingos is called a flamboyance.",
  truthText:"Today is not asking you to finish everything. It is asking you to faithfully do the next thing.",
  prayerText:"Lord, help me notice what matters, protect my energy, and meet the people in front of me with patience and grace."
};

const categoryIcons = {
  "Work":"💼","Home":"🏠","Girl Scouts":"🌿","Homeschool":"🍎","Family":"❤️","Faith":"✝️","Adventure":"🧭","Personal":"🌱"
};

const seed = {
  currentDate:"",
  morning:{...seedMorning},
  archive:[],
  bigThree:[
    {text:"Choose the one thing that matters most",done:false,taskId:null},
    {text:"Protect some energy for later",done:false,taskId:null},
    {text:"Make space for something joyful",done:false,taskId:null}
  ],
  tasks:[
    {id:crypto.randomUUID(),title:"Place Amazon order",category:"Home",project:"Girl Scouts",due:"",notes:"",done:false},
    {id:crypto.randomUUID(),title:"Place GS order",category:"Girl Scouts",project:"Girl Scouts",due:"",notes:"",done:false},
    {id:crypto.randomUUID(),title:"Put badges on girls’ uniforms",category:"Girl Scouts",project:"Girl Scouts",due:"",notes:"After Amazon and GS orders arrive",done:false}
  ],
  projects:[
    {id:crypto.randomUUID(),name:"Girl Scouts",category:"Girl Scouts",note:"Meetings, retreat, Growth Garden, and troop systems"},
    {id:crypto.randomUUID(),name:"Homeschool",category:"Homeschool",note:"School structure, binders, and family rhythm"},
    {id:crypto.randomUUID(),name:"Work Systems",category:"Work",note:"Scorecards, reporting, and better processes"},
    {id:crypto.randomUUID(),name:"Michelle HQ",category:"Personal",note:"Build a calm operating system for everyday life"},
    {id:crypto.randomUUID(),name:"Trips & Adventures",category:"Adventure",note:"Travel, hikes, parks, and family memories"}
  ],
  ideas:[
    {id:crypto.randomUUID(),text:"Explore the idea of helping underserved kids through education"},
    {id:crypto.randomUUID(),text:"Family history interviews"},
    {id:crypto.randomUUID(),text:"National parks goals"}
  ],
  evening:{}
};

let state = JSON.parse(localStorage.getItem("michelleHQv2") || "null") || seed;
const $ = s=>document.querySelector(s);
const $$ = s=>[...document.querySelectorAll(s)];
const todayKey = ()=>new Date().toISOString().slice(0,10);
const save = ()=>localStorage.setItem("michelleHQv2",JSON.stringify(state));
const esc = (s="")=>s.replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));

function ensureDailyPage(){
  const key=todayKey();
  if(state.currentDate && state.currentDate!==key){
    state.archive.unshift({
      date:state.currentDate,
      morning:{...state.morning},
      bigThree:JSON.parse(JSON.stringify(state.bigThree)),
      evening:state.evening[state.currentDate]||""
    });
    state.bigThree=state.bigThree.map(x=>({text:x.text,done:false,taskId:x.taskId||null}));
    state.morning={...seedMorning};
  }
  state.currentDate=key;
  save();
}

function setDate(){
  const now=new Date();
  $("#dateText").textContent=now.toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"});
  $("#dayLabel").textContent=now.toLocaleDateString(undefined,{weekday:"long"}).toUpperCase();
  const h=now.getHours();
  $("#greeting").textContent=`${h<12?"Good morning":h<18?"Good afternoon":"Good evening"}, Michelle`;
}

function renderMorning(){
  Object.entries(state.morning).forEach(([k,v])=>{const el=document.getElementById(k);if(el)el.textContent=v});
}

function renderBigThree(){
  const box=$("#bigThreeList");box.innerHTML="";
  state.bigThree.forEach((item,i)=>{
    const el=document.createElement("div");
    el.className=`big-three-item ${item.done?"done":""}`;
    el.innerHTML=`<input type="checkbox" ${item.done?"checked":""}><div class="editable" contenteditable="true">${esc(item.text)}</div>`;
    el.querySelector("input").onchange=e=>{item.done=e.target.checked;syncTaskFromBigThree(item);save();renderBigThree();renderTasks()};
    el.querySelector(".editable").onblur=e=>{item.text=e.target.textContent.trim();save()};
    box.appendChild(el);
  });
}
function syncTaskFromBigThree(item){
  if(item.taskId){
    const task=state.tasks.find(t=>t.id===item.taskId);
    if(task)task.done=item.done;
  }
}

function categories(){
  return [...new Set(["Work","Home","Girl Scouts","Homeschool","Family","Faith","Adventure","Personal",...state.tasks.map(t=>t.category)])];
}

function renderFilter(){
  const select=$("#taskFilter"),current=select.value||"all";
  select.innerHTML='<option value="all">All categories</option>'+categories().map(c=>`<option>${esc(c)}</option>`).join("");
  select.value=[...select.options].some(o=>o.value===current)?current:"all";
}

function renderTasks(){
  renderFilter();
  const query=$("#taskSearch").value.toLowerCase().trim();
  const filter=$("#taskFilter").value;
  const showCompleted=$("#showCompleted").checked;
  const grouped={};
  state.tasks.filter(t=>{
    if(!showCompleted && t.done)return false;
    if(filter!=="all"&&t.category!==filter)return false;
    const hay=`${t.title} ${t.category} ${t.project||""} ${t.notes||""}`.toLowerCase();
    return !query||hay.includes(query);
  }).forEach(t=>(grouped[t.category]??=[]).push(t));

  $("#waitingCount").textContent=state.tasks.filter(t=>!t.done).length;
  const box=$("#taskGroups");box.innerHTML="";
  Object.keys(grouped).sort().forEach(cat=>{
    const group=document.createElement("section");group.className="task-group";
    group.innerHTML=`<h3>${categoryIcons[cat]||"📌"} ${esc(cat)} <small>(${grouped[cat].length})</small></h3><div class="task-list"></div>`;
    const list=group.querySelector(".task-list");
    grouped[cat].forEach(task=>{
      const el=document.createElement("div");el.className=`task-item ${task.done?"done":""}`;
      const meta=[task.due?`Due ${task.due}`:"",task.notes||""].filter(Boolean).join(" • ");
      el.innerHTML=`<input type="checkbox" ${task.done?"checked":""}><div class="task-main"><strong>${esc(task.title)}</strong>${meta?`<small>${esc(meta)}</small>`:""}${task.project?`<span class="tag">${esc(task.project)}</span>`:""}</div><button class="delete-btn">✕</button>`;
      el.querySelector("input").onchange=e=>{task.done=e.target.checked;syncBigThreeFromTask(task);save();renderTasks();renderBigThree();renderProjects()};
      el.querySelector(".task-main").onclick=()=>openTaskEditor(task);
      el.querySelector(".delete-btn").onclick=e=>{e.stopPropagation();state.tasks=state.tasks.filter(t=>t.id!==task.id);state.bigThree.forEach(b=>{if(b.taskId===task.id)b.taskId=null});save();renderTasks();renderBigThree();renderProjects()};
      list.appendChild(el);
    });
    box.appendChild(group);
  });
  if(!box.children.length)box.innerHTML='<p class="empty-state">Nothing is waiting in this view.</p>';
}
function syncBigThreeFromTask(task){
  state.bigThree.forEach(b=>{if(b.taskId===task.id)b.done=task.done});
}

function renderProjects(){
  const box=$("#projectList");box.innerHTML="";
  state.projects.forEach(p=>{
    const tasks=state.tasks.filter(t=>t.project===p.name);
    const done=tasks.filter(t=>t.done).length;
    const pct=tasks.length?Math.round(done/tasks.length*100):0;
    const el=document.createElement("div");el.className="project-card";
    el.innerHTML=`<strong>${categoryIcons[p.category]||"🗂"} ${esc(p.name)}</strong><small>${esc(p.note||"")}</small><div class="progress"><span style="width:${pct}%"></span></div><small>${done}/${tasks.length} tasks complete</small>`;
    el.onclick=()=>openProjectEditor(p);
    box.appendChild(el);
  });
}

function renderIdeas(){
  const box=$("#ideaList");box.innerHTML="";
  state.ideas.forEach(idea=>{
    const el=document.createElement("div");el.className="idea-item";
    el.innerHTML=`<div class="idea-copy">${esc(idea.text)}</div><button class="text-button promote">Make project</button><button class="delete-btn">✕</button>`;
    el.querySelector(".promote").onclick=()=>promoteIdea(idea);
    el.querySelector(".delete-btn").onclick=()=>{state.ideas=state.ideas.filter(i=>i.id!==idea.id);save();renderIdeas()};
    box.appendChild(el);
  });
  if(!state.ideas.length)box.innerHTML='<p class="empty-state">Your parking lot is empty.</p>';
}

function promoteIdea(idea){
  state.projects.push({id:crypto.randomUUID(),name:idea.text,category:"Personal",note:"Promoted from the Parking Lot"});
  state.ideas=state.ideas.filter(i=>i.id!==idea.id);
  save();renderIdeas();renderProjects();
}

function openDialog(title,fields,onSave){
  $("#dialogTitle").textContent=title;
  $("#dialogFields").innerHTML=fields;
  $("#formDialog").showModal();
  $("#dialogForm").onsubmit=e=>{e.preventDefault();onSave();$("#formDialog").close()};
}

$("#editMorningBtn").onclick=()=>{
  const m=state.morning;
  openDialog("Morning with Arden",`
    <label>Scripture reference</label><input id="mRef" value="${esc(m.scriptureRef)}">
    <label>Scripture text</label><textarea id="mScripture">${esc(m.scriptureText)}</textarea>
    <label>Reflection</label><textarea id="mReflection">${esc(m.reflectionText)}</textarea>
    <label>Quote</label><textarea id="mQuote">${esc(m.quoteText)}</textarea>
    <label>Fun fact</label><textarea id="mFact">${esc(m.factText)}</textarea>
    <label>One truth to carry</label><textarea id="mTruth">${esc(m.truthText)}</textarea>
    <label>Prayer</label><textarea id="mPrayer">${esc(m.prayerText)}</textarea>`,
    ()=>{
      state.morning={
        scriptureRef:$("#mRef").value,scriptureText:$("#mScripture").value,reflectionText:$("#mReflection").value,
        quoteText:$("#mQuote").value,factText:$("#mFact").value,truthText:$("#mTruth").value,prayerText:$("#mPrayer").value
      };save();renderMorning();
    });
};

function taskFields(task={}){
  return `
    <label>Task</label><input id="tTitle" value="${esc(task.title||"")}">
    <label>Category</label><select id="tCategory">${categories().map(c=>`<option ${c===task.category?"selected":""}>${esc(c)}</option>`).join("")}</select>
    <label>Project</label><select id="tProject"><option value="">No project</option>${state.projects.map(p=>`<option ${p.name===task.project?"selected":""}>${esc(p.name)}</option>`).join("")}</select>
    <label>Due date or timing</label><input id="tDue" value="${esc(task.due||"")}" placeholder="Friday, before retreat, Aug 15...">
    <label>Notes</label><textarea id="tNotes">${esc(task.notes||"")}</textarea>`;
}
$("#addTaskBtn").onclick=()=>openDialog("Add a task",taskFields({category:"Home"}),()=>{
  const title=$("#tTitle").value.trim();if(!title)return;
  state.tasks.push({id:crypto.randomUUID(),title,category:$("#tCategory").value,project:$("#tProject").value,due:$("#tDue").value,notes:$("#tNotes").value,done:false});
  save();renderTasks();renderProjects();
});
function openTaskEditor(task){
  openDialog("Edit task",taskFields(task),()=>{
    task.title=$("#tTitle").value.trim();task.category=$("#tCategory").value;task.project=$("#tProject").value;
    task.due=$("#tDue").value;task.notes=$("#tNotes").value;save();renderTasks();renderProjects();renderBigThree();
  });
}

$("#chooseFromTasksBtn").onclick=()=>{
  const open=state.tasks.filter(t=>!t.done);
  openDialog("Choose today’s Big Three",`
    <p class="support-copy">Select up to three open tasks. They remain in your master list and are simply highlighted here.</p>
    ${open.map(t=>`<label class="checkbox-label"><input type="checkbox" class="pick-task" value="${t.id}" ${state.bigThree.some(b=>b.taskId===t.id)?"checked":""}> ${esc(t.title)} <small>(${esc(t.category)})</small></label>`).join("")||'<p>No open tasks yet.</p>'}`,
    ()=>{
      const ids=$$(".pick-task:checked").slice(0,3).map(x=>x.value);
      state.bigThree=ids.map(id=>{const t=state.tasks.find(x=>x.id===id);return {text:t.title,done:t.done,taskId:t.id}});
      while(state.bigThree.length<3)state.bigThree.push({text:"",done:false,taskId:null});
      save();renderBigThree();
    });
};

$("#resetBigThreeBtn").onclick=()=>{state.bigThree.forEach(x=>x.done=false);save();renderBigThree()};

$("#addProjectBtn").onclick=()=>openDialog("Add a project",`
  <label>Project name</label><input id="pName">
  <label>Category</label><select id="pCategory">${categories().map(c=>`<option>${esc(c)}</option>`).join("")}</select>
  <label>What belongs here?</label><textarea id="pNote"></textarea>`,
  ()=>{
    const name=$("#pName").value.trim();if(!name)return;
    state.projects.push({id:crypto.randomUUID(),name,category:$("#pCategory").value,note:$("#pNote").value});
    save();renderProjects();
  });
function openProjectEditor(p){
  openDialog("Edit project",`
    <label>Project name</label><input id="pName" value="${esc(p.name)}">
    <label>Category</label><select id="pCategory">${categories().map(c=>`<option ${c===p.category?"selected":""}>${esc(c)}</option>`).join("")}</select>
    <label>What belongs here?</label><textarea id="pNote">${esc(p.note||"")}</textarea>`,
    ()=>{
      const old=p.name;p.name=$("#pName").value.trim();p.category=$("#pCategory").value;p.note=$("#pNote").value;
      state.tasks.forEach(t=>{if(t.project===old)t.project=p.name});
      save();renderProjects();renderTasks();
    });
}

$("#addIdeaBtn").onclick=()=>openDialog("Add to Parking Lot",`
  <label>Idea</label><textarea id="iText" placeholder="Something worth keeping, but not acting on yet..."></textarea>`,
  ()=>{const text=$("#iText").value.trim();if(text)state.ideas.push({id:crypto.randomUUID(),text});save();renderIdeas()});

$("#taskSearch").oninput=renderTasks;
$("#taskFilter").onchange=renderTasks;
$("#showCompleted").onchange=renderTasks;

$("#saveEveningBtn").onclick=()=>{
  state.evening[todayKey()]=$("#eveningText").value;save();$("#eveningStatus").textContent="Saved just now";
};

$("#archiveBtn").onclick=()=>{renderArchive();$("#archiveDialog").showModal()};
$("#closeArchiveBtn").onclick=()=>$("#archiveDialog").close();
function renderArchive(){
  const box=$("#archiveList");box.innerHTML="";
  const entries=[{date:todayKey(),morning:state.morning,bigThree:state.bigThree,evening:state.evening[todayKey()]||""},...state.archive];
  entries.forEach(entry=>{
    const el=document.createElement("div");el.className="archive-entry";
    el.innerHTML=`<h3>${esc(entry.date)}</h3><p><strong>${esc(entry.morning.scriptureRef)}</strong> — ${esc(entry.morning.truthText||"")}</p>
      <p><strong>Big Three:</strong> ${entry.bigThree.map(x=>x.text).filter(Boolean).map(esc).join(" • ")||"None recorded"}</p>
      <p><strong>Evening:</strong> ${esc(entry.evening||"No reflection saved")}</p>`;
    box.appendChild(el);
  });
}

$("#settingsBtn").onclick=()=>openDialog("About Michelle HQ",`
  <p>This version stores your information locally on this device and works offline after installation.</p>
  <p><strong>Important:</strong> clearing browser/app data can erase locally saved information. Device-to-device syncing and backups are not included yet.</p>`,
  ()=>{}
);

ensureDailyPage();setDate();renderMorning();renderBigThree();renderTasks();renderProjects();renderIdeas();
$("#eveningText").value=state.evening[todayKey()]||"";

if("serviceWorker" in navigator){
  window.addEventListener("load",()=>navigator.serviceWorker.register("service-worker.js").catch(()=>{}));
}
