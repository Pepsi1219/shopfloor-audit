1. การนำ HTML ไปสร้างใน JS จำนวนมาก (HTML-in-JS & View Coupling)
ปัญหา: มีการประกอบ HTML ผ่าน Template Literal และ .join('') กระจายอยู่ทั่วไฟล์ (เช่น renderChecklist, blankFormHTML, renderDaily, renderDailyLines, drModal, lrSlide, summarySlide, baSlide, renderIMP, drawIMP, renderAP, apItem, renderSBRank, srMain, srMatrix, srPareto, renderExec) ทำให้ชั้น UI Markup, การคำนวณคะแนน/สถิติ, การแปลภาษา (T / ST / XT) และ การผูก Event ปนอยู่ในฟังก์ชันเดียวกัน

ผลกระทบ: แก้ Layout หรือปรับคอลัมน์ตาราง/สไลด์ทีหนึ่งต้องไล่แก้ string ยาว ๆ ในหลายฟังก์ชัน และเสี่ยงปิด tag ผิดหรือทำ data-* attribute ไม่ตรงกับ handler

แนวทางปรับปรุง: แยกส่วนคำนวณ (summarize, lineIssues, impCompute, auditScoreByBUs) ออกจากส่วนสร้าง DOM/Template ให้ชัดเจน และสร้าง helper ย่อยสำหรับชิ้นส่วนที่ซ้ำ (เช่น badge, pagination, modal shell)

2. โค้ดตาย (Dead Code), Logic ขัดแย้งกัน และโหมด Read-only ที่ไม่สอดคล้องกัน
Dead code ใน loadPending(): บรรทัดต้น ๆ มี box.innerHTML = ''; return; ทำให้โค้ดส่วนดึงรายการรอกรอก Actual และสร้าง .pend ด้านล่างไม่เคยถูกเรียกใช้งานเลย

เงื่อนไข if (false && ...) และปุ่ม Save ที่ถูกปิด: ใน submit() มี if (false && kpiMissing(r.k) && !canEditKPI(date)) ขณะที่ initAssess() ตั้ง $('#b-save').disabled = true เพราะระบุว่าเป็น "Static Read-only" แต่โค้ด submit() ยังมี flow บันทึกอยู่เต็มรูปแบบ

ค่าคงที่ที่ล็อกผลลัพธ์ไว้ตายตัว: เช่น const canEditKPI = () => false; และใน renderDailyLines() มี const open = false; ทำให้ข้อความแจ้งเตือนและปุ่ม ใส่ / แก้ Actual ของไลน์ ไม่สอดคล้องกับสถานะจริง

การเรียก Write Operations ภายใต้ READ_OPERATIONS: call(fn, ...args) จำกัดไว้เฉพาะ 6 read operations ใน READ_OPERATIONS แต่หลายจุดยังเรียก draftPatch, draftGet, saveAudit, updateKPI, getImprove, saveImprove, saveAction, adminCheck ซึ่งจะโยน Error (Read-only mode does not allow ...) เมื่อถูกเรียกจริง

Login Admin ฝั่ง Client: ใน adminModal() ตรวจรหัสผ่าน '1234' และตั้ง ADMIN = 'prototype-admin' ตรง ๆ ในฝั่ง browser ซึ่งใช้ได้เฉพาะ prototype แต่ไม่ควรใช้ในโปรดักชันจริง

3. การใช้ Class / ID / ตัวแปรซ้ำ หรือทับซ้อนกัน
ตัวแปร T ถูก Shadow ใน renderExec(): ด้านบนกำหนด const T = (k, o) => ... เป็นฟังก์ชันแปลข้อความ UI แต่ใน renderExec() มี const T = lineDays(all.filter(okA)) ทำให้ชื่อ T ทับกันภายใน scope ของ renderExec() (อ่านยากและเสี่ยงบั๊กหากมีการเรียก T(...) ภายในฟังก์ชันนั้น)

การย้ายและโคลน DOM Node ที่มี ID / Event:

srOverview() นำ $('#sb').outerHTML.replace(/ id="[^"]*"/g, '') ไปยัดใน <div class="sr-ov"> ซึ่งอาศัย regex ลบ id และพึ่งพาขนาด offsetWidth/offsetHeight ตอนที่ element ถูกแสดงอยู่จริง

openWeekMenu() และ closeWeekMenu() ย้าย #${prefix}-week-menu ไปแปะที่ document.body แล้วค่อยย้ายกลับ ทำให้ต้องดัก e.composedPath() และจัดการ focus/resize/scroll เพิ่มอีกชั้น

ฟังก์ชันซ้ำซ้อนและฟอร์แมตวันที่ปนกันหลายแบบ:

มีฟังก์ชันหาเลขไลน์ทั้ง lineNo(l) และ lineNumber(line)

มีฟังก์ชันจัดรูปแบบวันที่หลายแบบปนกัน (dmy, dmyFull, apFormatDate, dTH, dTHF, dShort) บางจุดแสดง ค.ศ. (DD/MM/YYYY) บางจุดแสดง พ.ศ. (+543) และบางจุดใช้ new Date(date + 'T00:00:00Z') ใน apDatePlusDays ขณะที่ addD ใช้ local date (new Date(y, m-1, d)) ซึ่งอาจคลาดเคลื่อนคนละวันได้แถวรอยต่อเวลา

ฟังก์ชัน photoUrl(v) เป็น pass-through: ปัจจุบัน photoUrl(v) คืนค่า v ? String(v) : '' ตรง ๆ แต่ใน renderHome() ยังมี .replace('sz=w120', 'sz=w300') ต่อท้าย ซึ่งไม่มีผลหาก URL ไม่ใช่รูปแบบนั้น

4. Inline Style ซ้ำซ้อน และความเสี่ยงด้าน XSS / Attribute Injection
Inline style="..." กระจายทั่วไฟล์: มีการใส่ style="..." โดยตรงใน template จำนวนมาก เช่น style="color:var(--brand);white-space:nowrap", style="width:100%;border-radius:8px;box-shadow:..." แทนการรวมเป็น class ใน styles.css ทำให้ธีม/ระยะห่างแก้ยากและซ้ำซ้อนกับ CSS หลัก

การแทรกค่าแบบไดนามิกใน style="..." และ data-*: หลายจุดใส่ค่าสีหรือตัวเลขลงใน style="...;color:${col(...)};left:${minPct}%;width:${...}%" โดยไม่ได้ครอบ esc() หรือตรวจค่าตัวเลข/สี (แม้ col() จะคืนค่าคงที่ แต่ค่าอื่นเช่น mColor(name) หรือเปอร์เซ็นต์ที่คำนวณผิดพลาดอาจทำให้ CSS เพี้ยนได้) และใน apItem() มีการฝัง JSON ทั้งก้อนลงใน data-ap-gallery="${esc(JSON.stringify(x.ph))}" ซึ่งถ้าข้อมูลรูปเยอะจะทำให้ DOM ใหญ่โดยไม่จำเป็น

5. State Management, Localization & Memory / Lifecycle
Global State กระจายตัวและสลับ LANG ชั่วคราว: ค่าสถานะหลัก (LANG, THEME, CUR_BU, SHOW_ALL_AUDIT_LINES, ADMIN, REPORT_DATE, S, DR, LR, IMP, AP, W, EX, SYNC) เป็นตัวแปรระดับโมดูล/โกลบอลทั้งหมด และ inLang(l, fn) เปลี่ยนค่า global LANG ชั่วคราวใน try ... finally ซึ่งไม่ปลอดภัยหากมีโค้ด asynchronous แทรกอยู่ข้างใน

Implicit Globals: หลายฟังก์ชันอ้างถึงตัวแปร/ออบเจกต์ภายนอกโดยตรง เช่น PAGE, READY, IMP_ON, BU_COL, UI, I18N, TR, I18N_TEXT, window.NiseDataReader หากลำดับการโหลด <script> ใน index.html ผิดหรือไฟล์เสริมโหลดไม่ครบ จะพังทันที

phPrune() ถูกประกาศไว้แต่ไม่ถูกเรียกใช้: มี async function phPrune() สำหรับลบรูปใน IndexedDB ที่ไม่มีใน drafts แล้ว แต่ไม่มีการเรียกใช้ใน app_2.js ทำให้รูปเก่าใน IndexedDB อาจค้างสะสม

Export PNG ผ่าน SVG <foreignObject>: slidePng() ดึง stylesheet และ Google Fonts ผ่าน fetch แล้วแปลงเป็น data URL และวาดผ่าน <svg><foreignObject> วิธีนี้พึ่งพา CORS, การเข้าถึง stylesheet และพฤติกรรมการเรนเดอร์ <foreignObject> ของแต่ละเบราว์เซอร์ ซึ่งอาจเกิดข้อผิดพลาดหรือฟอนต์/เลย์เอาต์เพี้ยนได้ง่ายกว่าการเรนเดอร์โดยตรง

ลำดับความสำคัญที่แนะนำให้แก้ก่อน
เคลียร์โหมดการทำงานและ Dead Code: แยกให้ชัดว่าแอปนี้เป็น Static Read-only หรือมี Backend/Draft จริง ลบ return ที่ขวางใน loadPending() และจัดการ READ_OPERATIONS ให้ตรงกับการใช้งานจริง

ลด HTML-in-JS และรวม Inline Style ที่ซ้ำ: แยก logic การคำนวณออกมาเป็น pure functions และย้าย inline style ที่ใช้ซ้ำไปเป็น utility/component class ใน styles.css

จัดระเบียบ State, วันที่ และ DOM Lifecycle: รวมชื่อ key ใน localStorage/IndexedDB ไว้ที่เดียว เรียกใช้ phPrune() ให้ครบ ทำให้ฟอร์แมตวันที่เป็นมาตรฐานเดียวกัน และลดการย้าย/โคลน element ที่มี ID ซ้ำ