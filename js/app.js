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
;
