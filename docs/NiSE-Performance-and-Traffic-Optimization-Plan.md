# แผนปรับปรุงประสิทธิภาพและลดทราฟฟิก (NiSE Web + Supabase Free Plan)

เอกสารนี้เป็นข้อกำหนดสำหรับ agent ที่จะดำเนินการปรับปรุงระบบ ประกอบด้วยผลประเมินสถาปัตยกรรมปัจจุบัน เป้าหมายที่วัดได้ สถาปัตยกรรมเป้าหมาย และรายการงานเรียงลำดับความสำคัญพร้อมเกณฑ์ตรวจรับ

## สถานะล่าสุด (2026-12-21)

- Report snapshot RPC, versioned cache, timeout splitting, and the compact Summary/Executive path are implemented; the owner reports that those pages became acceptably fast after the Supabase changes.
- The owner reports that the current Cloudflare build was pushed and deployed on 2026-12-22. The owner verified report reads, Admin/Auditor sign-in, and Audit submission to Supabase on the deployed domain.
- Local validation currently passes 113 Node tests, 23 Python tests, and `npm run build`. These are not live production latency measurements.
- The detailed phase notes below are implementation history and design backlog; do not interpret older "not deployed" or "migration not run" statements as current status.

## 0. ขอบเขตและสมมติฐาน

- ผลประเมินอ้างอิงเอกสาร "ลำดับการทำงานของเว็บและการเรียก Supabase" ของ workspace ปัจจุบัน ยังไม่มีตัวเลขวัดจริง งานแรกของ agent คือวัด baseline (ข้อ 5, Phase 0)
- ข้อจำกัดของ Supabase Free ที่ใช้เป็นกรอบออกแบบ (ให้ตรวจตัวเลขล่าสุดที่ supabase.com/pricing ก่อนเริ่มงาน):
  - ฐานข้อมูลประมาณ 500 MB, Storage ประมาณ 1 GB, Egress ประมาณ 5 GB ต่อเดือน
  - Compute เล็กและใช้ร่วมกัน คอขวดจริงคือ CPU, จำนวน connection และ egress ไม่ใช่โควตาจำนวน request ของ Data API โดยตรง
  - Auth มี rate limit ต่อ IP / ต่อ endpoint
  - Project ที่ไม่มี activity ประมาณ 7 วันจะถูก pause
  - ไม่มี backup อัตโนมัติแบบที่แพ็กเกจ Pro มี
  - ไม่มี Storage Image Transformation (resize ฝั่ง server)
- ผู้ใช้อ่านรายงาน (Viewer) มากกว่าผู้เขียน (Auditor) หลายเท่า และข้อมูลเขียนไม่บ่อย (ราว 1 Audit ต่อ line ต่อวัน) ลักษณะนี้เหมาะกับการ cache อย่างเข้มข้น
- ข้อมูลรายงานเปิดอ่านแบบ anonymous ผ่าน public views อยู่แล้ว แต่ขอบเขตข้อมูลสาธารณะที่อนุญาตให้ cache ที่ edge ยังเป็นประเด็นรอตัดสินใจ ไม่ควรถือว่าปิดแล้ว

## 1. สรุปผลประเมิน

### 1.1 สิ่งที่ออกแบบไว้ดีแล้ว (คงไว้)

1. **SPA + hash routing** เปลี่ยนหน้าโดยไม่โหลดเอกสารใหม่
2. **Query เฉพาะคอลัมน์และมี date filter** ไม่ดึงทั้งตารางแล้วกรองใน browser
3. **แบ่งหน้าด้วย `range()`** และแบ่ง `audit_id` เป็นชุดละ 100 ป้องกัน URL/payload ยาวเกิน
4. **Supabase client ตัวเดียว** ใช้ซ้ำ
5. **Cache อายุ snapshot 50 นาที < signed URL 60 นาที** ตั้งใจให้ลิงก์รูปไม่หมดอายุก่อน snapshot
6. **Write flow แบบ idempotent** ใช้ `sourceId` (UUID) + RPC สองช่วง (`begin` / `complete`) retry ได้โดยไม่เกิด Audit ซ้ำ
7. **ย่อรูปฝั่ง browser** ด้านยาวสุด 1,280 px, WebP 0.82, จำกัด 5 MiB ประหยัด Storage และ egress
8. **Draft ใน localStorage + IndexedDB** ข้อมูลไม่หาย และไม่สร้างทราฟฟิกระหว่างกรอก
9. **ความปลอดภัยถูกวางที่ RLS / RPC / Storage policy** ไม่พึ่ง UI gate, ไม่มี service_role ใน browser, bucket เป็น private, มี public views จำกัดคอลัมน์
10. **ตัด draft ออกจากรายงาน** ตั้งแต่ชั้น query

### 1.2 จุดที่ต้องปรับปรุง (เรียงตามผลกระทบ)

| # | ปัญหา | ผลกระทบ | ระดับ |
|---|---|---|---|
| A | Cache ทั้งหมดอยู่ใน memory ของหน้า: ทุกครั้งที่เปิด/refresh เว็บ ต้องโหลด config, criteria, snapshot, signed URL ใหม่หมด | ช้าทุกครั้งที่เปิด และทราฟฟิกเพิ่มตามจำนวนการเปิดหน้า ไม่ใช่ตามจำนวนข้อมูลที่เปลี่ยน | สูงมาก |
| B | การเปิดรายงานครั้งเดียวเป็น fan-out หลาย request: `audits` → (`audit_scores`, `audit_topic_notes`, `action_plans`, `audit_attachments`) ต่อชุด 100 id → criteria → signed URL แล้วประกอบข้อมูลใน browser | จำนวน request และ round-trip เพิ่มตามจำนวน Audit; ช้าบนเครือข่ายโรงงาน/มือถือ; CPU ฐานข้อมูลถูกใช้ซ้ำซ้อน | สูงมาก |
| C | **Signed URL ไม่ใช้ browser cache ซ้ำ** เพราะ URL มี token ที่เปลี่ยนทุกครั้งที่ขอใหม่ เบราว์เซอร์จึงถือเป็นรูปใหม่ทุกครั้ง และขอ signed URL เกือบทุกรูปล่วงหน้าแม้ผู้ใช้ไม่ได้เลื่อนไปดู | Egress (ทรัพยากรที่หมดเร็วที่สุดของ Free) ถูกใช้ซ้ำ; เปิดรายงานช้า | สูงมาก |
| D | ไม่มีชั้น cache คั่นระหว่างผู้ใช้กับ Supabase: ผู้ใช้ 100 คนเปิดรายงานเดียวกัน = 100 ชุด query | ทราฟฟิกและ CPU คูณตามจำนวนผู้ใช้ | สูงมาก |
| E | Startup ใช้ `readAll()` กับ `audits` (เพื่อหาวันที่ล่าสุดและ line snapshot) แบบแบ่งหน้าต่อเนื่อง และ `count: 'exact'` ใน `checkConnection()` | ต้นทุนโตตามจำนวน Audit ทั้งที่หน้าแรกไม่ต้องใช้ทั้งหมด; waterfall ตอนเริ่ม | สูง |
| F | ไม่มีการตรวจว่า "ข้อมูลเปลี่ยนหรือยัง" การ cache ใช้เวลาเป็นตัวตัดสิน (50 นาที) จึงต้องเลือกระหว่างข้อมูลเก่ากับ request ซ้ำ | ทั้งช้าและเปลืองโดยไม่จำเป็น | สูง |
| G | `getConfig()` cache ตลอดอายุหน้าและไม่ถูกล้างเมื่อ Auth เปลี่ยน (ข้อสังเกตในเอกสารเดิม) | รายชื่อ line/auditor ไม่ตรงสิทธิ์หลัง sign-in; เป็นบั๊กเชิงความถูกต้อง | กลาง |
| H | Role check (`app_user_roles`, `auditors`) ยิงฐานข้อมูลเพิ่มทุกครั้งที่เริ่มเว็บหรือเลือก Auditor | request เพิ่ม, latency ตอนเริ่ม | กลาง |
| I | การโหลด script หลายไฟล์เรียงกัน (ราว 10 ไฟล์ ไม่มี bundle/minify/hash/defer ตามเอกสาร) และ Supabase client จาก CDN | Time-to-interactive ช้า โดยเฉพาะ cache เย็น | กลาง |
| J | ความเสี่ยงเชิงปฏิบัติการของ Free plan ที่ยังไม่มีมาตรการ: project ถูก pause, ไม่มี backup, Storage 1 GB เต็มได้ | Downtime / ข้อมูลสูญหาย | กลาง–สูง |
| K | ยังไม่ยืนยันว่า index และนโยบาย RLS ไม่ทำให้ query ช้า (ฟังก์ชันใน policy ถูกเรียกต่อแถว, ไม่มี index ตาม `assessment_date`, `audit_id`) | CPU ฐานข้อมูลสูงเมื่อข้อมูลโต | กลาง |
| L | รูปใน draft ประมวลผลบน main thread | หน้าค้างบนมือถือรุ่นล่างเมื่อแนบหลายรูป | ต่ำ–กลาง |

## 2. เป้าหมายที่วัดได้ (Service Level Targets)

วัดบน Chrome Lighthouse (Mobile, Slow 4G) และบนอุปกรณ์จริงของโรงงาน

| ตัวชี้วัด | ปัจจุบัน | เป้าหมาย |
|---|---|---|
| Request ไป Supabase ตอนเปิดเว็บ (Viewer, cache เย็น) | วัดใน Phase 0 | ≤ 2 |
| Request ไป Supabase ตอนเปิดเว็บซ้ำ (cache อุ่น, ข้อมูลไม่เปลี่ยน) | วัดใน Phase 0 | 0–1 (เฉพาะตรวจ version) |
| Request ไป Supabase ตอนเปิดรายงานช่วงวันที่ | หลายสิบ | ≤ 1 (cache เย็น), 0–1 (cache อุ่น) |
| Largest Contentful Paint (cache เย็น) | วัดใน Phase 0 | ≤ 2.5 s |
| Largest Contentful Paint (cache อุ่น) | วัดใน Phase 0 | ≤ 1.2 s |
| Egress จากรูปต่อการเปิดรายงาน 1 ครั้ง (cache อุ่น) | วัดใน Phase 0 | ≈ 0 KB |
| JavaScript ที่โหลดก่อนแสดงหน้าแรก (gzip/brotli) | วัดใน Phase 0 | ≤ 150 KB |
| Supabase egress รวมต่อเดือน | วัดใน Phase 0 | ≤ 30% ของโควตา Free ที่ผู้ใช้ปัจจุบัน |
| จำนวน request ต่อผู้ใช้ต่อวัน | วัดใน Phase 0 | ลดลง ≥ 90% |

หลักการงบ: **ทราฟฟิกที่ถึง Supabase ต้องโตตามจำนวนครั้งที่ข้อมูลเปลี่ยน ไม่ใช่ตามจำนวนผู้ใช้หรือจำนวนครั้งที่เปิดหน้า**

## 3. สถาปัตยกรรมเป้าหมาย

```text
Browser
  ├─ App shell (Service Worker: stale-while-revalidate, ไฟล์ hash ชื่อไม่ซ้ำ)
  ├─ IndexedDB cache (config, criteria, snapshot รายช่วง, ผูกกับ data_version)
  └─ Supabase client (เฉพาะงานที่ต้อง login: เขียน Audit, Admin)
        │
Cloudflare Pages + Pages Functions (edge cache, ไม่นับโควตา Supabase)
  ├─ /api/version      → data_version (cache สั้น 30–60 วินาที)
  ├─ /api/snapshot?from&to&v=<version>  → JSON รวมสำเร็จรูป (cache ยาว, immutable ต่อ version)
  └─ /img/<attachment_id>?v=…           → proxy รูป (cache ยาว, immutable)
        │  เรียกเมื่อ cache miss เท่านั้น
Supabase (Free)
  ├─ Postgres: RPC รวมข้อมูลรายงานใน 1 query, data_version, index ที่เหมาะสม
  ├─ Storage: private bucket audit-evidence (รูปต้นฉบับ)
  └─ Auth: ใช้เฉพาะ Auditor / Admin (Viewer ไม่ต้อง login)
```

หลักคิด 4 ข้อ:

1. **อ่านบ่อย เขียนน้อย → สร้างผลรวมครั้งเดียวตอนข้อมูลเปลี่ยน แล้วแจกจาก cache**
2. **ถามก่อนว่าเปลี่ยนไหม (version ขนาดไม่กี่ไบต์) แล้วค่อยดาวน์โหลด** แทนการเดาด้วยเวลา
3. **ข้อมูลในอดีตไม่เปลี่ยน → cache ถาวรต่อ version** ช่วงที่มีโอกาสเปลี่ยน (วันนี้/ล่าสุด) จึง revalidate
4. **รูปต้องมี URL ที่เสถียรเพื่อให้ cache ได้** และโหลดเมื่อจำเป็นเท่านั้น

## 4. รายละเอียดการออกแบบ

### 4.1 `data_version` และการตรวจการเปลี่ยนแปลง

- สร้างตาราง `data_version` (แถวเดียว หรือแยกตามขอบเขต เช่น ต่อ BU) เก็บเลข version ที่เพิ่มขึ้นทุกครั้งที่ข้อมูลที่ปรากฏในรายงานเปลี่ยน: `complete_audit_submission`, แก้ Action Plan/Finding, แก้ criteria version, ปรับ master line/auditor ที่แสดงในรายงาน
- ใช้ trigger หรือเรียกภายใน RPC ที่เกี่ยวข้อง (ไม่พึ่ง client)
- เปิดให้ anon อ่านได้เฉพาะ view/RPC ที่คืนค่านี้ (เลข + เวลา)
- Client ตรวจ version เมื่อ: เปิดเว็บ, tab กลับมา active (`visibilitychange`), และไม่เกินทุก 5 นาทีขณะเปิดค้าง ห้ามใช้ polling ถี่ และห้ามใช้ Realtime (Free จำกัด concurrent connection)

### 4.2 RPC รวมข้อมูลรายงาน (แทน fan-out)

- สร้าง `get_report_snapshot(p_from date, p_to date)` (SECURITY INVOKER หรือ DEFINER ตามที่ผ่านการทบทวนความปลอดภัย) คืน JSON เดียวที่ประกอบแล้ว: Audit ที่ไม่ใช่ draft, คะแนน, notes, action plans, attachment metadata, ชื่อ criteria version ที่เกี่ยวข้อง
- ฝั่งฐานข้อมูลใช้ `jsonb_agg` / join ที่มี index แทนการส่ง `audit_id` ทีละร้อยจาก browser
- ใส่เพดานช่วงวันที่สูงสุดต่อครั้ง (เช่น 92 วัน) กัน query ใหญ่เกิน
- ให้ผล RPC เป็น deterministic ต่อ (from, to, version) เพื่อ cache ได้

### 4.3 Edge cache (Cloudflare Pages Functions)

- `/api/version`: ดึง `data_version` จาก Supabase ด้วย anon key, `Cache-Control: public, max-age=30, stale-while-revalidate=300`
- `/api/snapshot?from=&to=&v=`: ถ้า cache hit ตอบทันที; ถ้า miss เรียก `get_report_snapshot` แล้วเก็บด้วย `Cache-Control: public, max-age=31536000, immutable` (key รวม `v` จึงเปลี่ยนเองเมื่อข้อมูลเปลี่ยน ไม่ต้อง purge) ตอบ Brotli/gzip
- ตรวจค่าพารามิเตอร์เข้มงวด (รูปแบบวันที่, ช่วงสูงสุด, `v` เป็นจำนวนเต็ม) เพื่อกันการสร้าง cache key มั่วที่ยิงทะลุไปฐานข้อมูล
- ข้อมูลที่ต้องยืนยันตัวตน (เขียน Audit, Admin, ข้อมูล master ของ Auditor) **ไม่ผ่าน edge cache** ไปที่ Supabase โดยตรงด้วย session ของผู้ใช้
- ตั้งค่า anon key ใน environment ของ Function ไม่ฝังซ้ำใน source; ห้ามใช้ service_role ในส่วนที่ผู้ใช้ควบคุม parameter ได้โดยไม่ผ่านการตรวจสิทธิ์ตามกฎเดียวกับ RLS

### 4.4 รูปหลักฐาน

ทางเลือกที่แนะนำ (เรียงตามความคุ้มค่า):

1. **Quick win (ไม่ต้องมี Function):**
   - ขอ signed URL **เมื่อรูปใกล้เข้าจอ/ผู้ใช้เปิดดู** ไม่ขอล่วงหน้าทั้งรายงาน
   - ใช้ `createSignedUrls([paths], expiresIn)` แบบ batch
   - เก็บ `{path → url, expiresAt}` ใน memory เท่านั้น และใช้ซ้ำจนใกล้หมดอายุ (เหลือ < 5 นาทีจึงขอใหม่); ห้าม persist signed URL ใน browser storage
   - ตั้ง `cacheControl: '300'` ตอน upload เนื่องจาก flow retry อาจเขียน object path เดิมทับได้
2. **เป้าหมายระยะถัดไป:** proxy ผ่าน `/img/<attachment_id>` ใน Cloudflare Function
   - Function ตรวจสิทธิ์ตามเงื่อนไขเดียวกับรายงาน (Audit submitted, attachment active, ประเภทที่อนุญาต) แล้วดึงจาก Storage ด้วย key ฝั่ง server เท่านั้น
   - ตอบพร้อม `Cache-Control: public, max-age=31536000, immutable` ให้ edge และ browser cache; Supabase egress เกิดเฉพาะครั้งแรกต่อรูป
   - URL เสถียร (ไม่มี token) → browser cache ใช้ได้เต็มที่
   - ต้องมีการทบทวนความปลอดภัย: รูปที่ถูกถอน (inactive) ต้องหยุดถูกแจก (ใช้ `v` หรือ purge)
3. ใส่ `loading="lazy"`, `decoding="async"` และกำหนดความกว้าง/สูงให้ทุก `<img>` เพื่อกัน layout shift

### 4.5 Cache ฝั่ง browser (IndexedDB)

- เก็บ: config, criteria, snapshot ต่อช่วงวันที่ พร้อม `data_version` ที่ใช้สร้าง
- นโยบาย: แสดงข้อมูลจาก cache ทันที (stale-while-revalidate) แล้วตรวจ version เบื้องหลัง ถ้า version เปลี่ยนจึงโหลดใหม่และอัปเดตหน้า
- Cache ที่ผูกสิทธิ์ไม่ลง IndexedDB; เก็บข้อมูล role/session ใน memory ต่อ session และล้างเมื่อ `onAuthStateChange` เปลี่ยนผู้ใช้/role
- Public snapshot cache ใน IndexedDB ใช้ key ตาม `data_version` เท่านั้น และไม่ผูกกับ role/session state
- จำกัดขนาดรวมและมี LRU (เช่น เก็บ ≤ 12 ช่วงล่าสุด) พร้อมเลข schema version ของ cache เพื่อทิ้ง cache เมื่อโครงสร้างข้อมูลเปลี่ยน

### 4.6 Startup ที่เบาลง

- ลบ `count: 'exact'` ใน `checkConnection()`: ใช้ `/api/version` เป็นสัญญาณว่าระบบพร้อม; ถ้าต้องแสดงจำนวน Audit ให้เก็บเป็นค่าในผลรวมที่คำนวณไว้แล้ว (ไม่ใช่นับสดทุกครั้ง)
- เปลี่ยน "หาวันที่ล่าสุดและ line snapshot จาก `audits` ทั้งตาราง" เป็นค่าสำเร็จรูปใน RPC เดียว (`get_startup_bundle`) ที่คืน: config สาธารณะ, วันที่ล่าสุด, criteria version ล่าสุด รวมกัน และ cache ที่ edge ตาม `v`
- อ่าน role จาก JWT claims (Custom Access Token Hook ถ้าใช้ได้บน Free) หรือเก็บผลตรวจ role ใน memory ตลอด session แล้วตรวจซ้ำเฉพาะตอน sign-in / เมื่อ token เปลี่ยน แทนยิง `app_user_roles` ทุกครั้งที่เริ่มเว็บ ใช้ `getSession()` (ไม่ออกเครือข่าย) สำหรับ UI และให้ RLS/RPC เป็นผู้บังคับสิทธิ์ตัวจริง
- Viewer ต้องไม่มี Auth call ใด ๆ ตอนเปิดเว็บ และห้ามเปิด anonymous sign-in ต่อผู้เยี่ยมชม

### 4.7 ฐานข้อมูล

- เพิ่ม/ตรวจ index (ยืนยันด้วย `EXPLAIN (ANALYZE, BUFFERS)` ก่อน-หลัง):
  - `audits (assessment_date, workflow_status)` และ index ที่ครอบคลุมการกรอง line/BU ถ้ามี
  - `audit_scores (audit_id)`, `audit_topic_notes (audit_id)`, `action_plans (audit_id)` และคอลัมน์วันที่ที่ใช้กรอง, `audit_attachments (audit_id, status)`
  - คอลัมน์ที่อยู่ใน RLS policy (`user_id`, `auditor_id`, `is_active`) ของ `app_user_roles`
- ปรับ RLS ตามแนวปฏิบัติของ Supabase: ห่อ `auth.uid()` เป็น `(select auth.uid())` เพื่อให้ planner คำนวณครั้งเดียว, ย้ายตรรกะตรวจ role ที่ซับซ้อนไปเป็นฟังก์ชัน `STABLE` (และ `SECURITY DEFINER` เมื่อจำเป็นพร้อม `search_path` ที่กำหนดชัด), ระบุ `TO authenticated`/`TO anon` ให้ชัดในทุก policy
- รัน Supabase Performance Advisor และ Security Advisor แล้วแก้ทุกข้อที่เกี่ยวข้อง
- เลิกใช้ exact count; ถ้าจำเป็นใช้ `count: 'planned'` หรือ `'estimated'`

### 4.8 Static assets และการโหลด script

- ใส่ build step (Vite หรือ esbuild): รวม/ย่อ/แยก chunk, ชื่อไฟล์มี content hash, ส่ง Brotli
- โหลด script ด้วย `type="module"` / `defer`; หน้าที่ไม่ใช่หน้าแรก (Assessment, Admin, charts, ไลบรารีแปลงรูป) ใช้ dynamic `import()`
- ใช้ Supabase client แบบ bundle ที่ pin เวอร์ชัน (หรือ import เฉพาะส่วนที่ใช้) แทนโหลดจาก CDN ถ้าไม่มี SRI; ถ้ายังใช้ CDN ต้องใส่ `integrity` + `crossorigin`
- Header ผ่าน Cloudflare `_headers`: ไฟล์ hash → `immutable, max-age=31536000`, `index.html` → `no-cache` (revalidate), ใส่ `Content-Security-Policy` ที่จำกัด origin เป็นเฉพาะ Supabase project และ CDN ที่ใช้
- Service Worker (Workbox หรือเขียนเอง): precache app shell, stale-while-revalidate ให้ static และ `/api/snapshot`, เวอร์ชัน cache ผูกกับ build hash ต้องมีกลไกอัปเดตที่ไม่ทำให้ผู้ใช้ค้างเวอร์ชันเก่า (แจ้ง "มีเวอร์ชันใหม่" แล้วโหลดซ้ำ)
- ห้าม cache response ที่มี `Authorization` หรือข้อมูลเฉพาะผู้ใช้ใน Service Worker/edge

### 4.9 เส้นทางเขียน (Submit)

- คงโครงสร้าง `begin` → upload → `complete` และ idempotency ด้วย `sourceId`
- อัปโหลดรูปแบบขนานจำกัด 3 ไฟล์พร้อมกัน พร้อม retry แบบ exponential backoff + jitter เฉพาะข้อผิดพลาดชั่วคราว (ไม่ retry 401/403/422)
- ย้ายการแปลง WebP ไป Web Worker + `createImageBitmap`/`OffscreenCanvas` (มี fallback เมื่อ browser ไม่รองรับ)
- หลังสำเร็จ: ล้างเฉพาะ cache ที่เกี่ยวข้อง (ช่วงวันที่ที่ครอบ Audit นั้น) และอัปเดต version ในเครื่อง ไม่ล้างทั้งหมด
- ตรวจ `navigator.storage.persist()` ขอพื้นที่ถาวรให้ draft/รูปใน IndexedDB และแสดงข้อความเมื่อ quota ใกล้เต็ม

### 4.10 ความทนทานของ Free plan

- **กัน project ถูก pause:** ตั้ง scheduled job (Cloudflare Cron Trigger หรือ GitHub Actions) เรียก `/api/version` แบบเลี่ยง cache อย่างน้อยสัปดาห์ละ 2–3 ครั้ง ให้เกิด activity จริงกับฐานข้อมูล
- **Backup:** ตั้ง GitHub Actions รายคืน/รายสัปดาห์ รัน `pg_dump` (หรือ `supabase db dump`) เก็บเป็น artifact/ที่เก็บภายนอกพร้อมเข้ารหัส และซ้อมกู้คืนอย่างน้อยหนึ่งครั้ง; สำรองรูปด้วยการ sync bucket ไปที่เก็บภายนอกตามรอบ
- **ควบคุมพื้นที่ Storage:** ประมาณการ (ขนาดรูปเฉลี่ย × จำนวนรูปต่อเดือน) เทียบเพดาน 1 GB กำหนดนโยบายเก็บรักษา (retention) เช่น ลบ/ย้ายรูปต้นฉบับของ Audit เก่ากว่าที่กำหนดไปที่เก็บภายนอก
- **เฝ้าระวัง:** ตรวจ usage ใน Supabase Dashboard รายสัปดาห์ (egress, DB size, Storage) และตั้งเกณฑ์เตือนที่ 70% ของโควตา
- **แผนสำรอง:** บันทึกเกณฑ์ชัดเจนว่าเมื่อใดควรย้ายขึ้น Pro (เช่น egress > 70% ต่อเนื่อง 2 เดือน, ต้องการ backup/PITR, ฐานข้อมูล > 70% ของเพดาน)

## 5. แผนงานเรียงตามลำดับ

### Phase 0 — วัด baseline (ทำก่อน ห้ามข้าม)

- เก็บตัวเลขจาก DevTools → Network (Preserve log) ใน 5 สถานการณ์: เปิดเว็บ cache เย็น, เปิดซ้ำ cache อุ่น, เปิดรายงานช่วง 1 วัน/7 วัน/30 วัน, เปลี่ยนตัวกรอง, บันทึก Audit พร้อมรูป
- บันทึก: จำนวน request แยก `rest/v1` / `auth/v1` / `storage/v1`, ขนาดรวมที่ถ่ายโอน, เวลา, LCP/TBT จาก Lighthouse
- เพิ่ม telemetry เบา ๆ ด้วย `performance.mark/measure` (ไม่เก็บ token, password, signed URL, ข้อมูลส่วนบุคคล)
- ดูข้อมูลใช้งานจริงใน Supabase Dashboard (Reports/Usage) และรัน Advisors
- **ผลลัพธ์:** ตาราง baseline เทียบกับเป้าหมายข้อ 2

### Phase 1 — Quick wins (ไม่เปลี่ยนสถาปัตยกรรม)

1. ลบ `count: 'exact'` ใน `checkConnection()`
2. เพิ่ม persistent cache (IndexedDB) สำหรับ config และ criteria แบบ stale-while-revalidate พร้อม key ตามสิทธิ์; แก้ปัญหา config ไม่ล้างเมื่อ Auth เปลี่ยน
3. Signed URL: โหลดแบบ lazy, batch, เก็บและใช้ซ้ำจนใกล้หมดอายุ; ตั้ง `cacheControl` ตอน upload
4. เพิ่ม index ตามข้อ 4.7 และปรับ RLS (`(select auth.uid())`) แล้วเทียบ `EXPLAIN`
5. Bundle/minify/defer script, ตั้ง cache headers, pin เวอร์ชันและใส่ SRI
6. ตั้ง keep-alive และ backup ตามข้อ 4.10
7. ปรับโหลดรูปเป็น `loading="lazy"` และกำหนดขนาด
- **ตรวจรับ:** request ตอนเปิดซ้ำลดลงตามที่วัด; ไม่มี regression ทางสิทธิ์ (ทดสอบ Viewer/Auditor/Admin)

### Phase 2 — รวมข้อมูลฝั่งฐานข้อมูล + version

1. [x] สร้าง `data_version` และ trigger/การอัปเดตในจุดที่ข้อมูลรายงานเปลี่ยน
2. [x] สร้าง `get_report_snapshot(from, to)` และ `get_startup_bundle()`; ทดสอบผลลัพธ์เท่ากับวิธีเดิม (golden test เทียบ JSON ต่อช่วงวันที่ตัวอย่าง)
3. [x] เปลี่ยน reader ให้เรียก RPC เดียว; เก็บ snapshot/startup bundle ใน IndexedDB ผูกกับ version; ช่วงในอดีต cache ถาวรจนกว่า version เปลี่ยน
4. [x] เพิ่ม feature flag เปิด/ปิด RPC ค่าเริ่มต้นปิด; เมื่อปิดใช้ REST เดิมโดยไม่มี RPC request และเมื่อเปิดแล้ว RPC error ให้ fallback ต่อ session
- **ตรวจรับ local:** RPC report snapshot ทำ 1 request ต่อช่วง, cache ใหม่ใช้ IndexedDB และไม่ยิง RPC ซ้ำ; golden test เทียบ REST 100%; summary snapshot ไม่โหลด notes/actions/attachments
- **สถานะ deploy (อัปเดต 2026-12-22):** ผู้ใช้ยืนยันว่า Cloudflare build ล่าสุด deploy แล้ว และโดเมนอ่านข้อมูล/บันทึก Audit ผ่าน Supabase ได้. ยังไม่มีผลวัด latency ปัจจุบันใน workspace นี้; ตรวจ migration history และวัด performance จริงแยกต่างหาก

#### การแก้ migration ก่อนรัน

- [x] แก้ PL/pgSQL `end;` ของ `bump_report_data_version_for_audit()` ให้เป็น `end if;`
- [x] เพิ่ม `last_txid` และกันการ bump ซ้ำใน transaction เดียวกัน
- [x] attachment trigger พิจารณา old/new และ `coalesce(deletion_status, 'active')` เพื่อ bump เมื่อรูปถูกถอน
- [x] ยืนยัน audit_scores แก้ไม่ได้หลัง submit จึงถอด trigger ของตารางนี้; ถ้ามีฟีเจอร์แก้คะแนนย้อนหลัง ต้องใส่ trigger กลับ
- [x] แยก `get_public_startup_bundle()` กับ `get_role_startup_bundle()` และให้ reader cache เฉพาะ public bundle
- [x] `get_public_startup_bundle()` ใช้ criteria ของ assessment version ที่ publish ล่าสุด
- [x] `get_report_snapshot()` กรอง criteria ให้เหลือเฉพาะ assessment version ที่ report_audits ใช้
- [x] `get_role_startup_bundle()` grant execute เฉพาะ authenticated; employee_id/position จำเป็นสำหรับ client ที่แสดง roster
- [x] เพิ่ม rollback script ของ `20261218120000_phase2_report_snapshot.sql`
- [ ] ยืนยันขอบเขตช่วงรายงานสูงสุด 92 วันและพฤติกรรม statement timeout ของ anon บน Production
- [ ] หลัง deploy frontend ใหม่ ให้วัด query/latency จริงแยกจากผล unit/golden tests

ข้อ 8 (version แยกตามสัปดาห์/เดือน) ยังไม่แก้ในรอบนี้ เพราะต้องตัดสินใจขอบเขตข้อมูลก่อนทำ Phase 3

### Phase 3 — Edge layer

1. สร้าง Cloudflare Pages Functions: `/api/version`, `/api/snapshot`, (เป้าหมาย) `/img/<id>`
2. ตรวจ parameter เข้มงวด, ตั้ง cache headers ตามข้อ 4.3–4.4, เก็บ secret ใน environment
3. ย้ายเส้นทางอ่านรายงานของ Viewer ให้ผ่าน edge; เส้นทางเขียน/Admin ตรงไป Supabase
4. ทดสอบโหลด (ผู้ใช้พร้อมกัน 50–200 ราย) ยืนยันว่าจำนวน request ที่ถึง Supabase ไม่เพิ่มตามจำนวนผู้ใช้
- **ตรวจรับ:** ผู้ใช้ N คนเปิดรายงานเดียวกัน → request ถึง Supabase ≈ 1 ต่อ version; ไม่มีข้อมูล draft หลุด; รูปที่ถูกถอนไม่ถูกแจกอีก

### Phase 4 — Hardening

1. Service Worker + กลไกอัปเดตเวอร์ชัน
2. Web Worker สำหรับประมวลผลรูป, upload ขนาน + retry
3. CSP/Security headers, ทบทวน RLS/RPC/Storage policies กับ migration ที่ใช้งานจริง
4. แดชบอร์ดตรวจ usage รายสัปดาห์, เกณฑ์เตือน, runbook (pause, restore, ย้ายไป Pro)
5. ซ้อมกู้คืน backup

## 6. ข้อกำหนดด้านความปลอดภัยที่ห้ามละเมิดระหว่างปรับปรุง

1. การ cache ต้องไม่ทำให้ข้อมูลที่ต้องมีสิทธิ์ถูกแจกให้ผู้ไม่มีสิทธิ์: ข้อมูลสาธารณะเท่านั้นที่ผ่าน edge cache
2. Draft ต้องไม่ปรากฏในทุกชั้น (RPC, snapshot, edge, IndexedDB ของ Viewer)
3. ห้ามใส่ `service_role` หรือ secret ใดใน browser/source; ใช้เฉพาะ environment ของ Function
4. RLS, RPC และ Storage policy ยังเป็นผู้บังคับสิทธิ์ตัวจริง ห้ามย้ายการตรวจสิทธิ์ไปไว้ที่ UI หรือ cache อย่างเดียว
5. Signed URL และ token ห้ามถูกบันทึกใน log, telemetry, issue หรือเอกสาร
6. ทุก migration ที่เพิ่มต้องผ่านการทดสอบแยก 3 สถานะ (Viewer, Auditor, Admin) และยืนยันว่า migration ถูกรันบน project จริงแล้ว
7. ผู้ใช้ที่ออกจากระบบต้องไม่เห็น cache ที่ผูกกับสิทธิ์ของผู้ใช้ก่อนหน้า

## 7. ชุดทดสอบและเกณฑ์ตรวจรับรวม

- **Functional:** ผลรายงานเท่าเดิมทุกหน้า (golden test เทียบก่อน/หลัง), บันทึก Audit พร้อมรูปสำเร็จ, retry ด้วย `sourceId` เดิมไม่สร้างซ้ำ, offline/เครือข่ายขาดระหว่างส่งแล้วกลับมาส่งต่อได้
- **Cache correctness:** บันทึก Audit ใหม่แล้วผู้ใช้อีกเครื่องเห็นข้อมูลใหม่ภายในเวลาตรวจ version (≤ 5 นาที หรือเมื่อ tab กลับมา active); เปลี่ยนสิทธิ์/sign-out แล้วไม่เห็นข้อมูลเดิมของสิทธิ์ก่อนหน้า
- **Performance:** ผ่านเป้าหมายข้อ 2 บนอุปกรณ์จริงและ Slow 4G
- **Load:** จำลองผู้ใช้พร้อมกันแล้ววัดจำนวน request/CPU ฝั่ง Supabase เทียบก่อนทำ
- **Security:** ทดสอบเรียก API ตรงด้วย anon key, Viewer, Auditor ที่ไม่ใช่เจ้าของ, Admin; ตรวจว่า draft/รูปที่ไม่มีสิทธิ์เข้าถึงไม่ได้
- **Operations:** ซ้อมกู้คืน backup, ทดสอบ keep-alive ทำงานตามรอบ

## 8. ผลลัพธ์ที่ agent ต้องส่งมอบ

1. ตาราง baseline ก่อนทำ และตารางผลหลังทำแต่ละ Phase เทียบเป้าหมายข้อ 2
2. Migration SQL ทั้งหมด (index, `data_version`, RPC, RLS ที่ปรับ) พร้อมสคริปต์ย้อนกลับ
3. โค้ด reader/cache/Function ที่แก้ พร้อมชุดทดสอบ
4. คู่มือปฏิบัติการสั้น ๆ: keep-alive, backup/restore, ตรวจ usage, เกณฑ์ย้ายไป Pro
5. อัปเดต `docs/` ให้ตรงกับสถาปัตยกรรมใหม่ (ลำดับการเรียก request หลังปรับปรุง)

ให้ทำทีละ Phase และหยุดรายงานผลวัดเมื่อจบแต่ละ Phase ก่อนเริ่ม Phase ถัดไป

## 9. สถานะการตรวจและการนำไปใช้

### Phase 0 — baseline จากโค้ดใน workspace (ยังไม่ใช่ runtime measurement)

ยังไม่สามารถยืนยัน LCP/TBT, bytes transferred, egress จริง, query time หรือการใช้งานจาก Supabase Dashboard ได้ เพราะไม่มีการวัดบน browser/device และ project จริงในขั้นตอนนี้ ค่าด้านล่างเป็นเพียงจำนวน request ที่อนุมานจากเส้นทางโค้ดก่อน quick wins:

| สถานการณ์ | จำนวน request ที่อนุมานได้ |
|---|---|
| เปิดเว็บแบบ Viewer, ไม่มี session, ทุก read ต่ำกว่า 1,000 แถว | อย่างน้อย 7: connection probe 1 + config reads 5 + criteria 1 |
| Startup เมื่อ Audit มี `A` แถวและ criteria มี `C` แถว | เพิ่มหน้าของ `audits` และ criteria ตาม `ceil(A/1000)` และ `ceil(C/1000)`; ตารางอื่นอาจมีหน้าเพิ่มตามขนาดจริง |
| เปิด report snapshot ที่มี `N` audits | อย่างน้อย 1 query ของ audits + 4 query ต่อชุด audit IDs (ขนาดชุด 100) + signed-URL batch ตามจำนวนรูป; อาจมีหน้าเพิ่มหากข้อมูลที่เกี่ยวข้องเกิน page size |

จำนวน request จริง, bytes, cache-warm behavior และ latency ต้องวัดตามรายการใน Phase 0 ก่อนสรุปว่าเป้าหมายเชิงตัวเลขข้อ 2 ผ่านแล้ว

### Phase 1 — quick wins ความเสี่ยงต่ำ

- [x] `checkConnection()` ใช้ `limit(1)` แทน exact count และไม่แสดงจำนวน Audit จาก probe
- [x] Startup อ่านเฉพาะวันที่ Audit ล่าสุดที่ไม่ใช่ Draft แทนอ่านประวัติ Audit ทั้งหมด
- [x] สร้าง report line scope จาก `public_report_line_scope` แทนอ่าน Audit ทั้งหมดเพื่อสร้าง line list
- [x] invalidate `getConfig()` เมื่อ user ID หรือสถานะ role เปลี่ยน โดยไม่ invalidate จาก `TOKEN_REFRESHED` ของ user/role เดิม
- [x] เพิ่ม targeted tests สำหรับการอ่าน config แบบจำกัดแถว, invalidate cache และการตรวจ connection
- [x] lazy signed URL: ขอเมื่อรูปใกล้ viewportหรือเมื่อผู้ใช้เปิดรูป, batch requests และ cache URL ใน memory เท่านั้น
- [x] signed URL หมดอายุจะ refresh ครั้งเดียวต่อ reference และรวมคำขอที่กำลังรออยู่เพื่อไม่ให้ caller หลายคนยิง storage ซ้ำ
- [x] อ่านชุด `audit_id` ของตารางย่อยแบบ parallel worker จำกัด 4 ต่อตาราง เพื่อลด round-trip ของรายงานช่วงยาวโดยไม่เพิ่ม request เกินกำลัง
- [x] Executive Summary ใช้ summary snapshot ที่โหลดเฉพาะ `audits`, `audit_scores` และ criteria; ไม่โหลด notes/actions/attachments ที่หน้าไม่ใช้
- [x] ตั้ง `cacheControl: 300` วินาทีตอน upload เพราะ object path อาจถูกเขียนทับเมื่อ retry
- [x] เพิ่ม partial index สำหรับ query วันที่ Audit ล่าสุดที่ไม่ใช่ Draft
- [x] เพิ่ม `defer` ให้ classic script tags โดยคงลำดับการทำงานเดิม
- [x] print/export ของ Action Plan, Daily Report, Summary/Executive และ Line PNG รอรูปทั้งหมดโหลดก่อน capture; รูปที่โหลดไม่สำเร็จจะ refresh signed URL ครั้งเดียวแล้วลองโหลดใหม่อีกครั้ง
- [x] เทียบ line list แบบเดิมกับ report scope ด้วยข้อมูลตัวอย่าง: ผลตรงกัน (NYG1 Line 01; Draft และ Master ไม่ถูกนำมานับ)
- [x] ตรวจ policies/indexes ที่เกี่ยวข้องจาก migrations ใน repo; ไม่เปลี่ยน RLS เพิ่มเพราะยังไม่มีหลักฐานจาก query plan/Advisor ว่าจำเป็น

การเทียบ line list เป็น fixture test ไม่ใช่การดึงข้อมูล production จริง การยืนยันว่าข้อมูลใน Supabase ปัจจุบันไม่ต่างกันต้องทำกับฐานข้อมูลที่ใช้งานจริงแยกต่างหาก

### สถานะ migration และ EXPLAIN

- **Migration `20261218110000_performance_indexes.sql` ยืนยันรันสำเร็จบน Supabase project จริง**: ผู้ใช้รัน SQL Editor แล้วและตรวจพบ `audits_latest_report_date_idx` ด้วย definition ที่ถูกต้อง
- **ผล `EXPLAIN (ANALYZE, BUFFERS)` หลัง migration**: query ใช้ `Index Only Scan` บน `audits_latest_report_date_idx`; `Execution Time` = `0.705 ms`, `rows=1`, `Buffers: shared hit=1 read=1`
- **ไม่มี before-plan**: migration ถูกรันก่อนที่จะเก็บ `EXPLAIN` ก่อน migration จึงไม่สามารถคำนวณ improvement ก่อน/หลังจากผลจริงได้
- **สถานะ migration ทั้งชุดยังไม่ยืนยันว่ารันครบ**: ผู้ใช้ต้องตรวจจาก Supabase Dashboard → Database → Migrations หรือเก็บผลลัพธ์จาก CLI หลัง deploy; ห้ามเขียนว่า migration ทั้งหมดรันครบจนกว่าจะมีหลักฐาน

ผลหลัง migration ที่บันทึก:

```text
Limit (cost=0.15..0.23 rows=1 width=4)
  (actual time=0.080..0.081 rows=1 loops=1)
  Buffers: shared hit=1 read=1
  -> Index Only Scan using audits_latest_report_date_idx on audits
     (cost=0.15..30.91 rows=387 width=4)
     (actual time=0.079..0.079 rows=1 loops=1)
     Heap Fetches: 1
     Buffers: shared hit=1 read=1
Planning Time: 15.210 ms
Execution Time: 0.705 ms
```

Query ที่รัน:

```sql
explain (analyze, buffers)
select assessment_date
from public.audits
where workflow_status <> 'draft'
order by assessment_date desc
limit 1;
```

### Phase 2 — RPC + version (บันทึกสถานะในรอบจัดทำแผน; มีข้อมูลใหม่กว่าด้านบน)

- Feature flag `useRpc` ค่าเริ่มต้น `false`; เมื่อปิดจะไม่เรียก RPC เลย
- เมื่อเปิดและ RPC error/404 จะตั้ง `rpcUnavailable` ต่อ reader session แล้วถอยกลับ REST โดยไม่ลองซ้ำ
- Golden test REST vs RPC report/config ผ่านทั้งสองโหมด
- `get_public_startup_bundle()` ใช้ criteria ของ version ที่ publish ล่าสุด; `get_report_snapshot()` กรอง criteria ตาม version ที่ report_audits ใช้
- `get_role_startup_bundle()` grant execute เฉพาะ authenticated; employee_id/position จำเป็นสำหรับ Auditor roster ที่ UI ใช้
- Audit scores มี trigger bump version เพราะ Admin ยังแก้คะแนนได้หลัง submit
- Rollback script ของ `20261218120000_phase2_report_snapshot.sql` พร้อมรีวิว
- SQL staging test อยู่ที่ [phase2_report_snapshot.sql](D:/Coding Project/nise assessment/supabase/tests/phase2_report_snapshot.sql)
- สถานะ ณ วันที่จัดทำหัวข้อนี้: ยังไม่ได้ยืนยันการรัน SQL บน Postgres/Supabase จึงไม่ควรนำข้อสรุปบรรทัดนี้มาใช้แทนสถานะล่าสุด

### ผลตรวจยืนยันรอบนี้

- `node --test`: **95 tests passed ในรอบรายงานเดิม**; ชุดปัจจุบันผ่าน 113 tests ตามหัวข้อสถานะล่าสุดด้านบน
- Local browser verification: summary snapshot ของช่วง `2026-12-14`–`2026-12-20` ทำ request เฉพาะ `audits` + `audit_scores` (ไม่มี `audit_topic_notes`, `action_plans`, `audit_attachments`)
- Phase 2 RPC golden tests: REST vs RPC report/config outputs เท่ากัน; IndexedDB cache reuse test ผ่าน
- Migration dry-run ของ data import: `errors=[]`, `warnings=[1 external photo, 1 failed photo without local copy]`; dry-run นี้ไม่ตรวจ SQL ของ migration
- SQL staging test: เพิ่ม [phase2_report_snapshot.sql](D:/Coding Project/nise assessment/supabase/tests/phase2_report_snapshot.sql) สำหรับ anon 92/93-day, Draft exclusion, criteria, role grant และ data_version bump; ข้อความ “ยังไม่รัน” เป็นสถานะ ณ รอบรายงานเดิม ไม่ใช่การตรวจ migration history ปัจจุบัน
- `node --check app.js`, `supabase-data-reader.js`, `supabase-client.js`: ผ่าน
- Browser smoke (cold cache): app initialize (`window.__APP_OK = true`), deferred scripts โหลดเรียงลำดับและไม่มี console errors
- Browser smoke (warm cache/reload): หน้าโหลดซ้ำได้และไม่มี console errors
- Static verification: `app.js` ไม่มี `DOMContentLoaded` listener และ `index.html` ใช้ classic scripts แบบ `defer` ตามลำดับ จึงไม่พึ่งพา DOMContentLoaded เพื่อต่อ handler; cold/warm browser load ยืนยันว่า app initialize และ DOM handlers ถูกผูกเมื่อ script ทำงาน
- ตัวตรวจ browser นี้ไม่ได้วัด request/bytes หรือ baseline จาก Supabase Dashboard จึงยังสรุปไม่ได้ว่าเป้าหมายเชิงตัวเลขข้อ 2 ผ่าน

**ข้อสรุปย้อนหลัง ณ รอบจัดทำแผน:** Phase 1 quick wins ผ่านระดับโค้ดและ test แต่ไม่มี runtime baseline จาก Supabase Dashboard/อุปกรณ์จริง; Phase 2 SQL ยังไม่ได้ยืนยันในเวลานั้น. สถานะปัจจุบันและการรายงานของผู้ใช้ระบุไว้ในหัวข้อ “สถานะล่าสุด” ตอนต้นเอกสาร และไม่ใช่ผลวัด latency แบบอิสระ.
