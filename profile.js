// Local profile system: each profile has its own isolated workspace in localStorage.
const PROFILE_COLORS=['#6558e8','#19a979','#e69a43','#e25d69','#3b82f6','#d946a8'];
const PROFILE_EMOJIS=['🙂','😎','🧑‍💻','📚','🚀','🌱','🎯','🦊'];
let editingProfile=null,pickEmoji=PROFILE_EMOJIS[0],pickColor=PROFILE_COLORS[0];
const $p=id=>document.getElementById(id);
const activeProfile=()=>profiles.list.find(p=>p.id===profiles.active);
function saveProfiles(){localStorage.setItem(PROFILES_KEY,JSON.stringify(profiles))}

function renderProfile(){
  const p=activeProfile(),card=document.querySelector('.profile');
  card.setAttribute('role','button');card.tabIndex=0;card.title='Switch or manage profiles';
  card.innerHTML=`<div class="avatar" style="background:${esc(p.color)}">${esc(p.emoji)}</div><div><strong>${esc(p.name)}</strong><small>Local profile</small></div><span class="more">⇄</span>`;
}
function renderProfileDialog(){
  $p('profile-list').innerHTML=profiles.list.map(p=>`<div class="profile-row ${p.id===profiles.active?'active':''}"><div class="avatar" style="background:${esc(p.color)}">${esc(p.emoji)}</div><div class="grow"><strong>${esc(p.name)}</strong><small>${p.id===profiles.active?'Active now':'Separate workspace'}</small></div>${p.id===profiles.active?'':`<button type="button" class="secondary-btn" data-pf="switch" data-id="${p.id}">Switch</button>`}<button type="button" class="secondary-btn" data-pf="edit" data-id="${p.id}">Edit</button>${profiles.list.length>1?`<button type="button" class="danger-btn" data-pf="delete" data-id="${p.id}">Delete</button>`:''}</div>`).join('');
  $p('profile-emojis').innerHTML=PROFILE_EMOJIS.map(e=>`<button type="button" class="${e===pickEmoji?'sel':''}" data-emoji="${e}">${e}</button>`).join('');
  $p('profile-colors').innerHTML=PROFILE_COLORS.map(c=>`<button type="button" class="${c===pickColor?'sel':''}" data-color="${c}" style="background:${c}" aria-label="${c}"></button>`).join('');
  $p('profile-form-title').textContent=editingProfile?'EDIT PROFILE':'ADD PROFILE';
  $p('profile-submit').textContent=editingProfile?'Save changes':'Add profile';
  $p('profile-cancel').hidden=!editingProfile;
}
function resetProfileForm(){editingProfile=null;pickEmoji=PROFILE_EMOJIS[0];pickColor=PROFILE_COLORS[profiles.list.length%PROFILE_COLORS.length];$p('profile-name').value='';renderProfileDialog()}
function openProfiles(){resetProfileForm();$p('profile-dialog').showModal()}

function switchProfile(id){
  if(id===profiles.active)return;
  if(data.timer?.running)pauseTimer();           // don't let one profile's timer leak into another
  clearInterval(timerInterval);timerInterval=null;
  setPomo(25);
  profiles.active=id;saveProfiles();KEY=dataKey(id);data=load();
  $p('journal-entry').value=data.journal[today()]||'';
  $p('journal-saved').textContent='';
  renderAll();renderProfile();renderProfileDialog();
  toast(`Switched to ${activeProfile().name}`);
}
function deleteProfile(id){
  const p=profiles.list.find(x=>x.id===id);
  if(!p||profiles.list.length<2)return;
  if(!confirm(`Delete "${p.name}" and ALL of its data in this browser? This cannot be undone.`))return;
  const wasActive=id===profiles.active;
  localStorage.removeItem(dataKey(id));
  profiles.list=profiles.list.filter(x=>x.id!==id);
  if(wasActive){profiles.active=profiles.list[0].id;saveProfiles();KEY=dataKey(profiles.active);data=load();$p('journal-entry').value=data.journal[today()]||'';renderAll()}
  else saveProfiles();
  renderProfile();renderProfileDialog();
}

$p('profile-list').addEventListener('click',e=>{
  const b=e.target.closest('[data-pf]');if(!b)return;const id=b.dataset.id;
  if(b.dataset.pf==='switch')switchProfile(id);
  if(b.dataset.pf==='delete')deleteProfile(id);
  if(b.dataset.pf==='edit'){const p=profiles.list.find(x=>x.id===id);editingProfile=id;pickEmoji=p.emoji;pickColor=p.color;$p('profile-name').value=p.name;renderProfileDialog();$p('profile-name').focus()}
});
$p('profile-emojis').addEventListener('click',e=>{const b=e.target.closest('[data-emoji]');if(b){pickEmoji=b.dataset.emoji;renderProfileDialog()}});
$p('profile-colors').addEventListener('click',e=>{const b=e.target.closest('[data-color]');if(b){pickColor=b.dataset.color;renderProfileDialog()}});
$p('profile-cancel').onclick=resetProfileForm;
$p('profile-form').addEventListener('submit',e=>{
  e.preventDefault();
  const name=$p('profile-name').value.trim();if(!name)return;
  if(editingProfile){Object.assign(profiles.list.find(x=>x.id===editingProfile),{name,emoji:pickEmoji,color:pickColor});saveProfiles();renderProfile();resetProfileForm();toast('Profile updated')}
  else{const id=uid();profiles.list.push({id,name,emoji:pickEmoji,color:pickColor});saveProfiles();switchProfile(id);resetProfileForm();toast(`Profile "${name}" created`)}
});
const profileCard=document.querySelector('.profile');
profileCard.addEventListener('click',openProfiles);
profileCard.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openProfiles()}});
renderProfile();
