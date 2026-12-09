# My Health Tracker — V1.1 / Password Access

แอปส่วนบุคคลภาษาไทย ติดตามความดัน ชีพจร น้ำตาล น้ำหนัก และ BMI ด้วย HTML/CSS/Vanilla JS + Google Apps Script + Google Sheets

## วิธีเข้าใช้งานปัจจุบัน

เปิด URL Web App → กรอกรหัส **Admin1234** ใน modal เดิมบน Dashboard → backend ตรวจรหัส → โหลดข้อมูลจริง ไม่มีชื่อผู้ใช้ ไม่มี Landing/Welcome/Splash/Demo/Preview และไม่ต้องลงชื่อเข้าใช้ Google เพื่อใช้งานประจำ

ผู้ใช้ยืนยันยอมรับการเปลี่ยนจาก Google-owner identity เป็นรหัสร่วมแล้ว ผู้ที่ทราบหรือเดารหัสได้มีสิทธิ์อ่าน เพิ่ม แก้ไข และลบข้อมูลสุขภาพผ่านแอป รหัสที่เลือกคาดเดาง่ายและไม่มีระบบจำกัดการลองรหัสในรุ่นนี้ ระบบนี้ไม่ควรถูกอธิบายว่าเป็นการรักษาความปลอดภัยระดับองค์กร การยืนยันนี้แทนที่ข้อกำหนด owner-only เดิมเฉพาะการเข้าใช้งานแอป

รหัสไม่ได้ฝังแบบข้อความใน app.js และไม่ได้เปรียบเทียบเฉพาะหน้าเว็บ Code.gs เก็บ SHA-256 digest ใน CONFIG.PASSWORD_SHA256 และตรวจรหัสก่อนอ่านหรือเขียนทุกคำสั่ง รหัสจากช่องกรอกอยู่ในหน่วยความจำของหน้านี้ ส่งใน server RPC body ไม่อยู่ใน URL, localStorage, sessionStorage หรือ log ของแอป ไม่มี token/session-expiry/login flow เพิ่มเติม

## ไฟล์และสถานะ

| ไฟล์ | หน้าที่ |
|---|---|
| index.html | Dashboard และช่องรหัสผ่านบน UI |
| style.css | Gradient/glassmorphism, responsive, popup, reduced motion และ print |
| app.js | หน้าทำงานเดิม ส่งรหัสใน RPC หลังผู้ใช้กรอก |
| Code.gs | ตรวจรหัสทุกคำสั่ง, setup แบบ editor-only, CRUD/validation/soft delete/lock/request receipts |
| README.md | คู่มือติดตั้งและข้อจำกัดล่าสุด |
| My Health Tracker.gsheet | Shortcut เดิม ไม่แก้ไข |

แก้ไฟล์ในเครื่องแล้ว แต่ยังไม่ได้แก้ deployment หรือข้อมูล Google Sheets จริง เครื่องมือที่เชื่อมต่อในแชตไม่มีความสามารถอัปเดตโปรเจกต์ Apps Script โดยตรง ผู้ใช้ยืนยัน Spreadsheet ID `1yZPBblfKjWT1OUmtF4QEju9L7f6qKXwiUJsoHBeiB5I` และใส่ไว้ใน Code.gs ทั้งสองชุดแล้ว หากบน Apps Script เปลี่ยน ID ภายหลังให้รักษาค่าที่ใช้งานจริงเมื่ออัปเดต

GitHub ใช้เก็บ source และเป็นลิงก์เริ่มใช้งานได้ เมื่อเปิดจาก GitHub Pages หรือไฟล์ในเครื่อง app.js จะส่งต่ออัตโนมัติไป URL Apps Script /exec ที่ผู้ใช้ให้ไว้ โดยไม่สร้าง Landing Page หรือส่งรหัส/ข้อมูลสุขภาพใน URL แถบที่อยู่จะเปลี่ยนเป็น Apps Script และการกรอกรหัส/ใช้ข้อมูลจริงเกิดที่ Apps Script ไม่ใช่การย้าย backend ไป GitHub Pages ไม่ได้เพิ่ม public GET API, JSONP หรือ no-cors workaround

## โครงสร้าง Google Sheets

สร้างเฉพาะแท็บใหม่ตามชื่อนี้ โดยต้องตรงทั้งชื่อ ลำดับ และจำนวนคอลัมน์:

| ชีต | คอลัมน์เรียงตามลำดับ |
|---|---|
| MHT_BloodPressure | ID, Date, Time, Period, SYS1, DIA1, Pulse1, SYS2, DIA2, Pulse2, AvgSYS, AvgDIA, AvgPulse, Note, CreatedAt, UpdatedAt, DeletedAt |
| MHT_BloodGlucose | ID, Date, Time, Type, Glucose, FastingHours, MealStartTime, Note, CreatedAt, UpdatedAt, DeletedAt |
| MHT_BodyWeight | ID, Date, Time, Weight, Height, BMI, Note, CreatedAt, UpdatedAt, DeletedAt |
| MHT_Settings | Key, Value, UpdatedAt |

Settings keys: `bpSysTarget`, `bpDiaTarget`, `fastingGlucoseTarget`, `postMealGlucoseTarget`, `heightCm`, `targetWeightKg` ทุกค่าเริ่มว่าง ไม่สมมติส่วนสูงหรือเป้าหมาย

- วันที่ `YYYY-MM-DD`, เวลา `HH:mm`, timestamps ISO เช่น `2026-12-09T08:00:00.001+07:00` เวลาไทย แสดงผลวันที่ `DD/MM/YYYY` ค.ศ. และเวลา 24 ชั่วโมง
- ค่าวัดที่ขาดเก็บเป็นช่องว่าง อ่านเป็น null ไม่ใช้ศูนย์แทน
- Period: `Morning`, `Evening`, `Other`; Type: `Fasting`, `BeforeMeal`, `AfterMeal2h`, `Bedtime`, `Random`
- เก็บค่าเฉลี่ยและ BMI เต็มความละเอียดของตัวเลข JS ปัดเฉพาะตอนแสดงผล BMI ใช้สูตรสมมูล `Weight * 10000 / (Height * Height)` เพื่อลดปัญหาทศนิยมของตัวอย่าง 72/160
- ส่วนสูงในรายการเป็น snapshot ของครั้งนั้น การตั้งค่าส่วนสูงใหม่ไม่เปลี่ยนรายการเก่า รวมทั้งรายการเก่าที่ไม่มีส่วนสูง
- Soft delete เติม DeletedAt และเปลี่ยน UpdatedAt ไม่มีการลบแถว ทุกมุมมอง รายงาน และ CSV ตัดรายการที่ลบแล้วออก
- `setup()` ตรวจทุกแท็บที่มีข้อมูลก่อนเริ่มสร้าง หากพบหัวตารางผิดจะหยุด ไม่เขียนทับ ไม่ migrate ชีตเก่าและไม่ใส่ข้อมูลตัวอย่าง เรียกซ้ำได้
- ไม่เปลี่ยน schema หลังนำไปใช้จริงโดยไม่ทบทวนและอนุมัติก่อน รุ่นนี้ไม่ย้ายข้อมูลจากชื่อแท็บ/คีย์เก่าอัตโนมัติ

## อัปเดต Web App ที่ได้ URL แล้ว

1. เปิดโปรเจกต์ Apps Script เดิมที่สร้าง URL /exec ของคุณ และจด Spreadsheet ID ที่ตั้งไว้ใน Code.gs ก่อนแทนโค้ด
2. อัปเดตไฟล์ให้เป็นชุดเดียวกัน:
   - Script **Code**: วาง AppsScript/Code.gs แล้วใส่/รักษา CONFIG.SPREADSHEET_ID ที่ยืนยันแล้ว
   - HTML **index**: วาง AppsScript/index.html
   - HTML **style**: วาง AppsScript/style.html ทั้งไฟล์ รวมแท็ก style ที่เตรียมไว้แล้ว
   - HTML **app**: วาง AppsScript/app.html ทั้งไฟล์ รวมแท็ก script ที่เตรียมไว้แล้ว
3. ไม่ต้องตั้ง GOOGLE_OWNER_EMAIL อีกต่อไป property เก่าถ้ามีจะไม่ถูกอ่าน
4. ตั้งเขตเวลา Script และ Spreadsheet เป็น Asia/Bangkok ใช้ V8 runtime และให้ Spreadsheet ยังคงเป็นส่วนตัว ไม่ต้องแชร์ Anyone with the link
5. ถ้าสร้างฐานใหม่หรือยังไม่มี 4 แท็บ MHT_... ให้เจ้าของรัน setup จาก editor และอนุญาตสิทธิ์ Google ครั้งแรก งานติดตั้งนี้เป็นของเจ้าของโปรเจกต์ ไม่ใช่การลงชื่อเข้าใช้ของผู้ใช้แอปทุกครั้ง ไม่จำเป็นต้อง setup ซ้ำหากแท็บเดิมตรงอยู่แล้ว
6. **Deploy → Manage deployments → Edit → Version: New version** ตั้ง:
   - **Execute as: Me** ให้ Script ทำงานด้วยสิทธิ์ของเจ้าของ Spreadsheet
   - **Who has access: Anyone** ที่อนุญาตผู้ไม่ลงชื่อเข้าใช้ ไม่ใช่ Only myself หรือ Anyone with Google account
   - กด Deploy แล้วใช้ URL /exec เดิม ถ้าบัญชีองค์กรไม่มี Anyone แบบ anonymous ตัวเลือกนี้จะใช้ไม่ได้ภายใต้นโยบายบัญชีนั้น ห้ามเปลี่ยนสิทธิ์ของตัว Spreadsheet เป็น public เพื่อชดเชย
7. เปิด /exec ในหน้าต่างไม่ระบุตัวตนโดยไม่ลงชื่อ Google กรอกรหัส Admin1234 แล้วตรวจว่า Dashboard โหลดข้อมูลจริง รหัสผิดต้องไม่โหลดข้อมูล

doGet เสิร์ฟเฉพาะ UI/CSS/JS ไม่มีข้อมูลสุขภาพ หน้าเว็บเปิดได้โดยไม่ตรวจ Google user แต่ appRequest ต้องมีรหัสถูกต้องทุกครั้ง doPost ยังปฏิเสธการเรียกตรง การเปิด Anyone ของ Web App ไม่เท่ากับแชร์ตัว Spreadsheet สาธารณะ

GAS ไม่เสิร์ฟไฟล์ static ตามชื่อ doGet อ่าน index แล้วรวม HTML partials style/app ที่มีแท็กครอบอยู่แล้ว จึงต้องมีทั้งสี่ไฟล์บน Apps Script การอัปโหลดไฟล์เฉพาะไป GitHub ไม่อัปเดต deployment นี้

อ้างอิง [Google Apps Script: Web Apps](https://developers.google.com/apps-script/guides/web) เรื่อง deployment และ Execute as: Me

## พฤติกรรมข้อมูลที่คงเดิม

- ความดันครั้งเดียวได้ ครั้งที่สองหากกรอกต้องครบสามค่า ตรวจ SYS > DIA และคำนวณค่าเฉลี่ยฝั่ง server เก็บทศนิยมจริง แสดงเป็นจำนวนเต็ม
- น้ำตาลแยกบริบท Fasting/BeforeMeal/AfterMeal2h/Bedtime/Random ตรวจ fasting <8 ชม. และเก็บช่วงเวลาจากคำแรกจริง ไม่ผสมเป้าหมายระหว่างบริบท
- น้ำหนักแยกอิสระ ไม่มีส่วนสูงก็บันทึกได้ BMI ใช้ส่วนสูง ณ ครั้งที่วัด เปลี่ยนตั้งค่าไม่เปลี่ยนประวัติ ปัดแสดงสองตำแหน่ง ใช้ค่าจริงจัดกลุ่ม
- ค่าแปลกมากยังบันทึกได้พร้อมเตือน/ยืนยัน ไม่กำหนดขีดจำกัดทางคลินิกแคบ ๆ เป็น hard validation
- ประวัติค้นหาหมายเหตุและกรองวัน/ประเภท/บริบทได้ แก้ตาม UUID, soft delete ไม่มีการลบแถว
- รายงาน 7/14/30/90 วันหรือช่วงกำหนดเองแบบรวมต้น-ท้าย สรุปรายวัน/เดือน/ปี มี count/min/max/mean, first/latest และ signed change ของน้ำหนัก/BMI ไม่นับ BMI ที่ขาดในสถิติ
- กราฟแยกหน่วยและบริบท จุดเป็นค่าเฉลี่ยรายวัน เส้นไม่เชื่อมข้ามวันที่ไม่มีข้อมูล มี target line เมื่อกำหนดไว้ พร้อมพิมพ์/PDF และ CSV ที่ escape formula injection
- ไม่เพิ่มไฟล์แนบ ไม่วินิจฉัยโรคหรือแนะนำปรับยา ข้อความด้านสุขภาพใช้ตามสเปกที่แนบและคำแนะนำแพทย์

## ฟีเจอร์ตาม Blueprint ที่เลือกเพิ่มในรอบนี้

- **บันทึกด่วน / Quick Record**: วันเวลาร่วม เลือกความดันและ/หรือน้ำตาล กรอกค่าวัดจริง ไม่มีค่าตัวอย่าง วัดความดันหนึ่งหรือสองครั้งได้ ตรวจทุกประเภทให้ผ่านก่อนส่งรายการแรก
- ใช้ create API เดิมแยกประเภท **ไม่ใช่ธุรกรรม atomic** หากรายการแรกสำเร็จแต่รายการหลังยังไม่ยืนยัน แสดงผลแยกและลองซ้ำเฉพาะรายการที่ยังค้างด้วย request ID เดิม ไม่สร้างรายการแรกซ้ำ หากออกจากหน้าระหว่างคำขอค้างต้องตรวจประวัติก่อนเริ่มชุดใหม่
- **Analytics / วิเคราะห์**: ค่าเฉลี่ยแยกบริบท เช้า/เย็น ต่ำสุด/สูงสุด จำนวนตัวอย่าง เปอร์เซ็นต์ผ่านเป้าหมายส่วนตัว และผลต่างล่าสุด − แรก ค่าไม่มีเป้าหมายหรือไม่มีตัวอย่างแสดงว่าไม่พร้อมประเมิน ไม่เติมศูนย์แทน
- เปอร์เซ็นต์ใช้เป้าหมายที่ตั้งเป็น upper limit (≤) BP ต้องผ่านทั้ง SYS/DIA และไม่อยู่ในกลุ่มเตือนสูงมาก น้ำตาลไม่ถือค่าต่ำกว่า 70 หรือสูงมากว่าอยู่ในเป้าหมาย หลังอาหารที่ทราบว่าไม่ตรง 120 นาทีตัดออกจาก denominator หากไม่ได้กรอกเวลาอาหารใช้บริบทที่ผู้ใช้เลือก ข้อความอธิบายนี้อยู่บน Analytics
- **สถานะพร้อมข้อความ**: เขียวอยู่ในเป้าหมาย เหลืองเวลาอาหารไม่ตรง ส้มสูงกว่าเป้าหมาย แดงคำเตือนจากค่าที่วัด เทาไม่มีข้อมูล/ไม่มีเป้าหมาย ไม่ใช้สีเป็นการวินิจฉัย
- **Dashboard**: ปุ่มบันทึกด่วน และค่าน้ำตาลล่าสุดแยก Fasting / BeforeMeal / AfterMeal2h ไม่รวมเป็นค่าเฉลี่ยเดียว
- **ประวัติ**: ทั้งหมด/วันนี้/7/14/30/90 วัน และกำหนดเอง รวมวันเริ่ม-สิ้นสุด กรองประเภท/บริบท/หมายเหตุได้เหมือนเดิม
- **รายงาน**: เพิ่มประวัติจริงและหมายเหตุอาหาร/ยา/อาการตามที่ผู้ใช้กรอก ไม่สร้างรายการยาหรืออนุมานข้อมูลเพิ่ม พิมพ์/PDF ผ่าน browser print และ CSV เดิม
- **Excel .xlsx จริง**: 5 ชีต สรุป, เป้าหมาย, ความดัน, น้ำตาล, น้ำหนัก ตามช่วงวันที่รายงาน ตัวเลขเป็น numeric, blank คงว่าง, หมายเหตุเป็น inline string ไม่เป็นสูตร มีหัวตาราง Freeze panes และ Filter ไม่มี external library/runtime dependency

ตรวจไฟล์ Excel ด้วย Python ZIP/XML reader อิสระแล้ว: CRC/XML ผ่าน มี 5 ชีต ค่าเฉลี่ย BP และน้ำตาลตรงกับ raw rows, BMI ที่ไม่มีค่าถูกตัดจาก sample count, คงทศนิยม/อักษรไทย/ข้อความคล้ายสูตรเป็น literal **ยังไม่ได้เปิดตรวจด้วย Microsoft Excel หรือ Google Sheets จริง**

ไม่เพิ่มคอลัมน์หรือเปลี่ยน Code.gs/API ในรอบนี้ รักษาน้ำหนัก/BMI และรหัสเดิม ไม่เพิ่ม Phase 3, Lab Results, ข้อมูลสมาชิกครอบครัว, PWA หรือระบบเตือนเวลา รายการยา/อาหาร/แขนที่วัดยังไม่ใช่ข้อมูล structured แยกชีต สามารถระบุในหมายเหตุเดิมได้

สำหรับ deployment ที่มีไฟล์ Code/index/style/app ครบแล้ว อัปเดตเฉพาะ HTML **app** และ **style** จาก AppsScript/app.html และ AppsScript/style.html ทั้งไฟล์ แล้ว Deploy New version ไม่ต้องรัน setup ใหม่เพราะ schema ไม่เปลี่ยน

## RPC และการเก็บข้อมูล

Request เป็น {action, requestId, password, payload}; Response เป็น {ok, data, requestId} หรือ {ok:false, error:{code,message}, requestId} Actions ยังคง list/getSettings/create/update/delete/saveSettings ไม่มี login/logout API เพิ่ม รหัสถูกตรวจซ้ำทุกคำสั่งก่อนเปิด Spreadsheet

setup จำกัดให้เรียกจาก editor ด้วย active Google identity เดียวกับ effective identity เท่านั้น ไม่ใช้รหัสแอปไปเปิดสิทธิ์แก้โครงสร้างฐานข้อมูลผ่านหน้าเว็บ Helpers ลงท้าย underscore ไม่เปิดเป็น server RPC

LockService, expectedVersion/UpdatedAt, UUID, การคำนวณ server, whitelist fields/enums, XSS escaping และการ escape ข้อความขึ้นต้นสูตรใน Sheets/CSV ยังคงเดิม Request receipt มีอายุ 24 ชม. เก็บ hash/ID/version ไม่มี payload สุขภาพ จำกัด 800 คำขอใหม่ในช่วงอายุ receipts คำขอหมดอายุถูกปฏิเสธ

หาก timeout/เครือข่ายขัดข้อง ให้ใช้ปุ่มลองคำขอเดิมอีกครั้ง โดยใช้ requestId/payload เดิม ไม่สร้างคำขอใหม่ ไม่มี endless retry แบบฟอร์มและคำขอคงอยู่ในหน่วยความจำจนกว่าจะได้ผล หากปิดหรือ reload หน้าจนคำขอหาย ต้องตรวจประวัติก่อนบันทึกใหม่

เมื่อออกจากหน้าหรือ backend ปฏิเสธรหัส แอปล้าง cache และรหัสในหน่วยความจำ การกลับจาก browser cache ต้องกรอกรหัสใหม่ รหัสไม่ถูกเก็บถาวรโดยแอป

## ผลทดสอบล่าสุด

ทดสอบเฉพาะในเครื่องด้วย Node VM/Spreadsheet/Session/Properties/LockService จำลองและ Chrome headless ผ่าน HTTP localhost ชั่วคราว ไม่ใช้ข้อมูลสุขภาพจริง

- Backend ผ่าน 16 กลุ่ม: regression เดิม 14 กลุ่ม รวม setup/schema conflict, ค่าคำนวณ, CRUD/soft delete, duplicate/payload conflict, stale version, historical height, interrupted ack, formula/วันที่/timezone และเพิ่ม anonymous health-free doGet/Google identity ที่ไม่ต้องตรง
- ทุก protected action ปฏิเสธ password ที่หายไป ว่าง ผิด null หรือตัวเลข และรับรหัสถูกต้องแม้ไม่มี Google identity
- Chrome ผ่าน **42 กรณีหลัก** รวมฟังก์ชันเดิม, Quick Record บันทึกคู่/เดี่ยว/สำเร็จบางส่วนและ ack หาย, validation ก่อนเขียน, refresh รักษา draft, Analytics เป้าหมาย/บริบท/ไม่มีเป้าหมาย, ตัวกรองวันนี้/7วัน/กำหนดเอง, รายงานประวัติ และ Excel พร้อมตรวจรหัสผิด/การปฏิเสธรหัส/ไม่เก็บรหัสใน DOM หรือ browser storage
- Responsive ผ่าน **21 page checks**: ทั้ง 7 หน้าที่ 360, 768, 1280px ไม่มี page-wide overflow
- ตรวจ syntax frontend/backend ผ่าน ไม่เปลี่ยนชื่อ/ลำดับคอลัมน์ SCHEMA

สคริปต์ทดสอบชั่วคราวอยู่ที่ TEMP: mht-password-regression.cjs, mht-blueprint-browser.cjs และ mht-verify-xlsx.py ไม่ใช่ runtime dependency

**ยังไม่ได้ทดสอบ deployment จริง** ต้องตรวจ Anyone/no Google sign-in, HTML partials, การตอบ RPC, วันที่/ตัวเลข/blank ใน Sheets จริง, print/CSV, quota และเครือข่ายจริงบน Spreadsheet ทดสอบก่อนใช้ข้อมูลจริง ผลจำลองไม่ใช่หลักฐานว่าการ deploy สำเร็จ

## แก้ปัญหา

- ยังขึ้น “เข้าใช้งานด้วยบัญชีเจ้าของแอปเท่านั้น”: deployment ยังเป็นโค้ดเก่า ให้แทน Code.gs และ app.js ให้ตรงกันแล้ว Deploy New version
- Google ยังบังคับลงชื่อเข้าใช้: ตรวจ audience ของ Web App ว่าเป็น Anyone แบบ anonymous และ URL เป็น /exec ไม่ใช่ /dev
- รหัสผิด: กรอกให้ตรงตัวพิมพ์ใหญ่เล็ก ไม่มีช่องว่างนำ/ท้าย ถ้าคัดลอกโค้ดคนละรุ่นให้วางไฟล์ทั้งหมดให้ตรงกัน
- SETUP_REQUIRED: ใส่ Spreadsheet ID ที่ยืนยันแล้ว ตรวจว่า Code.gs ที่ deploy มี ID ที่ยืนยันแล้วและเป็นรุ่นล่าสุด
- SCHEMA_CONFLICT: หยุดและตรวจหัวตาราง ห้ามเขียนทับข้อมูลเพื่อให้ผ่าน
- HTML_FILE_INDEX/STYLE/APP: อ่านชื่อไฟล์ที่โหลดไม่ได้ แล้วสร้างชนิด HTML ด้วยชื่อนั้นและวางไฟล์จาก AppsScript ให้ครบ
- HTML_FORMAT_STYLE/APP: ใช้ไฟล์ HTML ที่เตรียมไว้แล้วทั้งไฟล์ รวมแท็กครอบ ไม่ใช้ CSS/JS แบบดิบ
- HTML_TEMPLATE: ตรวจ index.html ให้เป็นรุ่นเดียวกัน
- ยังเห็นข้อความไฟล์ในเครื่องเชื่อมต่อไม่ได้: ใช้ app.js รุ่นล่าสุดที่ส่งต่อไป Apps Script อัตโนมัติ และรีเฟรชเพื่อล้างไฟล์เก่าใน browser cache หรือลองเปิด URL /exec โดยตรง

## ดูแลและอัปเดต

สำรอง Spreadsheet แบบ private ก่อนเปลี่ยนรุ่นและทดสอบในสำเนา รักษา Spreadsheet ID เดิมเมื่อวาง source ใหม่ อัปเดต Code/index/style/app ให้เป็นชุดเดียวกันและ Deploy New version รักษา schema หลังใช้งานจริง ห้ามย้ายข้อมูลหรือลบแถวอัตโนมัติ

ถ้าต้องการเปลี่ยนรหัสภายหลัง เปลี่ยน CONFIG.PASSWORD_SHA256 เป็น SHA-256 hex ของรหัสใหม่และ Deploy New version หน้า UI ใช้รหัสที่กรอกส่งตรวจกับ server จึงไม่มีค่ารหัสใน app.js ที่ต้องแก้ รหัสเก่าจะใช้กับ deployment รุ่นใหม่ไม่ได้

## ชุดไฟล์สำหรับคัดลอกไป Apps Script

โฟลเดอร์ AppsScript มี Code.gs, index.html, style.html, app.html ที่เตรียมแท็ก HTML ครบแล้ว เป็นสำเนาสำหรับติดตั้ง ไม่ใช่ source หลัก เมื่อต้องปรับ UI/logic ให้แก้ไฟล์ต้นฉบับที่โฟลเดอร์หลักแล้วสร้างสำเนาชุดนี้ใหม่ก่อน deploy รักษา Spreadsheet ID ที่ตั้งไว้จริงเสมอ ชุดนี้ใส่ Spreadsheet ID ที่ผู้ใช้ยืนยันแล้ว

คำแนะนำเดิมให้วาง CSS/JS แบบดิบถูกแทนที่ด้วยไฟล์ HTML snippets ที่มี style/script ครอบ ตาม [Google HTML Service best practices](https://developers.google.com/apps-script/guides/html/best-practices) ไม่สามารถสรุปจากภาพเดิมได้ว่าไฟล์ขาดหรือไฟล์ parse ไม่ผ่าน จึงเพิ่ม error รายชื่อไฟล์โดยไม่แสดง stack trace หรือข้อมูลส่วนตัว

## เปิดผ่าน GitHub หรือไฟล์ในเครื่อง

อัปโหลด index.html, style.css, app.js รุ่นล่าสุดที่ root ของ GitHub Pages แล้วเปิดหน้าเว็บ ระบบส่งต่อไป Apps Script URL ที่ตั้งไว้ใน HOSTED_APP_URL อัตโนมัติ ไม่มีหน้ากลาง ไม่แสดงช่องรหัสบนหน้าที่ไม่มี google.script.run และไม่ส่ง path/query/hash/รหัสของหน้าต้นทางไปปลายทาง หากสร้าง deployment URL ใหม่ให้แก้ HOSTED_APP_URL ใน app.js และ sync AppsScript/app.html ใหม่

ชุดนี้แก้ source ภายในเครื่อง ไม่ได้อัปโหลด GitHub หรือ Deploy GAS ให้อัตโนมัติ ฟีเจอร์ใหม่จะใช้จริงได้เมื่ออัปเดต HTML app/style บน Apps Script และ Deploy New version ตามคู่มือเดิม

ตรวจการส่งต่อเพิ่มผ่าน 7 startup cases และ Chrome จริง โดย intercept คำขอปลายทางก่อนออกเครือข่าย ยืนยันว่าไม่ได้ส่งคำขอไปข้อมูลจริง ไม่มีรหัสใน query และเมื่ออยู่ใน GAS ไม่วน redirect ชุด regression เดิม 42 กรณีและ responsive 21 จุดยังผ่าน
