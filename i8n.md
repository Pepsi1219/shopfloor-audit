# แผนทำระบบ i18n สำหรับ NiSE Assessment

> เป้าหมาย: ผู้ใช้เลือกภาษาแล้วข้อความ UI ทุกหน้า ทุกสถานะ และทุกจุดที่สร้างภายหลังเปลี่ยนตามภาษาที่เลือก โดยไม่เปลี่ยนข้อมูลหรือพฤติกรรมการประเมิน
>
> คำว่า i18n ในเอกสารนี้หมายถึง internationalization และ localization (คำสะกดมาตรฐานคือ i18n; ชื่อไฟล์ `i8n.md` คงตามที่ผู้ใช้ร้องขอ)

## ขอบเขตและหลักการ

- ภาษาเป้าหมายที่ยืนยันแล้ว: ไทย (`th`), อังกฤษ (`en`), เวียดนาม (`vi`), ลาว (`lo`)
- ครอบคลุมหน้า Home/เลือก BU และ Line, Assessment, Daily report, Line Result, Action Plan, Summary, Executive และหน้าจัดการที่ผู้ดูแลเปิดได้
- ครอบคลุมข้อความที่สร้างแบบไดนามิก เช่น modal, toast, empty/loading/error state, dropdown, chart, tooltip, accessible name และงานพิมพ์/บันทึก PDF
- ชื่อ BU, Line, คน, ค่าจากข้อมูลจริง, หมายเหตุ และข้อมูลที่ผู้ใช้กรอก เป็นข้อมูล ไม่ใช่ข้อความ UI: ห้ามแปลหรือแก้ไขอัตโนมัติ เว้นแต่กำหนดข้อยกเว้นร่วมกัน
- การเปลี่ยนภาษาต้องไม่ล้างคะแนน หมายเหตุ รูปภาพ ตัวกรอง วันที่ หรือสถานะของหน้าปัจจุบัน
- แยกคำแปลออกจาก logic; ห้ามแก้สูตรคะแนน โครงสร้างข้อมูล หรือแหล่งข้อมูล static JSON เพื่อให้การแปลทำงาน
- แนวทางเริ่มต้น: ใช้ระบบ i18n ภายในโปรเจ็กต์ ไม่เพิ่ม dependency ภายนอก เนื่องจากเว็บเป็น HTML/CSS/Vanilla JS และไม่มีขั้นตอน build/package manifest
- เมื่อมีคำแปลศัพท์เฉพาะหรือข้อความที่อาจกระทบความหมายการตรวจประเมิน ให้ถามผู้ใช้หรือผู้เชี่ยวชาญก่อนยืนยันคำแปล

## สถานะก่อนเริ่ม

- [x] ตรวจสอบโครงสร้างและแนวทางภาษาปัจจุบัน
- [x] ยืนยันว่ามี language picker, จำภาษาด้วย `localStorage`, ตั้ง `document.documentElement.lang` และมีคำแปลบางส่วนสำหรับ 4 ภาษา
- [x] ระบุจุดเสี่ยงหลัก: ใช้การแทนที่ข้อความไทยแบบกว้าง, ข้อความ UI ที่ฝังใน HTML/JS, เนื้อหาที่ render ภายหลัง และข้อมูลต้นทางที่เป็นภาษาไทย
- [x] จัดทำแผนงานและเกณฑ์ตรวจรับ
- [ ] เริ่ม implementation — รอทำทีละขั้นหลังผู้ใช้ยืนยันขอบเขตของขั้นที่จะลงมือ

**หมายเหตุ worktree:** ขณะจัดทำแผนพบการแก้ไขที่ยังไม่ commit ใน `locales.js` จึงต้องเก็บรักษาไว้และรวมเข้ากับงานในอนาคต ห้ามย้อนกลับหรือเขียนทับโดยไม่ตรวจสอบก่อน

## ขั้นตอนการทำงาน

### ขั้นที่ 1 — ทำบัญชีข้อความและยืนยันขอบเขต

- [x] ไล่รายการหน้าจอ, state, modal, toast, error, chart, attribute สำหรับ accessibility และ print/export
- [x] แยกข้อความเป็น 3 กลุ่ม: UI คงที่, เนื้อหาประเมิน/ศัพท์ธุรกิจ, ข้อมูลจริงหรือข้อมูลผู้ใช้
- [x] ระบุข้อความที่เกิดจาก HTML ตั้งต้น, template ใน JavaScript และ JSON โดยบันทึกตำแหน่ง/เจ้าของข้อความ
- [x] ยืนยันว่าทั้ง 4 ภาษาเดิมยังเป็นภาษาเป้าหมาย และไม่มีภาษาใหม่ที่ต้องเพิ่ม

**เกณฑ์ผ่าน:** มีรายการครอบคลุมทุกหน้าที่เข้าถึงได้และมีขอบเขตชัดว่าข้อความใดแปลได้/ไม่ได้  
**จุดตัดสินใจ:** หากพบชื่อหรือศัพท์ในโรงงานที่มีหลายคำแปล ให้ถามผู้ใช้ก่อนล็อกคำศัพท์

#### ผลสำรวจ (2026-12-15)

**หน้าที่อยู่ใน routing ปัจจุบัน**

| Route / หน้าจอ | จุด render หลัก | ขอบเขตที่ต้องตรวจแปล |
|---|---|---|
| `home` — เลือก BU, Line, Auditor | `renderHome`, `renderBUs`, `showWho` | card, สัปดาห์/วันที่, สถานะ, ตัวกรอง, ข้อความยืนยันและ empty state |
| `assess` — Assessment | `renderChecklist`, `showResult`, `renderTeam` | Checklist, KPI, form, validation, คะแนน, camera/photo modal และคำแนะนำ |
| `daily` — Daily report | `renderDaily`, `renderDailyLines` | filter, ตาราง, สถานะ, pagination, empty/error state และกราฟ |
| `line` — Line Result | `renderLR` | ตัวเลือก Line/วันที่, ผลประเมิน, กราฟ, รายละเอียดและ export |
| `action` — Action Plan | `renderAP` | Open/Close, filter, form, modal, status, toast และประเด็นค้าง |
| `period` — Summary | `renderPeriod` | ช่วงเวลา, KPI, ตาราง, chart/legend/tooltip และหน้าคำอธิบายสูตร |
| `exec` — Executive | `renderExec`, `renderExecRank` | สรุป, ranking, กราฟ, modal ช่วยเหลือ/รายละเอียด และ print/export |
| `line-model` — จัดการ Line | `renderLineModelPage` | ตาราง, form, validation, modal และสถานะการโหลด |
| `auditors` — จัดการ Auditor | `renderAuditorPage` | ตาราง, form, validation, modal และสถานะการโหลด |
| `assessment` — จัดการ Assessment | `renderAssessmentPage` | ตาราง, form, validation, modal และสถานะการโหลด |

มี section `p-improve` และโค้ด render Improvement อยู่ แต่ `improve` ไม่อยู่ใน `PAGES` ปัจจุบันและตั้ง `IMP_ON = false`; จึงไม่รวมเป็นหน้าที่ active ในขอบเขตเริ่มต้น หากต้องเปิดใช้งานภายหลังให้เพิ่มเข้ารายการตรวจรับก่อนแปลหน้านั้น

**จำแนกแหล่งข้อความ**

- **ข้อความ UI คงที่:** อยู่ใน `index.html` เช่น header/navigation, label, ปุ่ม, section และ footer; มี `data-t` เพียงบางส่วน จึงต้องตรวจทั้งข้อความที่มองเห็นและ attribute อย่าง `aria-label`, `title` และ `placeholder`
- **ข้อความที่สร้างหรือเปลี่ยนภายหลัง:** อยู่ใน template และ render/update functions ของ `app.js`; ครอบคลุมข้อมูลหลังโหลด, empty/loading/error state, modal, toast, confirm, dropdown, chart, SVG/canvas, tooltip และข้อความพิมพ์/export ต้องใช้ locale ทุกครั้งที่ render ไม่ใช่แปล DOM แค่ตอนสลับภาษา
- **เนื้อหาประเมิน/ศัพท์ธุรกิจ:** ข้อมูลหลักอยู่ใน `data/assessment.json`; ปัจจุบันมีคำแปลหัวข้อ/เกณฑ์บางส่วนใน `locales.js`/`TR` แต่ต้องยืนยันความครบและใช้ ID คงที่ให้สม่ำเสมอใน Checklist, รายงาน และ print/export
- **ข้อมูลจริงหรือข้อมูลผู้ใช้:** เช่น BU/Line, ชื่อ Auditor/ผู้รับผิดชอบ, หมายเหตุ, Action และข้อมูลตัวเลข ไม่แปลหรือเปลี่ยนค่าอัตโนมัติ; แปลเฉพาะ label รอบข้อมูล
- **ข้อความ runtime ที่ควรตรวจเป็นพิเศษ:** `window.confirm()` ใช้ข้อความจาก JavaScript; ภาษาใน validation/error, accessible label ของกราฟ และชื่อไฟล์/เนื้อหา print-export ต้องไม่ตกหล่น

**ขอบเขตภาษา:** ผู้ใช้ยืนยันให้ใช้ `th`, `en`, `vi`, `lo` และไม่มีภาษาอื่นเพิ่มเติมในรอบนี้

### ขั้นที่ 2 — วางโครงสร้าง i18n และกติกาคำแปล

- [x] ออกแบบรูปแบบ catalog ด้วยคีย์ที่คงที่และมี namespace เช่น `nav.assessment`, `assessment.save`, `report.empty`
- [x] แยก translation engine ออกจากข้อมูลคำแปล โดยกำหนด `i18n.js` เป็น engine
- [x] รองรับแนวทาง `t(key, params)` สำหรับ placeholder โดยไม่ต่อข้อความจากคำแปลแบบเปราะบาง
- [x] กำหนด fallback language, พฤติกรรมเมื่อ key หาย และวิธีตรวจ key ที่ยังไม่ได้แปล
- [x] รักษาการจำภาษาที่เลือก, อัปเดต `html[lang]` และคงการทำงานแบบ static/classic scripts ไม่เพิ่ม dependency
- [x] กำหนดรูปแบบใช้คีย์ใน HTML และ JavaScript
- [x] ยืนยันการจัด catalog: แยกหนึ่งไฟล์ต่อภาษา (`locales/{th,en,vi,lo}.js`)

**เกณฑ์ผ่าน:** มีรูปแบบคีย์, fallback, การโหลดไฟล์ และ API ที่ชัดเจน ใช้กับ classic scripts ได้ และไม่ต้องอาศัยการค้นหา/แทนข้อความไทยทั้ง DOM  
**การตัดสินใจ:** ผู้ใช้เลือกแยก catalog เป็น 4 ไฟล์ตามภาษา

#### ข้อเสนอด้านสถาปัตยกรรม (ยังไม่ลงมือแก้โค้ด)

- **ไม่มี library ภายนอก:** ใช้ Vanilla JS ต่อไป เนื่องจากไม่มี bundler/package manifest และต้องรองรับ static hosting
- **แยก engine ออกจาก catalog:** `i18n.js` ดูแล locale ปัจจุบัน, lookup, interpolation, fallback, การตั้งภาษา และ format helpers; catalog มีเฉพาะข้อมูลคำแปล
- **โหลดด้วย classic scripts แบบ synchronous:** คง `<script>` ปกติ ไม่เปลี่ยนเป็น module หรือ fetch catalog แบบ async เพื่อไม่เพิ่มปัญหา timing ตอนเริ่มแอป
- **รูปแบบ catalog ที่เลือก:** `locales/th.js`, `locales/en.js`, `locales/vi.js`, `locales/lo.js` แต่ละไฟล์ลงทะเบียน catalog ของตัวเองใน `window.NISE_LOCALES`; โหลด catalog ทั้งหมดก่อน `i18n.js` และโหลด `i18n.js` ก่อน `app.js`
- **เหตุผลที่แนะนำแยกตามภาษา:** ทีมแก้/ตรวจคำแปลแต่ละภาษาได้โดยไม่ปะปนกัน; ตอนนี้มี 4 ภาษาและข้อความประเมินจำนวนมาก การเพิ่มข้อความจะทำให้ไฟล์รวมยาวและเกิด merge conflict ได้ง่าย
- **ทางเลือกที่ไม่ได้เลือก:** คง `locales.js` ไฟล์เดียวเป็น catalog ทุกภาษาแล้วเพิ่ม `i18n.js` แยก engine; จำนวนไฟล์และ script tags น้อยกว่า แต่ catalog ทุกภาษายังอยู่รวมกัน
- **รูปแบบคีย์:** ใช้ namespace และความหมาย ไม่ใช้ข้อความภาษาไทยเป็น key เช่น `common.save`, `home.empty.noLines`, `assessment.confirm.clear`, `report.summary.title`; เนื้อหาเกณฑ์ประเมินอ้างอิง ID ที่คงที่ เช่น `assessment.criteria.item_1_1`
- **API เป้าหมาย:** `I18N.t(key, params)`, `I18N.getLocale()`, `I18N.setLocale(locale)`, และ format helpers สำหรับวันที่/ตัวเลขเมื่อถึงขั้นที่เกี่ยวข้อง
- **Fallback และ error visibility:** default คือ `th`; locale ไม่ถูกต้องใช้ default; key ที่ไม่มีใน locale ที่เลือก fallback ไป `th` พร้อม log ข้อผิดพลาดหนึ่งครั้ง; key ที่ไม่มีแม้แต่ใน `th` แสดง marker `[[key]]` และทำให้ catalog test fail แทนการคืนข้อความว่าง
- **HTML และ dynamic output:** ใช้ `data-i18n` สำหรับ text node เฉพาะจุด และ attribute key ที่ระบุชัด เช่น `data-i18n-placeholder`, `data-i18n-aria-label`, `data-i18n-title`; JavaScript/template ต้องเรียก `I18N.t()` ณ จุด render/update ทุกครั้ง
- **Interpolation/markup:** คำแปลเป็น plain text พร้อม placeholder เช่น `{count}`; ไม่ใส่ HTML ใน catalog และไม่แปลด้วยการแทน substring ใน DOM; ถ้าต้องเน้นข้อความให้ markup อยู่ใน template ที่เชื่อถือได้และ escape ค่าที่มาจากข้อมูล
- **รักษา compatibility ระหว่างย้าย:** คง `TText`/`translateThaiDOM` ไว้ชั่วคราวจนกว่าทุกหน้าและ dynamic renderer จะย้ายครบ; ย้ายข้อมูลเดิมจาก `UI`, `TR`, `I18N_TEXT` โดยไม่ทับการแก้ไขที่ยังไม่ commit ใน `locales.js`
- **ขอบเขต formatting:** ออกแบบให้ใช้ `Intl` โดยส่ง locale ที่ชัดเจน แต่ยังไม่กำหนดปฏิทิน/รูปแบบวันเดือนปีหรือคั่นทศนิยมจนกว่าจะตรวจมาตรฐานรายงานและถามผู้ใช้ในขั้นที่ 10

**ลำดับโหลดที่เสนอเมื่อเลือกแบบแยกไฟล์:**

```html
<script src="data-reader.js"></script>
<script src="locales/th.js"></script>
<script src="locales/en.js"></script>
<script src="locales/vi.js"></script>
<script src="locales/lo.js"></script>
<script src="i18n.js"></script>
<script src="app.js"></script>
```

ไม่ใช่โค้ดที่จะเพิ่มในขั้นนี้ เป็นเพียงลำดับ dependency ที่เสนอไว้

### ขั้นที่ 3 — ทำแกนกลางและเครื่องมือตรวจ catalog

- [x] สร้าง translation helper `I18N.t(key, params)` พร้อม nested-key lookup, interpolation และ fallback
- [x] เชื่อม language lifecycle กับ locale ที่บันทึกไว้, `html[lang]` และการอัปเดต element ที่ใช้ `data-i18n-*`
- [x] เพิ่ม catalog validator สำหรับ locale/key ที่ขาดหรือเกิน, entry ที่ไม่ใช่ string และ placeholder ที่ไม่ตรงกัน
- [x] เพิ่ม test สำหรับ fallback, interpolation, locale ที่ไม่รู้จัก, catalog ไม่ครบ, DOM translation และการ bootstrap classic scripts
- [x] คง `TText`/`translateThaiDOM` และ catalog เดิมไว้ระหว่าง migration; ยังไม่ลบกลไกเดิมก่อนย้ายหน้าครบ

**เกณฑ์ผ่าน:** ทดสอบ helper ได้โดยไม่ต้องเปิดเว็บ และข้อผิดพลาดจาก key ที่หายไม่ถูกซ่อนด้วยข้อความสำเร็จหรือการแทนคำแบบเงียบ

#### ผล implementation

- เพิ่ม `i18n.js` เป็น translation engine ที่ทำงานได้ทั้ง browser classic script และ Node test โดยไม่เพิ่ม dependency
- เพิ่ม `locales/th.js`, `locales/en.js`, `locales/vi.js`, `locales/lo.js` เป็น registration skeleton สำหรับทยอยเติม catalog ตั้งแต่ขั้นแปล UI; ขณะนี้ยังไม่มีคำแปล UI ใหม่ใน catalog เหล่านี้
- `I18N.t()` ใช้คีย์แบบ dotted path และ scalar interpolation; ถ้าคีย์หายจากภาษาปัจจุบันจะ fallback ภาษาไทยพร้อม log หนึ่งครั้ง; ถ้าหายจากทุกภาษาจะแสดง `[[key]]` พร้อม log
- `I18N.setLocale()` จำค่าภาษา, ตั้ง `document.documentElement.lang` และแปล element ที่ติด `data-i18n`, `data-i18n-aria-label`, `data-i18n-title`, `data-i18n-placeholder` หรือ `data-i18n-alt`
- เปลี่ยน `app.js` ให้ใช้ locale จาก engine และส่งการเปลี่ยนภาษาผ่าน engine; การแปล UI ปัจจุบันยังคงใช้ระบบเดิมจนกว่าจะทยอยย้ายในขั้น 4 เป็นต้นไป
- คง `locales.js` และข้อมูลที่ยังไม่ commit ไว้ ไม่ได้ย้ายหรือลบ `UI`, `TR`, `I18N_TEXT`, `TText` หรือ `translateThaiDOM`
- เพิ่ม `tests/i18n.test.js` ตรวจ interpolation, fallback, persistence, DOM attributes, key/placeholder validation, missing-key marker และการ bootstrap ไฟล์ classic script

**ผลตรวจ:** `node --check` ผ่านสำหรับ `i18n.js`, `app.js` และ catalog scripts; `node --test tests/i18n.test.js tests/data-reader.test.js` ผ่าน 27 tests; `git diff --check` ผ่าน  
**หมายเหตุ:** ยังไม่ได้ทดสอบการแปล UI บน browser จริง เพราะ catalog ใหม่ยังเป็น skeleton และหน้า UI ยังไม่ถูกย้ายมาใช้คีย์ในขั้นนี้

### ขั้นที่ 4 — แปลโครง UI ร่วมและตัวเลือกภาษา

- [x] แปล header, navigation, เมนูย่อย, ปุ่มพิมพ์/ผู้ดูแลระบบ, ธีม, footer และตัวเลือกภาษา; คงชื่อภาษาในเมนูเป็นชื่อเรียกของภาษานั้นเอง
- [x] แปล `aria-label`/`title` ของ language picker, mobile menu, theme, print, admin และปุ่มดูรายการ Action Plan; ให้ legacy translator ข้ามข้อความที่ย้ายเข้า i18n แล้ว
- [x] แปล document title ตาม locale
- [x] ย้ายข้อความสถานะร่วมที่ใช้ซ้ำ: loading, load failure, no data / no data in period และ app-level error bar; ข้อความ empty/error ที่มีบริบทข้อมูลเฉพาะหน้าให้จัดการในขั้นของหน้านั้น
- [x] ตรวจการเปิด/ปิด language picker และ mobile menu รวมถึง `aria-expanded`, `aria-checked` และ accessible label หลังสลับภาษา
- [x] ตรวจการสลับภาษาผ่านตัวเลือกจริงใน browser: ไม่ reload และไม่เปลี่ยน route

**เกณฑ์ผ่าน:** โครง UI ร่วมเปลี่ยนภาษาครบทั้ง 4 ภาษา รวมทั้ง text และ accessibility attributes

#### ผล implementation

- เพิ่ม catalog keys กลุ่ม `common.*` และ `nav.*` ในทั้ง 4 locale เพื่อแปลชื่อหน้า, navigation/submenu, ตัวเลือกภาษา, theme, print, admin, footer และ document title
- เปลี่ยนตัวนับ Open/Close ของ Action Plan ให้ใช้ interpolation เพื่อให้ป้ายและจำนวนยังคงทำงานหลังเปลี่ยนภาษา
- เพิ่ม `data-i18n`/`data-i18n-*` ให้ส่วนข้อความและ accessibility attributes ที่เป็น UI คงที่; ข้อความที่อัปเดตตามสถานะใช้ `data-i18n-dynamic` เพื่อไม่ให้ legacy translator เขียนทับ
- เพิ่ม `data-i18n-params` สำหรับข้อความ DOM ที่มี interpolation; เปลี่ยน loading/error/no-data states ที่ใช้ร่วมกันและ global error bar ให้ re-translate ได้หลังสลับภาษา
- ทดสอบผ่าน browser ที่ viewport desktop/mobile: เลือกภาษาได้, เมนูปิดและอัปเดตสถานะเลือก, `html[lang]`/document title/labels เปลี่ยน, และ URL route คงเดิม; catalog validation ไม่มี issue และ browser console ไม่มี error
- **ขอบเขตขั้นถัดไป:** empty/error ที่มีข้อความข้อมูลเฉพาะหน้าและ accessibility labels ของ page controls (เช่น Date/Week) จะย้ายในขั้นของแต่ละหน้า; ขั้นที่ 4 ครบเฉพาะ shared shell/status แล้ว และยังไม่ถือว่าทั้งเว็บแปลครบ

**ผลตรวจ:** `node --test tests/i18n.test.js tests/data-reader.test.js` ผ่าน 29 tests; `node --check` ผ่านสำหรับ engine, app และ locale scripts; `git diff --check` ผ่าน; browser ตรวจ global error / load-failure interpolation เปลี่ยนภาษาได้

### ขั้นที่ 5 — แปลหน้า Home / เลือก BU, Line และ Auditor

- [x] แปลข้อความแนะนำ, การเลือกสัปดาห์/วันที่, empty state, สถานะส่งผล และปุ่มตัวกรอง
- [x] แปลข้อความที่สร้างใน card และข้อความแจ้งเมื่อกู้คืนแบบประเมินค้าง
- [x] คง BU, Line, ชื่อหัวหน้า/ผู้ตรวจ และค่าจากข้อมูลจริงตามเดิม
- [x] ทดสอบข้อมูลมี/ไม่มีผล, filter และเปลี่ยนวันที่

**เกณฑ์ผ่าน:** หน้า Home เปลี่ยนภาษาได้ครบทั้งก่อนและหลังโหลดข้อมูล โดยไม่แปลชื่อหรือข้อมูลจริง

**ผลตรวจ:** ทดสอบสลับภาษา TH/EN/VI/LO; ตัวเลขข้อมูลและชื่อ BU/Line/หัวหน้ายังคงเดิม; สถานะวันที่ไม่มีผลและตัวนับวันที่มีผลแสดงได้; filter และสัปดาห์ที่เลือกยังคงอยู่หลังเปลี่ยนภาษา; week/date picker และ ARIA labels แสดงตามภาษาที่เลือก รวมถึง Lao โดยไม่พึ่ง `Intl` locale support ของ browser; `node --test tests/i18n.test.js tests/data-reader.test.js` ผ่าน 31 tests; syntax และ `git diff --check` ผ่าน; browser console ไม่มี error

**หมายเหตุ:** โค้ดปัจจุบันกู้คืนแบบร่างและแจ้งผู้ใช้ด้วย toast โดยอัตโนมัติ ยังไม่มี confirmation dialog สำหรับการสลับ/กู้คืนแบบร่าง จึงแปลเฉพาะข้อความที่มีอยู่และไม่เปลี่ยนพฤติกรรมในขั้นนี้

**พฤติกรรมที่ยืนยัน:** คง flow ปัจจุบันตามที่ผู้ใช้เลือก — กด Line แล้วเข้า Assessment โดยตรง; `showWho()`/markup สำหรับเลือก Auditor ยังไม่มีจุดเรียกจาก UI จึงแปลข้อความไว้แต่ไม่เปิดใช้ flow เพิ่ม

### ขั้นที่ 6 — แปลหน้า Assessment และเนื้อหา Checklist

- [x] แปลหัวข้อ, คำแนะนำ, ฟอร์ม KPI, label, ปุ่ม, คะแนน/สถานะ, การยืนยันล้าง/บันทึก และข้อความเตือน
- [x] ย้ายคำแปลชื่อหมวด/หัวข้อ/เกณฑ์ไปใช้คีย์ที่สัมพันธ์กับ ID คงที่ของเกณฑ์ ไม่พึ่งตำแหน่ง array หรือข้อความภาษาไทยเป็นตัวระบุ
- [x] ตรวจการแสดงคำแปลใน Checklist, summary, รายละเอียดรูป และ print form ให้ตรงกัน
- [x] ตรวจว่าข้อมูลจาก `data/assessment.json` ที่ใช้ในรายงานหรือ export ไม่หลุดเป็นภาษาไทยเมื่อเลือกภาษาอื่น
- [x] ทดสอบสลับภาษาระหว่างกำลังกรอก: คะแนน, หมายเหตุ, รูป, auditor, KPI, วันที่ และสถานะต้องคงอยู่
- [x] ตรวจคำศัพท์/คำแปลทางธุรกิจที่มีผลต่อการตีความการตรวจประเมินกับผู้ใช้ก่อนรับรอง

**ผลการทำงาน:** เพิ่มคำแปลหน้า Assessment และ checklist ครบ TH/EN/VI/LO โดยอ้างอิง `item_id`; ครอบคลุมผลบันทึก, การทำงานร่วมกัน, การซิงก์, ข้อความคำนวณคะแนน, รูป และ blank print form. ทดสอบ modal ผลประเมินและปุ่มรูปในทั้ง 4 ภาษา; ทดสอบรักษาคะแนน/หมายเหตุ/รูป/KPI/ผู้ประเมิน/วันที่/สถานะเมื่อเปลี่ยนภาษา. `node --test tests/i18n.test.js tests/data-reader.test.js` ผ่าน 32 tests; JavaScript syntax checks และ `git diff --check` ผ่าน.

**คำศัพท์ได้รับการรับรอง:** ผู้ใช้ยืนยันให้ใช้ชุดคำแปลปัจจุบันโดยไม่มีรายการแก้ไข โดยเฉพาะ “ตรวจประเมินกระบวนการ / Process Audit”, “อัตราบรรลุ / Hit Rate” และชื่อหมวด/เกณฑ์. การจัดรูปแบบวันที่และตัวเลขตาม locale แยกไว้ในขั้นที่ 10.

**เกณฑ์ผ่าน:** เกณฑ์ประเมินทุกข้อมีคำแปลครบและมีความหมายถูกต้อง; เปลี่ยนภาษาแล้วไม่ทำข้อมูลที่กำลังกรอกหายหรือเปลี่ยน

### ขั้นที่ 7 — แปลหน้า Daily report และ Line Result

- [x] แปล toolbar, filters, table headers, status, empty/loading/error state, pagination และข้อความรายละเอียด
- [x] แปลข้อความที่สร้างแบบไดนามิกจากผลตรวจ โดยไม่แปล note, auditor name หรือ line name
- [x] แปลชื่อกราฟ, legend, tooltip, axis label และ `aria-label` ของกราฟ
- [x] ทดสอบข้อมูลจริง, ไม่มีข้อมูล, ตัวกรองหลายค่า และเปลี่ยนวัน/BU/Line

**ผลการตรวจ:** ทดสอบหน้า Daily report และ Line Result ใน TH/EN/VI/LO ด้วยข้อมูลวันที่ 14/12/2026 และสถานะไม่มีผลตรวจในวันที่ 15/12/2026; เปลี่ยน BU/Line/ภาษาโดยคงตัวกรอง, วันที่ และผลลัพธ์ไว้. เปิดรายละเอียดผลตรวจแล้วเปลี่ยนภาษาเพื่อยืนยันว่า modal เปลี่ยนภาษาตามด้วย. `node --test tests/i18n.test.js tests/data-reader.test.js` ผ่าน 33 tests; syntax checks และ `git diff --check` ผ่าน.

**เกณฑ์ผ่าน:** รายงานและกราฟทุกส่วนที่แสดงแก่ผู้ใช้ใช้ภาษาที่เลือก รวมถึงรายละเอียดที่สร้างหลังการโต้ตอบ

### ขั้นที่ 8 — แปลหน้า Action Plan และ Summary

- [x] แปลตัวกรอง, status, ตาราง, form, modal, toast, การยืนยัน, validation และ pagination ของ Action Plan
- [x] แปลหัวข้อ, KPI, สูตร/คำอธิบาย, ranking, empty state และข้อมูลสรุปทั้งหมด รวม Summary Result slides
- [x] ตรวจข้อความที่เกิดจากการแก้ไข/เปลี่ยนสถานะภายหลังและการเปลี่ยนหน้า
- [x] คงข้อความจากผู้ใช้ เช่น action note และชื่อผู้รับผิดชอบ โดยไม่แปลอัตโนมัติ

**เกณฑ์ผ่าน:** ทุก state ของ Action Plan และ Summary เปลี่ยนภาษาได้ รวมถึงข้อความหลังบันทึกหรืออัปเดตข้อมูล

#### ผล implementation

- ย้ายข้อความ UI ของ Action Plan และ Summary ไปยัง `reports.action.*` และ `reports.period.*` ใน locale catalogs ทั้ง 4 ภาษา; Summary Result slide ก็ใช้ catalog แทนแผนที่แปลใน `app.js`
- คงข้อมูลจริง เช่น ชื่อ BU/Line/ผู้ตรวจ/หมายเหตุ โดยไม่แปล และรักษาสถานะตัวกรอง/ช่วงเวลาที่เลือกเมื่อสลับภาษา
- ทดสอบผ่าน browser: Action Plan filters, labels, detail/photo/history modals เปลี่ยนภาษาครบ TH/EN/VI/LO; Summary Result, สถานะ, formula modal เปลี่ยนภาษาครบ และคงโหมดเดือนกับช่วงที่เลือก
- ปรับ catalog test ให้ตรวจ nested keys แบบ recursive และ interpolation ของ Summary Result; `node --test tests/i18n.test.js tests/data-reader.test.js` ผ่าน 33 tests; syntax checks และ `git diff --check` ผ่าน

### ขั้นที่ 9 — แปลหน้า Executive และหน้าจัดการ

- [x] แปลหน้า Executive รวม summary, chart, legend, tooltip, modal และปุ่ม/เมนู export
- [x] แปลหน้าจัดการ Line model, Auditor และ Assessment รวมตาราง, pagination, empty/error state และ validation ของ Admin sign-in
- [x] ตรวจหน้า admin ที่ถูก render ใหม่เมื่อเปลี่ยนภาษา โดยข้อมูลและ route ที่เลือกยังอยู่
- [x] ตรวจสิทธิ์และการทำงานเดิมของ admin ว่าไม่เปลี่ยนจากการแปล

**เกณฑ์ผ่าน:** หน้าทั่วไปและหน้า admin ครบทุกหน้าที่ระบบเปิดใช้งาน

**ขอบเขตที่ตรวจพบ:** หน้าจัดการทั้งสามเป็นหน้ารายการข้อมูล ไม่มี CRUD form หรือ confirm dialog ให้แปลในโค้ดปัจจุบัน; จึงไม่เพิ่ม flow หรือเปลี่ยนพฤติกรรมเพื่อสร้าง state ที่ไม่มีอยู่

#### ผล implementation และการตรวจรับ

- เพิ่ม/ปรับคำแปล Executive และหน้าจัดการใน locale ทั้ง 4 ภาษา; แปลหัวข้อ Executive, summary, chart labels/ARIA, tooltip, legend, modal, week labels และปุ่ม/เมนู export
- แปลตาราง Line model, Auditor และ Assessment รวม count, headers, status, empty/loading/error, pagination และ Admin sign-in/validation/logout; เปลี่ยนภาษาแล้ว render หน้าจัดการใหม่โดยไม่เปลี่ยน route หรือข้อมูลที่แสดง
- เปลี่ยน `app.js`, `index.html`, `locales/{th,en,vi,lo}.js` และเพิ่ม test ครอบคลุมการอ้างคีย์ Executive/Admin กับ interpolation ในทุก locale
- Browser smoke test: Executive TH/EN/VI/LO; chart aria-label, tooltip, legend, export menu และการเปิด modal ค้างไว้ระหว่างสลับภาษา; Admin Line model/Auditor/Assessment, การ render ตารางหลังสลับภาษา และ validation ของ sign-in
- ยืนยัน flow sign-in / sign-out ใน browser โดยไม่ได้แก้ authorization logic และออกจาก Admin หลังทดสอบแล้ว

**ผลตรวจ:** `node --test tests/i18n.test.js tests/data-reader.test.js` ผ่าน 35 tests; syntax checks ของ `app.js`, `i18n.js` และ locale scripts ผ่าน; `git diff --check` ผ่าน; browser ไม่มี translation key ที่หายหรือ console error ในรอบตรวจนี้

### ขั้นที่ 10 — Locale formatting, print และความพอดีของ UI

- [x] เลือก locale สำหรับวันที่, ตัวเลข, เปอร์เซ็นต์ และเวลาในส่วนที่แสดงผล โดยคงปี พ.ศ. ของไทยและรูปแบบทศนิยมของเวียดนาม/ลาว
- [x] ตรวจว่าการ format เป็นเพียงชั้นแสดงผล ไม่เปลี่ยนค่าคะแนน สูตรคำนวณ หรือข้อมูลที่บันทึก
- [x] ตรวจ blank print form ว่าข้อความเปลี่ยนตามภาษาและคอลัมน์ตารางคงที่ในทั้ง 4 ภาษา
- [x] ตรวจตารางรายงานบนเดสก์ท็อปและมือถือในทั้ง 4 ภาษา: ใช้ fixed layout, ความกว้างคงเดิม และเซลล์ที่ยาวแสดง ellipsis พร้อม tooltip ข้อความเต็ม
- [ ] ตรวจ report print, QR/print dialog และ PDF/SVG ใน print preview จริง
- [ ] ตรวจการเรนเดอร์ฟอนต์ไทย/เวียดนาม/ลาวในงานพิมพ์จริงและอุปกรณ์เป้าหมาย

**ผลการตรวจรอบนี้:** `node --test tests/i18n.test.js tests/data-reader.test.js` ผ่าน 34 tests; syntax check และ `git diff --check` ผ่าน. Browser check วันที่/ตัวเลข TH/EN/VI/LO ผ่าน; ตาราง summary ที่ 696px (เดสก์ท็อป) และ 640px (viewport 390px) คงความกว้างเท่ากันทุกภาษา; ตารางสไลด์คงที่ 324px/295px ตาม viewport และเซลล์ที่ล้นมี ellipsis กับ tooltip. ฟอร์มพิมพ์มี layout/column definitions คงเดิมทุกภาษา. ยังไม่ปิดขั้นนี้จนกว่าจะตรวจ print preview จริงและฟอนต์บนอุปกรณ์เป้าหมาย

### ขั้นที่ 11 — ลบทางลัดเดิมและตรวจรับทั้งระบบ

- [x] ย้าย call site ของ `T()` ไปใช้ catalog, ลบ `UI`/`TR` ที่ไม่ถูกใช้งาน และลบ `[data-t]` fallback ที่ไม่มีจุดใช้งาน
- [ ] ย้ายข้อความที่ยังพึ่ง `I18N_TEXT` ไปเป็น key-based translation ให้ครบ แล้วจึงลบ substring map, `TText` และ `translateThaiDOM`
- [ ] ค้นหาข้อความ hard-coded ที่เหลือใน HTML/JavaScript แล้วจัดประเภทว่าเป็นข้อความ UI, ข้อมูลจริง, คำย่อ/ชื่อเฉพาะ หรือข้อยกเว้น
- [x] รัน regression test, syntax check และ validation ตรวจความครบของ catalog
- [x] ตรวจ language picker บนหน้าแรกครบ TH/EN/VI/LO; `html[lang]`, title และภาษาเมนูเปลี่ยน โดย route คงเดิม
- [ ] ตรวจทุกหน้าด้วยทุกภาษา ครอบคลุม initial load, reload, empty/error state, modal, interaction และ print
- [ ] ตรวจ regression ว่าคะแนน, ข้อมูล, route, filters, photos และสิทธิ์ admin ทำงานเหมือนเดิม
- [ ] บันทึกผลตรวจและทำเครื่องหมายรายการที่ผ่านในเอกสารนี้

**ผลรอบนี้:** ย้าย legacy `T()` 4 จุด (`buOther`, `saving`, `pickLine`) ไป catalog ทั้ง 4 ภาษา และลบ `UI`/`TR` ที่ไม่มี call site รวมถึง loop `[data-t]` ที่ไม่มี markup ใช้งาน. คง `I18N_TEXT`/`translateThaiDOM` ไว้โดยตั้งใจ: browser audit หน้าแรกพบ 94 text nodes (93 ข้อความต้นฉบับไม่ซ้ำ) ที่ยังถูกแปลด้วย substring map จึงยังไม่ปลอดภัยที่จะลบก่อนย้ายข้อความเหล่านั้น. `node --test tests/i18n.test.js tests/data-reader.test.js` ผ่าน 36 tests; syntax checks ของ `app.js`, `i18n.js`, `locales.js` และ catalogs ทั้ง 4 ภาษา ผ่าน; `git diff --check` ผ่าน. Browser ตรวจการเปลี่ยนภาษา TH/EN/VI/LO และ route คงเดิม. ยังไม่ได้ทำ full-page regression หรือ print preview จริง/ตรวจฟอนต์บนอุปกรณ์ ซึ่งผู้ใช้จะตรวจเองตามขอบเขตขั้นที่ 10.

**เกณฑ์ผ่านสุดท้าย:** ไม่มีข้อความ UI ที่ควรแปลหลงเหลือในภาษาอื่น; ข้อมูลจากผู้ใช้ไม่ถูกเปลี่ยน; ทุกหน้าผ่านการทดสอบทั้ง 4 ภาษา

## วิธีทำงานทีละรอบ

1. ทำเพียงขั้นเดียวหรือขอบเขตย่อยที่ผู้ใช้อนุมัติในแต่ละรอบ
2. ก่อนแก้ แจ้งไฟล์/หน้าที่จะเปลี่ยน ผลกระทบและเกณฑ์ตรวจรับ หากพบการตัดสินใจด้านศัพท์หรือ UX ที่มีหลายทางเลือก ให้ถามผู้ใช้ก่อน
3. ลงมือแก้และทดสอบเฉพาะขอบเขตนั้น พร้อมตรวจว่าไม่ทำให้ข้อมูลกรอกค้างหาย
4. เมื่อผ่านเกณฑ์ ให้เปลี่ยน `[ ]` เป็น `[x]` เฉพาะรายการที่ทำและตรวจแล้ว พร้อมบันทึกผลสั้น ๆ
5. หากรายการไม่ผ่าน ให้คง `[ ]` และบันทึก blocker/ข้อจำกัดก่อนเริ่มขั้นถัดไป

## บันทึกความคืบหน้า

| วันที่ | ขั้น | ผล / หมายเหตุ |
|---|---|---|
| 2026-12-15 | ตรวจ baseline และจัดทำแผน | เสร็จแล้ว; ยังไม่มีการเปลี่ยน implementation |
| 2026-12-15 | ขั้นที่ 1 — ทำบัญชีข้อความและยืนยันขอบเขต | เสร็จแล้ว; บันทึกหน้าที่ active, จุด render, ประเภทแหล่งข้อความ และผู้ใช้ยืนยัน 4 ภาษา (th/en/vi/lo) |
| 2026-12-15 | ขั้นที่ 2 — วางโครงสร้าง i18n และกติกาคำแปล | เสร็จแล้ว; กำหนด `i18n.js` แยก engine, catalog 4 ไฟล์, key/API/fallback และผู้ใช้ยืนยันรูปแบบ catalog แล้ว; ยังไม่มีการเปลี่ยน implementation |
| 2026-12-15 | ขั้นที่ 3 — ทำแกนกลาง i18n และ catalog validation | เสร็จแล้ว; เพิ่ม engine, catalog skeleton, integration กับ language state และ test; 27 tests ผ่าน |
| 2026-12-15 | ขั้นที่ 4 — แปลโครง UI ร่วมและตัวเลือกภาษา | เสร็จแล้วสำหรับ shared shell/status; browser ตรวจการสลับภาษา, menu ARIA, error/load-failure interpolation และ route คงเดิม; page-specific states/controls ทำในขั้นถัดไป |
| 2026-12-15 | ขั้นที่ 9 — แปลหน้า Executive และหน้าจัดการ | เสร็จแล้วสำหรับ UI ที่มีอยู่; browser ตรวจ 4 ภาษา, dynamic rerender, chart/modal/export และ Admin sign-in/out; ไม่มี CRUD form หรือ confirm dialog ในหน้าจัดการปัจจุบัน |
| 2026-12-15 | ขั้นที่ 11 — ล้าง legacy lookup และ regression รอบแรก | ทำบางส่วน; ลบ `UI`/`TR`/`T()` และ fallback `[data-t]`; ยืนยัน catalog 4 ภาษาและ language picker; คง substring translator ไว้เพราะยังมี 94 text nodes ที่พึ่งพา ต้องย้ายและทดสอบทุกหน้าก่อนปิดขั้น |
