/** Password-protected Apps Script; no health data in doGet. */
const CONFIG={SPREADSHEET_ID:'1yZPBblfKjWT1OUmtF4QEju9L7f6qKXwiUJsoHBeiB5I',TIME_ZONE:'Asia/Bangkok',REQUEST_TTL_MS:86400000,MAX_RECEIPTS:800,PASSWORD_SHA256:'60fe74406e7f353ed979f350f2fbb6a2e8690a5fa7d1b0c32983d1d8b3f95f67'};
const SCHEMA={
 BloodPressure:['ID','Date','Time','Period','SYS1','DIA1','Pulse1','SYS2','DIA2','Pulse2','AvgSYS','AvgDIA','AvgPulse','Note','CreatedAt','UpdatedAt','DeletedAt'],
 BloodGlucose:['ID','Date','Time','Type','Glucose','FastingHours','MealStartTime','Note','CreatedAt','UpdatedAt','DeletedAt'],
 BodyWeight:['ID','Date','Time','Weight','Height','BMI','Note','CreatedAt','UpdatedAt','DeletedAt'],Settings:['Key','Value','UpdatedAt']
};
const TAB_NAMES={BloodPressure:'MHT_BloodPressure',BloodGlucose:'MHT_BloodGlucose',BodyWeight:'MHT_BodyWeight',Settings:'MHT_Settings'};
const SETTING_KEYS=['bpSysTarget','bpDiaTarget','fastingGlucoseTarget','postMealGlucoseTarget','heightCm','targetWeightKg'];
class AppError extends Error {constructor(code,message){super(message);this.code=code;}}
function fail_(code,message){throw new AppError(code,message);}
/** Setup remains limited to the project owner running the Apps Script editor. */
function owner_(){
 const active=Session.getActiveUser().getEmail().trim().toLowerCase(),effective=Session.getEffectiveUser().getEmail().trim().toLowerCase();
 if(!active||active!==effective)fail_('UNAUTHORIZED','เรียก setup จาก Apps Script editor ของเจ้าของโปรเจกต์เท่านั้น');
}
/** Shared password chosen and explicitly approved by the user. Checked before every data operation. */
function password_(value){
 if(typeof value!=='string'||!value||value.length>128)fail_('UNAUTHORIZED','กรุณากรอกรหัสผ่านเพื่อเข้าใช้งาน');
 const actual=Array.from(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,value),b=>((b+256)%256).toString(16).padStart(2,'0')).join('');
 let difference=actual.length^CONFIG.PASSWORD_SHA256.length;
 for(let i=0;i<actual.length;i++)difference|=actual.charCodeAt(i)^CONFIG.PASSWORD_SHA256.charCodeAt(i);
 if(difference!==0)fail_('UNAUTHORIZED','รหัสผ่านไม่ถูกต้อง');
}
function book_(){
 if(!CONFIG.SPREADSHEET_ID)fail_('SETUP_REQUIRED','ยังไม่ได้ยืนยัน Spreadsheet ID และเรียก setup');
 const ss=SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
 if(ss.getSpreadsheetTimeZone()!==CONFIG.TIME_ZONE)fail_('TIME_ZONE','ตั้งเขตเวลา Spreadsheet เป็น Asia/Bangkok');return ss;
}
function headers_(sh,keys){return sh.getLastColumn()===keys.length&&JSON.stringify(sh.getRange(1,1,1,keys.length).getValues()[0])===JSON.stringify(keys);}
/** Preflight ALL tabs before creating any. Never migrate or overwrite an old schema. */
function setup(){
 owner_();const lock=LockService.getScriptLock();lock.waitLock(15000);
 try{const ss=book_();Object.keys(SCHEMA).forEach(k=>{const sh=ss.getSheetByName(TAB_NAMES[k]);if(sh&&sh.getLastRow()>0&&!headers_(sh,SCHEMA[k]))fail_('SCHEMA_CONFLICT','หัวตารางไม่ตรง: '+TAB_NAMES[k]);});
 Object.keys(SCHEMA).forEach(k=>{const sh=ss.getSheetByName(TAB_NAMES[k])||ss.insertSheet(TAB_NAMES[k]);if(!sh.getLastRow()){sh.getRange(1,1,1,SCHEMA[k].length).setValues([SCHEMA[k]]);sh.setFrozenRows(1);}});return 'ตรวจสอบโครงสร้างเรียบร้อย ไม่มีข้อมูลตัวอย่าง';
 }finally{lock.releaseLock();}
}
function table_(ss,k){const sh=ss.getSheetByName(TAB_NAMES[k]);if(!sh||!headers_(sh,SCHEMA[k]))fail_('SCHEMA_CONFLICT','โปรดตรวจ setup และหัวตาราง '+TAB_NAMES[k]);return sh;}
function date_(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||v<'1900-01-01')return false;const d=new Date(v+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v;}
function time_(v){return typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);}
function cell_(v,k){
 if(v instanceof Date){if(!Number.isFinite(v.getTime()))fail_('LEGACY_DATE','พบวันที่เก่าที่ไม่ถูกต้อง');return Utilities.formatDate(v,CONFIG.TIME_ZONE,k==='Date'?'yyyy-MM-dd':['Time','MealStartTime'].includes(k)?'HH:mm':"yyyy-MM-dd'T'HH:mm:ss.SSSXXX");}
 if(v==='')return ['Note','ID','Key','Date','Time','Period','Type','CreatedAt','UpdatedAt','DeletedAt','MealStartTime'].includes(k)?'':null;
 if(k==='Date'&&!date_(v))fail_('LEGACY_DATE','พบวันที่กำกวม โปรดตรวจข้อมูลต้นทาง');
 if(['Time','MealStartTime'].includes(k)&&v&&!time_(v))fail_('LEGACY_DATE','พบเวลาเก่าที่ไม่ถูกต้อง');return v;
}
function rows_(sh,k){return sh.getDataRange().getValues().slice(1).map(row=>Object.fromEntries(SCHEMA[k].map((key,i)=>[key,cell_(row[i]??'',key)])));}
function settings_(ss){
 const rows=rows_(table_(ss,'Settings'),'Settings'),seen=new Set();rows.forEach(r=>{if(!SETTING_KEYS.includes(r.Key)||seen.has(r.Key))fail_('SCHEMA_CONFLICT','คีย์ตั้งค่าไม่รู้จักหรือซ้ำ');seen.add(r.Key);});
 return {values:Object.fromEntries(SETTING_KEYS.map(k=>[k,rows.find(r=>r.Key===k)?.Value??null])),version:rows.map(r=>r.UpdatedAt||'').sort().pop()||''};
}
function object_(v){return v!==null&&typeof v==='object'&&!Array.isArray(v);}
function whitelist_(v,keys){if(!object_(v)||Object.keys(v).some(k=>!keys.includes(k)))fail_('INVALID_INPUT','มีฟิลด์ที่ไม่รองรับ');}
function blank_(v){return v==null||v==='';}
function number_(v,label,optional=false,integer=false,zero=false){
 if(optional&&blank_(v))return null;
 if((typeof v!=='number'&&(typeof v!=='string'||!v.trim()))||!Number.isFinite(Number(v))||Number(v)<0||(!zero&&Number(v)===0)||(integer&&!Number.isInteger(Number(v))))fail_('INVALID_INPUT',label+' ต้องเป็นตัวเลข'+(integer?'จำนวนเต็ม':'')+(zero?'ตั้งแต่ศูนย์ขึ้นไป':'มากกว่าศูนย์'));return Number(v);
}
function normalize_(kind,r){
 const fields={BloodPressure:['Period','SYS1','DIA1','Pulse1','SYS2','DIA2','Pulse2'],BloodGlucose:['Type','Glucose','FastingHours','MealStartTime'],BodyWeight:['Weight','Height']};
 whitelist_(r,['Date','Time','Note',...fields[kind]]);if(!date_(r.Date)||!time_(r.Time))fail_('INVALID_INPUT','วันที่หรือเวลาไม่ถูกต้อง');
 if(r.Note!=null&&(typeof r.Note!=='string'||r.Note.length>1000))fail_('INVALID_INPUT','หมายเหตุยาวได้ไม่เกิน 1,000 ตัวอักษร');
 const out={Date:r.Date,Time:r.Time,Note:r.Note||''},warnings=[];
 if(kind==='BloodPressure'){
  if(!['Morning','Evening','Other'].includes(r.Period))fail_('INVALID_INPUT','ช่วงเวลาไม่ถูกต้อง');out.Period=r.Period;
  const second=['SYS2','DIA2','Pulse2'].filter(k=>!blank_(r[k])).length;if(second>0&&second<3)fail_('INVALID_INPUT','กรอกครั้งที่สองให้ครบ หรือเว้นว่างทั้งหมด');
  [1,2].forEach(i=>{['SYS','DIA','Pulse'].forEach(k=>out[k+i]=number_(r[k+i],k+i,i===2&&!second,true));if(out['SYS'+i]!=null){
   if(out['SYS'+i]<=out['DIA'+i])fail_('INVALID_INPUT','SYS ต้องมากกว่า DIA');
   if(out['SYS'+i]<70||out['SYS'+i]>250||out['DIA'+i]<40||out['DIA'+i]>150||out['Pulse'+i]<40||out['Pulse'+i]>180)warnings.push('BP_UNUSUAL');
   if(out['SYS'+i]>180||out['DIA'+i]>120)warnings.push('BP_HIGH');}});
  ['SYS','DIA','Pulse'].forEach(k=>out['Avg'+k]=second?(out[k+'1']+out[k+'2'])/2:out[k+'1']);
 }else if(kind==='BloodGlucose'){
  if(!['Fasting','BeforeMeal','AfterMeal2h','Bedtime','Random'].includes(r.Type))fail_('INVALID_INPUT','ชนิดการตรวจไม่ถูกต้อง');
  out.Type=r.Type;out.Glucose=number_(r.Glucose,'น้ำตาล');out.FastingHours=number_(r.FastingHours,'ชั่วโมงอดอาหาร',true,false,true);
  if(out.Type==='Fasting'&&out.FastingHours!=null&&out.FastingHours<8)fail_('INVALID_INPUT','อดอาหารน้อยกว่า 8 ชั่วโมง ให้เลือกชนิดการตรวจอื่น');
  if(!blank_(r.MealStartTime)&&(!time_(r.MealStartTime)||out.Type!=='AfterMeal2h'))fail_('INVALID_INPUT','เวลาเริ่มอาหารใช้กับหลังอาหารเท่านั้น');out.MealStartTime=r.MealStartTime||'';
  if(out.MealStartTime){const min=t=>Number(t.slice(0,2))*60+Number(t.slice(3));if((min(out.Time)-min(out.MealStartTime)+1440)%1440!==120)warnings.push('GLUCOSE_INTERVAL');}
  if(out.Glucose<70)warnings.push('GLUCOSE_LOW');if(out.Glucose>300)warnings.push('GLUCOSE_HIGH');
 }else{
  out.Weight=number_(r.Weight,'น้ำหนัก');out.Height=number_(r.Height,'ส่วนสูง',true);out.BMI=out.Height==null?null:out.Weight*10000/(out.Height*out.Height);
  if(out.BMI!=null&&!Number.isFinite(out.BMI))fail_('INVALID_INPUT','ไม่สามารถคำนวณ BMI จากค่าที่กรอก');
  if(out.Weight<25||out.Weight>300||(out.Height!=null&&(out.Height<100||out.Height>230)))warnings.push('WEIGHT_UNUSUAL');
 }return {record:out,warnings:[...new Set(warnings)]};
}
function safeCell_(v){return typeof v==='string'&&/^[\s\u200B-\u200D\uFEFF]*[=+\-@]/u.test(v)?"'"+v:v??'';}
function stamp_(){const p=PropertiesService.getScriptProperties(),ms=Math.max(Date.now(),Number(p.getProperty('MHT_LAST_STAMP')||0)+1);p.setProperty('MHT_LAST_STAMP',String(ms));return Utilities.formatDate(new Date(ms),CONFIG.TIME_ZONE,"yyyy-MM-dd'T'HH:mm:ss.SSSXXX");}
function canonical_(v){if(Array.isArray(v))return '['+v.map(canonical_).join(',')+']';if(object_(v))return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical_(v[k])).join(',')+'}';return JSON.stringify(v);}
function hash_(v){return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,canonical_(v)));}
/** Receipts store hashes/IDs/versions only. Expired requests are refused, never recreated. */
function receipt_(req){
 const match=/^(\d{13}):([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i.exec(req.requestId||'');
 if(!match||Number(match[1])>Date.now()+300000||Date.now()-Number(match[1])>CONFIG.REQUEST_TTL_MS)fail_('REQUEST_EXPIRED','คำขอหมดอายุ ให้รีเฟรชตรวจรายการก่อนส่งใหม่');
 const props=PropertiesService.getScriptProperties(),key='MHT_REQ_'+req.requestId,digest=hash_({action:req.action,payload:req.payload}),stored=props.getProperty(key);
 if(stored){const old=JSON.parse(stored);if(old.hash!==digest)fail_('REQUEST_CONFLICT','รหัสคำขอนี้ใช้กับข้อมูลอื่นแล้ว');return {key,entry:old};}
 const all=props.getProperties();let count=0;Object.keys(all).filter(k=>k.startsWith('MHT_REQ_')).forEach(k=>{if(Date.now()-Number(k.slice(8).split(':')[0])>CONFIG.REQUEST_TTL_MS)props.deleteProperty(k);else count++;});
 if(count>=CONFIG.MAX_RECEIPTS)fail_('RATE_LIMIT','คำขอวันนี้เกินขีดจำกัด โปรดรอและลองภายหลัง');
 return {key,entry:{hash:digest,id:Utilities.getUuid(),stamp:stamp_(),status:'pending'}};
}
function completeReceipt_(r,result){r.entry.status='done';r.entry.result=result;PropertiesService.getScriptProperties().setProperty(r.key,JSON.stringify(r.entry));return result;}
function mutate_(ss,req){
 if(!['create','update','delete','saveSettings'].includes(req.action))fail_('INVALID_ACTION','ไม่รองรับคำสั่งนี้');
 const p=req.payload,r=receipt_(req),entry=r.entry,props=PropertiesService.getScriptProperties();if(entry.status==='done')return entry.result;
 if(req.action==='saveSettings'){
  whitelist_(p,['values','expectedVersion']);whitelist_(p.values,SETTING_KEYS);if(SETTING_KEYS.some(k=>!Object.prototype.hasOwnProperty.call(p.values,k)))fail_('INVALID_INPUT','ต้องส่งค่าตั้งค่าครบทุกคีย์');
  const values=Object.fromEntries(SETTING_KEYS.map(k=>[k,number_(p.values[k],k,true)])),current=settings_(ss);
  if(current.version===entry.stamp)return completeReceipt_(r,{version:entry.stamp});
  if(current.version!==p.expectedVersion)fail_('STALE_UPDATE','การตั้งค่าถูกแก้ไขแล้ว โปรดรีเฟรชก่อนแก้ไขอีกครั้ง');
  props.setProperty(r.key,JSON.stringify(entry));table_(ss,'Settings').getRange(2,1,SETTING_KEYS.length,3).setNumberFormat('@').setValues(SETTING_KEYS.map(k=>[k,values[k]??'',entry.stamp]));
  SpreadsheetApp.flush();return completeReceipt_(r,{version:entry.stamp});
 }
 whitelist_(p,['kind','id','record','expectedVersion','confirmed']);if(!['BloodPressure','BloodGlucose','BodyWeight'].includes(p.kind))fail_('INVALID_INPUT','ประเภทข้อมูลไม่ถูกต้อง');
 const sh=table_(ss,p.kind),all=rows_(sh,p.kind),id=req.action==='create'?entry.id:p.id,index=all.findIndex(row=>row.ID===id),old=all[index];
 if(old&&old.UpdatedAt===entry.stamp)return completeReceipt_(r,{id,version:entry.stamp});
 if(req.action!=='create'&&(!old||old.DeletedAt))fail_('NOT_FOUND','ไม่พบรายการ หรือถูกลบแล้ว');
 if(req.action!=='create'&&old.UpdatedAt!==p.expectedVersion)fail_('STALE_UPDATE','รายการถูกแก้ไขแล้ว โปรดรีเฟรชและตรวจข้อมูลก่อนแก้ไข');
 if(req.action==='create'&&old)fail_('REQUEST_CONFLICT','รหัสรายการซ้ำ');let out;
 if(req.action==='delete')out={...old,DeletedAt:entry.stamp,UpdatedAt:entry.stamp};else{
  const n=normalize_(p.kind,p.record);if(n.warnings.length&&p.confirmed!==true)fail_('RECHECK_REQUIRED','โปรดตรวจสอบค่าหรือเวลาที่ต่างจากปกติและยืนยันก่อนบันทึก');
  out={...n.record,ID:id,CreatedAt:old?old.CreatedAt:entry.stamp,UpdatedAt:entry.stamp,DeletedAt:''};
 }
 // Save intent before writing, allowing recovery after a lost acknowledgement.
 props.setProperty(r.key,JSON.stringify(entry));sh.getRange(index<0?sh.getLastRow()+1:index+2,1,1,SCHEMA[p.kind].length).setNumberFormat('@').setValues([SCHEMA[p.kind].map(k=>safeCell_(out[k]))]);
 SpreadsheetApp.flush();return completeReceipt_(r,{id,version:entry.stamp});
}
/** Only public data RPC; helpers end in underscore and are unavailable to google.script.run. */
function appRequest(raw){let req,lock;try{
 if(typeof raw!=='string'||raw.length>20000)fail_('INVALID_INPUT','คำขอไม่ถูกต้อง');try{req=JSON.parse(raw);}catch(e){fail_('INVALID_INPUT','รูปแบบคำขอไม่ถูกต้อง');}
 whitelist_(req,['action','requestId','payload','password']);password_(req.password);const ss=book_();lock=LockService.getScriptLock();if(!lock.tryLock(15000))fail_('BUSY','ระบบกำลังบันทึก กรุณาลองอีกครั้ง');let result;
 if(req.action==='list')result={records:Object.fromEntries(['BloodPressure','BloodGlucose','BodyWeight'].map(k=>[k,rows_(table_(ss,k),k).filter(row=>!row.DeletedAt)])),settings:settings_(ss),syncedAt:Utilities.formatDate(new Date(),CONFIG.TIME_ZONE,"yyyy-MM-dd'T'HH:mm:ss.SSSXXX")};
 else if(req.action==='getSettings')result=settings_(ss);else result=mutate_(ss,req);
 return {ok:true,data:result,requestId:req.requestId||null};
 }catch(e){return {ok:false,error:{code:e instanceof AppError?e.code:'SERVER_ERROR',message:e instanceof AppError?e.message:'ระบบยังยืนยันผลไม่ได้ โปรดลองคำขอเดิมอีกครั้ง'},requestId:req?.requestId||null};}
 finally{if(lock?.hasLock())lock.releaseLock();}}
function doGet(){
 try{
  const index=loadHtml_('index'),style=include_('style'),app=include_('app');
  if(!index.includes('<link rel="stylesheet" href="style.css">')||!index.includes('<script src="app.js"></script>'))fail_('HTML_TEMPLATE','ไฟล์ index ไม่ตรงกับรุ่นปัจจุบัน ให้วาง index.html จากโฟลเดอร์โปรเจกต์และ Deploy เป็น New version');
  const html=index.replace('<link rel="stylesheet" href="style.css">',()=>style).replace('<script src="app.js"></script>',()=>app);
  return HtmlService.createHtmlOutput(html).setTitle('My Health Tracker').addMetaTag('viewport','width=device-width,initial-scale=1');
 }catch(error){return installationError_(error instanceof AppError?error.code:'SERVER_ERROR',error instanceof AppError?error.message:'เปิดหน้าเว็บไม่สำเร็จ โปรดตรวจสิทธิ์และ deployment ของโปรเจกต์ Apps Script');}
}
/** Display sanitized setup/access errors without disclosing identities or exception details. */
function installationError_(code,message){
 const escape=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 return HtmlService.createHtmlOutput('<!doctype html><html lang="th"><head><meta charset="utf-8"></head><body style="margin:0;padding:32px;background:linear-gradient(120deg,#E5FFFF,#FFFFE6,#FFE6FF);color:#213e46;font:16px/1.8 Tahoma,sans-serif"><main style="max-width:720px;margin:24px auto;padding:28px;border:1px solid white;border-radius:28px;background:#ffffffcc"><h1>My Health Tracker</h1><p>'+escape(message)+'</p><small>รหัสตรวจสอบ: '+escape(code)+'</small></main></body></html>').setTitle('My Health Tracker').addMetaTag('viewport','width=device-width,initial-scale=1');
}
function loadHtml_(name){
 if(!['index','style','app'].includes(name))fail_('HTML_FILE','ชื่อไฟล์ไม่ถูกต้อง');
 try{return HtmlService.createHtmlOutputFromFile(name).getContent();}
 catch(error){fail_('HTML_FILE_'+name.toUpperCase(),'โหลด '+name+'.html ไม่สำเร็จ ให้สร้างเป็น HTML file ชื่อ '+name+' (ไม่ใช่ Script .gs) แล้ววางเนื้อหาจากโฟลเดอร์ AppsScript/'+name+'.html ให้ครบ จากนั้น Deploy เป็น New version');}
}
function include_(name){
 if(!['style','app'].includes(name))fail_('HTML_FILE','ชื่อไฟล์ไม่ถูกต้อง');
 const html=loadHtml_(name).trim(),tag=name==='style'?'style':'script';
 if(!html.startsWith('<'+tag+'>')||!html.endsWith('</'+tag+'>'))fail_('HTML_FORMAT_'+name.toUpperCase(),'รูปแบบ '+name+'.html ไม่ถูกต้อง ให้คัดลอกทั้งไฟล์จากโฟลเดอร์ AppsScript รวมแท็กเปิดและปิด '+tag);
 return html;
}
/** Cross-origin frontend transport. Same password, validation, lock and idempotency as native RPC. */
function doPost(event){
 const result=appRequest(event&&event.postData?event.postData.contents:'');
 return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}


