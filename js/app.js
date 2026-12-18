"use strict";
/* NovaCare Clinic — site logic, in-site admin panel and AI Assistant */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const taka=n=>"৳"+Number(n||0).toLocaleString("en-IN");
const DEFAULT_SERVICES=[
 {id:"s1",icon:"🩺",name:"General Medicine",desc:"Fever, diabetes, blood pressure, thyroid and everyday illness — careful diagnosis with a clear treatment plan.",fee:600,time:"Sat–Thu · 9 AM–9 PM"},
 {id:"s2",icon:"❤️",name:"Cardiology",desc:"ECG, echocardiogram and heart-risk screening with consultant review and lifestyle guidance.",fee:1000,time:"Sat, Mon, Wed · 5–9 PM"},
 {id:"s3",icon:"👶",name:"Paediatrics",desc:"Child health, vaccination guidance and growth monitoring in a friendly, fear-free chamber.",fee:700,time:"Daily · 10 AM–8 PM"},
 {id:"s4",icon:"🤰",name:"Gynaecology & Obstetrics",desc:"Pregnancy care, ultrasound guidance and women's health consultations with female doctors.",fee:900,time:"Sat–Thu · 11 AM–7 PM"},
 {id:"s5",icon:"🦷",name:"Dental Care",desc:"Cleaning, filling, root canal and braces consultation with modern, pain-controlled equipment.",fee:500,time:"Daily · 10 AM–9 PM"},
 {id:"s6",icon:"🧪",name:"Diagnostics & Lab",desc:"Blood tests, X-ray, ultrasound and ECG in our own lab — most reports ready the same day.",fee:300,time:"Daily · 7 AM–10 PM"}
];
const DEFAULT_DOCTORS=[
 {id:"d1",name:"Dr. Mahmudul Hasan",dept:"Medicine",degree:"MBBS, FCPS (Medicine)",exp:16,fee:800,days:"Sat–Thu",time:"5 PM – 9 PM",bio:"Diabetes, thyroid and long-term illness management with simple, practical advice."},
 {id:"d2",name:"Dr. Farhana Islam",dept:"Gynaecology",degree:"MBBS, MS (Gynae & Obs)",exp:12,fee:900,days:"Sat–Thu",time:"11 AM – 3 PM",bio:"Pregnancy care and women's health; known for patient, unhurried consultations."},
 {id:"d3",name:"Dr. Tanvir Ahmed",dept:"Cardiology",degree:"MBBS, MD (Cardiology)",exp:14,fee:1000,days:"Sat, Mon, Wed",time:"6 PM – 9 PM",bio:"Chest pain, hypertension and heart-risk screening with ECG & echo review."},
 {id:"d4",name:"Dr. Sharmin Akter",dept:"Paediatrics",degree:"MBBS, DCH (Child Health)",exp:10,fee:700,days:"Daily",time:"10 AM – 2 PM",bio:"Newborn care, vaccination and child nutrition guidance for young parents."},
 {id:"d5",name:"Dr. Ariful Islam",dept:"Dental",degree:"BDS, PGT (Orthodontics)",exp:9,fee:500,days:"Daily",time:"3 PM – 9 PM",bio:"Painless root canal, filling and smile correction with modern equipment."},
 {id:"d6",name:"Dr. Sabrina Jahan",dept:"Medicine",degree:"MBBS, CCD (Diabetes)",exp:8,fee:600,days:"Sun–Thu",time:"9 AM – 1 PM",bio:"Everyday medicine and diabetes follow-up, especially for elderly patients."}
];
const PACKAGES=[
 {name:"Basic Screening",price:1490,features:["CBC & blood sugar (fasting)","Lipid profile","Urine routine test","Blood pressure & BMI check","Doctor report review"]},
 {name:"Full Body Checkup",price:3490,featured:true,features:["Everything in Basic Screening","Liver & kidney function tests","ECG + chest X-ray","Thyroid profile (TSH)","Vitamin D & calcium","Consultant review + diet plan"]},
 {name:"Senior Care (60+)",price:2990,features:["Everything in Basic Screening","ECG & eye screening","Bone-health calcium test","Medicine review by consultant","Home sample collection in Savar"]}
];
const FAQS=[
 {q:"How do I book an appointment?",a:"Use the online form on this page, call our hotline +880 1700-000000, or ask the AI Assistant. You will get a serial number instantly — no advance payment is needed."},
 {q:"What should I bring to my visit?",a:"Please bring previous prescriptions, test reports and a list of medicines you currently take. Arriving 10 minutes early helps us keep your serial on time."},
 {q:"How do I get my lab report?",a:"Most reports are ready the same day. We send a summary by SMS and you can collect the printed report from the front desk, or ask us to email it."},
 {q:"Which payment methods do you accept?",a:"Cash, debit/credit card and mobile banking (bKash, Nagad, Rocket) at the front desk. Consultation fees are shown before you book — no hidden charges."},
 {q:"Is emergency service available at night?",a:"Yes. Our emergency desk and ambulance run 24/7 within Savar, Ashulia and nearby areas. Call +880 1700-000000 any time."}
];
const SLOTS=["9:00 AM","10:00 AM","11:00 AM","12:00 PM","3:00 PM","4:00 PM","5:00 PM","6:00 PM","7:00 PM","8:00 PM"];
const store={
 get(k,f){try{const v=localStorage.getItem("nc_"+k);return v?JSON.parse(v):f}catch(e){return f}},
 set(k,v){try{localStorage.setItem("nc_"+k,JSON.stringify(v))}catch(e){}}
};
let services=store.get("services",DEFAULT_SERVICES);
let doctors=store.get("doctors",DEFAULT_DOCTORS);
let appointments=store.get("appointments",[]);
let messages=store.get("messages",[]);
let settings=store.get("settings",{announcement:"🩺 Free blood-pressure & diabetes screening every Friday, 9 AM – 12 PM",phone:"+880 1700-000000"});
const saveAll=()=>{store.set("services",services);store.set("doctors",doctors);store.set("appointments",appointments);store.set("messages",messages);store.set("settings",settings)};
let toastTimer;
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),3200)}
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);

function initials(name){return name.replace(/^Dr\.\s*/,"").split(/\s+/).map(w=>w[0]).slice(0,2).join("")}
function renderServices(){
 const g=$("#servicesGrid");if(!g)return;
 g.innerHTML=services.length?services.map(s=>`<article class="card info-card reveal in">
  <div class="info-icon">${esc(s.icon||"🩺")}</div><h3>${esc(s.name)}</h3><p>${esc(s.desc)}</p>
  <div class="meta-row"><span>🕘 ${esc(s.time)}</span><span class="fee">from ${taka(s.fee)}</span></div></article>`).join("")
  :`<p class="empty">No services listed yet.</p>`;
}
function renderDoctors(){
 const g=$("#doctorsGrid");if(!g)return;
 const q=($("#docSearch")?.value||"").toLowerCase(),dept=$("#deptFilter")?.value||"";
 const list=doctors.filter(d=>(!dept||d.dept===dept)&&(!q||(d.name+" "+d.dept+" "+d.degree).toLowerCase().includes(q)));
 g.innerHTML=list.map(d=>`<article class="card info-card reveal in">
  <div class="doc-avatar">${esc(initials(d.name))}</div><span class="dept-tag">${esc(d.dept)}</span>
  <h3>${esc(d.name)}</h3><p class="degree">${esc(d.degree)} · ${esc(d.exp)} yrs experience</p><p>${esc(d.bio)}</p>
  <div class="meta-row"><span>🕘 ${esc(d.days)} · ${esc(d.time)}</span><span class="fee">${taka(d.fee)}</span></div>
  <button class="btn primary sm" style="margin-top:16px" data-book="${esc(d.id)}">Book Appointment</button></article>`).join("");
 const empty=$("#doctorsEmpty");if(empty)empty.hidden=list.length>0;
 $$("[data-book]").forEach(b=>b.onclick=()=>{const sel=$("#bkDoctor");if(sel)sel.value=b.dataset.book;
  document.querySelector("#booking")?.scrollIntoView({behavior:"smooth"});toast("Doctor selected — complete the booking form")});
}
function renderDeptFilter(){
 const sel=$("#deptFilter");if(!sel)return;const cur=sel.value;
 sel.innerHTML=`<option value="">All departments</option>`+[...new Set(doctors.map(d=>d.dept))].map(d=>`<option>${esc(d)}</option>`).join("");
 sel.value=cur;
}
function renderPackages(){
 const g=$("#packagesGrid");if(!g)return;
 g.innerHTML=PACKAGES.map(p=>`<article class="card price-card reveal in ${p.featured?"featured":""}">
  ${p.featured?`<span class="dept-tag">Most Popular</span>`:""}<h3>${esc(p.name)}</h3>
  <div class="price">${taka(p.price)}</div><ul>${p.features.map(f=>`<li>${esc(f)}</li>`).join("")}</ul>
  <a class="btn ${p.featured?"primary":"outline"} full" href="#booking">Book This Package</a></article>`).join("");
}
function renderFaqs(){
 const g=$("#faqList");if(!g)return;
 g.innerHTML=FAQS.map((f,i)=>`<div class="faq-item"><button class="faq-q" data-faq="${i}" aria-expanded="false">${esc(f.q)}<span>+</span></button>
  <div class="faq-a" hidden>${esc(f.a)}</div></div>`).join("");
 $$("[data-faq]").forEach(b=>b.onclick=()=>{const a=b.nextElementSibling,open=a.hidden;
  $$(".faq-a").forEach(x=>x.hidden=true);$$("[data-faq]").forEach(x=>{x.setAttribute("aria-expanded","false");x.querySelector("span").textContent="+"});
  a.hidden=!open;b.setAttribute("aria-expanded",String(open));b.querySelector("span").textContent=open?"−":"+"});
}
function applySettings(){
 const a=$("#announce");if(a)a.textContent=settings.announcement;
 $$("[data-phone]").forEach(el=>el.textContent=settings.phone);
}
function renderBookingOptions(){
 const sel=$("#bkDoctor");if(sel)sel.innerHTML=doctors.map(d=>`<option value="${esc(d.id)}">${esc(d.name)} — ${esc(d.dept)} (${taka(d.fee)})</option>`).join("");
 const slot=$("#bkSlot");if(slot)slot.innerHTML=SLOTS.map(s=>`<option>${s}</option>`).join("");
 const date=$("#bkDate");if(date){const t=new Date();date.min=t.toISOString().slice(0,10);if(!date.value)date.value=date.min}
}
function renderSite(){applySettings();renderServices();renderDeptFilter();renderDoctors();renderPackages();renderFaqs();renderBookingOptions()}

function initBooking(){
 const form=$("#bookingForm");if(!form)return;
 form.addEventListener("submit",e=>{e.preventDefault();
  const fd=new FormData(form),name=String(fd.get("name")||"").trim(),phone=String(fd.get("phone")||"").trim();
  const err=$("#bookingError");
  if(name.length<3){err.textContent="Please enter the patient name.";return}
  if(!/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,""))){err.textContent="Please enter a valid 11-digit mobile number (01XXXXXXXXX).";return}
  err.textContent="";
  const doc=doctors.find(d=>d.id===fd.get("doctor"))||doctors[0];
  const serial="NC-"+String(appointments.length+101);
  const appt={id:uid("a"),serial,name,phone,doctor:doc?doc.name:"",doctorId:doc?doc.id:"",date:fd.get("date"),slot:fd.get("slot"),note:String(fd.get("note")||"").trim(),status:"Pending",created:new Date().toISOString()};
  appointments.unshift(appt);saveAll();
  const card=$("#serialCard");card.hidden=false;
  card.innerHTML=`<p>✅ Appointment confirmed</p><strong>Serial: ${esc(serial)}</strong>
   <p>${esc(name)} · ${esc(appt.doctor)}<br>${esc(appt.date)} at ${esc(appt.slot)} · Fee ${doc?taka(doc.fee):""} (pay at front desk)</p>`;
  toast("Appointment booked — serial "+serial);form.reset();renderBookingOptions();
 });
 const cf=$("#contactForm");if(!cf)return;
 cf.addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(cf);
  const name=String(fd.get("name")||"").trim(),contact=String(fd.get("contact")||"").trim(),message=String(fd.get("message")||"").trim();
  const err=$("#contactError");
  if(name.length<2||contact.length<5||message.length<4){err.textContent="Please fill name, contact and message properly.";return}
  err.textContent="";messages.unshift({id:uid("m"),name,contact,message,created:new Date().toISOString()});saveAll();
  cf.reset();toast("Message sent — we will reply soon")});
}

const QUICK=["Doctor list & fees","How to book?","Lab test price","Clinic time & address","Emergency number"];
function botReply(raw){
 const q=raw.toLowerCase();
 const doc=doctors.find(d=>q.includes(d.name.replace(/^Dr\.\s*/,"").split(" ")[0].toLowerCase())&&q.length>3);
 if(/emergency|joruri|ambulance/.test(q))return `🚑 Emergency desk & ambulance run 24/7. Call ${settings.phone} right now.`;
 if(doc)return `${doc.name} (${doc.dept})\n${doc.degree} · ${doc.exp} years experience\nChamber: ${doc.days}, ${doc.time}\nFee: ${taka(doc.fee)}\nBook from the Appointment section on this page.`;
 if(/doctor|daktar|fee|visit|chamber/.test(q))return "Our doctors:\n"+doctors.map(d=>`• ${d.name} (${d.dept}) — ${taka(d.fee)}, ${d.days} ${d.time}`).join("\n")+"\n\nTap “Book Appointment” on any doctor card to book.";
 if(/book|appointment|serial|admission/.test(q))return "Booking is easy: go to the Appointment section, choose doctor, date and time slot, give patient name + mobile — you get a serial number instantly. No advance payment; pay at the front desk.";
 if(/lab|test|report|diagnostic|blood/.test(q)){const s=services.find(x=>/diagnostic/i.test(x.name));
  return `🧪 Diagnostics & Lab is open ${s?s.time:"daily"}, tests from ${s?taka(s.fee):"৳300"}. Most reports are ready the same day; summary by SMS, printed copy from front desk. Health packages start at ${taka(PACKAGES[0].price)}.`}
 if(/package|checkup|screening/.test(q))return "Health packages:\n"+PACKAGES.map(p=>`• ${p.name} — ${taka(p.price)}`).join("\n")+"\nAll include consultant report review.";
 if(/time|open|close|kokhon|address|location|kothay|where/.test(q))return `📍 Bank Colony, Savar, Dhaka 1340\n🕘 Chamber: Sat–Thu, 9 AM – 9 PM (emergency 24/7)\n☎ ${settings.phone}`;
 if(/pay|bkash|nagad|card|cash/.test(q))return "We accept cash, debit/credit card and mobile banking (bKash, Nagad, Rocket) at the front desk. Fees are shown before booking — no hidden charges.";
 if(/service|treatment|department/.test(q))return "Our services:\n"+services.map(s=>`• ${s.name} — from ${taka(s.fee)} (${s.time})`).join("\n");
 if(/hello|hi|salam|assalamu/.test(q))return "Assalamu alaikum! 👋 I am the NovaCare AI Assistant. Ask me about doctors, fees, booking, lab tests or clinic time.";
 if(/thank|dhonnobad/.test(q))return "You are welcome! Stay healthy. For anything urgent call "+settings.phone+".";
 return "I can help with doctors & fees, appointment booking, lab tests, health packages, clinic time/address and emergency number. Please ask in Bangla or English — or call "+settings.phone+".";
}
function addMsg(text,who){const box=$("#chatMsgs");const div=document.createElement("div");
 div.className="msg "+who;div.textContent=text;box.appendChild(div);box.scrollTop=box.scrollHeight}
function initChat(){
 const fab=$("#chatFab"),box=$("#chatBox");if(!fab||!box)return;
 let greeted=false;
 const open=()=>{box.hidden=false;if(!greeted){greeted=true;
   addMsg("Assalamu alaikum! 👋 I am the NovaCare AI Assistant. Ask me about doctors, fees, booking or lab tests.","bot")}
  $("#chatInput")?.focus()};
 fab.onclick=()=>box.hidden?open():box.hidden=true;
 $("#chatClose").onclick=()=>box.hidden=true;
 const heroBtn=$("#heroChatBtn");if(heroBtn)heroBtn.onclick=open;
 $("#chatQuick").innerHTML=QUICK.map(q=>`<button type="button">${esc(q)}</button>`).join("");
 $$("#chatQuick button").forEach(b=>b.onclick=()=>{addMsg(b.textContent,"user");setTimeout(()=>addMsg(botReply(b.textContent),"bot"),350)});
 $("#chatForm").addEventListener("submit",e=>{e.preventDefault();const inp=$("#chatInput"),v=inp.value.trim();if(!v)return;
  addMsg(v,"user");inp.value="";setTimeout(()=>addMsg(botReply(v),"bot"),400)});
}

let adminAuthed=false;try{adminAuthed=sessionStorage.getItem("nc_admin")==="1"}catch(e){}
function showAdmin(){
 $("#siteView").hidden=true;$("#adminView").hidden=false;window.scrollTo({top:0});
 $("#adminLoginForm").hidden=adminAuthed;$("#adminPanel").hidden=!adminAuthed;
 if(adminAuthed)renderAdmin();
}
function showSite(){$("#adminView").hidden=true;$("#siteView").hidden=false;renderSite();window.scrollTo({top:0})}
function renderStats(){
 const today=new Date().toISOString().slice(0,10);
 const cards=[[appointments.length,"Total appointments"],[appointments.filter(a=>a.date===today).length,"Appointments today"],
  [doctors.length,"Doctors"],[messages.length,"Inbox messages"]];
 $("#adminStats").innerHTML=cards.map(c=>`<div class="card stat-card"><strong>${c[0]}</strong><span>${c[1]}</span></div>`).join("");
}
function renderAppointments(){
 const g=$("#adminAppointments");
 g.innerHTML=appointments.length?`<div class="table-wrap"><table><thead><tr><th>Serial</th><th>Patient</th><th>Doctor</th><th>Date / Slot</th><th>Status</th><th>Action</th></tr></thead>
 <tbody>${appointments.map(a=>`<tr><td>${esc(a.serial)}</td><td>${esc(a.name)}<br><small>${esc(a.phone)}${a.note?" · "+esc(a.note):""}</small></td>
 <td>${esc(a.doctor)}</td><td>${esc(a.date)}<br>${esc(a.slot)}</td><td><span class="status">${esc(a.status)}</span></td>
 <td><div class="row-actions"><button class="btn ghost sm" data-appt-status="${esc(a.id)}">${a.status==="Confirmed"?"Mark Pending":"Confirm"}</button>
 <button class="btn danger sm" data-appt-del="${esc(a.id)}">Delete</button></div></td></tr>`).join("")}</tbody></table></div>`
 :`<p class="empty">No appointments yet. New online bookings will appear here.</p>`;
 $$("[data-appt-status]").forEach(b=>b.onclick=()=>{const a=appointments.find(x=>x.id===b.dataset.apptStatus);
  if(a){a.status=a.status==="Confirmed"?"Pending":"Confirmed";saveAll();renderAdmin()}});
 $$("[data-appt-del]").forEach(b=>b.onclick=()=>{appointments=appointments.filter(x=>x.id!==b.dataset.apptDel);saveAll();renderAdmin();toast("Appointment deleted")});
}
function renderAdmin(){renderStats();renderAppointments();if(typeof renderAdminDoctors!=="undefined")renderAdminDoctors();if(typeof renderAdminServices!=="undefined"){renderAdminServices();renderMessages();renderSettings()}}
function initAdmin(){
 $$(".open-admin").forEach(b=>b.addEventListener("click",()=>{$("#navLinks")?.classList.remove("open");showAdmin()}));
 $("#adminBack")?.addEventListener("click",showSite);
 $("#adminLogout")?.addEventListener("click",()=>{adminAuthed=false;try{sessionStorage.removeItem("nc_admin")}catch(e){}showSite();toast("Logged out")});
 $("#adminLoginForm")?.addEventListener("submit",e=>{e.preventDefault();
  if($("#adminPassword").value.trim()==="admin123"){adminAuthed=true;try{sessionStorage.setItem("nc_admin","1")}catch(e){}
   $("#adminLoginError").textContent="";showAdmin();toast("Welcome to NovaCare dashboard")}
  else $("#adminLoginError").textContent="Wrong password. Try again."});
}

function doctorForm(d){
 return `<form class="admin-form" id="doctorForm">
  <input type="hidden" name="id" value="${d?esc(d.id):""}">
  <label>Name<input name="name" required value="${d?esc(d.name):""}" placeholder="Dr. …"></label>
  <label>Department<input name="dept" required value="${d?esc(d.dept):""}" placeholder="Medicine"></label>
  <label>Degree<input name="degree" required value="${d?esc(d.degree):""}" placeholder="MBBS, …"></label>
  <label>Experience (yrs)<input name="exp" type="number" min="0" value="${d?esc(d.exp):""}"></label>
  <label>Fee (৳)<input name="fee" type="number" min="0" required value="${d?esc(d.fee):""}"></label>
  <label>Days<input name="days" required value="${d?esc(d.days):""}" placeholder="Sat–Thu"></label>
  <label>Time<input name="time" required value="${d?esc(d.time):""}" placeholder="5 PM – 9 PM"></label>
  <label class="wide">Bio<input name="bio" value="${d?esc(d.bio):""}" placeholder="Short introduction"></label>
  <button class="btn primary" type="submit">${d?"Save Doctor":"Add Doctor"}</button></form>`;
}
function renderAdminDoctors(editId){
 const g=$("#adminDoctors");if(!g)return;
 const editing=doctors.find(d=>d.id===editId);
 g.innerHTML=doctorForm(editing)+(doctors.length?`<div class="table-wrap"><table><thead><tr><th>Doctor</th><th>Department</th><th>Chamber</th><th>Fee</th><th>Action</th></tr></thead>
 <tbody>${doctors.map(d=>`<tr><td>${esc(d.name)}<br><small>${esc(d.degree)}</small></td><td>${esc(d.dept)}</td>
 <td>${esc(d.days)} · ${esc(d.time)}</td><td>${taka(d.fee)}</td>
 <td><div class="row-actions"><button class="btn ghost sm" data-doc-edit="${esc(d.id)}">Edit</button>
 <button class="btn danger sm" data-doc-del="${esc(d.id)}">Delete</button></div></td></tr>`).join("")}</tbody></table></div>`
 :`<p class="empty">No doctors yet.</p>`);
 $("#doctorForm").addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(e.target);
  const rec={id:fd.get("id")||uid("d"),name:String(fd.get("name")).trim(),dept:String(fd.get("dept")).trim(),
   degree:String(fd.get("degree")).trim(),exp:Number(fd.get("exp")||0),fee:Number(fd.get("fee")||0),
   days:String(fd.get("days")).trim(),time:String(fd.get("time")).trim(),bio:String(fd.get("bio")||"").trim()};
  const i=doctors.findIndex(d=>d.id===rec.id);if(i>=0)doctors[i]=rec;else doctors.push(rec);
  saveAll();renderAdmin();toast("Doctor saved")});
 $$("[data-doc-edit]").forEach(b=>b.onclick=()=>renderAdminDoctors(b.dataset.docEdit));
 $$("[data-doc-del]").forEach(b=>b.onclick=()=>{doctors=doctors.filter(d=>d.id!==b.dataset.docDel);saveAll();renderAdmin();toast("Doctor deleted")});
}

function renderAdminServices(editId){
 const g=$("#adminServices");if(!g)return;
 const s=services.find(x=>x.id===editId);
 g.innerHTML=`<form class="admin-form" id="serviceForm">
  <input type="hidden" name="id" value="${s?esc(s.id):""}">
  <label>Icon<input name="icon" value="${s?esc(s.icon):"🩺"}"></label>
  <label>Service name<input name="name" required value="${s?esc(s.name):""}"></label>
  <label>Fee from (৳)<input name="fee" type="number" min="0" required value="${s?esc(s.fee):""}"></label>
  <label>Time<input name="time" required value="${s?esc(s.time):""}" placeholder="Daily · 9 AM–9 PM"></label>
  <label class="wide">Description<input name="desc" value="${s?esc(s.desc):""}"></label>
  <button class="btn primary" type="submit">${s?"Save Service":"Add Service"}</button></form>`+
 (services.length?`<div class="table-wrap"><table><thead><tr><th>Service</th><th>Time</th><th>Fee from</th><th>Action</th></tr></thead>
 <tbody>${services.map(x=>`<tr><td>${esc(x.icon)} ${esc(x.name)}</td><td>${esc(x.time)}</td><td>${taka(x.fee)}</td>
 <td><div class="row-actions"><button class="btn ghost sm" data-svc-edit="${esc(x.id)}">Edit</button>
 <button class="btn danger sm" data-svc-del="${esc(x.id)}">Delete</button></div></td></tr>`).join("")}</tbody></table></div>`
 :`<p class="empty">No services yet.</p>`);
 $("#serviceForm").addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(e.target);
  const rec={id:fd.get("id")||uid("s"),icon:String(fd.get("icon")||"🩺"),name:String(fd.get("name")).trim(),
   fee:Number(fd.get("fee")||0),time:String(fd.get("time")).trim(),desc:String(fd.get("desc")||"").trim()};
  const i=services.findIndex(x=>x.id===rec.id);if(i>=0)services[i]=rec;else services.push(rec);
  saveAll();renderAdmin();toast("Service saved")});
 $$("[data-svc-edit]").forEach(b=>b.onclick=()=>renderAdminServices(b.dataset.svcEdit));
 $$("[data-svc-del]").forEach(b=>b.onclick=()=>{services=services.filter(x=>x.id!==b.dataset.svcDel);saveAll();renderAdmin();toast("Service deleted")});
}
function renderMessages(){
 const g=$("#adminMessages");if(!g)return;
 g.innerHTML=messages.length?`<div class="table-wrap"><table><thead><tr><th>From</th><th>Message</th><th>Received</th><th>Action</th></tr></thead>
 <tbody>${messages.map(m=>`<tr><td>${esc(m.name)}<br><small>${esc(m.contact)}</small></td><td>${esc(m.message)}</td>
 <td>${esc(new Date(m.created).toLocaleString())}</td>
 <td><button class="btn danger sm" data-msg-del="${esc(m.id)}">Delete</button></td></tr>`).join("")}</tbody></table></div>`
 :`<p class="empty">Inbox is empty. Contact-form messages will appear here.</p>`;
 $$("[data-msg-del]").forEach(b=>b.onclick=()=>{messages=messages.filter(m=>m.id!==b.dataset.msgDel);saveAll();renderAdmin();toast("Message deleted")});
}
function renderSettings(){
 const g=$("#adminSettings");if(!g)return;
 g.innerHTML=`<form class="admin-form" id="settingsForm">
  <label class="wide">Announcement bar<input name="announcement" value="${esc(settings.announcement)}"></label>
  <label>Hotline phone<input name="phone" value="${esc(settings.phone)}"></label>
  <button class="btn primary" type="submit">Save Settings</button></form>
  <button class="btn danger sm" id="resetData" type="button">Reset demo data</button>`;
 $("#settingsForm").addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(e.target);
  settings={announcement:String(fd.get("announcement")).trim(),phone:String(fd.get("phone")).trim()};
  saveAll();applySettings();toast("Settings saved — visible on website")});
 $("#resetData").onclick=()=>{services=DEFAULT_SERVICES;doctors=DEFAULT_DOCTORS;appointments=[];messages=[];
  settings={announcement:"🩺 Free blood-pressure & diabetes screening every Friday, 9 AM – 12 PM",phone:"+880 1700-000000"};
  saveAll();renderAdmin();applySettings();toast("Demo data reset")};
}

function initChrome(){
 const burger=$("#burger"),nav=$("#navLinks"),toTop=$("#toTop");
 if(burger)burger.onclick=()=>{const open=nav.classList.toggle("open");burger.setAttribute("aria-expanded",String(open))};
 $$("#navLinks a").forEach(a=>a.addEventListener("click",()=>nav?.classList.remove("open")));
 if(toTop)toTop.onclick=()=>window.scrollTo({top:0,behavior:"smooth"});
 window.addEventListener("scroll",()=>{if(toTop)toTop.classList.toggle("show",window.scrollY>500)},{passive:true});
 const ds=$("#docSearch");if(ds)ds.addEventListener("input",renderDoctors);
 $("#deptFilter")?.addEventListener("change",renderDoctors);
 const year=$("#year");if(year)year.textContent=new Date().getFullYear();
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12});
 $$(".reveal").forEach(el=>io.observe(el));
}
renderSite();
initBooking();
initChat();
initAdmin();
initChrome();
