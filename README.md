# My Health Tracker — GitHub Pages + Apps Script API

หน้าแอปทำงานบน **GitHub Pages โดยตรง** รักษา URL ของ GitHub ไว้ ไม่มี iframe ของ Google ไม่มีการส่งต่อหน้าไป /exec จึงไม่มีแถบ “แอปพลิเคชันนี้สร้างโดยผู้ใช้ Google Apps Script” บนหน้า GitHub ส่วน Apps Script ทำหน้าที่รับส่งข้อมูล Google Sheets ผ่าน POST API เบื้องหลัง

เปิดหน้าเว็บ → กรอกรหัส **Admin1234** ใน modal เดิม → backend ตรวจรหัส → โหลด Dashboard ไม่มี username, Landing/Welcome/Splash/Demo/Preview หรือ Google sign-in สำหรับผู้ใช้งานประจำ หากเปิด URL /exec โดยตรงยังเป็นหน้า Apps Script แบบสำรองและ Google อาจแสดงแถบตามปกติ

## สถานะจริง

- รุ่น Interactive Dashboard Motion Graphics วันที่ 15 ธันวาคม 2026: สรุปข้อมูลตามบริบท ตารางค่าเฉลี่ยรายวัน และ Motion ที่หยุดได้; ดูการเปลี่ยนแปลงและผลทดสอบใน MOTION_DASHBOARD_VERIFICATION.md ส่วนผลตรวจรุ่น 11 ธันวาคมเก็บใน UX_UI_VERIFICATION.md
- Spreadsheet ID ที่ผู้ใช้ยืนยันแล้ว: 1yZPBblfKjWT1OUmtF4QEju9L7f6qKXwiUJsoHBeiB5I คงไว้ใน Code.gs ทั้งสองชุด ไม่มีการแก้ข้อมูลจริง
- ทดสอบ Chrome จาก origin localhost เรียก deployment URL จริงด้วย POST probe ที่ไม่มีรหัสและไม่มีคำสั่งข้อมูล อ่าน CORS response ได้ HTTP 200 ผ่าน redirect ไป script.googleusercontent.com โดยตอบปฏิเสธสิทธิ์ ไม่มีการอ่านหรือเขียนข้อมูลสุขภาพ
- ตรวจวันที่ 11 ธันวาคม 2026: GitHub Pages เดิมยืนยันรหัสผ่านและโหลด Dashboard จาก Apps Script API ได้แล้ว การทดสอบรอบ UX/UI อ่านข้อมูลจริงเท่านั้น; create/update/delete/saveSettings ทดสอบด้วย backend จำลอง ไม่แก้ข้อมูลสุขภาพจริง

## ไฟล์ที่จะอัปโหลด GitHub

สำหรับ GitHub Pages ต้องมี 3 ไฟล์ในโฟลเดอร์เดียวกันที่ root:

| ไฟล์ | หน้าที่ |
|---|---|
| index.html | หน้า Dashboard และช่องรหัสผ่าน |
| style.css | รูปแบบ UI ทั้งระบบ |
| app.js | ฟังก์ชันแอปและ POST API transport พร้อม URL backend ที่ตั้งไว้แล้ว |

README.md, Code.gs และโฟลเดอร์ AppsScript เก็บเป็น source เพิ่มได้ แต่ GitHub ไม่รัน Code.gs และไม่อัปเดต deployment ให้ ไม่ต้องอัปโหลด My Health Tracker.gsheet หรือไฟล์ข้อมูลสุขภาพ

## ขั้นตอนอัปเดตให้ใช้งานจริง

### 1. อัปเดต Apps Script backend ก่อน

1. เปิดโปรเจกต์ Apps Script เดิมที่ใช้ URL /exec ของคุณ
2. วาง **AppsScript/Code.gs** รุ่นล่าสุดใน Script ชื่อ Code รักษา Spreadsheet ID ที่ใช้งานจริง (ชุดในเครื่องใส่ ID ที่ผู้ใช้ยืนยันแล้ว)
3. บันทึก → **Deploy → Manage deployments → Edit → Version: New version**
4. ตั้ง **Execute as: Me / Who has access: Anyone** แบบไม่ต้องลงชื่อ Google แล้ว Deploy ใช้ URL /exec เดิมได้
5. ไม่ต้องรัน setup ใหม่หากแท็บเดิมครบและ schema ตรงอยู่แล้ว หากเป็นฐานใหม่ ให้เจ้าของรัน setup ใน editor และอนุญาตสิทธิ์ครั้งแรกโดยคง Spreadsheet เป็นส่วนตัว

POST API ใช้ Code.gs ได้โดยไม่ต้องอ่าน HTML partials หน้า GitHub ไม่มีข้อกำหนดต้องวาง HTML index/style/app ใน GAS อีกต่อไป หากต้องการเปิด /exec เป็นหน้าแอปสำรอง ให้คง/อัปเดต index/style/app จากโฟลเดอร์ AppsScript ทั้งไฟล์ (style/app มีแท็กครอบอยู่แล้ว) URL /exec แบบหน้าเว็บยังอาจมีแถบ Google ซึ่งไม่เกี่ยวกับหน้า GitHub

ไม่ต้องตั้ง GOOGLE_OWNER_EMAIL ให้รักษา Spreadsheet เป็น private อย่าแชร์ฐานข้อมูล Anyone with the link เพื่อแก้การเชื่อมต่อ

### 2. อัปเดต GitHub Pages

1. อัปโหลด **index.html, style.css, app.js** จากโฟลเดอร์หลักขึ้น repository เดิมให้ทั้งสามไฟล์อยู่ด้วยกัน
2. หากยังไม่เปิด Pages: repository Settings → Pages → Deploy from a branch เลือก branch ที่ใช้ เช่น main และ /(root) แล้ว Save
3. รอ Pages เผยแพร่รุ่นใหม่ เปิด URL GitHub Pages และ refresh แบบไม่ใช้ cache หากยังเห็นไฟล์รุ่นเก่า
4. กรอก Admin1234 ตรวจว่าข้อมูลโหลดและแถบ URL ยังเป็น GitHub ไม่เปลี่ยนเป็น script.google.com
5. ทดสอบรหัสผิด การกรอง และข้อมูลอ่านบน deployment ใหม่ก่อนทดสอบเขียนบนชีตทดสอบ ห้ามสร้างข้อมูลสมมติในฐานจริงโดยไม่ตั้งใจ

### URL backend

app.js มี **API_CONFIG.url** ตั้งเป็น URL ที่ผู้ใช้ให้ไว้แล้ว:

https://script.google.com/macros/s/AKfycbw3d9_XgeOZijR4fhpDeyruQQFlEEZjEU7ahyK2E4LkbOxrkIBhkEL1RtNM29l_DxrwpQ/exec

แก้เฉพาะเมื่อเปลี่ยน deployment URL ไม่ใส่ password หรือ health data ใน URL ไม่มีหน้าตั้งค่า URL/key ให้ผู้ใช้ การ Deploy New version ใน deployment เดิมปกติไม่ต้องเปลี่ยน URL

## การเชื่อมต่อและรหัสผ่าน

- นอก GAS ใช้ fetch POST, mode cors, credentials omit, redirect follow และ Content-Type text/plain;charset=utf-8 ส่ง JSON ใน body เพื่อให้เป็น simple request ที่อ่านคำตอบได้ ไม่ใช้ no-cors, JSONP หรือ proxy บุคคลที่สาม
- doPost ส่ง body ให้ appRequest เดิม ทุกคำสั่งต้องผ่าน password_ ก่อนเปิด Spreadsheet ใช้ SHA-256 digest ใน Code.gs ไม่มี plaintext password ฝังใน app.js
- Request: {action, requestId, password, payload}; Response: {ok, data, requestId} หรือ {ok:false, error:{code,message}, requestId} คง actions list/getSettings/create/update/delete/saveSettings และ data schema เดิม
- เมื่อเปิดใน GAS ที่มี google.script.run จะใช้ native RPC เดิมได้เป็นทางสำรอง ไม่ redirect หน้าเว็บอีกแล้ว
- รหัสอยู่ในหน่วยความจำของหน้า ส่งใน body ทุกคำสั่ง ไม่อยู่ใน query, localStorage, sessionStorage หรือ log ของแอป เมื่อออกจากหน้าหรือถูกปฏิเสธสิทธิ์จะล้าง cache/รหัสในหน้า
- ผู้ใช้ยอมรับการใช้รหัสร่วม Admin1234 แล้ว ผู้ทราบหรือเดารหัสได้มีสิทธิ์อ่านและแก้ข้อมูล รหัสนี้คาดเดาง่ายและรุ่นนี้ไม่มี rate limiting จึงไม่ควรอธิบายว่าเป็นระบบความปลอดภัยระดับองค์กร รักษา Spreadsheet และสิทธิ์ editor ให้เป็นส่วนตัว
- setup ยังคงจำกัด active Google identity ให้ตรง effective identity ของเจ้าของที่รันจาก editor ไม่ใช้รหัสแอปเพื่อแก้ schema ผ่าน UI
- Timeout 30 วินาที HTTP error, CORS error, HTML แทน JSON หรือ response รุ่นเก่า จะไม่แสดงสำเร็จ คงแบบฟอร์ม/คำขอไว้ให้ลอง requestId เดิม กรณีรหัสผิดจะแสดงข้อผิดพลาดใน modal เดิม ไม่เพิ่ม login flow

Google Content Service ส่งผลลัพธ์ผ่าน redirect ไป script.googleusercontent.com จึงต้อง follow redirect และอ่านผลจริง ไม่ถือ opaque response เป็นผลสำเร็จ: [Google Content Service](https://developers.google.com/apps-script/guides/content)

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

ฟีเจอร์ Blueprint ไม่เพิ่มคอลัมน์ ส่วนรุ่น GitHub นี้เพิ่ม POST transport ที่เรียก handler เดิม รักษาน้ำหนัก/BMI และรหัสเดิม ไม่เพิ่ม Phase 3, Lab Results, ข้อมูลสมาชิกครอบครัว, PWA หรือระบบเตือนเวลา รายการยา/อาหาร/แขนที่วัดยังไม่ใช่ข้อมูล structured แยกชีต สามารถระบุในหมายเหตุเดิมได้

ใช้ขั้นตอนอัปเดต GitHub/API ด้านบนเป็นหลัก ถ้าต้องการคงหน้า /exec ไว้เป็นทางสำรอง ให้อัปเดต HTML app/style ด้วยชุด AppsScript ล่าสุด ไม่ต้องรัน setup ใหม่เพราะ schema ไม่เปลี่ยน

## UX/UI และ Interactive Dashboard รุ่นล่าสุด

ปรับตามภาพอ้างอิงล่าสุดเป็น **พื้นหลังมิ้นต์–ครีม–ชมพูอ่อน การ์ดขาวโปร่ง และม่วงเป็นสีเน้น** ใช้ตัวอักษรเข้มขึ้นและใหญ่ขึ้น ตัวเลขหลักชัดเจน พื้นหลังไล่สีแบบนุ่ม การ์ดโปร่งใส/blur และ interaction รองรับ reduced motion สีสถานะทางสุขภาพยังมีข้อความประกอบ ไม่ใช้สีแบรนด์เป็นข้อสรุปทางคลินิก

- การ์ด KPI 4 ประเภทกดเลือกกราฟได้: ความดัน น้ำตาล น้ำหนัก/BMI และชีพจร ค่าบนการ์ดเป็นรายการล่าสุดของแต่ละบริบท กราฟ/เส้นย่อใช้ช่วงวันที่เลือก โดยมีคำอธิบายแยกไว้บนหน้า
- เลือก 7/14/30/90 วัน หรือกำหนดวันที่เอง และเปิดเปรียบเทียบค่าเฉลี่ยกับช่วงก่อนหน้าที่มีจำนวนวันเท่ากัน ใช้ข้อมูลจริงทั้งสองช่วงพร้อม sample counts ไม่อนุมานผลสุขภาพจากทิศทางตัวเลข
- ตัวกรองความดันเช้า/เย็น/อื่น น้ำตาลแยก Type และน้ำหนัก/BMI แยกหน่วย เส้น SYS/DIA เปิดปิดได้โดยต้องเหลืออย่างน้อยหนึ่งเส้น แสดง/ซ่อนเส้นเป้าหมายที่ผู้ใช้กำหนดไว้
- จุด SVG เป็นค่าเฉลี่ยรายวัน เว้นเส้นวันที่ขาด รองรับ hover tooltip, แตะจุด/พื้นที่กราฟ, ลูกศรซ้าย/ขวาและ Home/End/Enter พร้อม roving keyboard focus และรายละเอียดวันที่เลือก
- เปิดประวัติวันนั้นพร้อมตัวกรองวันที่/ประเภท/บริบทที่ตรงกันได้ ปฏิทินแสดงจำนวนบันทึกจริงใน 14 วันท้ายของช่วง วันที่ไม่มีข้อมูลยังว่างและไม่สร้างค่าทดแทน
- วงแหวนแสดงสัดส่วนผ่านเป้าหมายส่วนตัวพร้อมตัวหาร ไม่ใช่คะแนนสุขภาพ ไม่มีเป้าหมาย/ไม่มีตัวอย่างให้แสดง unavailable แทน 0% และไม่มีเป้าหมายชีพจรอัตโนมัติ
- การสำรวจ Dashboard ใช้ cache ในหน่วยความจำ ไม่มี API เพิ่มหรือการเขียนข้อมูลจากการเลือกกราฟ คง schema/Code.gs/รหัสผ่านและ transport API เดิม

ทดสอบ Chrome ผ่านฟังก์ชันเดิม 42 กรณี, Interactive 24 กรณี และตรวจ touch input จริง/tooltip ขอบจอ 360px/keyboard tabs/reduced motion พร้อม responsive เดิม 21 จุด ข้อมูลกราฟหลายวันในชุดทดสอบเป็นข้อมูลจำลองในหน่วยความจำ ไม่ได้บันทึกลงชีตจริง ตรวจภาพ desktop/mobile แล้ว

**อัปเดต UI รอบนี้:** อัปโหลด index.html, app.js และ style.css จากโฟลเดอร์หลักแทนบน GitHub แล้ว refresh แบบไม่ใช้ cache ไม่ต้องเปลี่ยน Code.gs หรือ Deploy backend ใหม่ หากยังเปิด /exec เป็นหน้าเว็บสำรองให้คัดลอก HTML index/app/style จาก AppsScript แล้ว Deploy เฉพาะในกรณีนั้น

## ผลทดสอบล่าสุด

- Backend regression 16 กลุ่มผ่าน: setup/schema, BP/glucose/BMI, CRUD, soft delete, UUID/idempotency, stale versions, settings/history preservation, auth, formula/XSS/date/timezone
- POST API ตรวจทุก action ว่ารหัสหาย/ผิดถูกปฏิเสธ รหัสถูกทำงานโดยไม่มี Google identity ตรวจ malformed body, requestId และ duplicate create ไม่ซ้ำ
- Chrome ทดสอบหน้าเว็บไม่มี google.script.run ผ่าน 42 กรณีหลัก โดย frontend และ API อยู่คนละ origin จริงใน localhost, API ตอบ redirect 302 และ JSON ที่ปลายทาง, ไม่เกิด OPTIONS preflight
- ตรวจเพิ่ม HTTP 503, HTML แทน JSON, backend รุ่นเก่า, response หายหลัง commit, รหัสผิด, คง URL ของ frontend และไม่มี Google iframe/banner/redirect
- Responsive ผ่าน 21 จุด: 7 หน้าที่ 360/768/1280px ไม่มี page-wide overflow
- native RPC ของ GAS ยังผ่านชุดเดิม 42 กรณีหลัก/21 responsive checks
- XLSX ตรวจ ZIP CRC/XML/5 ชีตและค่าเฉลี่ยเทียบ raw rows รวม blank/Thai/literal text แล้ว ยังไม่ได้เปิด Microsoft Excel จริง
- CORS probe ไป URL จริงอ่านได้ตามสถานะด้านบน แต่ชุด CRUD ทั้งหมดใช้ชีตจำลอง ไม่ใช่ผลยืนยัน live CRUD หรือ GitHub deployment จริง

สคริปต์ทดสอบใน TEMP: mht-password-regression.cjs, mht-post-api-tests.cjs, mht-github-transport-errors-browser.cjs, mht-native-rpc-regression.cjs, mht-verify-xlsx.py, mht-real-cors-probe.cjs ไม่เป็น runtime dependency

## ข้อมูลและความถูกต้องที่คงเดิม

LockService, expectedVersion/UpdatedAt, UUID, การคำนวณฝั่ง server, whitelist fields/enums, XSS escaping และ formula escaping ใน Sheets/CSV ไม่เปลี่ยน Request receipts อายุ 24 ชั่วโมง เก็บ hash/ID/version ไม่มี payload สุขภาพ คำขอหมดอายุถูกปฏิเสธ ไม่สร้างซ้ำอัตโนมัติ หากปิดหรือ reload หน้าขณะรอผลจน requestId หาย ต้องตรวจประวัติก่อนส่งรายการใหม่

Soft delete เก็บต้นฉบับในชีตและกรองออกจากทุกมุมมอง เปลี่ยนส่วนสูงใน Settings ไม่เปลี่ยน BMI เก่า ค่าว่างไม่ใช้ศูนย์แทน น้ำตาลแยกบริบทเสมอ กราฟไม่เชื่อมข้ามวันที่ไม่มีข้อมูล ไม่มีข้อมูลตัวอย่างในแอป ไม่มีการวินิจฉัยหรือปรับยา

## แก้ปัญหา

- คำตอบ API รุ่นเก่า / ไม่ครบ: วาง AppsScript/Code.gs ใหม่และ Deploy New version ก่อน ไม่ใช่แก้รหัสในหน้าเว็บ
- คำตอบไม่ใช่ข้อมูล API / CORS/network error: ตรวจ /exec URL และ Anyone แบบ anonymous รวมถึงอินเทอร์เน็ต/นโยบายบัญชี อย่าเปลี่ยน fetch เป็น no-cors เพราะอ่านผลไม่ได้
- ยังถูกส่งไป Apps Script: GitHub ยังใช้ app.js รุ่นเก่า ให้อัปโหลดไฟล์ล่าสุดและ refresh แบบไม่ใช้ cache
- ยังมีแถบ Google: ตรวจว่ากำลังเปิด URL GitHub ไม่ใช่ /exec หน้าใหม่ไม่มี iframe หรือ redirect
- รหัสผ่านผิด: ตรวจตัวพิมพ์ใหญ่เล็ก ไม่มีช่องว่างนำ/ท้าย Backend เป็นผู้ตรวจรหัส ไม่ต้องเปลี่ยน HTML
- SETUP_REQUIRED: ตรวจ Spreadsheet ID ใน Code.gs ที่ Deploy
- SCHEMA_CONFLICT: ตรวจหัวตาราง ห้ามเขียนทับข้อมูลเพื่อให้ผ่าน
- HTML_FILE_...: มีผลเฉพาะเมื่อเปิดหน้า /exec แบบสำรอง ตรวจ HTML index/style/app ให้ครบ

## ดูแลและอัปเดต

Source หลักอยู่ที่โฟลเดอร์หลัก โฟลเดอร์ AppsScript เป็นชุดคัดลอกสำหรับ GAS โดย Code.gs ทั้งสองที่ต้องตรงกัน app.html/style.html เป็นสำเนา app.js/style.css ที่ครอบแท็กไว้ อัปโหลดหน้าเว็บไป GitHub ไม่ได้ Deploy backend อัตโนมัติ และการ Deploy backend ไม่ได้อัปโหลด GitHub อัตโนมัติ

สำรอง Spreadsheet แบบ private และทดสอบในสำเนาก่อนเปลี่ยน backend รักษา schema เดิม ถ้าแก้เฉพาะ UI ให้อัปโหลดสามไฟล์หน้าเว็บ ถ้าแก้ backend ให้ Deploy Code.gs ด้วย หากใช้ /exec เป็นหน้าแอปสำรองให้อัปเดต HTML partials ด้วย

ถ้าเปลี่ยนรหัสในอนาคต เปลี่ยน CONFIG.PASSWORD_SHA256 เป็น SHA-256 hex ของรหัสใหม่และ Deploy New version หน้า UI ส่งรหัสที่กรอกให้ server จึงไม่มี plaintext password ใน app.js ที่ต้องแก้

ปรับโทนพาสเทลล่าสุดแล้วทั้งปุ่ม เมนู การ์ด พื้นหลัง popup และกราฟ โดยไม่แก้การทำงานหรือ backend ชุดทดสอบเดิม 42 กรณี/Interactive 24 กรณี พร้อม touch/keyboard/reduced motion และ responsive 21 จุดยังผ่าน ตรวจภาพสีใหม่แล้ว การอัปเดต GitHub ใช้ app.js และ style.css รุ่นล่าสุดสองไฟล์เท่านั้น

## ความอ่านง่ายตามคำขอล่าสุด

ใช้สีตามภาพอ้างอิง: มิ้นต์ #E8FBF6 → ครีม #FDFDE9 → ชมพู #FCF0F7, accent ม่วง #7867C5 และตัวอักษร navy #27263E ตัวอักษรหลัก 16–17px หัวข้อ 20–36px ตัวเลข KPI 31–42px เพิ่มความเข้มของชื่อช่อง ปุ่ม ตาราง รายละเอียด และ tooltip

ตัดคำเกริ่น สโลแกน subtitle/breadcrumb ภาษาอังกฤษ คำแนะนำการกดกราฟ ข้อความอธิบายซ้ำ และรายละเอียดการทำงานภายในออกจาก UI คง label/หน่วย/บริบท/วันเวลา จำนวนตัวอย่าง สถานะ ข้อผิดพลาด และคำเตือนสุขภาพจริง ส่วนวิธีวัดยังอยู่ใน details ที่เปิดอ่านได้

รอบนี้ index.html เปลี่ยนด้วย จึงต้องอัปโหลดทั้ง 3 ไฟล์หน้าเว็บ ไม่ใช่แค่ CSS/JS ทดสอบ regression เดิม 42 กรณี Interactive 24 กรณี touch/keyboard/tooltip/reduced-motion และ responsive 21 จุดผ่าน ตรวจภาพ desktop/mobile แล้ว ไม่มีการแก้ API/Code.gs หรือข้อมูลจริง


## ค่าเริ่มต้นของเป้าหมายที่ผู้ใช้เลือก

หน้าตั้งค่าเติมเฉพาะช่องว่าง: SYS 130, DIA 80 mmHg, น้ำตาลอดอาหารขอบบน 130 และหลังเริ่มอาหาร 2 ชั่วโมง 180 mg/dL ไม่มีการเขียนลง Sheets อัตโนมัติ ต้องกดบันทึกการตั้งค่าเพื่อใช้กับ Dashboard/Analytics/รายงาน ค่าตัวเลขเดิมคงไว้ ส่วนสูงและน้ำหนักเป้าหมายไม่ถูกสมมติ

การเทียบเป้าหมายใช้ SYS < ค่าที่ตั้ง และ DIA < ค่าที่ตั้ง; อดอาหาร 80 ≤ ค่า ≤ ขอบบนที่ตั้ง; หลังอาหาร 2 ชั่วโมงค่า < ขอบบนที่ตั้ง ทั้งสถานะและเปอร์เซ็นต์ใช้เกณฑ์เดียวกัน (เปลี่ยนการเทียบความดัน/หลังอาหารจาก ≤ เป็น < ตามเกณฑ์ที่เลือก) ยังคงคำเตือนน้ำตาลต่ำ <70 และข้อยกเว้นเวลาหลังอาหารไม่ตรง 2 ชั่วโมง ไม่เปลี่ยนบันทึกการวัดหรือ schema/API

เกณฑ์อ้างอิงควบคุมโรคสำหรับผู้ใหญ่ทั่วไป ไม่ใช่การวินิจฉัยหรือเป้าหมายเฉพาะบุคคล ปรับตามทีมรักษา:
- AHA: https://www.ahajournals.org/doi/10.1161/CIR.0000000000001356
- CDC: https://www.cdc.gov/diabetes/treatment/

อัปโหลด app.js ไป GitHub เท่านั้นสำหรับรอบนี้; หากใช้หน้า /exec สำรอง ให้อัปเดต app HTML ด้วย AppsScript/app.html แล้ว Deploy New version ไม่ต้องแก้ Code.gs


## Interactive Dashboard Motion Graphics — 15 ธันวาคม 2026

เพิ่มการเคลื่อนไหวแบบจบในตัวของการ์ด กราฟ SVG และวงแหวนเมื่อเปลี่ยนมุมมอง ตัวเลขแสดงค่าจริงทันที ไม่วิ่งผ่านค่าระหว่างทาง ไม่มีเอฟเฟกต์วนซ้ำ ปุ่ม “ลดการเคลื่อนไหว” และการตั้งค่าของระบบปฏิบัติการหยุด Motion ได้ บันทึกเฉพาะตัวเลือก Motion ในเบราว์เซอร์ ไม่บันทึกรหัสหรือข้อมูลสุขภาพ

สรุปค่าเฉลี่ย ต่ำสุด สูงสุด และจำนวนวันที่มีค่าที่วัดตามช่วง/บริบทปัจจุบัน เปิด “ข้อมูลรายวันในกราฟ” เพื่อดูตารางค่าเฉลี่ยรายวันแล้วเลือกวันไปยังรายละเอียดได้ กราฟยังเว้นวันที่ไม่มีข้อมูลและแยกชนิดน้ำตาลตามเดิม

ชุดทดสอบที่ทำซ้ำได้: ต้องมี Node.js และ Google Chrome จากนั้น `npm ci` และ `npm run test:motion` ชุดทดสอบใช้ API จำลองทั้งหมด ภาพและผลตรวจถูกเก็บใน TEMP/health-motion-results ไม่เข้าถึงข้อมูลจริงและไม่เป็น dependency ของหน้าเว็บ GitHub Pages
