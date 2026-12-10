# NiSE Assessment - Transition Plan และแผนระยะที่ 2

## เป้าหมาย

ทำให้เว็บ NiSE Assessment เป็น Static Read-only สำหรับช่วงเปลี่ยนผ่าน โดยอ่านข้อมูลจากไฟล์ JSON ใน `data/` แล้วนำเสนอเป็นรายงาน ตาราง และกราฟ พร้อมเตรียมแผนระยะที่ 2 สำหรับปรับปรุง UX/UI, Security, GitHub/Cloudflare และย้ายข้อมูลไปยังระบบฐานข้อมูลเมื่อเจ้าของงานอนุมัติ

**สถานะปัจจุบัน:** เว็บที่ทำเสร็จแล้วเป็น Static Read-only; JSON ที่สร้างจาก GAS/Google Sheets และรูปที่อ้างอิงจาก Google Drive เป็นแหล่งข้อมูลสำหรับหน้าเว็บช่วงเปลี่ยนผ่าน แผนระยะที่ 2 ด้านล่างเป็นข้อเสนอและยังไม่เปลี่ยนระบบจริงหรืออนุญาตให้หน้าเว็บเขียนข้อมูล

## ขอบเขตและหลักการ

- ดูคำอธิบายข้อมูลและสูตรคำนวณ NiSE ได้ที่ [docs/score-calculation.md](docs/score-calculation.md)
- เว็บใหม่อ่านข้อมูลเท่านั้น ห้ามบันทึกหรือแก้ไขข้อมูลต้นทาง
- ใช้ JSON ที่สร้างจากข้อมูล GAS/Sheets เป็นแหล่งข้อมูลสำหรับรายงาน
- แสดงข้อผิดพลาดเมื่อไฟล์หาย อ่านไม่ได้ หรือมีรูปแบบไม่ถูกต้อง ห้ามแทนข้อมูลจริงด้วยข้อมูลตัวอย่างโดยไม่แจ้งผู้ใช้
- รักษารูปแบบรายงานและการคำนวณเดิมเท่าที่ข้อมูล Static รองรับ
- แยก HTML, CSS, JavaScript และไฟล์ภาษาออกจากกันตามข้อกำหนดใน `agent.md`
- ดำเนินงานตามขั้นที่เจ้าของงานอนุมัติ; ขั้นที่ 1–4 ดำเนินการและตรวจสอบแล้ว
- งานเตรียมบ้านในระยะที่ 2 ต้องไม่ทำให้เว็บปัจจุบันเขียนข้อมูลหรือแสดงข้อมูลจริงที่ผู้ใช้ไม่มีสิทธิ์เห็น
- การเลือกฐานข้อมูล, การเปิดระบบ Authentication/Authorization, การย้ายข้อมูล และการเปิดโหมดเขียน ต้องผ่านจุดอนุมัติแยกจากกัน

## สถานะที่พบก่อนเริ่มงาน

- `index.html` มี CSS และ JavaScript รวมอยู่ในไฟล์เดียว และยังมีทั้งเส้นทาง `google.script.run` กับข้อมูลจำลอง `DEMO`
- `decode.py` ระบุไฟล์ต้นทาง 6 กลุ่ม: `g1`, `g2`, `g3`, `g4`, `ea` และ `trm`
- เจ้าของงานยืนยันว่า `ea.txt` ว่างจากต้นทาง ดังนั้นการไม่มี `ea.json` เป็นสถานะที่ถูกต้อง ห้ามสร้างไฟล์ว่างหรือข้อมูล EA ขึ้นมาแทน
- ผลตรวจเบื้องต้นพบ JSON 5 ไฟล์: `g1.json`, `g2.json`, `g3.json`, `g4.json` และ `trm.json`
- ก่อนเปลี่ยนผ่าน ยังไม่ทราบว่าข้อมูลประกอบรายงานจาก GAS อยู่ใน JSON ครบหรือไม่; การตรวจภายหลังยืนยันว่ามีข้อมูล KPI และ `acts` แต่ไม่มี roster ผู้ประเมิน

## แผนดำเนินงานและจุดตรวจ

### ขั้นที่ 1: ยืนยันชุดข้อมูลและสัญญาข้อมูล — ตรวจชุด JSON เสร็จแล้ว

- ยืนยันจากเจ้าของงานว่า `ea.txt` ว่างและไม่มี JSON EA ที่ต้องสร้าง
- ตรวจพบว่า `g1.json`–`g4.json` มี 113 records ต่อไฟล์และ ID ชุดเดียวกัน; `trm.json` มี 112 records ซึ่งเป็น subset ของชุดนั้น
- เปรียบเทียบ fields ของ records ที่ ID ตรงกัน: ไม่พบความต่างระหว่างไฟล์ จึงใช้การรวมแบบ deduplicate ด้วย `id` ได้; หากพบ ID ซ้ำแต่เนื้อหาต่างกันในอนาคต ต้องหยุดและแจ้ง error
- ตรวจทั้ง 5 ไฟล์: ไม่มี duplicate ID ภายในไฟล์, ทุก record มี metadata หลัก, `scores` มี 73 ค่าและเป็น 0/1, และ `notes`, `photos`, `k` เป็น object
- ตรวจ schema เพิ่มเติม: มี `acts` ใน records ด้วย ซึ่งหน้าปัจจุบันใช้กับ Action Plan
- การเลือกข้อมูลสำหรับเว็บภายหลัง: ใช้ `data/g1.json` เป็นแหล่งเดียวและแสดงเฉพาะ `type: "Self"`; จาก 113 records มี Self 93 records และ Master 20 records
- `data/manifest.json` ระบุ `g1.json` เพียงไฟล์เดียว; ไม่อ่าน `g2`, `g3`, `g4` หรือ `trm` ซ้ำ และไม่ต้องมี `ea.json` เมื่อไม่มีข้อมูลต้นทาง
- ตรวจสอบความหมายที่เจ้าของงานให้มาเทียบกับข้อมูลและโค้ด:
  - `date` ใช้กรองวันตรวจ และ `ts` ใช้เรียงลำดับรายการล่าสุด สอดคล้องกับคำอธิบาย
  - `type` ที่พบคือ `Self` และ `Master`; โค้ดเดิมรองรับสองค่านี้
  - `scores` มี 73 ค่า ตรงกับ checklist ปัจจุบัน และค่าคะแนนเป็น binary
  - keys ของ `notes`/`photos` เป็นหมายเลขหัวข้อ 1–31 ที่ผูกกับ topic ใน checklist ไม่ใช่ตำแหน่ง score ทั้ง 73 ข้อ
  - โค้ดคำนวณ `ms / hc` เป็นอัตรา Multi-skill; จึงใช้ `ms` เป็นตัวตั้งและ `hc` เป็นตัวหาร ไม่ใช่แสดง `ms` เป็นเปอร์เซ็นต์โดยตรง
  - `h1` ไม่ได้เป็น field ที่ไม่ถูกใช้: โค้ดเดิมนำไปแสดง/เปรียบเทียบในรายงาน แต่ความหมายทางธุรกิจยังต้องยืนยัน
  - `k` ใช้ค่า Target/Actual คำนวณ Hit; ความหมายเชิงธุรกิจที่ละเอียดของ PTP และ `ext` ยังยืนยันจากโค้ดอย่างเดียวไม่ได้
  - `id` ถูกใช้ระบุ record สำหรับอัปเดต KPI; ไม่พบการลบ record จากหน้าเว็บเดิม
- การรวมไฟล์กลุ่มเดิมได้ 113 unique record IDs จาก 564 source rows; สำหรับเว็บปัจจุบัน Reader เลือกเฉพาะ Self จึงเหลือ 93 records

**ข้อจำกัดข้อมูลที่ยังคงอยู่:** BU อนุมานจาก prefix ของชื่อไลน์; ไม่มี roster ใน JSON จึงไม่แสดงจำนวนผู้ประเมินที่คาดหวัง; ความหมายเชิงธุรกิจของ H1, PTP และ `ext` ยังไม่ยืนยัน จึงไม่ตีความเพิ่มจากข้อมูลที่มี

### ขั้นที่ 2: แยกชั้นอ่านข้อมูล Static — เสร็จแล้ว

- เพิ่ม `data/manifest.json` โดยระบุ `g1.json` เป็นแหล่งเดียวสำหรับเว็บ
- ปรับ `decode.py` ให้เขียน manifest สำหรับเว็บเฉพาะเมื่อ decode `g1.json` สำเร็จ; การ decode ไฟล์กลุ่มอื่นยังคงทำงานตามเดิม
- เพิ่ม `data-reader.js` ซึ่งโหลด manifest/JSON ผ่าน `fetch()`, ตรวจ HTTP/schema, เลือก Self, deduplicate ID และปฏิเสธ ID ซ้ำที่ข้อมูลขัดแย้ง
- เพิ่ม API อ่านข้อมูล `load()`, `getAudits(from, to)` และ `getKPI(from, to)`; ไม่มี API สำหรับเขียนข้อมูล
- เพิ่ม `getActions(date)` เพื่ออ่าน Action Plan ที่ฝังอยู่ใน Self records
- เพิ่ม tests สำหรับการกรอง Self, กรองวัน, KPI/config/actions, duplicate ID, schema/path ผิด, JSON ผิดรูปแบบ, manifest-listed file หาย และ dataset ว่าง

**ผลตรวจ:** `node --test tests/data-reader.test.js` ผ่าน 9/9 tests; `decode.py` ผ่าน syntax check; HTTP local server โหลดได้ 93 Self records ที่มี ID ไม่ซ้ำจาก `g1.json`

### ขั้นที่ 3: ปรับหน้าเว็บเป็น Read-only — เสร็จแล้ว

- ย้าย CSS, JavaScript และ dictionary ภาษาออกจาก `index.html` เป็น `styles.css`, `data-reader.js`, `locales.js` และ `app.js`
- หน้าเริ่มต้นเป็น Overview สำหรับเลือก BU; รายงานเริ่มช่วงวันที่จากวันที่ล่าสุดใน JSON (`2026-12-02`)
- ปิด route และซ่อน UI แบบประเมิน; ถอด Admin/QR controls และเปิด Executive โดยไม่ต้องใช้รหัส Admin
- จำกัด `call()` ไว้เฉพาะ `getConfig`, `getAudits`, `getKPI` และ `getActions`; operation อื่นถูกปฏิเสธ
- คง Daily, Line Result, Action Plan, Summary W/M และ Executive ในโหมดอ่านอย่างเดียว; ปิดช่องแก้ Action และ KPI
- ไม่แสดงจำนวน roster ที่ไม่มีใน JSON เป็น `0`; แสดง `–` หรือไม่แสดงตัวหาร
- แจ้งผู้ใช้เมื่อโหลดข้อมูล Static ไม่สำเร็จ และไม่มีข้อมูลตัวอย่างเป็น fallback

**จุดตรวจ:** ไม่พบ `google.script.run`, `DEMO`, ปุ่ม Admin หรือปุ่ม QR ในไฟล์หน้าเว็บ/แอป; reader มีเฉพาะ operations อ่านข้อมูล

### ขั้นที่ 4: ตรวจสอบผลลัพธ์และถดถอย — เสร็จแล้ว

- ยืนยันจาก `g1.json`: 113 records รวม, 93 Self, 20 Master; เว็บอ่าน 93 Self records ที่มี ID ไม่ซ้ำ
- ทดสอบ reader สำหรับ JSON/manifest/file/schema ที่ผิดหรือหาย และ dataset ว่าง
- ตรวจ default date และ Daily, Line Result, Action Plan, Summary W/M และ Executive ผ่าน local HTTP server; ทดลอง deep link `#assess` แล้วไม่เปิดหน้าเขียนข้อมูล
- ตรวจ Action Plan: ข้อมูล/รูป/หมายเหตุแสดงได้ แต่ฟิลด์แก้ไขถูก disable
- ตรวจ daily report ว่าไม่แสดง denominator `0` สำหรับ roster ที่ไม่มีใน JSON
- ตรวจ browser console: ไม่พบ error; ไม่พบ request สำหรับเขียนข้อมูล; JSON/manifest และรูปหลักฐานที่แสดงใน Action Plan ถูกอ่านด้วย GET เท่านั้น (รูปหลักฐานโหลดจาก Google Drive)
- ตรวจ JavaScript ด้วย `node --check` สำหรับ `app.js`, `locales.js`, `data-reader.js` และ tests; ตรวจ syntax `decode.py` ผ่าน

**ผลตรวจ:** test suite ผ่าน 9/9; หน้ารายงานแสดงวันล่าสุด 02/12/2026 และ Executive เปิดได้โดยไม่ใช้รหัสผ่าน

## แผนระยะที่ 2: เตรียมระบบให้พร้อมก่อน Migration

เจ้าของงานเลือก Supabase (PostgreSQL + Auth + Storage) และ Cloudflare Pages แล้ว; รายละเอียด schema, Free Plan, compression/retention และขั้นตอน migration ในส่วนนี้เป็นแผนดำเนินงานที่ต้องยืนยันตามจุดอนุมัติ ไม่ใช่การอนุมัติให้ย้าย production data, เปิดการเขียน หรือลบรูปจริง เว็บปัจจุบันยังคง Read-only

### 2.1 สถาปัตยกรรมเป้าหมายที่เลือก

**เจ้าของงานเลือกแล้ว:** Supabase (PostgreSQL + Auth + Storage) เป็นระบบข้อมูลหลัก และ Cloudflare Pages เป็น hosting สำหรับเว็บ โดยใช้ GitHub เป็น source control และ CI/CD. Firestore และ Cloudflare D1/R2 ไม่ใช่ตัวเลือกที่กำลังพิจารณาในแผนปัจจุบัน เว้นแต่เจ้าของงานจะเปิดการตัดสินใจใหม่

เหตุผลด้านความเหมาะสม: ข้อมูล NiSE มีความสัมพันธ์ระหว่างแบบประเมิน, คำถาม/หัวข้อ, auditor, line, คะแนน, action และรูปภาพ; PostgreSQL รองรับ foreign keys, constraints และ SQL reporting; Supabase รวม Auth และ Storage ในแพลตฟอร์มเดียว ส่วน Cloudflare Pages รองรับการเผยแพร่ frontend จาก GitHub พร้อม Preview deployment

**สถาปัตยกรรมเป้าหมาย:**

```text
Viewer (ไม่ต้อง sign-in; เข้าถึงได้เฉพาะรายงานที่อนุมัติให้เปิดเผย)
  └── Cloudflare Pages ── Supabase PostgreSQL (public-safe read policies/views)

Auditor/Admin (ต้อง sign-in)
  └── Cloudflare Pages ── Supabase Auth + PostgreSQL + private Storage
```

- การเข้าถึงข้อมูลจาก browser ใช้ publishable/anon key ร่วมกับ RLS ที่ทดสอบแล้วเท่านั้น; ห้ามใส่ `service_role` key, database password หรือ secret ในไฟล์ frontend, GitHub repository หรือ build artifact
- Viewer ไม่ต้อง sign-in ตามที่เจ้าของงานกำหนด; ต้องถือว่าข้อมูลที่ Viewer อ่านได้เป็นข้อมูลที่เปิดเผยต่อผู้ใช้อินเทอร์เน็ตทั่วไป และอนุญาตด้วย RLS/view เฉพาะ field/records ที่ผ่านการจัดชั้นข้อมูลแล้ว ไม่ใช้การซ่อน UI เป็น security boundary
- Auditor/Admin ต้อง sign-in และถูกบังคับสิทธิ์ที่ฐานข้อมูล/API; รูปหลักฐานใน private Storage ไม่เปิดให้ Viewer แบบ anonymous โดยปริยาย ใช้ signed URL/authenticated access สำหรับผู้มีสิทธิ์เท่านั้น
- ใช้ migration files ที่ version control ได้สำหรับ schema; มี dev/staging/prod แยกกันและใช้ secrets แยกตาม environment
- ก่อนนำข้อมูลจริงเข้า ให้ทำ proof of concept ที่ทดสอบ public Viewer โดยไม่ sign-in, Auth/RLS ของ Auditor/Admin, query รายงานหลัก, การอัปโหลด/อ่านรูป และค่าใช้จ่ายโดยประมาณ; การเลือกแพลตฟอร์มนี้ไม่ได้เท่ากับอนุมัติ production migration หรือเปิดระบบเขียน
- ใช้ Supabase Free Plan ในช่วงเริ่ม production ประมาณ 3 เดือน แล้ววางแผนย้าย PostgreSQL, Auth และไฟล์ใน Storage ไปยัง server ของบริษัท; Cloudflare Pages คงเป็น frontend ตามแผนปัจจุบัน เว้นแต่บริษัทกำหนดอย่างอื่น
- ก่อนเริ่ม production ต้องยืนยัน server ปลายทางของบริษัท (ผู้ดูแล, PostgreSQL version/การเชื่อมต่อ, Auth/SSO, object/file storage, backup และ network/security); ออกแบบ schema และ export process ให้พกพาได้ และซ้อมย้ายก่อนครบช่วง 3 เดือน
- ตรวจสอบ limits, pricing, backup/recovery และนโยบาย Supabase Free Plan ณ เวลาจะเริ่มใช้จริง; ห้ามถือว่าเพดาน Free Plan คงที่หรือรองรับ production ได้โดยไม่ตรวจสอบ

### 2.2 ผู้ใช้ บทบาท และสิทธิ์

| บทบาท | สิทธิ์ที่เสนอ |
|---|---|
| ผู้ชม (Viewer) | ไม่ต้อง sign-in; อ่านรายงาน/ผลที่เจ้าของงานอนุมัติให้เปิดเผยแบบสาธารณะเท่านั้น; ไม่มีสิทธิ์สร้าง แก้ไข หรือลบข้อมูล และไม่มีสิทธิ์ดูรูปหลักฐานส่วนตัวโดยปริยาย |
| Auditor | ต้อง sign-in; ดูแบบประเมินที่ได้รับมอบหมาย, กรอกและส่งผลประเมิน, แนบหลักฐาน; แก้ไข Draft ของตนได้ แต่หลังส่งแล้วถูกล็อก |
| Admin | จัดการผู้ใช้และการกำหนดบทบาท, เปิด/ปิดการใช้งาน, จัดการแบบประเมิน/จำนวนคำถาม/เวอร์ชันแบบประเมิน, กำหนด auditor และการตั้งค่าระบบ; ไม่ควรแก้ผล audit โดยไม่มีประวัติการเปลี่ยนแปลง |

- ใช้หลัก least privilege และ deny-by-default; Admin ไม่ควรถูกกำหนดจากค่าที่ผู้ใช้แก้เองได้
- ใช้ role assignment ฝั่ง server/database และ RLS; แยกการตั้งค่าแบบประเมินกับผลที่บันทึกแล้ว เพื่อให้การเปลี่ยนแบบสอบถามในอนาคตไม่เปลี่ยนความหมายของ audit เก่า
- กำหนดสถานะ audit (Draft, Submitted/Locked, Reopened) ให้ Auditor แก้ไข Draft ได้เท่านั้น; หลังส่งแล้ว Admin เป็นผู้ปลดล็อก โดยบันทึกผู้ปลดล็อก, เวลา, เหตุผล และประวัติค่าก่อน/หลังการแก้ไข
- กำหนดให้มีผู้ดูแลระบบอย่างน้อยสองบัญชี, ขั้นตอนเชิญ/ปิดบัญชี และการกู้คืนสิทธิ์โดยไม่พึ่งการแก้ role ผ่าน client
- เนื่องจาก Viewer ไม่ต้อง sign-in ข้อมูลที่ API/RLS เปิดให้ role `anon` อ่านได้ถือว่าเปิดเผยต่อสาธารณะ; ก่อนเปิด production ต้องตรวจและอนุมัติ field/รายงานที่จะเผยแพร่ รวมถึงชื่อ Auditor, ข้อมูลส่วนบุคคล, Action Plan และรูปหลักฐาน

### 2.3 UX/UI, Responsive และการเข้าถึง

ดำเนินการเป็นรอบเล็กโดยคงเอกลักษณ์และเจตนาของรายงานเดิมไว้ เริ่มจาก audit หน้าจอและรวบรวมข้อเสนอแนะ ไม่เปลี่ยน business rule โดยไม่มีการยืนยัน

1. **สำรวจและจัดลำดับปัญหา:** ทำรายการหน้าจอ/องค์ประกอบที่มี (Overview, Daily, Line Result, Action Plan, Summary W/M, Executive), จุดใช้งานบนมือถือ, ปัญหาการอ่านตาราง/กราฟ และ flow ที่ผู้ใช้ทำจริง; แยก bug, UX issue และการเปลี่ยน requirement
2. **กำหนด design system:** สร้าง design tokens สำหรับสี, typography, spacing, radius, elevation, focus state และ breakpoints; ใช้ component pattern ร่วมกันก่อนทยอยปรับหน้าจอ
3. **Layout และ Responsive:** ใช้ container/grid และ spacing ที่สม่ำเสมอ; ตรวจที่ความกว้างมือถือ 360px, tablet และ desktop; หลีกเลี่ยง horizontal overflow ของทั้งหน้า
4. **ตารางและข้อมูลหนาแน่น:** ทำ header/label อ่านง่าย, alignment ตัวเลข, wrapping ที่เหมาะสม, empty/loading/error states และการเลื่อนตารางภายในกรอบเมื่อจำเป็น; รักษา label/บริบทบนมือถือแทนการบีบคอลัมน์จนอ่านไม่ได้
5. **การเข้าถึง:** ตรวจ contrast, keyboard navigation, focus visibility, semantic heading/label และข้อความสถานะที่ไม่ใช้สีอย่างเดียว ตามแนว WCAG 2.2 AA ในส่วนที่ทำได้
6. **ตรวจรับกับผู้ใช้:** รีวิวภาพรวมแต่ละรอบกับเจ้าของงาน/ผู้ใช้ตัวแทนก่อน merge; ทดสอบฟังก์ชันรายงานเดิมควบคู่กับการตรวจ layout

### 2.4 ธีมมืดและระบบสี

- คง Light เป็นธีมเริ่มต้น และเพิ่ม Dark เป็นตัวเลือกที่ผู้ใช้สลับได้; บันทึก preference ใน `localStorage` ได้เพราะเป็นค่าการแสดงผลในเครื่อง ไม่ใช่ข้อมูลธุรกิจ
- รองรับ `prefers-color-scheme` เมื่อยังไม่มี preference ที่ผู้ใช้เลือก และมี fallback กรณี browser ไม่รองรับ
- กำหนดสีผ่าน CSS custom properties/semantic tokens เช่น `--surface`, `--text`, `--border`, `--accent`, `--success`, `--warning`, `--danger`; หลีกเลี่ยงสี hard-code กระจายตาม component
- แนวทาง palette เบื้องต้น: Light ใช้พื้นหลัง neutral อ่อนและ navy/blue เป็น primary; Dark ใช้พื้นหลัง slate/charcoal ที่ไม่ดำสนิท, surface แยกระดับด้วยโทน slate, ข้อความสีอ่อน และ accent cyan/blue ที่ผ่านการตรวจ contrast; สถานะใช้สีที่แยกจากกันได้และไม่พึ่ง hue อย่างเดียว
- ตรวจตาราง, กราฟ, ภาพ/ไอคอน, focus/hover, disabled, validation และ dialog ทั้งสองธีม; ปรับสีกราฟให้มีความหมายและ contrast เพียงพอ

### 2.5 Security และความน่าเชื่อถือก่อนเปิดระบบเขียน

- ทำ security baseline ก่อนเพิ่ม login: ตรวจข้อมูลที่เผยแพร่ได้, ลิงก์/รูปจาก Drive, การแสดง error, การจัดการ input/URL, dependency และ headers ของ hosting; ระบุข้อจำกัดว่า static files ที่ deploy แบบ public ไม่สามารถเป็นข้อมูลลับได้
- เมื่อเพิ่ม Auth: เปิด RLS ทุกตาราง/พื้นที่เก็บไฟล์ที่ browser เข้าถึงได้, ทดสอบทั้ง allow/deny cases ของแต่ละ role และป้องกันการยกระดับสิทธิ์ด้วยการแก้ request/client state
- ห้ามเก็บ credential, token ระยะยาว หรือข้อมูลลับใน repository; ใช้ environment secrets ของ Cloudflare/GitHub และหมุน secret หากเคยเผยแพร่
- เพิ่ม validation ฝั่ง server/database, rate limiting ที่เหมาะสม, file type/size checks สำหรับรูป, จำกัดการเข้าถึงไฟล์, และ audit log สำหรับการเปลี่ยนบทบาท/แบบประเมิน/ผล audit
- จัดทำ backup/restore และทดสอบกู้คืนก่อนนำ production data เข้า; กำหนดเจ้าของการตอบสนองเมื่อมีการเข้าถึงผิดปกติ
- Storage bucket หลักฐานชื่อ `audit-evidence` ต้องเป็น private; จำกัด MIME type เป็น WebP และกำหนด file-size limit หลังทดสอบรูปหลักฐานจริง; อ่านรูปผ่าน authenticated access หรือ signed URL อายุสั้นตามนโยบาย
- การลบไฟล์ที่ใช้ `service_role` ต้องทำจากเครื่องมือ/สภาพแวดล้อมที่ปลอดภัยหรือ server-side เท่านั้น; ห้ามส่ง key ไป frontend แม้หน้า Admin จะต้องเป็นผู้เริ่มคำสั่งลบ

### 2.6 GitHub, CI/CD และ Cloudflare

1. เจ้าของงานเป็นผู้สร้าง/เลือก GitHub repository และ push เอง; ก่อน push ให้ตรวจว่าไม่มี `.env`, keys, tokens หรือข้อมูลส่วนบุคคลใน history พร้อมเพิ่ม `.gitignore` และ secret scanning ตามความเหมาะสม
2. ใช้ branch protection สำหรับ `main`, pull request review, status checks และห้าม push ตรงเข้า production branch ตามขนาดทีม
3. เชื่อม Cloudflare Pages กับ repository: pull request สร้าง Preview deployment; merge `main` สร้าง Production deployment; ตั้ง build command/output directory ให้ตรงกับโครงสร้างจริง (ขณะนี้เป็น static frontend) และกำหนด environment variables แยก Preview/Production
4. เพิ่ม CI ขั้นต่ำ: `node --check` สำหรับ JavaScript, `node --test tests/data-reader.test.js`, ตรวจ diff/secret และ build check เมื่อมี build tooling; ห้าม deploy production หาก required checks ไม่ผ่าน
5. ใช้ HTTPS, ตั้งค่า custom domain/DNS เมื่อพร้อม, ตรวจ cache headers สำหรับ HTML/manifest/JSON เพื่อไม่ให้ manifest เก่าชี้ไปยังข้อมูลใหม่หรือกลับกัน และทดสอบ rollback ไป deployment ก่อนหน้า
6. เก็บข้อมูล production และ secrets นอก Git; อย่า commit JSON หรือรูปที่มีข้อมูลจริงซึ่งไม่อนุมัติให้เผยแพร่

### 2.7 Versioning และ release

- ใช้ Semantic Versioning (`MAJOR.MINOR.PATCH`) กับ release tag รูปแบบ `vX.Y.Z`: PATCH สำหรับ bug fix ที่ไม่เปลี่ยนพฤติกรรมที่ตั้งใจ, MINOR สำหรับ capability ใหม่ที่ยังเข้ากันได้, MAJOR สำหรับ breaking change หรือการเปลี่ยนสัญญาข้อมูล/สิทธิ์ที่กระทบผู้ใช้
- เริ่มต้นเวอร์ชันเป็น `0.x` ระหว่างพัฒนา โดย `0.MINOR.PATCH`; กำหนด `1.0.0` เมื่อ schema, role/security model และ release process ผ่านเกณฑ์ production ที่ตกลงกันแล้ว
- ทุก PR ระบุผลกระทบและการเปลี่ยนแปลง; อัปเดต `CHANGELOG.md` (ถ้าทีมอนุมัติให้เพิ่มไฟล์นี้) และ version ในจุดเดียวที่กำหนดชัดเจนก่อน release; สร้าง Git tag สำหรับ release ที่ deploy จริง
- อย่าผูก version ของ frontend กับข้อมูล audit โดยอัตโนมัติ: หากต้องติดตาม schema/data ให้มี `schemaVersion` หรือ migration version แยก
- แผนแนะนำให้เพิ่ม `package.json` เฉพาะเมื่อมีเหตุจำเป็น เช่น scripts สำหรับ CI/versioning; เว็บ vanilla ปัจจุบันไม่ควรเพิ่ม dependency/tooling โดยไม่มีประโยชน์ชัดเจน

### 2.8 แผนย้ายข้อมูลและ cutover ในอนาคต

1. **Inventory และ data contract:** ระบุ field/ความหมาย/nullable/ความสัมพันธ์จาก GAS/Sheets และ JSON จริง; ยืนยันความหมาย H1, PTP, `ext`, roster, ownership ของรูป และนโยบาย retention กับเจ้าของข้อมูลก่อนออกแบบ schema
2. **ออกแบบ schema:** แยก audit template/version, question, line, user/role/assignment, audit response/score, action, attachment และ configuration; กำหนด stable IDs, foreign keys, unique constraints, timestamps และสถานะการส่ง/ล็อก
3. **กำหนดวิธีนำเข้ารูป:** รูปใหม่ต้องผ่าน client-side compression ก่อน upload; รูปเก่าจาก Drive ต้องประเมินการดึง/แปลงรูปและสิทธิ์เข้าถึงเป็นงาน migration แยก พร้อมรายงานรูปที่หายหรือจับคู่ไม่ได้
4. **ทำ migration แบบทำซ้ำได้:** สร้าง importer ที่มี dry-run, validation, error report และ idempotency; เก็บ source ID เพื่อ trace กลับ, ตรวจ duplicate/conflict และบันทึก mapping ของไฟล์/รูป โดยไม่เขียนทับข้อมูลต้นทาง
5. **Reconcile:** เปรียบเทียบ record counts, unique IDs, คะแนน, KPI/report aggregates, Action Plan และภาพตัวอย่างระหว่างต้นทางกับฐานใหม่; เจ้าของงานลงนามรับรองผล
6. **Staging และ pilot:** ทดสอบ Viewer/Auditor/Admin, RLS, แบบประเมินเวอร์ชันใหม่, upload, การแก้ไขตามสถานะ, การ restore และรายงานกับข้อมูลที่ปกปิดหรืออนุมัติแล้ว
7. **Cutover:** เลือกช่วง freeze/แหล่งข้อมูลหลัก, สำรองและ reconcile รอบสุดท้าย, เปลี่ยน frontend ไป API/database, เฝ้าดู error/metrics และเตรียม rollback; คงต้นทาง GAS/Sheets แบบ read-only ตามช่วงเวลาที่ตกลงจนยืนยันระบบใหม่

**ข้อควรระวัง:** ข้อมูลปัจจุบันยืนยันว่ามี Self audit 93 รายการใน JSON ที่หน้าเว็บใช้ แต่ไม่มี roster ผู้ประเมินที่คาดหวังในชุดข้อมูลนี้; จำนวนนี้ไม่ควรถูกตีความเป็นจำนวนผู้ใช้หรือจำนวน audit ทั้งหมดของระบบต้นทาง

### 2.9 การจัดการรูปหลักฐานและการเก็บรักษา 3 เดือน

ข้อกำหนดนี้ใช้กับระบบหลัง migration และต้องผ่านการตรวจ schema/สิทธิ์ก่อน implement; ไม่เปลี่ยนการอ่านรูปจาก Google Drive ของเว็บ Read-only ปัจจุบัน ไม่ย้ายหรือลบรูป production ในขั้นจัดทำแผนนี้

#### การบีบอัดก่อนอัปโหลด

- บีบอัดบน client ก่อนอัปโหลด รองรับ JPEG/PNG และแปลงผลลัพธ์เป็น WebP; ห้ามส่งไฟล์ต้นฉบับขึ้น Storage เป็นค่าเริ่มต้น
- ปรับขนาดตามสัดส่วนให้กว้างไม่เกิน 1,600 px; ห้ามขยายภาพที่เล็กกว่านั้น และคงความชัดของรายละเอียดหลักฐาน
- ปรับ WebP quality แบบเป็นขั้น/วนซ้ำโดยมีขอบเขต; ขนาดเฉลี่ยประมาณ 200 KB เป็นเป้าหมาย ไม่ใช่ hard limit และต้องให้ความชัดของหลักฐานสำคัญกว่าการบรรลุขนาดเป้าหมาย
- แสดงขนาดไฟล์หลังบีบอัดก่อนยืนยัน upload; ตรวจ MIME type จากไฟล์ผลลัพธ์จริงและตรวจ file-size limit ก่อนส่ง โดยไม่เชื่อ extension จากชื่อไฟล์อย่างเดียว
- จัดการ orientation ให้ถูกต้องและตัด EXIF ที่ไม่จำเป็น โดยเฉพาะพิกัด GPS; ทดสอบ HEIC แยกต่างหากก่อนประกาศว่ารองรับ และหากแปลง/ตรวจสอบไม่ได้ให้แจ้งผู้ใช้แทนการอัปโหลดต้นฉบับเงียบ ๆ
- วัดผลด้วยชุดภาพจริงที่ได้รับอนุญาต ครอบคลุม defect, label และสภาพเครื่องจักร; ตรวจทั้งความอ่านได้, ขนาด output และเวลาใช้งานบนมือถือก่อนกำหนด quality/limit สุดท้าย

#### Storage และ metadata

- ใช้ private bucket `audit-evidence`; ยอมรับ WebP ตาม MIME type และตั้งขนาดสูงสุดหลังผลทดสอบ; ใช้ path ไม่ซ้ำ เช่น `{audit_id}/{attachment_id}.webp` โดยป้องกัน overwrite
- ตรวจ schema เดิมก่อนสร้างตาราง; reuse ตาราง/ความสัมพันธ์ attachment ที่มีอยู่ หากไม่มีจึงเพิ่ม metadata ที่มีอย่างน้อย: `id`, `audit_id`, `bucket_name`, `file_path`, `mime_type`, `file_size_bytes`, `width`, `height`, `uploaded_at`, `deleted_at`, `deletion_status`, `deletion_batch_id` และ `legal_hold`
- สถานะที่เสนอ: `active`, `pending`, `deleted`, `failed`; metadata และ deletion log ต้องคงอยู่หลังไฟล์จริงถูกลบ และการลบ attachment ต้องไม่ cascade ไปยัง Audit, Score, Action Plan หรือข้อมูล assessment อื่น
- ใช้ `audits.closed_at` เป็นวันเริ่มนับ retention; ไม่ใช้วัน upload; อย่าลบไฟล์ของ audit ที่ยังเปิด, ไม่มี `closed_at`, หรืออยู่ภายใต้ legal hold/investigation/dispute
- `retention_until` คำนวณเป็น `closed_at + INTERVAL '3 months'` ตาม calendar-month semantics ของ PostgreSQL; ตัวอย่าง 31 ม.ค. ครบกำหนด 30 เม.ย. เกณฑ์คือครบกำหนดแล้ว (`<= CURRENT_TIMESTAMP`) โดยใช้ timestamp/time zone ที่กำหนดชัดเจน

#### ขั้นตอนทบทวนและลบด้วยคน

ไม่มี Supabase Cron, scheduled deletion หรือ Edge Function ที่ทำงานลบอัตโนมัติในระยะนี้ การครบ retention ทำให้ไฟล์เป็น **ผู้สมัครลบ** เท่านั้น ไม่ได้ลบเอง

1. ผู้ดูแลเรียก dry-run/query เพื่อแสดง Audit ID, วันปิด, Attachment ID, bucket/path, ขนาด, retention deadline, สถานะ และ legal hold; สรุปจำนวนไฟล์และขนาดรวม
2. ตรวจ candidate, ยืนยันว่าไม่มี legal hold และ export/เก็บรายการที่อนุมัติ พร้อมผู้อนุมัติและเวลา
3. บันทึก deletion batch และตั้งเฉพาะรายการที่อนุมัติเป็น `pending`; ป้องกัน batch ซ้อน/ประมวลผลซ้ำ
4. ลบไฟล์ผ่าน Supabase Storage API หรือ Supabase Dashboard เท่านั้น ห้าม `DELETE` จาก `storage.objects`; แบ่ง batch ไม่เกิน 1,000 objects ต่อ Storage API request
5. ตรวจยืนยันผลจาก Storage; อัปเดตเป็น `deleted` และกำหนด `deleted_at` เฉพาะเมื่อ Storage ยืนยันการลบ/ไม่มีไฟล์ตามผลตรวจ; ห้ามตั้งสถานะ deleted ล่วงหน้า
6. หากล้มเหลว เก็บสถานะ `failed` และ failure reason เพื่อให้ Admin ตรวจและ retry ได้; เก็บ deletion log ที่ระบุ batch, attachment/audit, path, วันปิด, เวลา, ผล, error และ actor โดยไม่ลบประวัติ

การเริ่มลบต้องเป็นการกระทำชัดเจนของ Admin หลัง review ไม่ใช่การลบอัตโนมัติจาก query; งานลบที่ใช้ privileged key ให้ทำผ่านเครื่องมือ server-side ที่ป้องกันด้วย Auth/role หรือ secure local admin script ที่ไม่ commit secret และมี dry-run ก่อนเสมอ

ตัวอย่าง SQL สำหรับหา candidate เท่านั้น (ต้องปรับชื่อตาราง/คอลัมน์ให้ตรง schema จริง; ไม่ลบแถวหรือไฟล์):

```sql
SELECT
    aa.id AS attachment_id,
    aa.audit_id,
    aa.bucket_name,
    aa.file_path,
    aa.file_size_bytes,
    a.closed_at,
    a.closed_at + INTERVAL '3 months' AS retention_until,
    aa.deletion_status,
    aa.legal_hold
FROM audit_attachments aa
JOIN audits a ON a.id = aa.audit_id
WHERE a.closed_at IS NOT NULL
  AND a.closed_at + INTERVAL '3 months' <= CURRENT_TIMESTAMP
  AND COALESCE(aa.deletion_status, 'active') NOT IN ('deleted', 'pending')
  AND COALESCE(aa.legal_hold, false) = false
  AND COALESCE(a.legal_hold, false) = false
ORDER BY a.closed_at ASC;
```

หากไม่มี `a.legal_hold` ใน schema จริง ให้แทนด้วยความสัมพันธ์/นโยบาย legal hold ที่ตกลงกันก่อนใช้ query; อย่าตัดเงื่อนไขการยกเว้น hold ออกเพียงเพื่อให้ query ทำงาน

#### ปริมาณและข้อจำกัดแผน Free

- สมมติฐานตั้งต้น: 100 Audits/เดือน × 10 รูป/Audit × 200 KB เฉลี่ย ≈ 200 MB รูปใหม่/เดือน; เก็บ rolling 3 เดือน ≈ 600 MB โดยยังไม่รวม overhead, รูปที่เกินค่าเฉลี่ย, metadata, temporary overlap, backup หรือการลบที่ล่าช้า
- ค่า 200 KB เป็นค่าเฉลี่ยเป้าหมาย ไม่รับประกันต่อไฟล์; ต้องวัด distribution ของขนาดจริงและตั้ง bucket limit แยกต่างหาก โดย limit ต้องไม่ทำให้หลักฐานที่อ่านได้ถูกปฏิเสธโดยไม่จำเป็น
- เจ้าของงานจะเข้าตรวจและลบด้วยตนเองใน Supabase ประมาณทุก 3 เดือน; “3 เดือน” หมายถึงเริ่มเป็น candidate เมื่อครบ 3 calendar months จาก `closed_at` ส่วนการลบจริงเกิดในรอบ manual ถัดไป จึงอาจช้ากว่ากำหนดได้สูงสุดเกือบอีก 3 เดือน (รวมอายุไฟล์อาจใกล้ 6 เดือน) ทั้งนี้ไม่มี automatic deletion ในเฟสนี้
- ก่อนใช้งานจริง ตรวจ quota, file size limits, egress, backup/recovery และการพักโครงการ/ข้อจำกัดของ Supabase Free Plan ตามเงื่อนไขปัจจุบัน; 600 MB เป็นเพียงประมาณการพื้นที่รูป ไม่ใช่หลักฐานว่าแผน Free เพียงพอ
- ณ เวลาจัดทำแผน แอพเริ่มใช้งานไม่ถึง 1 เดือน จึงคาดว่าไม่มีรูปเดิมที่เกิน 3 เดือนเมื่อ migrate ในช่วงใกล้นี้; ก่อนนำเข้าจริงให้ตรวจ `closed_at`/อายุรูปอีกครั้ง หาก migration เลื่อนออกไป ให้ใช้ retention candidate query กับรูปเดิมด้วย

#### ย้ายออกจาก Supabase ไปยัง server บริษัท

- กำหนดช่วง Supabase Free สำหรับ production เป็นประมาณ 3 เดือนนับจาก production go-live; เปิดงานเตรียม migration ออกตั้งแต่ก่อน go-live ไม่รอจนใกล้ครบกำหนด
- วาง schema/migrations บน PostgreSQL มาตรฐาน, ใช้ IDs และ file paths ที่ไม่ผูกกับ Supabase, จัดเก็บ metadata แยกจาก object storage และทำ export/restore rehearsal
- แผนย้ายต้องครอบคลุม PostgreSQL data/schema, Storage objects และ metadata, ผู้ใช้/role/Auth, secrets, DNS/API endpoints, backup และการเปลี่ยน frontend config; การย้าย Supabase Auth ไป Auth/SSO ของบริษัทต้องประเมินวิธีรักษาหรือ reset credentials/session แยก เพราะไม่ควรสมมติว่าย้าย password/session ได้ตรง ๆ
- ยืนยันกับบริษัทว่าปลายทางจะให้บริการเฉพาะ database หรือรวม Auth และ file storage ด้วย; ถ้ายังไม่พร้อมก่อนครบช่วง 3 เดือน ต้องให้เจ้าของงานตัดสินใจว่าจะย้ายกำหนด, ต่อ plan, หรือหยุดรับข้อมูลใหม่ โดยไม่ปล่อยให้เป็นการต่ออายุ/ย้ายโดยปริยาย

### 2.10 ลำดับงานและจุดอนุมัติ

| ลำดับ | งาน | ผลส่งมอบ/เกณฑ์ผ่าน | จุดอนุมัติ |
|---|---|---|---|
| A | UX/UI + responsive audit และจัดอันดับ bug | รายการปัญหาพร้อมภาพ/หน้าจอ, severity, ผู้ใช้ที่ได้รับผลกระทบ และ acceptance criteria | อนุมัติ backlog ก่อนปรับหน้าจอเป็นชุด |
| B | GitHub, secret hygiene, CI และ Cloudflare Preview | เจ้าของงาน push repository; ตรวจ secret ก่อน push, checks ผ่าน, Preview deployment ใช้งานได้และ rollback ได้ | เจ้าของงานจัดการ GitHub; อนุมัติก่อน production deploy |
| C | Design system, Light/Dark และ responsive improvements | token, palette ที่ผ่าน contrast, ตรวจหน้า/ตารางที่ตกลงบนมือถือ/desktop; รายงานเดิมไม่ถดถอย | รีวิว UX/UI ก่อน merge แต่ละชุด |
| D | Supabase schema/Auth/RLS proof of concept และ threat/permission model | schema ที่ไม่ซ้ำของเดิม, RLS test matrix, ค่าใช้จ่าย/Free Plan review, backup/restore และข้อจำกัด | Supabase ถูกเลือกแล้ว; อนุมัติ schema และงบ/ข้อจำกัดก่อน migration |
| E | Image compression และ private Storage | ทดสอบ JPEG/PNG → WebP, orientation/EXIF, ความชัด/ขนาด, upload/read policies และ metadata | อนุมัติ acceptance criteria และ bucket limits ก่อนใช้ข้อมูลจริง |
| F | Manual retention/deletion workflow ใน staging | dry-run, legal hold, export/review, deletion batch/log, verify, failure/retry และ no-automation test ผ่าน | อนุมัติ workflow ก่อนลบไฟล์จริง; ต้องอนุมัติแต่ละ deletion batch |
| G | Migration staging และ reconciliation | dry-run, รายงานความต่างเป็นศูนย์หรือข้อยกเว้นที่อนุมัติ, รูปตรวจครบ, role tests ผ่าน | อนุมัติข้อมูลและ cutover แยกต่างหาก |
| H | Production cutover และเปิด Auditor/Admin workflows | rollback ซ้อมแล้ว, monitoring/backup พร้อม, ผู้ใช้/role ตั้งค่าแล้ว, audit trail ทำงาน | **ต้องอนุมัติก่อนเปิดการเขียนและก่อนยุติ GAS** |
| I | ย้ายออกจาก Supabase ไป server บริษัท | ยืนยันปลายทาง, ซ้อมย้าย DB/Auth/Storage, ตรวจยอดข้อมูลและไฟล์, switch endpoint และ rollback ผ่าน | อนุมัติจากเจ้าของงานและผู้ดูแล IT บริษัทก่อน cutover |

**ลำดับแนะนำ:** ทำ A และ B ก่อน (เจ้าของงานเป็นผู้ push repository ไป GitHub); ทำ C เป็นรอบเล็กโดยรักษาโหมดอ่านอย่างเดียว; ทำ D เพื่อยืนยัน schema และ security บน Supabase; ทำ E/F ใน staging ก่อนเริ่ม G/H; เริ่มเตรียม I ตั้งแต่ก่อน production และย้ายตามกำหนดประมาณ 3 เดือน; การลบ production files เป็นการดำเนินการ manual ของเจ้าของงานในรอบที่กำหนด โดยตรวจ candidate และ legal hold ก่อนทุกครั้ง

## เกณฑ์ตรวจรับโดยรวม

- **เกณฑ์ของระบบปัจจุบัน:** ไม่มี Backend ใหม่; GAS/Sheets ยังคงเป็นต้นทาง; เว็บไซต์อ่าน JSON ผ่าน `fetch()`; ไม่มีการเขียนข้อมูล; ไม่มีการรวม record ซ้ำโดยไม่มีกติกา; แจ้ง error เมื่อข้อมูลขาด/ผิด; ไฟล์ HTML/CSS/JavaScript/ภาษาถูกแยก; รายงานเดิมผ่านการทดสอบ
- **เกณฑ์ระยะที่ 2:** แต่ละงานต้องผ่าน acceptance criteria และจุดอนุมัติในตารางก่อนขยับระยะ; การ migrate/เปิด write ต้องมีผล reconciliation, role/security tests, backup/restore และ rollback plan ที่เจ้าของงานยอมรับ; การลบรูปต้องมี dry-run, Admin approval, legal-hold checks, Storage verification และ deletion log

## นอกขอบเขต

- **ระยะปัจจุบัน:** เปลี่ยนระบบกรอก/บันทึกใน GAS หรือ Google Sheets, เพิ่ม API/Backend, เพิ่ม login/สิทธิ์ Admin ในเว็บ Static, ทำ automatic sync/deploy ข้อมูลจริง โดยยังไม่ได้รับอนุมัติ
- **ระยะที่ 2 จนกว่าจะอนุมัติ:** ยังไม่สร้าง schema จริง, ย้าย production data/รูป, เปิด login/การเขียน, ยุติ GAS/Sheets หรือ deploy production
- ห้ามเก็บรหัสผ่าน, service key หรือ credential ใด ๆ ในไฟล์ Static; การซ่อนหน้า/ปุ่มใน JavaScript ไม่ใช่การควบคุมสิทธิ์ที่ปลอดภัย

## การอนุมัติ

เจ้าของงานอนุมัติให้ดำเนินการขั้นที่ 1–2 และภายหลังอนุมัติขั้นที่ 3–4 แล้ว โดยกำหนด `g1.json`/Self เป็นแหล่งข้อมูล, คงรายงานเดิมรวม Executive และไม่ใช้รหัส Admin ในเว็บ Static

**สถานะการตัดสินใจระยะที่ 2:** ยืนยันแล้วว่า Supabase (PostgreSQL + Auth + Storage) และ Cloudflare Pages เป็นแพลตฟอร์มเป้าหมาย; Viewer ไม่ต้อง sign-in; Auditor แก้ไขได้ก่อนส่งเท่านั้น และหลังส่ง Admin ต้องปลดล็อกพร้อมประวัติ; เจ้าของงานจะลบรูปด้วยตนเองใน Supabase ประมาณทุก 3 เดือน; คาดว่าไม่มีรูปเก่ากว่า 3 เดือนเมื่อ migrate หากดำเนินการในช่วงใกล้; ใช้ Supabase Free ใน production ช่วงเริ่มต้นประมาณ 3 เดือนแล้ววางแผนย้ายไป server บริษัท; เจ้าของงานเป็นผู้ push GitHub เอง

การยืนยันข้างต้นยังไม่ใช่การอนุมัติ schema/งบประมาณหรือ deploy production; ก่อน go-live ต้องยืนยันขอบเขตข้อมูลสาธารณะสำหรับ Viewer และความพร้อม/ขอบเขตของ server บริษัท ส่วนการเปิดระบบเขียน, ย้าย production data/รูป, ลบไฟล์จริง และ cutover ต้องผ่านการตรวจรับ/อนุมัติตามแต่ละจุดในแผน
