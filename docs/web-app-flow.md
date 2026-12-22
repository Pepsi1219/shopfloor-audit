# ลำดับการทำงานของเว็บและการเรียก Supabase

เอกสารนี้อธิบายการทำงานตามโค้ดใน workspace ปัจจุบัน ตั้งแต่เปิดเว็บ โหลดข้อมูล เปลี่ยนหน้า เข้าสู่ระบบ บันทึก Audit ไปจนถึงโหลดรูปหลักฐาน จุดประสงค์คือใช้เป็นแผนที่สำหรับทำความเข้าใจและปรับปรุงระบบต่อ

> **ขอบเขต:** ไฟล์ migration ใน repository แสดงการออกแบบที่ตั้งใจให้ใช้ แต่ไม่ได้ยืนยันว่า migration ทุกไฟล์ถูกรันใน Supabase project ที่ใช้งานจริงแล้ว ควรตรวจสถานะฐานข้อมูลจริงแยกต่างหาก

## 1. ภาพรวมสถาปัตยกรรม

เว็บเป็น Single-Page Application (SPA) แบบ JavaScript ฝั่งเบราว์เซอร์ ไม่ได้โหลดเอกสาร HTML ใหม่ทุกครั้งที่เปลี่ยนหน้า:

```text
Browser
  ├─ index.html / app.js
  ├─ Supabase JavaScript client
  └─ NiseSupabase service
       ├─ Supabase Auth ───────────────> /auth/v1/*
       ├─ Supabase Data API (PostgREST) > /rest/v1/*
       └─ Supabase Storage ────────────> /storage/v1/*
```

การเปลี่ยนหน้าใช้ `location.hash` เช่น `#home`, `#assess`, `#daily` แล้ว JavaScript แสดงเนื้อหาหน้านั้นในเอกสารเดิม การเปลี่ยนหน้าอย่างเดียวจึงไม่จำเป็นต้องโหลด HTML, JavaScript หรือข้อมูลจากเซิร์ฟเวอร์ใหม่เสมอไป แต่หน้าแต่ละประเภทอาจขอข้อมูลเมื่อเปิดหรือเมื่อเลือกวันที่/ตัวกรอง

ไฟล์หลัก:

- [`index.html`](../index.html) — โครงหน้าและลำดับโหลด script
- [`app.js`](../app.js) — เริ่มแอป, routing, render หน้า, local draft และเรียก service
- [`supabase-config.js`](../supabase-config.js) — URL, publishable key และอีเมลเริ่มต้นสำหรับ Admin
- [`supabase-client.js`](../supabase-client.js) — สร้าง Supabase client, Auth, write flow และตรวจ role
- [`supabase-data-reader.js`](../supabase-data-reader.js) — query อ่านข้อมูล, รวมข้อมูลรายงาน และ cache
- [`docs/data-contract.md`](data-contract.md) — ความหมายและ contract ของข้อมูล

## 2. ตอนเปิดเว็บเกิดอะไรขึ้น

### 2.1 โหลดไฟล์ในหน้าเว็บ

ลำดับหลักที่ท้าย `index.html` คือ:

1. `data-reader.js`, `domain-rules.js`, `safe-media-url.js`
2. ไฟล์ภาษาและ `i18n.js`
3. Supabase JavaScript client v2 จาก CDN
4. `supabase-config.js`
5. `supabase-client.js`
6. `supabase-data-reader.js`
7. `app.js`

เมื่อ `app.js` ทำงาน จะเรียก `init()`:

1. แสดง shell ของแอป และใช้ข้อความโหลดแบบเดิมระหว่างเตรียมข้อมูล
2. ผูก event handlers ของเมนู ปุ่ม และแบบฟอร์ม
3. แสดง shell ของ route ปัจจุบันทันที
4. ตรวจ Supabase session ที่ browser เก็บไว้ และตรวจว่าเป็น Admin หรือไม่
5. โหลดข้อมูลตั้งต้น (`getConfig()`)
6. โหลดโครงสร้างเกณฑ์ประเมิน (`getAssessment()`)
7. ผูกการทำงานของหน้าประเมินและรายงาน แล้วนำหน้าออกจากสถานะ loading

ดังนั้นการเห็นหน้า shell ก่อน ไม่ได้แปลว่าข้อมูลรายงานโหลดครบแล้ว หน้าบางส่วนจะดึงข้อมูลเพิ่มเติมตอนเปิดหรือเปลี่ยนตัวกรอง

### 2.2 โหลด config และ criteria

`getConfig()` อ่านพร้อมกัน:

| ตาราง/วิว | ใช้ทำอะไร |
|---|---|
| `audits` | อ่านวันที่ล่าสุดของ Audit ที่ไม่ใช่ Draft ด้วย query เรียงวันที่ล่าสุดและ `limit(1)` |
| `lines` | ข้อมูล line model ที่ผู้มีสิทธิ์เห็น |
| `auditors` | รายชื่อ auditor ที่ active |
| `public_report_line_scope` | ชุด line snapshot ของ Self audit ที่ส่งแล้ว และสถานะการนับ KPI |
| `public_assessment_line_choices` | ตัวเลือก line ที่เปิดให้ใช้ในหน้า Assessment |

การอ่านแบบ `readAll()` ของตาราง/วิวที่ต้องใช้หลายแถวแบ่งหน้าหน้าละ 1,000 แถวด้วย `range()` หากมีแถวครบ 1,000 จะขอหน้าถัดไปจนกว่าจะได้หน้าน้อยกว่า 1,000 แถว (สูงสุด 100,000 แถวต่อการอ่าน) ส่วนการหา line สำหรับรายงานใช้ view โดยตรง ไม่ scan ประวัติ Audit ทั้งหมด

ข้อมูล `getConfig()` ถูก cache ในหน่วยความจำของ data reader โดย client จะ invalidate เมื่อ user ID หรือสถานะ role เปลี่ยน ไม่ invalidate จาก `TOKEN_REFRESHED` ของ user/role เดิม

`getAssessment()` อ่าน `public_assessment_structure` ซึ่งมีเฉพาะเกณฑ์ของ assessment version ที่ publish แล้ว จากนั้นเลือก version ล่าสุดและจัดเรียงข้อประเมินตามหัวข้อ/ข้อย่อย ข้อมูลนี้เป็นโครงสร้างเกณฑ์ ไม่ใช่คะแนนของ Audit

## 3. การเปลี่ยนหน้าและการโหลดข้อมูล

การคลิกเมนูเรียก `go(page)` และ route renderer ใน `app.js` โดยเปลี่ยน hash ใน URL ไม่ได้สร้าง Supabase client ใหม่ และไม่ reload หน้าเว็บ

ตัวอย่างข้อมูลที่โหลดตามการใช้งาน:

- หน้า Home / เลือก line: ใช้ config ที่โหลดตอนเริ่ม และอาจขอ Audit ตามวันที่เพื่อแสดงสถานะผู้ประเมิน
- Daily report, Line results, Summary/Executive และหน้ารายงานอื่น: เรียก reader เพื่อโหลด Audit ตามช่วงวันที่ของตัวกรอง
- Findings / Action Plan: ใช้ Audit และข้อมูลที่สัมพันธ์กัน โดย Action Plan จำกัดทั้ง snapshot หลักและ Findings/Actions ให้อยู่เฉพาะวันที่เลือก ไม่โหลดประวัติ Audit ทั้งหมดแล้วค่อยกรองใน browser
- หน้า Assessment: ใช้ criteria/config ที่มีอยู่ และเก็บการแก้ไขชั่วคราวใน browser จนกดบันทึก
- Administration: ต้องมี Admin session และ role ที่ active; การซ่อนเมนู/route เป็น UX เท่านั้น ไม่ใช่ตัวบังคับสิทธิ์ของฐานข้อมูล

### 3.1 รูปแบบ query รายงาน

เมื่อจำเป็นต้องโหลด snapshot ของช่วงวันที่ reader เรียก RPC `get_report_snapshot` โดยแบ่งช่วงย่อยไม่เกิน 30 วัน และอ่านพร้อมกันได้ไม่เกิน 2 ช่วง หากเกิด statement timeout จะลองแบ่งช่วงนั้นให้เล็กลงอีก RPC จะ:

1. เลือกเฉพาะ Audit ที่ไม่ใช่ Draft และอยู่ในช่วง `assessment_date`
2. รวมคะแนนตามลำดับ criteria เป็น array ต่อ Audit แทนการส่ง object หนึ่งรายการต่อคะแนน เพื่อลดขนาดผลลัพธ์
3. ส่ง criteria version ที่เกี่ยวข้อง และเมื่อเป็น snapshot แบบเต็มยังส่ง notes, action plans และ metadata ของ attachment
4. เก็บ Storage reference ของไฟล์หลักฐานที่ active และใช้ได้กับ Audit ประเภท Self ไว้ใน snapshot โดยยังไม่ขอ signed URL

ข้อมูลที่ได้ถูกประกอบเป็น object สำหรับหน้าเว็บ รายงานจะอ่าน snapshot ล่าสุดที่บันทึกใน IndexedDB ก่อนเพื่อแสดงผลทันที จากนั้นตรวจ data version และโหลดข้อมูลใหม่เบื้องหลัง หากข้อมูลเปลี่ยน หน้ารายงานที่เปิดอยู่จะ render ซ้ำ; หาก refresh ล้มเหลว จะแจ้งผู้ใช้ว่ากำลังแสดงข้อมูลที่บันทึกไว้ โหมด snapshot แบบย่อยังรวม notes สำหรับรายละเอียดปัญหา แต่ละเว้น actions และ attachments ที่ไม่ใช้ใน Summary/Executive

Summary และ Executive โหลดเฉพาะช่วงที่เลือกกับช่วงก่อนหน้าเพื่อเปรียบเทียบ แทนการดึงแนวโน้มหลายสัปดาห์หรือหลายเดือนโดยไม่จำเป็น ยกเว้น Executive เมื่อเปิด `SHOW_ALL_AUDIT_LINES` ซึ่งยังต้องโหลดช่วงแนวโน้มเต็มเพื่อเลือก BU ที่มี Audit ส่วนตัวเลือกสัปดาห์ของสองหน้านี้หยุดที่สัปดาห์ปัจจุบันและไม่อนุญาตให้เลือกวันอนาคต

## 4. Cache และข้อมูลที่เก็บใน browser

Cache ในระบบมีหลายชั้นและมีอายุ/การล้างต่างกัน:

| ข้อมูล | ตำแหน่ง | พฤติกรรม |
|---|---|---|
| Supabase client | หน่วยความจำ JavaScript | สร้างครั้งเดียวแล้วใช้ซ้ำ |
| Auth session | Supabase Auth ใน browser storage | เก็บ session ต่อเนื่องและ refresh token อัตโนมัติตามการตั้งค่า client |
| `getConfig()` | หน่วยความจำของ data reader | เก็บ Promise ของการโหลด config; invalidate เมื่อ user ID หรือ role เปลี่ยน |
| Assessment criteria | หน่วยความจำของ data reader | เก็บ Promise; เมื่ออ่านล้มเหลวจะล้างเพื่อให้ลองใหม่ได้ |
| Report snapshot | หน่วยความจำ + IndexedDB | memory cache 50 นาที; IndexedDB เก็บทั้ง snapshot ล่าสุดแยกตามช่วง/โหมดเพื่อแสดงก่อน และ snapshot versioned สำหรับตรวจการเปลี่ยนแปลง |
| Signed photo URLs | หน่วยความจำของ data reader | ขอเมื่อรูปเข้าใกล้ viewport หรือผู้ใช้เปิดรูป; batch และ cache ประมาณ 55 นาที |
| Audit read cache ใน app | หน่วยความจำ `app.js` | มี cache สั้นระดับประมาณ 30 วินาทีสำหรับผลอ่านที่ใช้ซ้ำ |
| Audit draft / คะแนน / note | `localStorage` | เก็บ draft แยกตามวัน, line และชื่อ auditor; draft เก่ากว่า 3 วันถูกล้างเมื่อบันทึก draft |
| รูปใน draft | IndexedDB (`nise-draft-photos`) | เก็บรูปในเครื่องแยกจาก `localStorage` เพื่อรองรับรูปขนาดใหญ่ |
| อีเมล Admin ล่าสุดที่ใช้ | `localStorage` | เก็บอีเมลสำหรับเติมในครั้งถัดไป ไม่ได้เก็บรหัสผ่าน |

Report snapshot ใน memory มีอายุ 50 นาที ส่วน snapshot ล่าสุดใน IndexedDB ใช้แสดงระหว่างตรวจข้อมูลใหม่เบื้องหลัง และรายงานที่เคยเปิดแล้วจะแสดงได้ทันทีแม้เปิด browser ใหม่ เมื่อ server data version เปลี่ยน reader จะดึง snapshot ใหม่และแจ้ง app ให้ render ซ้ำ ส่วน signed URL มีอายุ 60 นาทีและ cache ใน memory ประมาณ 55 นาทีเท่านั้น ไม่เก็บ URL ลง `localStorage`/IndexedDB การอัปโหลดตั้ง `cacheControl: 300` วินาที เพราะ object path อาจถูกเขียนทับเมื่อ retry

หลังบันทึก Audit สำเร็จ client เรียก `invalidateSnapshots()` และ `app.js` ล้าง cache ฝั่งหน้าจอเพื่อให้รายงานอ่านข้อมูลใหม่ เมื่อ Auth เปลี่ยน user ID หรือ role จึง invalidate config; token refresh ของบัญชีเดิมไม่ล้าง config

## 5. การเข้าสู่ระบบและ role

### 5.1 Admin

1. เมื่อเริ่มเว็บ client เรียก `auth.getSession()` เพื่อดูว่ามี session ที่เก็บไว้หรือไม่
2. ถ้ามี session จะ query `app_user_roles` ด้วย `user_id` ปัจจุบัน เพื่อหา role `admin` ที่ `is_active = true` และไม่มี `auditor_id`
3. ถ้าไม่ใช่ Admin จะปฏิเสธ session สำหรับส่วน Admin และ sign out ตาม flow ใน client
4. ตอน login, `signInAdmin(password)` ใช้อีเมลที่บันทึกไว้หรือ `adminEmail` จาก config ร่วมกับรหัสผ่าน
5. Supabase Auth ตรวจรหัสผ่าน จากนั้น client ตรวจ `app_user_roles` อีกครั้ง

หน้า Administration แก้ metadata ของบัญชีผ่าน Supabase Auth (`updateUser`) ได้ แต่รหัสผ่านเดิมอ่านกลับมาไม่ได้ การเปลี่ยนรหัสผ่านตรวจรหัสผ่านปัจจุบันก่อน แล้วจึงส่งรหัสผ่านใหม่ให้ Auth

### 5.2 Auditor

การเลือก Auditor จากหน้า Home เรียก `ensureAuditorSession(line)`:

1. ตรวจ session ปัจจุบัน
2. Query `app_user_roles` เพื่อยืนยัน role `auditor` และ `auditor_id`
3. Query `auditors` เพื่อยืนยัน roster entry มีอยู่และ active
4. ตรวจว่า Auditor นั้นถูกกำหนดให้กับ line/BU ที่เลือกได้
5. หากไม่มี session ให้เปิดฟอร์ม login ซึ่งเรียก `signInWithPassword`

ชื่อที่เลือกใน UI จึงควรมาจาก roster ไม่ใช่ free text ที่ส่งขึ้นฐานข้อมูลโดยตรง สิทธิ์สำคัญยังถูกตรวจซ้ำใน RPC และ RLS ฝั่ง Supabase

### 5.3 Request ที่เกิดตอน Auth

```text
POST /auth/v1/token?grant_type=password  # sign-in ด้วยอีเมล/รหัสผ่าน
GET  /rest/v1/app_user_roles?...         # ตรวจ role ของ user id
GET  /rest/v1/auditors?...               # ตรวจ roster entry ของ Auditor
POST /auth/v1/logout                     # sign out
PATCH /auth/v1/user                      # แก้ metadata/email/password ตาม operation
```

Supabase client ส่ง publishable/anon key เป็น project key และเมื่อมี session จะส่ง access token ของผู้ใช้ใน request ที่ต้องยืนยันตัวตน เว็บไม่ควรมี `service_role` key หรือเก็บรหัสผ่านไว้ใน source code/browser storage

## 6. บันทึก Audit และรูปหลักฐาน

ก่อนเรียก API `submit()` ตรวจข้อมูลใน browser เช่น วันที่, line, การยืนยันข้อที่ยังไม่ให้คะแนน และการมี note หรือรูปสำหรับข้อที่ไม่ผ่าน จากนั้นเตรียม payload และรหัส submission สำหรับกันการส่งซ้ำ

### 6.1 Draft ในเครื่องและรหัส submission

- แบบร่างถูกเก็บระหว่างกรอกใน `localStorage`; รูปเก็บใน IndexedDB
- `sourceId` เป็น UUID ที่สร้างครั้งแรกจาก `crypto.randomUUID()` และเก็บไว้กับ draft เดิม
- การ retry ใช้ `sourceId` เดิม เพื่อให้ RPC ค้นพบ Draft เดิมแทนการสร้าง Audit ซ้ำ
- เมื่อส่งสำเร็จ draft และรูปในเครื่องของ submission นั้นถูกลบ

การเก็บ draft ใน browser ช่วยไม่ให้ข้อมูลหายเมื่อ refresh แต่ไม่ได้ทำให้ข้อมูลถูกบันทึกขึ้น server จนกดบันทึกและ RPC สำเร็จ

### 6.2 ลำดับ request ตอนบันทึก

```mermaid
sequenceDiagram
    participant UI as Browser / app.js
    participant Client as supabase-client.js
    participant Auth as Supabase Auth
    participant DB as Supabase Database
    participant Store as Supabase Storage

    UI->>Client: saveAudit(payload)
    Client->>Auth: getSession()
    Client->>DB: ตรวจ app_user_roles + auditors
    Client->>UI: แปลงภาพเป็น WebP ใน browser
    Client->>DB: RPC begin_audit_submission(sourceId, version, date, line, scores, notes, attachments)
    DB-->>Client: audit_id + object_path ของรูป
    loop รูปแต่ละใบ
        Client->>Store: upload(bucket, object_path, WebP)
        Store-->>Client: ผล upload
    end
    Client->>DB: RPC complete_audit_submission(sourceId)
    DB-->>Client: audit_id + submitted_at/source_timestamp
    Client-->>UI: สำเร็จ
    UI->>UI: ลบ local draft และล้าง cache
```

คำขอจริงของ RPC ไปที่ Supabase Data API ในรูปแบบ:

```text
POST /rest/v1/rpc/begin_audit_submission
POST /rest/v1/rpc/complete_audit_submission
```

### 6.3 หน้าที่ของแต่ละช่วง

**เตรียมรูปใน browser**

- ตรวจว่า input เป็นภาพที่อ่านได้
- ย่อด้านยาวสุดไม่เกิน 1,280 px
- encode เป็น WebP คุณภาพ 0.82
- ปฏิเสธรูปที่ใหญ่กว่า 5 MiB หลังแปลง

**`begin_audit_submission`**

- ต้องมี session และ active Auditor role
- ตรวจ line, assessment version, date และข้อมูลที่ส่ง
- สร้างหรือ resume Audit สถานะ `draft` ด้วย source ID เดิม
- บันทึกคะแนนและ notes ในฐานข้อมูล
- จัดเตรียมแถว metadata ของรูปและคืน `audit_id` กับ object path ให้ client

**Storage upload**

- อัปโหลดแต่ละรูปเข้า private bucket `audit-evidence`
- path มีรูปแบบ `{audit_id}/{attachment_id}.webp`
- metadata ของไฟล์อยู่ในฐานข้อมูล ส่วน binary image อยู่ใน Storage
- RLS/Storage policy ตรวจว่าไฟล์เป็น attachment ที่อนุญาตและผู้ใช้งานแก้ Audit นั้นได้

**`complete_audit_submission`**

- ตรวจว่า Draft เป็นของ user ปัจจุบัน
- ตรวจว่ารูปที่คาดว่าจะอัปโหลดมีอยู่จริง
- เปลี่ยน attachment จาก pending เป็น active และ Audit จาก `draft` เป็น `submitted`
- คืน `audit_id`, `submitted_at` และ `source_timestamp`

ถ้า begin สำเร็จแต่ upload หรือ complete ล้มเหลว ระบบแจ้งว่ารายการยังเป็น Draft ไม่ควรแสดงเป็นการบันทึกสำเร็จ ผู้ใช้สามารถกลับมาลองส่งซ้ำด้วย source ID เดิมได้

### 6.4 หลังบันทึกสำเร็จ

1. client ล้าง report snapshot cache
2. `app.js` ลบ local draft และรูปของ draft
3. ล้าง cache ของหน้ารายงาน
4. บันทึกชื่อ Auditor/Manager ล่าสุดไว้เพื่อช่วยกรอกครั้งถัดไป
5. แสดงผลการประเมินที่คำนวณในหน้าเว็บ

## 7. โหลดรูปในหน้ารายงาน

Bucket `audit-evidence` เป็น private bucket ไม่ใช่ public URL ทั่วไป reader จะคืน reference รูปแบบ `storage://audit-evidence/{path}` มากับ snapshot แล้วหน้าเว็บขอ signed URL ผ่าน Storage API เมื่อรูปเข้าใกล้ viewportหรือเมื่อผู้ใช้เปิดดู:

```text
POST /storage/v1/object/sign/audit-evidence
```

ใช้ `createSignedUrls()` แบบ batch และ cache URL ในหน่วยความจำประมาณ 55 นาที (URL มีอายุ 60 นาที) จึงไม่ขอ URL ให้รูปที่ผู้ใช้ยังไม่เห็น URL ที่มี `token=...` ถือเป็นลิงก์ bearer ชั่วคราว: อย่าเผยแพร่หรือใส่ไว้ในเอกสาร/issue สาธารณะ และเมื่อหมดอายุต้องขอลิงก์ใหม่

## 8. แบบจำลองความปลอดภัยที่ควรเข้าใจ

1. **UI gate ไม่ใช่ authorization:** การซ่อน Assessment criteria, Auditor หรือ Administration ในหน้าเว็บช่วย UX แต่ผู้ใช้ยังสามารถเรียก HTTP API เองได้
2. **RLS และ RPC คือขอบเขตบังคับใช้จริง:** role, ownership, สถานะ Draft/Submitted และ Storage policies ต้องตรวจบน Supabase
3. **publishable key ไม่ใช่ secret:** key ฝั่ง browser ระบุ project เท่านั้น ความปลอดภัยต้องมาจาก RLS, RPC authorization และ Storage policies
4. **Anonymous report access ต้องตั้งใจและจำกัด:** migration มี public views สำหรับ line choices/report scope/assessment structure และจำกัดคอลัมน์ที่อ่านได้บางส่วน ขณะที่ Draft ต้องไม่ปรากฏในรายงาน
5. **ตรวจ migration บน project จริง:** ไฟล์ migration ใน repo ไม่ได้พิสูจน์ว่าฐานข้อมูลที่เว็บกำลังชี้ไปใช้งาน policy ชุดเดียวกัน

ก่อนเปิดระบบจริง ควรยืนยันใน Supabase ว่า migrations ที่จำกัด master data และป้องกัน Draft ถูกนำไปใช้แล้ว รวมถึงทดสอบด้วย session แบบ Viewer, Auditor และ Admin แยกกัน

## 9. ตรวจ request ด้วย Browser DevTools

เปิด Developer Tools → **Network** แล้วกรอง:

| Filter | สิ่งที่เห็น |
|---|---|
| `rest/v1` | query ตาราง/วิวและ RPC |
| `auth/v1` | sign-in, sign-out, session และการเปลี่ยน profile |
| `storage/v1` | upload, signed URL และ object access |

วิธีไล่ปัญหา:

1. Reload หน้าโดยเปิด **Preserve log**
2. ตรวจว่า request connection check, `getConfig` และ criteria สำเร็จหรือไม่
3. เปิดหน้า/เลือกวันที่ แล้วดูว่ามี query `audits` พร้อม date filters หรือไม่
4. อ่าน **Status**, **Request URL**, **Response** และเวลา ไม่ต้องเปิด/แชร์ `Authorization`, access token, password หรือ signed URL เต็ม
5. `401` มักเกี่ยวกับ session/token; `403` มักเกี่ยวกับ grant/RLS/role; RPC error อาจเป็น validation หรือ workflow rule ที่ฐานข้อมูลปฏิเสธ
6. ถ้าบันทึกภาพล้มเหลว ให้ตรวจ `begin_audit_submission`, request upload และ `complete_audit_submission` ตามลำดับ เพราะแต่ละช่วงมีความหมายต่างกัน

## 10. แนวทางปรับปรุงต่อ

- วัดจำนวน request และเวลาแยกเป็น startup, เปิดรายงาน, filter change และ submit ก่อนปรับ cache
- หลีกเลี่ยง exact count ของ `audits` ทุกครั้งที่เปิดหน้า หากไม่จำเป็นต้องแสดงจำนวนจริงทันที
- ทำ cache invalidation เมื่อ Auth เปลี่ยน โดยเฉพาะ `getConfig()` ที่มีข้อมูลขึ้นกับ role
- คง date filters และ query เฉพาะคอลัมน์/แถวที่ต้องใช้ แทนการดึงข้อมูลทั้งหมดมา filter ใน browser
- พิจารณาแยก startup data ที่ public ออกจาก master data ที่ Auditor/Admin เท่านั้นที่ควรอ่าน เพื่อให้ request และนโยบายสิทธิ์เข้าใจง่าย
- เพิ่ม telemetry แบบไม่บันทึก token, password, signed URL หรือข้อมูลส่วนบุคคลเกินจำเป็น เพื่อวัดว่าเวลาโหลดอยู่ที่ browser, network, query หรือ Storage

### จุดเริ่มต้นอ่านโค้ดตามเส้นทาง

1. [`index.html`](../index.html) → script loading
2. [`app.js`](../app.js) → `init()`, route, หน้า Assessment และ `submit()`
3. [`supabase-client.js`](../supabase-client.js) → Auth, role checks และ `saveAudit()`
4. [`supabase-data-reader.js`](../supabase-data-reader.js) → `loadConfig()`, `loadSnapshot()`, date filters และ cache
5. [`supabase/migrations/`](../supabase/migrations) → RLS, RPC, Storage policies และ public views
