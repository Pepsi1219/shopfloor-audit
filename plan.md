# NiSE Assessment - Transition Plan และแผนระยะที่ 2

## เป้าหมาย

ย้ายเว็บ NiSE Assessment จากรายงาน Static ที่อ่าน JSON ไปสู่ Supabase และเตรียม deploy frontend ผ่าน Cloudflare Pages โดยแยกการทดสอบโค้ด, การเปลี่ยนฐานข้อมูล และการ deploy ออกจากกัน

## สถานะปัจจุบัน (อัปเดต 2026-12-22)

- **Backend:** ผู้ใช้ยืนยันว่า Supabase เป็น backend ที่ใช้งาน และก่อนหน้านี้แก้ปัญหา RPC จนบันทึก Audit ได้แล้ว; ผู้ใช้ยืนยันว่า seed ชุดเพิ่มเติมวันที่ 2026-12-21 รันสำเร็จ. นี่เป็นสถานะจากการยืนยันของผู้ใช้ ไม่ใช่การตรวจ Production โดยตรงในรอบนี้.
- **Cloudflare:** ผู้ใช้ยืนยันว่า Pages settings ถูกต้อง, push และ deploy build ล่าสุดสำเร็จเมื่อ 2026-12-22. ผู้ใช้ทดสอบโดเมนจริงแล้ว: อ่านข้อมูลได้, sign in เป็น Admin/Auditor ได้ และบันทึกผล Audit เข้า Supabase สำเร็จ. ยังไม่ได้ตรวจสอบผ่าน Cloudflare/Supabase tools โดยตรงในรอบนี้.
- **รูปชุดเพิ่มเติม:** เจ้าของงานยืนยันเมื่อ 2026-12-22 ว่าอัปโหลดรูปทั้งชุดผ่าน Supabase UI และรัน `20261222_activate_audit_update_photos.sql` สำเร็จ (`Success. No rows returned`). ตาม SQL นี้ผลสำเร็จหมายถึงตรวจพบ object และขนาดตรงกับ metadata ครบก่อนเปิดสถานะ attachments; ยังไม่ได้ตรวจ Storage ผ่าน Supabase โดยตรงในรอบนี้.
- **Batch workbook วันที่ 2026-12-22:** สร้าง `data/audit-update22122026_150519.json` จาก `Audit - update.xlsx` แล้ว; มี 22 audits, 53 photo references และ 73 binary scores ต่อ audit. ดาวน์โหลดรูปต้นฉบับ 53 ไฟล์ไปยัง `data/audit_photos_update22122026_150519/` และสร้าง WebP staging 53 ไฟล์ใน `data/audit_photos_update_webp_staging22122026_150519/` โดยแยก 17 โฟลเดอร์ตาม source audit ID และไม่มีโฟลเดอร์ topic ย่อย. เจ้าของงานยืนยันรัน `20261222_audit_update22122026_150519.sql` สำเร็จ (`Success. No rows returned`) เมื่อ 2026-12-22; รัน `20261222_audit_update22122026_150519_storage_paths.sql` และได้ mapping 53 rows. สร้างชุดพร้อมอัปโหลด `data/audit_photos_update_upload22122026_150519/` จำนวน 53 WebP ใน 17 โฟลเดอร์ audit UUID; ตรวจ object path และขนาดตรง mapping แล้ว. เจ้าของงานยืนยันอัปโหลด 53 รูปและรัน `20261222_activate_audit_update22122026_150519_photos.sql` สำเร็จ (`Success. No rows returned`) เมื่อ 2026-12-22; รายงานสถานะนี้เป็นการยืนยันจากเจ้าของงาน ไม่ใช่การตรวจ Production โดยตรง.
- **วิธีจัดรูปสำหรับ import รอบถัดไป:** ต้องแยกโฟลเดอร์ตาม source audit ID โดยใช้ `audit-update.json` และ manifest เป็นตัวจับคู่; ห้ามวางรูปทุก audit รวมไว้ในโฟลเดอร์เดียว. Storage ปลายทางใช้ `audit UUID/attachment UUID.webp`; ให้ resolve UUID จาก `source_key` หลัง seed แล้วจึงจัด final upload folders. รายละเอียดอยู่ใน [docs/audit-data-import.md](docs/audit-data-import.md).
- **Batch รูปวันที่ 2026-12-21:** seed SQL เดิมและ SQL เสริม `20261222_audit_update_storage_paths.sql` รันแล้ว; ได้ mapping ครบ 217 attachments และแก้ metadata เป็น `audit UUID/attachment UUID.webp` แล้ว. สร้างชุดพร้อมอัปโหลดใน `data/audit_photos_update_upload/` จำนวน 217 WebP ใน 51 โฟลเดอร์ audit UUID; ภายในแต่ละโฟลเดอร์วางไฟล์ `.webp` โดยตรง ไม่มีโฟลเดอร์ topic. ตรวจ source key, object path, checksum และขนาดไฟล์ตรงกับ mapping/manifest แล้ว. เจ้าของงานยืนยันว่าอัปโหลดผ่าน UI และรัน `20261222_activate_audit_update_photos.sql` สำเร็จ; รายงานสถานะนี้เป็นการยืนยันจากเจ้าของงาน ไม่ใช่การตรวจ Production โดยตรง.
- **ผลตรวจใน worktree:** `npm test` ผ่าน 113 tests, `python -m unittest discover -s tests` ผ่าน 24 tests และ `npm run build` สำเร็จ. ผู้ใช้ได้ทำ live smoke test บน deployment สำหรับ read/auth/Audit save; ยังไม่ยืนยันการทดสอบรูปเสริม 217 รายการ, mobile layout, backup/restore หรือทุก role/path.
- **Public GitHub:** push/deploy แล้ว; ข้อมูลจาก `/data/` และ `supabase/seeds/` ถูกนำออกจาก revision ปัจจุบันและตั้ง ignore ไว้. ข้อมูลที่อยู่ใน Git history เดิมยังคงอยู่ เพราะเจ้าของงานเลือกไม่ rewrite history.
- **การเปิดเผยเกณฑ์:** Cloudflare artifact มี `locales/*.js` ซึ่งรวมข้อความเกณฑ์ประเมินและดาวน์โหลดได้ แม้ UI ซ่อนหน้า Assessment. เจ้าของงานยอมรับ public availability เมื่อ 2026-12-21.

บันทึกสถานะที่ลงวันที่ 2026-12-18 ด้านล่างเป็นประวัติของช่วงก่อน backend writes และ frontend deployment ไม่ใช่สถานะล่าสุด.

**บันทึก Storage ณ 2026-12-18 (ประวัติ):** เจ้าของงานอนุมัติให้เตรียมและย้ายรูปหลักฐานขึ้น Production ในช่วงนั้น; ข้อความนี้ไม่ใช่สถานะ deployment ปัจจุบัน. Apply migration `20261218000000_private_audit_evidence_storage.sql` แล้ว; bucket `audit-evidence` เป็น private, รับเฉพาะ `image/webp` และจำกัด 5 MiB. เตรียม WebP 1,315 รูปจากไฟล์ที่ match กับ Production metadata (รวม 235,971,470 bytes; ไม่มี EXIF; ไฟล์ใหญ่สุด 497,564 bytes); 1 metadata row เป็น external URL ที่ไม่มี local source จึงไม่นำมาขึ้น Storage. Upload ครบทั้ง 1,315 รูปแล้ว; เปรียบเทียบ path, MIME และ bytes กับ manifest ไม่พบ missing, extra หรือ mismatch. Metadata ทั้ง 1,315 แถว active. Viewer สร้าง signed URL ได้ครบ 1,254 รูปของ Self audits และทดสอบ download ตัวอย่าง 3 รูปเป็น WebP สำเร็จ; อีก 61 รูปเป็น Master audit และถูกปฏิเสธต่อ Viewer ตาม policy ที่ตั้งใจไว้. Dashboard สร้าง `.emptyFolderPlaceholder` 0 bytes ไว้ 1 object; ไม่ถูกอ้างโดย audit และยังไม่ได้ลบ. staging/manifest ชั่วคราวใน `%TEMP%` ถูกลบหลังตรวจสอบครบ

**บันทึก Audit writes ณ 2026-12-18 (ประวัติ; superseded):** เพิ่ม migration `supabase/migrations/20261218100000_audit_writes.sql` และต่อแบบประเมินเข้ากับ `NiseSupabase.saveAudit`. Flow เตรียม/อัปเดต Draft, เขียน scores/notes และ pending attachment metadata ผ่าน RPC, แปลงภาพเป็น WebP แล้วอัปโหลดลง private bucket, จากนั้น finalize เป็น Submitted; ใช้ submission UUID ที่เก็บกับ local draft เพื่อให้ลองส่งซ้ำได้ และคง local draft ไว้เมื่อขั้นตอนใดล้มเหลว. Reader ตัด Draft และ pending/failed attachments ออกจากรายงาน. RPC แปลง BU ของผู้ประเมิน `G1`–`G4` ให้ตรงกับ BU ของไลน์ `NYG1`–`NYG4` ก่อนตรวจสิทธิ์. Viewer read grant สำหรับ `workflow_status` ใน `20261218090000_public_audit_workflow_status.sql` ผู้ใช้รันด้วยตนเองใน SQL Editor แล้ว. ข้อความสถานะ “ยังไม่ได้รัน” ในบันทึกเดิมนี้ไม่ใช่สถานะล่าสุด; ผู้ใช้ยืนยันภายหลังว่า Audit submission เข้า Supabase สำเร็จ. Action Plan writes ยังอยู่นอก flow นี้.

**ข้อกำหนดจากเจ้าของงาน (2026-12-15 และยืนยันเพิ่มเติมภายหลัง):** ยืนยันความหมายของ `date`, `ts`, KPI fields, Multi-skill และ `ext`; roster ผู้ประเมินแก้ไขเพิ่ม/ลบได้; ต้องรองรับผู้ประเมินหลายคนจาก roster พร้อม auditor master reference/name snapshot; audit ทุกใบอ้างอิง assessment version; ระบุความสัมพันธ์ Action Plan/รูปและสิทธิ์ Viewer ในหัวข้อ 2.2 และ 2.8. การอนุมัติ Production import ในช่วงแรกไม่ครอบคลุมการเปิด write หรือ cutover ในเวลานั้น; ผู้ใช้ยืนยันภายหลังว่าทดสอบ deploy และบันทึก Audit ผ่านโดเมนจริงสำเร็จแล้ว.

## ขอบเขตและหลักการ

- ดูคำอธิบายข้อมูลและสูตรคำนวณ NiSE ได้ที่ [docs/score-calculation.md](docs/score-calculation.md)
- Frontend ปัจจุบันอ่านรายงานจาก Supabase; Audit submission ใช้ Auth/RPC/Storage และผู้ใช้ยืนยันว่าเคยบันทึก Audit สำเร็จแล้ว
- การเปลี่ยน production write behavior, schema, role/RLS หรือ data import ต้องผ่านการทดสอบและอนุมัติแยกตามความเสี่ยง
- แสดงข้อผิดพลาดเมื่อ Supabase query ล้มเหลวหรือข้อมูลไม่ครบ ห้ามแทนข้อมูลจริงด้วยข้อมูลตัวอย่างโดยไม่แจ้งผู้ใช้
- รักษารูปแบบรายงานและการคำนวณเดิม พร้อมตรวจ report parity กับ snapshot ก่อน deploy
- แยก HTML, CSS, JavaScript และไฟล์ภาษาออกจากกันตามข้อกำหนดใน `agent.md`
- ดำเนินงานตามขั้นที่เจ้าของงานอนุมัติ; ขั้นที่ 1–4 ดำเนินการและตรวจสอบแล้ว
- งานเตรียมบ้านในระยะที่ 2 ต้องไม่ทำให้เว็บปัจจุบันเขียนข้อมูลหรือแสดงข้อมูลจริงที่ผู้ใช้ไม่มีสิทธิ์เห็น
- การเลือกฐานข้อมูล, การเปิดระบบ Authentication/Authorization, การย้ายข้อมูล และการเปิดโหมดเขียน ต้องผ่านจุดอนุมัติแยกจากกัน

## Historical inventory ของข้อมูล migration ใน workspace

ตัวเลขและข้อสังเกตในหัวข้อนี้เป็น snapshot ของไฟล์ migration ในเครื่อง ไม่ใช่สถานะ live ของ Production หรือแหล่งข้อมูล runtime หลัง cutover.

- `data/manifest.json` ปัจจุบันระบุ `g1.json` และ `g3-supplement.json`; ไม่มี `g2.json`, `g3.json`, `g4.json`, `trm.json` หรือ `ea.json`
- ตรวจซ้ำจาก working tree เมื่อ 2026-12-17: `g1.json` มี 387 records (Self 367, Master 20), IDs ไม่ซ้ำ และมี 58 IDs ที่ขึ้นต้น `G3S-`; Self ทั้ง 367 รายการมี `date`/`ts` และไม่มีวันที่ไม่ตรงกัน; aliases 68 รายการชี้ไปยัง audit ที่มีอยู่ครบ; `g3-supplement.json` ปัจจุบันเป็น array ว่าง ตัวเลข inventory ในหัวข้อขั้นที่ 1 ด้านล่างเป็น snapshot เก่าและไม่ใช่ baseline ปัจจุบัน
- เทียบกับ `HEAD` ปัจจุบัน: เพิ่ม 5 Self audits, แก้ KPI `k` ของ 4 audits, ไม่มี audit ID หาย; line ของ Self ทั้งหมดจับคู่กับ master ได้เมื่อแยก BU/name; 1,315 photo references เป็นไฟล์ local ที่พบครบ และมี 1 reference ภายนอกที่ยังไม่มีไฟล์ local ซึ่งเจ้าของงานอนุมัติให้บันทึกเป็นข้อยกเว้นและเพิ่มไฟล์ภายหลัง
- ผู้ประเมินเดิมมี 116/367 audit records ที่ข้อความชื่อ match กับ roster แบบ exact; อีก 251 records มีข้อความเดิมที่ไม่ match (รวมชื่อกลุ่ม/ข้อความอิสระ) ตามคำยืนยันเจ้าของงานต้องย้าย records เหล่านี้ครบ โดยเก็บค่าเดิมใน `auditor_snapshot` ห้ามทิ้ง แยกชื่อ หรือเดา ID; `auditor_id` เป็น optional mapping เพิ่มเติมเท่านั้น และ auditor สำหรับการประเมินใหม่ต้องเลือกจาก roster
- เพิ่ม `migration_dry_run.py` สำหรับตรวจ snapshot/checksum, compare IDs/fields กับ Git ref, ตรวจข้อมูลหลัก/รูป/aliases และรายงาน auditor snapshot ที่ map ไม่ได้โดยไม่เขียนฐานข้อมูล; รายงานรอบนี้ไม่มี errors และมี external photo 1 รายการที่เจ้าของงานอนุมัติให้เลื่อน upload
- เพิ่ม `migration_sql_export.py` และสร้าง `supabase/seeds/20261217_initial_import.sql` จาก snapshot ปัจจุบัน มี SQL สำหรับ audits, scores, notes, actions, attachment metadata, roster/line masters และ aliases; มี snapshot guard และไม่ upload ไฟล์/ไม่ execute SQL
- Apply `supabase/migrations/20261216000000_initial_schema.sql` ไปยัง Supabase Staging เมื่อ 2026-12-17. ภายหลัง owner สร้าง Supabase Production project `rndljghkfqgkqbvrchys`; migrations `20261217180000` (Employee ID) และ `20261217190000` (จำกัดการอ่าน master data) ถูก apply บน Production แล้ว
- `supabase/tests/auth_rls_smoke.sql` ผ่านบน Production ใน transaction ที่ rollback fixtures ทั้งหมด; Viewer อ่านรายงานแบบ read-only แต่ไม่เห็น Draft และอ่าน `auditors`, `lines`, `assessment_criteria` โดยตรงไม่ได้; REST ด้วย publishable key ตรวจว่า master tables คืน 0 rows ขณะที่ report tables อ่านได้
- Owner อนุมัติ Production import จาก snapshot SHA-256 `a6c2aaa867d89217c0233f50d7c461f6562ac67464030495effca7445ebdb1cf`; import แบบ idempotent เสร็จแล้ว: audits 387, scores 28,251, auditors 16, lines 35, assessment version 1 / criteria 73, notes 1,773, actions 20, attachment metadata 1,316, aliases 68. ข้อมูล Auditor เดิมที่จับคู่ roster ไม่ได้ยังเก็บ `auditor_snapshot`; รูปจริงยังไม่ได้ upload (มี metadata 1,315 references และ 1 รายการภายนอก/ไม่มีไฟล์ในเครื่อง)
- เพิ่ม `supabase-client.js` สำหรับ Auditor sign-in และ role/roster lookup; publishable key ตั้งค่าแล้วและ Admin role mapping active. `supabase-data-reader.js` และ `app.js` ใช้ Supabase สำหรับ report reads; Viewer ใช้ active line choices จาก `public_assessment_line_choices` รวมกับไลน์จากประวัติรายงาน โดยไม่อ่าน `lines` โดยตรง; หลัง Auditor sign-in จึงโหลด roster/line masters. ปุ่มบันทึกยัง disabled; Auditor sign-in end-to-end, Admin UI/Auth และ report parity ใน browser ยังต้องตรวจ. Employee ID แบบ optional จาก `data/auditor.json` ถูกเพิ่มใน schema/import
- Apply `20261217200000_public_assessment_structure.sql` ไปยัง Production แล้ว; view เปิดเฉพาะ metadata ที่ใช้คำนวณโดยไม่เปิดข้อความ criteria และ Viewer ไม่มีสิทธิ์อ่าน Auditor snapshots หรือ `audit_auditors`. `supabase/tests/auth_rls_smoke.sql` รันสำเร็จใน transaction ที่จบด้วย rollback; REST count ตรวจตรงกับ import inventory. การเปิดอ่าน report ผ่าน adapter ยังต้องผ่านการตรวจ parity และ UX ก่อน deploy
- Apply `20261217220000_public_assessment_line_choices.sql` ไปยัง Production หลังเจ้าของงานอนุมัติ; Viewer เห็นเฉพาะ BU/ชื่อไลน์/หัวหน้าของไลน์ Active 29 รายการผ่าน view. REST ยืนยัน NYG2 Line 52 อยู่ในรายการ และ `lines` โดยตรงยังคืน 0 rows; ทดสอบ local UI เห็น Line 52 และเรียก Auditor sign-in ก่อนเริ่ม Audit
- มีไฟล์ JSON ระดับ `data/` ได้แก่ `g1.json`, `g3-supplement.json`, `audit-id-aliases.json`, `audit-findings.json`, `assessment.json`, `line.json`, `auditor.json` และ `manifest.json`; รูปหลักฐานอยู่ใน `data/audit_photos/`
- `data/line.json` มี 35 รายการและ active ทั้งหมด; `data/auditor.json` มี roster 16 รายการและเจ้าของงานยืนยันว่าครบถ้วน ณ 2026-12-15 โดยสามารถเพิ่ม/ลบรายการได้; ต้องบันทึก snapshot/สถานะให้ประวัติ audit เดิมยังอ้างอิงได้
- `data/audit-findings.json` เป็น normalized sidecar ที่ Static UI ใช้อยู่ในปัจจุบัน ไม่ใช่ source of truth สำหรับ migration; ตามการตัดสินใจ 2026-12-16 จะไม่ import หรือ reconcile ไฟล์นี้เป็นตาราง findings แยก
- รายการนับและขนาดเป็น snapshot ของ working tree ณ 2026-12-11 ไม่ใช่ข้อมูลที่ commit หรือรับรองเป็น production baseline

## แผนดำเนินงานและจุดตรวจ

### ขั้นที่ 1: ยืนยันชุดข้อมูลและสัญญาข้อมูล — ปรับปรุง inventory 2026-12-11

- `data/g1.json` มี 229 records และ ID ไม่ซ้ำ: Self 209, Master 20; ช่วงวันที่ทั้งหมด 2026-11-12 ถึง 2026-12-11 (Self: 2026-11-16 ถึง 2026-12-11), ครอบคลุม 30 ไลน์ใน Self
- เทียบกับ Git `HEAD` ในเวลาตรวจ `g1.json` เพิ่มจาก 220 เป็น 229 records (Self 200 เป็น 209); การเปลี่ยนแปลงยังอยู่ใน working tree
- `data/g3-supplement.json` เพิ่ม 29 Self audits จาก 97 แถวใน `Audit - Copy.xlsx`; 68 แถวที่ตรงกับ audit เดิมตามวัน/ไลน์/คะแนน/notes ถูกเก็บเป็น aliases ใน `data/audit-id-aliases.json` โดยคง IDs และข้อมูลเดิมใน `g1.json` ไม่ merge auditor, timestamp หรือรูปจาก workbook เข้าทับ record เดิม
- audit ใหม่ 29 รายการคง ID `G3S-...` ต้นฉบับ, ครอบคลุม 7 ไลน์และวันที่ 2026-12-02 ถึง 2026-12-09; รวม manifest เป็น 258 records ที่มี ID ไม่ซ้ำ (Self 238, Master 20)
- `data/manifest.json` ระบุ `g1.json` และ `g3-supplement.json`; ไฟล์ legacy `g3.txt` มี 113 records (Self 93, Master 20) โดย Self IDs ทั้ง 93 มีอยู่ใน `g1.json` แล้ว จึงห้าม decode แล้วนำ `g3.json` มารวมซ้ำ และห้ามสร้าง `ea.json` หากไม่มีข้อมูลต้นทาง
- `data/audit-findings.json` มี 2,241 rows ใน snapshot เก่า และสร้างจาก workbook แยก; ปัจจุบันใช้เป็นข้อมูลประกอบหน้า Action Plan ของ Static UI เท่านั้น ไม่ใช่ชุดข้อมูลที่จะย้ายเข้า backend แยก
- จากการเทียบ notes ที่ไม่ว่าง 1,345 รายการใน sidecar กับ `g1.json` พบ 1,335 รายการตรงกัน และ 10 รายการต่างเฉพาะรูปแบบ/การจัดช่องว่าง; เจ้าของงานยืนยันให้ไม่นำ sidecar นี้มาเป็น migration source จึงไม่ต้องแก้ mismatch วันที่ของ sidecar ก่อน migration
- `data/assessment.json` มี 73 รายการใน 31 topics; `data/line.json` มี 35 lines ที่ active; `data/auditor.json` มี 16 roster entries ซึ่งเจ้าของงานยืนยันว่าครบถ้วน ณ 2026-12-15
- `g1.json` มี 73 binary scores ต่อ audit, KPI ใน `k`, `notes`, `photos` และ `acts`; Action Plan ที่ฝังใน audit มี fields owner/note/due/by/action/after/updated/status
- รายการเกณฑ์ที่ไม่ผ่านสำหรับ backend ให้ derive จาก `scores` ที่เป็น 0, criteria จาก assessment version และ `notes` ระดับ topic ใน audit; ไม่สร้าง findings table ซ้ำจาก `audit-findings.json`
- รูปใน `data/audit_photos/`: 960 ไฟล์ รวม 181,116,673 bytes (~181.1 MB); 931 tracked และ 29 ไฟล์ใหม่ที่ยัง untracked
- `data/audit_photos/manifest.json` มี 973 rows: downloaded 959, skipped_existing 13 และ failed 1; rows ที่ skipped ซ้ำ path ที่มีอยู่ 12 paths ทำให้มี 960 unique paths ที่ตรงกับไฟล์ local ส่วน failed 1 รายการยังไม่มีไฟล์/path ให้ยืนยัน
- จาก Self audit 209 รายการใน `g1.json` มี 144 รายการที่มีรูป และ 900 photo references; supplement ใหม่มี 93 photo references ที่เก็บตาม workbook แต่ยังไม่ได้ดาวน์โหลด/เพิ่มเข้า local photo manifest; จำนวนไฟล์ในโฟลเดอร์รวมรูปประเภทอื่นด้วย จึงต้อง reconcile ด้วย audit ID/photo key ไม่ใช่เทียบยอดรวมอย่างเดียว
- ตรวจสอบความหมายที่เจ้าของงานให้มาเทียบกับข้อมูลและโค้ด:
  - `date` คือวันที่อ้างอิงการประเมินที่ Auditor เลือกในหน้าแบบประเมิน; `ts` คือ timestamp เวลาที่ Google บันทึกข้อมูล
  - `type` ที่พบคือ `Self` และ `Master`; Reader ปัจจุบันโหลด Self จาก manifest
  - `scores` มี 73 ค่า ตรงกับ checklist ปัจจุบันและเป็น binary; `assessment_item_ids` ใช้จับคู่เมื่อมี ไม่เช่นนั้นมี fallback ตามลำดับรายการ
  - keys ของ `notes`/`photos` เป็นหมายเลขหัวข้อที่ผูกกับ topic ไม่ใช่ตำแหน่ง score ทั้ง 73 ข้อ
  - `h1` คือ benchmark Efficiency/H1 ล่าสุดของแต่ละไลน์สำหรับเปรียบเทียบกับ Efficiency จริง; `ptpT`/`ptpA` คือ Production Planning target/actual สำหรับคำนวณ PTP Hit; `ms` คือจำนวนพนักงาน Multi-skill จาก `MS_Actual`; `hc` คือ Headcount และเป็นตัวหารของ Multi-skill
  - `ext` ระบุแหล่งภายนอก/ผลจาก WEB; ค่า `""` หมายถึงไม่ระบุ และ converter อาจกำหนด `"NYG3"`; ไม่จำเป็นต้องนำ field นี้เข้า schema ระยะแรก และต้องไม่ใช้เป็นเงื่อนไขการให้สิทธิ์
  - `id` ใช้ระบุ audit; ไม่พบการลบ record จากหน้าเว็บ Static ปัจจุบัน

**ข้อจำกัดข้อมูลที่ยังคงอยู่:** inventory นี้เป็น snapshot ที่ยังไม่ commit; ต้องยืนยัน source-of-truth, รูปที่ failed, การจับคู่รูปกับ audit และ reconciliation กับ GAS/Sheets ก่อนกำหนด migration baseline; คำตอบด้านความหมายของ KPI และความครบถ้วนของ auditor roster ได้รับการยืนยันจากเจ้าของงานเมื่อ 2026-12-15 แล้ว

### ขั้นที่ 2: แยกชั้นอ่านข้อมูล Static — เสร็จแล้ว

- - เพิ่ม `data/manifest.json` โดยระบุ `g1.json` และ `g3-supplement.json` เป็นแหล่งข้อมูลสำหรับเว็บ; alias crosswalk ไม่ใช่ audit source
- เพิ่ม `data-reader.js` ซึ่งโหลด manifest/JSON ผ่าน `fetch()`, ตรวจ HTTP/schema, เลือก Self, deduplicate ID และปฏิเสธ ID ซ้ำที่ข้อมูลขัดแย้ง
- เพิ่ม API อ่านข้อมูล `load()`, `getAudits(from, to)` และ `getKPI(from, to)`; ไม่มี API สำหรับเขียนข้อมูล
- เพิ่ม `getActions(date)` เพื่ออ่าน Action Plan ที่ฝังอยู่ใน Self records
- เพิ่ม tests สำหรับการกรอง Self, กรองวัน, KPI/config/actions, duplicate ID, schema/path ผิด, JSON ผิดรูปแบบ, manifest-listed file หาย และ dataset ว่าง

**ผลตรวจล่าสุด:** `node --test tests/data-reader.test.js` ผ่าน 18/18 tests; Python tests ผ่าน 9/9; converter อ่าน workbook 97 แถวได้ 68 aliases และ 29 records ใหม่; data reader โหลด Self records ตาม manifest ได้ 238 records

### ขั้นที่ 3: ปรับหน้าเว็บเป็น Read-only — เสร็จแล้ว

- ย้าย CSS, JavaScript และ dictionary ภาษาออกจาก `index.html` เป็น `styles.css`, `data-reader.js`, `locales.js` และ `app.js`
- หน้าเริ่มต้นเป็น Overview สำหรับเลือก BU; รายงานเริ่มช่วงวันที่จากวันที่ล่าสุดใน JSON (`2026-12-11` ตาม snapshot ที่ตรวจ)
- ปิด route และซ่อน UI แบบประเมิน; Admin sign-in ใช้ Supabase Auth และตรวจ active `admin` role จาก `app_user_roles`; QR controls ถูกถอด และ Executive เปิดได้โดยไม่ต้องใช้สิทธิ์ Admin
- จำกัด `call()` ไว้เฉพาะ `getConfig`, `getAudits`, `getKPI` และ `getActions`; operation อื่นถูกปฏิเสธ
- คง Daily, Line Result, Action Plan, Summary W/M และ Executive ในโหมดอ่านอย่างเดียว; ปิดช่องแก้ Action และ KPI
- มี `data/auditor.json` 16 roster entries ซึ่งเจ้าของงานยืนยันว่าครบถ้วน ณ 2026-12-15 และ `data/line.json` 35 active lines; ก่อน migration ให้ reconcile IDs/สถานะ roster และ line master กับ source-of-truth โดยไม่ตีความ roster ว่าเป็นบัญชี Auth
- แจ้งผู้ใช้เมื่อโหลดข้อมูล Static ไม่สำเร็จ และไม่มีข้อมูลตัวอย่างเป็น fallback

**จุดตรวจ:** ไม่พบ `google.script.run`, `DEMO` หรือปุ่ม QR; Admin ไม่ใช้รหัสผ่าน/role ที่กำหนดใน client; report reader อนุญาตเฉพาะ operations อ่านข้อมูล

### ขั้นที่ 4: ตรวจสอบผลลัพธ์และถดถอย — เสร็จแล้ว

- ยืนยันจาก manifest: 258 records รวม, 238 Self, 20 Master; ID ไม่ซ้ำ มี G3 supplement 29 records และ aliases 68 รายการ
- ทดสอบ reader สำหรับ JSON/manifest/file/schema ที่ผิดหรือหาย และ dataset ว่าง
- ตรวจ default date และ Daily, Line Result, Action Plan, Summary W/M และ Executive ผ่าน local HTTP server; ทดลอง deep link `#assess` แล้วไม่เปิดหน้าเขียนข้อมูล
- ตรวจ Action Plan: ข้อมูล/รูป/หมายเหตุแสดงได้ แต่ฟิลด์แก้ไขถูก disable
- ตรวจ daily report ไม่ให้ตีความ roster ที่ไม่ครบหรือไม่มีข้อมูลเป็นผู้ประเมิน 0 คน
- ตรวจ browser console: ไม่พบ error; ไม่พบ request สำหรับเขียนข้อมูล; JSON/manifest และรูปหลักฐานที่แสดงใน Action Plan ถูกอ่านด้วย GET เท่านั้น (รูปหลักฐานโหลดจาก Google Drive)
- ตรวจ JavaScript ด้วย `node --check` สำหรับ `app.js`, `locales.js`, `data-reader.js` และ tests

**ผลตรวจล่าสุด:** test suite ผ่าน 18/18; ข้อมูลปัจจุบันมีวันล่าสุด 2026-12-11 และ Executive เปิดได้โดยไม่ใช้รหัสผ่าน

## แผนระยะที่ 2: เตรียมระบบให้พร้อมก่อน Migration

เจ้าของงานเลือก Supabase (PostgreSQL + Auth + Storage) และ Cloudflare Pages แล้ว; Production database schema และ snapshot import ได้รับอนุมัติและดำเนินการแล้ว. รายละเอียด Free Plan, compression/retention, การเชื่อม frontend, การเปิดเขียน และการลบรูปจริงยังเป็นงานแยกที่ต้องผ่านจุดตรวจรับ/อนุมัติ เว็บปัจจุบันยังคง Read-only

### 2.1 สถาปัตยกรรมเป้าหมายที่เลือก

**เจ้าของงานเลือกแล้ว:** Supabase (PostgreSQL + Auth + Storage) เป็นระบบข้อมูลหลัก และ Cloudflare Pages เป็น hosting สำหรับเว็บ โดยใช้ GitHub เป็น source control และ CI/CD. Firestore และ Cloudflare D1/R2 ไม่ใช่ตัวเลือกที่กำลังพิจารณาในแผนปัจจุบัน เว้นแต่เจ้าของงานจะเปิดการตัดสินใจใหม่

เหตุผลด้านความเหมาะสม: ข้อมูล NiSE มีความสัมพันธ์ระหว่างแบบประเมิน, คำถาม/หัวข้อ, auditor, line, คะแนน, action และรูปภาพ; PostgreSQL รองรับ foreign keys, constraints และ SQL reporting; Supabase รวม Auth และ Storage ในแพลตฟอร์มเดียว ส่วน Cloudflare Pages รองรับการเผยแพร่ frontend จาก GitHub พร้อม Preview deployment

**สถาปัตยกรรมเป้าหมาย:**

```text
Viewer (ไม่ต้อง sign-in; อ่านรายงานแบบ read-only)
  └── Cloudflare Pages ── Supabase PostgreSQL (anonymous read-only policies เฉพาะ report data)

Auditor (sign-in เฉพาะ workflow ประเมิน) / Admin (sign-in)
  └── Cloudflare Pages ── Supabase Auth + PostgreSQL + private Storage
```

- การเข้าถึงข้อมูลจาก browser ใช้ publishable/anon key ร่วมกับ RLS ที่ทดสอบแล้วเท่านั้น; ห้ามใส่ `service_role` key, database password หรือ secret ในไฟล์ frontend, GitHub repository หรือ build artifact
- Viewer ไม่ต้อง sign-in; RLS ให้ anonymous อ่าน report data แบบ read-only และซ่อน Draft. ไม่อนุญาตให้อ่านตาราง `lines`, `auditors`, `assessment_criteria` โดยตรง; ยกเว้น view `public_assessment_line_choices` ที่เปิดเฉพาะ BU/ชื่อไลน์/หัวหน้า ของไลน์ Active เพื่อให้เลือกไลน์ได้ก่อน sign-in. ข้อคำถาม/เนื้อหา criteria และหน้า Line Model สำหรับจัดการ master ยังคงซ่อน. การป้องกัน master data ต้องครอบคลุม static JSON assets ด้วย ไม่ใช่เฉพาะ Supabase
- Auditor ใช้บัญชีส่วนตัว Email + Password เมื่อเริ่ม workflow ประเมิน; Admin ใช้บัญชีแยก; สิทธิ์เขียนบังคับด้วย Auth/RLS ไม่ใช่ client-side state
- Viewer อ่าน metadata รูปได้ตามรายงาน; Storage bucket/การอ่านไฟล์จริงยังไม่ตั้งค่าและต้องทดสอบแยกก่อนนำรูปขึ้นระบบ
- ใช้ migration files ที่ version control ได้สำหรับ schema; มี dev/staging/prod แยกกันและใช้ secrets แยกตาม environment
- Production import, RLS smoke test และ Viewer report reader เสร็จแล้ว; ทดสอบตัวเลือกไลน์ Active จาก Production รวม NYG2 Line 52 บน local UI แล้ว. ขั้นถัดไปคือยืนยัน report parity ให้ครบ, พิสูจน์ว่าไม่มี master data ที่ต้องซ่อนถูกโหลดจาก static JSON, ทำ Auth/RLS tests สำหรับ Auditor/Admin, ทดสอบ Storage upload/read และตรวจค่าใช้จ่าย ก่อนเปิด write workflow
- ใช้ Supabase Free Plan ในช่วงเริ่ม production ประมาณ 3 เดือน แล้ววางแผนย้าย PostgreSQL, Auth และไฟล์ใน Storage ไปยัง server ของบริษัท; Cloudflare Pages คงเป็น frontend ตามแผนปัจจุบัน เว้นแต่บริษัทกำหนดอย่างอื่น
- ก่อนเริ่ม production ต้องยืนยัน server ปลายทางของบริษัท (ผู้ดูแล, PostgreSQL version/การเชื่อมต่อ, Auth/SSO, object/file storage, backup และ network/security); ออกแบบ schema และ export process ให้พกพาได้ และซ้อมย้ายก่อนครบช่วง 3 เดือน
- ตรวจสอบ limits, pricing, backup/recovery และนโยบาย Supabase Free Plan ณ เวลาจะเริ่มใช้จริง; ห้ามถือว่าเพดาน Free Plan คงที่หรือรองรับ production ได้โดยไม่ตรวจสอบ

### 2.2 ผู้ใช้ บทบาท และสิทธิ์

| บทบาท | สิทธิ์ที่เสนอ |
|---|---|
| ผู้ชม (Viewer) | ไม่ต้อง sign-in; อ่าน Daily report, Line results, Action plan, Summary และ Executive; หน้า Assess แสดงตัวเลือกไลน์ Active และต้องยืนยัน Auditor ก่อนเริ่มประเมิน; ไม่มีสิทธิ์สร้าง แก้ไข หรือลบข้อมูล; ซ่อนหน้า Line Model สำหรับจัดการ master, Auditor roster และข้อความ criteria |
| Auditor | มีบัญชีส่วนตัว; ดูรายงานได้โดยไม่ต้องกรอกรหัส แต่ต้องยืนยันบัญชี/รหัสเมื่อเข้า workflow ทำแบบประเมิน; เลือก auditor จาก roster, แก้ Draft ของตนได้ และหลังส่งแล้วถูกล็อก |
| Admin | มีบัญชี Admin แยกต่างหาก; จัดการผู้ใช้และการกำหนดบทบาท, เปิด/ปิดการใช้งาน, จัดการแบบประเมิน/จำนวนคำถาม/เวอร์ชันแบบประเมิน, กำหนด auditor และการตั้งค่าระบบ; ไม่ควรแก้ผล audit โดยไม่มีประวัติการเปลี่ยนแปลง |

- ใช้หลัก least privilege และ deny-by-default; Admin ไม่ควรถูกกำหนดจากค่าที่ผู้ใช้แก้เองได้
- ใช้ role assignment ฝั่ง server/database และ RLS; แยกการตั้งค่าแบบประเมินกับผลที่บันทึกแล้ว เพื่อให้การเปลี่ยนแบบสอบถามในอนาคตไม่เปลี่ยนความหมายของ audit เก่า
- กำหนดสถานะ audit (Draft, Submitted/Locked, Reopened) ให้ Auditor แก้ไข Draft ได้เท่านั้น; หลังส่งแล้ว Admin เป็นผู้ปลดล็อก โดยบันทึกผู้ปลดล็อก, เวลา, เหตุผล และประวัติค่าก่อน/หลังการแก้ไข
- กำหนดให้มีผู้ดูแลระบบอย่างน้อยสองบัญชี, ขั้นตอนเชิญ/ปิดบัญชี และการกู้คืนสิทธิ์โดยไม่พึ่งการแก้ role ผ่าน client
- Viewer ไม่มีรหัสผ่าน จึงเข้าถึง report data ได้ทุกคนที่เข้าถึง URL; ซ่อน Line Model management, Auditor roster และข้อความ Assessment criteria ทั้งจาก API และไฟล์ static. อนุญาตเฉพาะ active line-choice view ที่คืน BU/ชื่อไลน์/หัวหน้า; ห้ามเปิดตาราง master โดยตรง
- Auditor ใช้บัญชีส่วนตัวแบบ Email + Password; ไม่ต้องลงชื่อเข้าใช้เพื่อดูรายงาน แต่ต้องยืนยันตัวตนเมื่อเข้า workflow ทำแบบประเมิน; Admin เป็นบัญชีแยกและเป็นผู้จัดการ role/account
- แม้ผู้ใช้รู้จักกันในทีม การกำหนดสิทธิ์เขียนยังต้องบังคับที่ฐานข้อมูล/API; Viewer ไม่มีสิทธิ์เขียน ส่วน Auditor/Admin ทำได้ตาม workflow และ role ที่กำหนด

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
- จัดทำ backup/restore และทดสอบกู้คืนก่อนเปิด production writes; กำหนดเจ้าของการตอบสนองเมื่อมีการเข้าถึงผิดปกติ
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

1. **Inventory และ data contract:** ระบุ field/ความหมาย/nullable/ความสัมพันธ์จาก GAS/Sheets และ JSON จริง; ความหมาย KPI, `ext`, สถานะ roster และพฤติกรรมคะแนนปัจจุบันได้รับการยืนยันแล้ว; ยังต้องยืนยัน source-of-truth, ownership/การจับคู่รูป และ retention ก่อนกำหนด migration baseline
2. **ออกแบบ schema:** แยก assessment template/version และ criteria, line master, auditor master, user/role/assignment, audits, audit-auditor join, audit response/score, actions/history, attachments และ configuration; กำหนด stable IDs, foreign keys, unique constraints, timestamps และสถานะการส่ง/ล็อก
   - ทุก audit ต้องอ้างอิง assessment version ที่ใช้ขณะตรวจ; version เก่าต้องคง criteria และกติกาคำนวณเดิมเพื่อคำนวณย้อนหลังได้
   - รองรับ `audit_auditors` แบบหลายต่อหลาย พร้อม `auditor_id` ที่อ้างถึง auditor master และ `auditor_name_snapshot` บนความสัมพันธ์/ผลตรวจ เพื่อรักษาชื่อ ณ เวลาประเมินเมื่อ master เปลี่ยน
   - เลือก Auditor จากรายการที่ขึ้นทะเบียนเท่านั้น; ห้ามรับ free-text name เป็นตัวตนใหม่จากแบบประเมิน
   - ทุก audit เก่าต้องย้ายค่า auditor string ต้นฉบับครบถ้วนลง `auditor_snapshot` แม้เป็นข้อความอิสระหรือหลายชื่อ; `auditor_id`/audit-auditor join เป็น optional mapping เมื่อจับคู่ได้อย่างแน่นอนเท่านั้น; ห้ามทิ้ง record, แยกชื่อกลุ่ม หรือเดาตัวตนจาก string
   - คะแนนที่บันทึกใน JSON ปัจจุบันเป็น 0/1; เมื่อนำคะแนนไปจับกับ assessment ปัจจุบัน เกณฑ์ที่ไม่มีใน audit เก่าอาจได้ค่า `null`; ใช้ logic ปัจจุบันเป็น calculation contract: `topicScore()` ไม่นับ `null` ในตัวหาร และคืน `null` เมื่อทุกเกณฑ์ในหัวข้อนั้นเป็น `null`; ห้ามเปลี่ยนเป็นนับศูนย์หรือเปลี่ยนตัวหารระหว่าง migration โดยไม่มีการยืนยันและ regression tests
   - ใช้ `date` เป็น business date ที่ Auditor เลือก; เก็บ `ts` เป็น source timestamp จาก Google แยกกัน ไม่ใช้แทนกัน
   - รายการข้อไม่ผ่าน/issue สำหรับรายงานเป็น derived view จาก audit scores, assessment criteria version และ audit topic notes; ไม่เก็บซ้ำเป็น findings rows
   - Action Plan ผูกกับ audit และ topic โดยตรง (audit_id + topic_no); รูปหลักฐานอ้างอิง audit/topic/action ตามข้อมูลต้นทาง โดยเก็บ metadata/reference ใน DB และไฟล์ใน object storage ไม่เก็บ Base64 ในตารางหลัก
3. **กำหนดวิธีนำเข้ารูป:** รูปใหม่ต้องผ่าน client-side compression ก่อน upload; รูปเก่าจาก Drive ต้องประเมินการดึง/แปลงรูปและสิทธิ์เข้าถึงเป็นงาน migration แยก พร้อมรายงานรูปที่หายหรือจับคู่ไม่ได้
4. **ทำ migration แบบทำซ้ำได้:** สร้าง importer ที่มี dry-run, validation, error report และ idempotency; เก็บ source ID เพื่อ trace กลับ, ตรวจ duplicate/conflict และบันทึก mapping ของไฟล์/รูป โดยไม่เขียนทับข้อมูลต้นทาง
   - **แนวทางในช่วงก่อน cutover (ประวัติ):** JSON/ไฟล์ต้นทางเคยเป็น source of truth; หลัง cutover ให้ Supabase เป็น source of truth และห้ามแก้ข้อมูล production ขนานในไฟล์ local
   - ทุก dry-run อ่านไฟล์ตาม manifest ล่าสุดและบันทึก SHA-256 ของ manifest/ไฟล์ต้นทางกับเวลาที่ตรวจ เพื่อให้รู้ว่ารายงานอ้างอิง snapshot ใด; สรุป added/changed/unchanged/missing records และเปรียบเทียบ source ID, scores/KPI, actions และ photo references
   - ใช้ `(source_system, source_id)` เป็น idempotency key; hash record เดิมไม่เปลี่ยนให้เป็น no-op, ถ้า ID เดิมแต่เนื้อหาเปลี่ยนให้รายงานความต่างและเก็บ revision/หลักฐานก่อน apply; การไม่พบ ID ใน snapshot รอบใหม่ห้ามตีความเป็นคำสั่งลบ
   - Production initial import จาก snapshot ที่ owner อนุมัติเสร็จแล้ว; การ re-import หรือแก้ข้อมูล production รอบถัดไปต้อง dry-run, รายงานความต่าง และได้รับอนุมัติใหม่; ไม่ทำ live sync ต่อเนื่องจาก JSON/GAS
5. **Reconcile:** เปรียบเทียบ record counts, unique IDs, คะแนน, KPI/report aggregates, Action Plan และภาพตัวอย่างระหว่างต้นทางกับฐานใหม่; เจ้าของงานลงนามรับรองผล
6. **Staging และ pilot:** ทดสอบ Viewer/Auditor/Admin, RLS, แบบประเมินเวอร์ชันใหม่, upload, การแก้ไขตามสถานะ, การ restore และรายงานกับข้อมูลที่ปกปิดหรืออนุมัติแล้ว
7. **Cutover (แผนที่ดำเนินการแล้วตามเจ้าของงาน):** เลือกช่วง freeze/แหล่งข้อมูลหลัก, สำรองและ reconcile รอบสุดท้าย, เปลี่ยน frontend ไป Supabase, เฝ้าดู error/metrics และเตรียม rollback; สถานะ Cloudflare frontend ล่าสุดให้ยึด release status ด้านบนและ `docs/cloudflare-pages.md`. การนำ source files ออกจาก artifact ปัจจุบันไม่ลบข้อมูลที่เคย push ใน Git history
   - ก่อน freeze เจ้าของงานยังเพิ่ม/แก้ข้อมูลต้นทางได้ตามปกติ; ระหว่าง freeze ให้หยุดแก้ source ชั่วคราวและสร้าง snapshot final พร้อม checksum
   - ทำ dry-run จาก snapshot final, ตรวจ exceptions และยืนยันรายงาน reconciliation ก่อน import; ถ้าต้องแก้ข้อมูลระหว่าง freeze ให้สร้าง snapshot/checksum ใหม่และรัน dry-run/reconciliation ซ้ำ
   - หลัง backend เป็น source of truth แล้ว ให้หยุดแก้ JSON ต้นทาง; ถ้าจำเป็นต้องเปลี่ยนกลับชั่วคราว ต้องกำหนดเจ้าของข้อมูลและนำ delta กลับเข้าระบบใหม่อย่างชัดเจน ห้ามแก้สองฝั่งพร้อมกัน

**Inventory สำหรับ migration (snapshot 2026-12-11):** ตัวเลขนี้เป็น historical snapshot ไม่ใช่ working baseline ปัจจุบัน; source IDs, คะแนน, KPI, Action Plan และรูปยังต้องตรวจจากไฟล์ต้นทางล่าสุดก่อน dry-run; `audit-findings.json` ไม่อยู่ใน migration scope ตามการตัดสินใจ 2026-12-16 แม้ Static UI ปัจจุบันยังอ่าน sidecar นี้อยู่

**ข้อกำหนดและข้อควรระวังที่ยืนยันแล้ว:** `data/auditor.json` มี roster ครบถ้วน ณ 2026-12-15 และเจ้าของงานอาจเพิ่ม/ลบผู้ประเมินในอนาคต; roster นี้เป็น master สำหรับตัวเลือกผู้ประเมิน ไม่ใช่ Auth account หรือหลักฐานสิทธิ์โดยตัวมันเอง การลบ/ปิดรายการต้องไม่ทำให้ auditor references และชื่อ snapshot ใน audit เก่าสูญหาย ทั้งนี้รูปแบบ active/inactive หรือการเก็บประวัติ roster ต้องกำหนดใน schema PoC

**ข้อยืนยันเพิ่มเติมจากเจ้าของงาน (2026-12-15):**

- `date` คือวันที่ประเมินที่ Auditor เลือก; `ts` คือเวลาบันทึกจาก Google
- `h1` คือ benchmark Efficiency/H1 ล่าสุดต่อไลน์; PTP ใช้ target/actual เพื่อคำนวณ PTP Hit; `ms` คือจำนวนพนักงานที่มี Multi-skill จาก `MS_Actual`; `hc` คือ Headcount/ตัวหาร
- `ext` เป็นแหล่งที่มา/ตัวบ่งชี้ external WEB; ค่าว่างคือไม่ระบุ และไม่จำเป็นต้องนำเข้าใน schema ระยะแรก
- คะแนน checklist ปัจจุบันมี 73 เกณฑ์; ให้ยึดพฤติกรรมจากโค้ดเป็น baseline: `null` ไม่รวมในตัวหารของ `ratio` และหัวข้อที่ทุกค่าเป็น `null` คืน `null` ก่อนที่ aggregate จะใช้ logic เดิมของรายงาน; ห้ามอนุมานหรือเปลี่ยน semantics เป็น `null = 0` โดยไม่อนุมัติ
- ผู้ประเมินรองรับหลายคนในอนาคต แต่เลือกจาก auditor master เท่านั้น; ข้อมูลประวัติต้องมี ID reference และชื่อ snapshot
- Viewer เปิดรายงานโดยไม่ต้อง sign-in และเห็นเฉพาะรายการไลน์ Active (BU/ชื่อไลน์/หัวหน้า) เพื่อเริ่ม workflow; เมื่อเลือกไลน์ต้องเข้าสู่ระบบ Auditor ก่อนเห็นแบบประเมิน/เริ่ม Audit. Viewer ไม่เห็นหน้า Line Model management, Auditor roster หรือข้อความ criteria และไม่มีสิทธิ์เขียน
- issue list สำหรับการแสดงผล derive จากคะแนน/criteria/note; Action Plan และรูปเก็บแยกตาม audit/topic/action โดยไม่ต้องมี findings table ซ้ำ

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

- Snapshot 2026-12-11 มีไฟล์รูป local 960 ไฟล์ รวม 181,116,673 bytes (~181.1 MB หรือ ~172.7 MiB); ขนาดเฉลี่ยประมาณ 188.7 KB/ไฟล์ ตัวเลขนี้เป็นพื้นที่ไฟล์ปัจจุบันก่อนยืนยัน pipeline WebP/retention และไม่ใช่ประมาณการ production growth
- `audit_photos/manifest.json` มี 973 rows: downloaded 959, skipped_existing 13 และ failed 1; มี 960 unique local paths ที่ตรงกับไฟล์จริง โดยมี 12 repeated paths ระหว่าง rows และ 1 failed entry ที่ยังไม่มีไฟล์/path
- G3 workbook มี 97 Self rows; 68 เป็น audit เดิมที่คงข้อมูลและรูปจาก `g1.json`, อีก 29 รายการถูกเพิ่มใน supplement พร้อม 93 photo references; รูปเหล่านี้ยังต้องตรวจสอบและ reconcile ก่อนดาวน์โหลดหรือ migration
- สมมติฐาน planning เดิม: 100 Audits/เดือน × 10 รูป/Audit × 200 KB เฉลี่ย ≈ 200 MB รูปใหม่/เดือน; rolling 3 เดือน ≈ 600 MB ก่อน overhead, รูปที่เกินค่าเฉลี่ย, metadata, temporary overlap, backup หรือการลบที่ล่าช้า ต้องเทียบกับ monthly ingestion จริงก่อนใช้เลือกแผน
- ค่า 200 KB เป็นค่าเฉลี่ยเป้าหมาย ไม่รับประกันต่อไฟล์; ต้องวัด distribution ของขนาดจริงและตั้ง bucket limit แยกต่างหาก โดย limit ต้องไม่ทำให้หลักฐานที่อ่านได้ถูกปฏิเสธโดยไม่จำเป็น
- เจ้าของงานจะเข้าตรวจและลบด้วยตนเองใน Supabase ประมาณทุก 3 เดือน; “3 เดือน” หมายถึงเริ่มเป็น candidate เมื่อครบ 3 calendar months จาก `closed_at` ส่วนการลบจริงเกิดในรอบ manual ถัดไป จึงอาจช้ากว่ากำหนดได้สูงสุดเกือบอีก 3 เดือน (รวมอายุไฟล์อาจใกล้ 6 เดือน) ทั้งนี้ไม่มี automatic deletion ในเฟสนี้
- ก่อนใช้งานจริง ตรวจ quota, file size limits, egress, backup/recovery และการพักโครงการ/ข้อจำกัดของ Supabase Free Plan ตามเงื่อนไขปัจจุบัน; ทั้ง 181.1 MB ปัจจุบันและ 600 MB planning estimate ไม่ใช่หลักฐานว่าแผน Free เพียงพอ
- audit dates ใน snapshot อยู่ระหว่าง 2026-11-12 ถึง 2026-12-11 แต่ audit date ไม่ใช่ `closed_at` หรือวันที่อัปโหลด จึงสรุปอายุไฟล์ตาม retention ไม่ได้; ตรวจวันปิด/อายุจริงและ legal hold ก่อน migration หรือสร้าง retention candidates ทุกครั้ง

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
| D | Supabase schema/Auth/RLS และ threat/permission model | Schema, RLS policies, migration `20261217200000`, Production Viewer REST checks และ rollback-only RLS smoke test ผ่าน; ยังเหลือ end-to-end Auditor/Admin workflow, backup/restore และ Storage checks | schema/import อนุมัติและทำแล้ว; production writes และ frontend deployment ต้องอนุมัติแยก |
| E | Image compression และ private Storage | เตรียมและ upload WebP 1,315 รูปแล้ว; path/MIME/ขนาดตรงกับ manifest; metadata active ครบ; Viewer signed URL ผ่านครบ 1,254 รูปของ Self audit และ policy ปฏิเสธ 61 รูปของ Master audit ตามขอบเขต; เหลือ placeholder ว่าง 1 object | upload และตรวจสอบ Storage เสร็จ; deployment แยกอนุมัติ |
| F | Manual retention/deletion workflow ใน staging | dry-run, legal hold, export/review, deletion batch/log, verify, failure/retry และ no-automation test ผ่าน | อนุมัติ workflow ก่อนลบไฟล์จริง; ต้องอนุมัติแต่ละ deletion batch |
| G | Production import และ reconciliation | Snapshot import/counts ตรงกับ REST counts; Self audits 367 รายการตรงกับ JSON หลัง normalize line endings; ตรวจผลรายงานที่ derive จาก scores/criteria ตามสูตร โดยไม่ใช้ `audit-findings.json` เป็น baseline; ตรวจ static assets และจัดการรูปที่ยังไม่ upload ก่อน frontend deployment | initial import อนุมัติและทำแล้ว; re-import / frontend deployment แยกจุดตรวจรับ |
| H | Production cutover และเปิด Auditor/Admin workflows | rollback ซ้อมแล้ว, monitoring/backup พร้อม, ผู้ใช้/role ตั้งค่าแล้ว, audit trail ทำงาน | **ต้องอนุมัติก่อนเปิดการเขียนและก่อนยุติ GAS** |
| I | ย้ายออกจาก Supabase ไป server บริษัท | ยืนยันปลายทาง, ซ้อมย้าย DB/Auth/Storage, ตรวจยอดข้อมูลและไฟล์, switch endpoint และ rollback ผ่าน | อนุมัติจากเจ้าของงานและผู้ดูแล IT บริษัทก่อน cutover |

**ขั้นถัดไป (อัปเดต 2026-12-22):** ผู้ใช้ push/deploy แล้วและยืนยัน live read, Admin/Auditor sign-in และ Audit save สำเร็จ. ตรวจสถานะรูปเสริม 217 รายการ, ทดสอบ mobile UX, monitoring/backup และดูแลความเสี่ยงจากข้อมูลใน public Git history (ไม่มีการ rewrite history). แผนย้าย backend ไป serverบริษัทให้ทบทวนตามกำหนดธุรกิจ ไม่ถือว่าเริ่ม/เสร็จจากการ deploy frontend.

## เกณฑ์ตรวจรับโดยรวม

- **เกณฑ์ของระบบปัจจุบัน:** ผู้ใช้ยืนยันว่า Cloudflare build ใหม่ deploy แล้วและผ่าน live checks สำหรับ report reads, Admin/Auditor sign-in และ Audit save. Unit tests ตรวจ client/RPC/error/retry paths แต่ไม่แทนการตรวจทุก role/path. รายการค้าง: รูปเสริม, mobile UX, monitoring/backup และความเสี่ยง Git history.
- **เกณฑ์ระยะที่ 2:** แต่ละงานต้องผ่าน acceptance criteria และจุดอนุมัติในตารางก่อนขยับระยะ; การ migrate/เปิด write ต้องมีผล reconciliation, role/security tests, backup/restore และ rollback plan ที่เจ้าของงานยอมรับ; การลบรูปต้องมี dry-run, Admin approval, legal-hold checks, Storage verification และ deletion log

## นอกขอบเขต

- **ระบบปัจจุบัน:** Supabase เป็น backend ของ report และ Audit submission ตามที่เจ้าของงานยืนยัน; incremental seed ชุด 2026-12-21 รันสำเร็จ. ยังต้องยืนยันว่า Cloudflare ปัจจุบันชี้ build ใหม่หรือไม่ และรูปชุดเสริม upload/activate ครบหรือยัง.
- **Production ที่ทำแล้วตามประวัติผู้ใช้:** schema/read-path/Auth/RLS, snapshot import, private Storage และ write workflow ถูกนำมาใช้ตามลำดับ; สถานะ migration ล่าสุดควรตรวจจาก Supabase migration history ก่อน SQL changes ใหม่. งานนี้ไม่ได้เชื่อม Production เพื่อสอบทาน migration history.
- **ต้องตรวจรับ/อนุมัติแยกก่อนขั้นต่อไป:** ตรวจ migration history/SQL/RPC, Auth/RLS, สถานะรูปเสริม 217 รายการ, backup/restore + rollback, Admin/Action Plan workflows และ production frontend smoke tests. ปัจจุบัน `/data/` ไม่อยู่ใน Cloudflare allowlist/Git index; public Git history ยังมี snapshot เก่าตามที่ระบุใน `docs/cloudflare-pages.md`.
- ห้ามเก็บ production password, service key หรือ credential จริงในไฟล์ Static; Admin authentication ใช้ Supabase Auth และ role assignment ในฐานข้อมูล โดย RLS เป็น security boundary; ห้ามใช้ client-side checks เพียงอย่างเดียวเพื่อป้องกันข้อมูลหรือเปิด production writes

## การอนุมัติ

เจ้าของงานควบคุมการ push และ Cloudflare production deploy; deploy ล่าสุดและการทดสอบ read/sign-in/Audit save ผ่านตามที่ผู้ใช้ยืนยันเมื่อ 2026-12-22. ยังต้องติดตามสถานะรูปเสริมและการตรวจระบบส่วนที่ไม่ได้อยู่ใน smoke test.

**ขอบเขตระบบ (บันทึกการตัดสินใจ):** Supabase (PostgreSQL + Auth + Storage) และ Cloudflare Pages เป็นแพลตฟอร์มเป้าหมาย. Viewer อ่าน report แบบ anonymous; Audit submission ต้องผ่าน Auditor Auth/RPC/RLS. ห้ามเพิ่ม source datasets หรือ private seed ใน public Git ปัจจุบัน. เจ้าของงานยอมรับ public availability ของข้อความเกณฑ์ที่อยู่ใน locale bundle ณ 2026-12-21; UI ที่ซ่อนเกณฑ์ไม่ใช่การควบคุมสิทธิ์เข้าถึง.

**การตัดสินใจเรื่อง findings (2026-12-16):** ไม่ย้าย `data/audit-findings.json` และไม่สร้าง findings table จาก sidecar นี้ เพราะถือว่าเป็นข้อมูลซ้ำ/รูปแบบแปลงจาก scores, assessment criteria และ topic notes ใน audit; Supabase reader สร้าง issue/finding display เป็น derived view จากข้อมูลหลักแทน และอ่าน Action Plan/attachment metadata ตาม audit + topic/action โดยตรง

**ประเด็นค้าง:** (1) การจัดการ Auditor ที่ถูกนำออกจาก roster โดยไม่ทำลายประวัติ; (2) ตรวจสถานะรูปเสริม 217 รายการใน Storage และ backup/restore/rollback; (3) Admin และ Action Plan write workflows; (4) จัดการความเสี่ยงข้อมูลจริงใน public Git history ตามความเหมาะสม. ผู้ใช้ยืนยัน live report reads และ Audit save ผ่านโดเมนแล้ว; รูปหลักฐานชุดเดิมผ่านการ upload/ตรวจตามบันทึก Storage; พฤติกรรม `null` ให้ยึด logic ปัจจุบันตามข้อกำหนด migration ไม่ใช่เปลี่ยนไปนับเป็น 0

การตรวจครั้งนี้ไม่ได้เชื่อมต่อ Production Supabase หรือ Cloudflare. สถานะ live ที่บันทึกไว้เป็นข้อมูลจากเจ้าของงาน; ก่อน migration หรือเปลี่ยนระบบจริงให้ตรวจ migration history, role/RLS, backup/restore และ rollback แยกต่างหาก.
