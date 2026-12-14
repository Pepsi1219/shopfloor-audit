const UI = {
  th:{hBU:'เลือก BU',allBU:'ทุก BU',backBU:'‹ เลือก BU',buSub:'แต่ละ BU มี Model line 2 ไลน์ · แตะ BU ของคุณเพื่อเข้าไปประเมินตนเอง',noBuLines:'ยังไม่มีไลน์',buDone:'ประเมินแล้ว {n}/{m} ไลน์',showAllAuditLines:'แสดงทุกไลน์ที่ออดิท',showKpiLines:'แสดงเฉพาะไลน์ KPI',buOther:'อื่น ๆ',tabImp:'Improvement',hWho:'เลือกชื่อของคุณ',backLines:'‹ เลือกไลน์',whoSub:'แตะที่รูป/ชื่อของคุณเพื่อเริ่มประเมิน {l} · {d}',sent:'ส่งแล้ว',notSent:'ยังไม่ส่ง',otherCard:'ไม่มีชื่อในรายการ',switchAud:'มีแบบประเมินของ {a} ที่ยังไม่ได้บันทึก\nล้างแล้วเริ่มใหม่ในชื่อ {b} หรือไม่?',pickName:'— เลือกชื่อของคุณ —',otherName:'อื่น ๆ (พิมพ์ชื่อ)',needName:'เลือกชื่อผู้ประเมินก่อนบันทึก',printBlank:'พิมพ์ฟอร์มเปล่า (A4)',pass:'ผ่าน',fail:'ไม่ผ่าน',tabAssess:'ประเมิน',tabDaily:'รายงานรายวัน',hLang:'เลือกภาษา',hLine:'เลือกไลน์ที่จะประเมิน',hSub:'วันที่ประเมิน {d} · แตะรูปไลน์เพื่อเริ่มประเมิน',stNone:'ยังไม่ประเมิน',stDone:'ประเมินแล้ว',back:'‹ เลือกไลน์',sum:'สรุปคะแนน',reset:'ล้างคะแนน',save:'บันทึกผลการตรวจ',saving:'กำลังบันทึก…',passAll:'ผ่านทั้งหมวด',ans:'ตอบแล้ว {a}/{n} ข้อ',pickLine:'— เลือกไลน์ —',auditorPh:'ชื่อผู้ประเมิน',noLines:'ไม่มีไลน์ (ตั้ง Active = TRUE ในชีต Lines)',switchQ:'มีแบบประเมินของ {a} ที่ยังไม่ได้บันทึก\nล้างแล้วเริ่มประเมิน {b} ใหม่หรือไม่?',
    guide:'<b>แนวทางการประเมิน:</b> เลือกเครื่องหมายในช่อง ☐ ระบบจะคิดคะแนนให้อัตโนมัติ · คะแนนเต็มข้อละ 2 คะแนน แบ่งตามสัดส่วนหัวข้อย่อยที่ผ่าน (เช่น มี 4 หัวข้อย่อย ผ่าน 3 ได้ 1.5) · หากหัวข้อย่อยใดมีเครื่องหมาย (X) ให้เขียนสาเหตุและถ่ายรูปยืนยัน'},
  en:{hBU:'Select BU',allBU:'All BU',backBU:'‹ BU',buSub:'Each BU has 2 model lines · Tap your BU to self-assess',noBuLines:'No lines yet',buDone:'Assessed {n}/{m} lines',showAllAuditLines:'Show all audited lines',showKpiLines:'Show KPI lines only',buOther:'Other',tabImp:'Improvement',hWho:'Select your name',backLines:'‹ Lines',whoSub:'Tap your photo / name to start assessing {l} · {d}',sent:'Submitted',notSent:'Not yet',otherCard:'Not on the list',switchAud:'There is an unsaved assessment by {a}.\nClear it and start as {b}?',pickName:'— Select your name —',otherName:'Other (type name)',needName:'Select the auditor name before saving',printBlank:'Print blank form (A4)',pass:'Pass',fail:'Fail',tabAssess:'Assess',tabDaily:'Daily report',hLang:'Select language',hLine:'Select a line to assess',hSub:'Assessment date {d} · Tap a line to start',stNone:'Not assessed',stDone:'Assessed',back:'‹ Lines',sum:'Score summary',reset:'Clear',save:'Save assessment',saving:'Saving…',passAll:'Pass all',ans:'Answered {a}/{n}',pickLine:'— Select line —',auditorPh:'Auditor name',noLines:'No lines (set Active = TRUE in the Lines sheet)',switchQ:'There is an unsaved assessment for {a}.\nClear it and start {b}?',
    guide:'<b>Assessment guide:</b> Tick ☐ for each criterion that is met — the score is calculated automatically · Each topic is worth 2 points, split by the share of criteria passed (e.g. 3 of 4 passed = 1.5) · For any criterion marked (X), write the reason and take a photo as evidence'},
  vi:{hBU:'Chọn BU',allBU:'Tất cả BU',backBU:'‹ Chọn BU',buSub:'Mỗi BU có 2 chuyền mẫu · Chạm vào BU của bạn để tự đánh giá',noBuLines:'Chưa có chuyền',buDone:'Đã đánh giá {n}/{m} chuyền',showAllAuditLines:'Hiển thị tất cả chuyền đã kiểm tra',showKpiLines:'Chỉ hiển thị chuyền KPI',buOther:'Khác',tabImp:'Cải tiến',hWho:'Chọn tên của bạn',backLines:'‹ Chọn chuyền',whoSub:'Chạm vào ảnh / tên của bạn để bắt đầu đánh giá {l} · {d}',sent:'Đã gửi',notSent:'Chưa gửi',otherCard:'Không có trong danh sách',switchAud:'Có bài đánh giá chưa lưu của {a}.\nXóa và bắt đầu với tên {b}?',pickName:'— Chọn tên của bạn —',otherName:'Khác (nhập tên)',needName:'Chọn tên người đánh giá trước khi lưu',printBlank:'In mẫu trống (A4)',pass:'Đạt',fail:'Không đạt',tabAssess:'Đánh giá',tabDaily:'Báo cáo ngày',hLang:'Chọn ngôn ngữ',hLine:'Chọn chuyền để đánh giá',hSub:'Ngày đánh giá {d} · Chạm vào chuyền để bắt đầu',stNone:'Chưa đánh giá',stDone:'Đã đánh giá',back:'‹ Chọn chuyền',sum:'Tổng hợp điểm',reset:'Xóa điểm',save:'Lưu kết quả',saving:'Đang lưu…',passAll:'Đạt cả mục',ans:'Đã trả lời {a}/{n}',pickLine:'— Chọn chuyền —',auditorPh:'Tên người đánh giá',noLines:'Không có chuyền (đặt Active = TRUE trong sheet Lines)',switchQ:'Có bài đánh giá chưa lưu của {a}.\nXóa và bắt đầu đánh giá {b}?',
    guide:'<b>Hướng dẫn đánh giá:</b> Đánh dấu ☐ cho tiêu chí đạt — hệ thống tự tính điểm · Mỗi mục tối đa 2 điểm, chia theo tỷ lệ tiêu chí đạt (ví dụ 4 tiêu chí đạt 3 = 1.5) · Tiêu chí nào bị đánh dấu (X) hãy ghi nguyên nhân và chụp ảnh xác nhận'},
  lo:{allBU:'ທຸກ BU',tabImp:'ການປັບປຸງ',hWho:'ເລືອກຊື່ຂອງທ່ານ',backLines:'‹ ເລືອກສາຍ',whoSub:'ແຕະຮູບ / ຊື່ຂອງທ່ານ ເພື່ອເລີ່ມປະເມີນ {l} · {d}',sent:'ສົ່ງແລ້ວ',notSent:'ຍັງບໍ່ສົ່ງ',otherCard:'ບໍ່ມີຊື່ໃນລາຍການ',switchAud:'ມີແບບປະເມີນຂອງ {a} ທີ່ຍັງບໍ່ໄດ້ບັນທຶກ\nລຶບແລ້ວເລີ່ມໃໝ່ໃນຊື່ {b} ບໍ່?',pickName:'— ເລືອກຊື່ຂອງທ່ານ —',otherName:'ອື່ນໆ (ພິມຊື່)',needName:'ເລືອກຊື່ຜູ້ປະເມີນກ່ອນບັນທຶກ',printBlank:'ພິມແບບຟອມເປົ່າ (A4)',pass:'ຜ່ານ',fail:'ບໍ່ຜ່ານ',tabAssess:'ປະເມີນ',tabDaily:'ລາຍງານປະຈຳວັນ',hLang:'ເລືອກພາສາ',hLine:'ເລືອກສາຍການຜະລິດທີ່ຈະປະເມີນ',hSub:'ວັນທີປະເມີນ {d} · ແຕະສາຍການຜະລິດ ເພື່ອເລີ່ມປະເມີນ',stNone:'ຍັງບໍ່ປະເມີນ',stDone:'ປະເມີນແລ້ວ',back:'‹ ເລືອກສາຍ',sum:'ສະຫຼຸບຄະແນນ',reset:'ລຶບຄະແນນ',save:'ບັນທຶກຜົນການປະເມີນ',saving:'ກຳລັງບັນທຶກ…',passAll:'ຜ່ານທັງໝວດ',ans:'ຕອບແລ້ວ {a}/{n} ຂໍ້',pickLine:'— ເລືອກສາຍການຜະລິດ —',auditorPh:'ຊື່ຜູ້ປະເມີນ',noLines:'ບໍ່ມີສາຍການຜະລິດ (ຕັ້ງ Active = TRUE ໃນຊີດ Lines)',switchQ:'ມີແບບປະເມີນຂອງ {a} ທີ່ຍັງບໍ່ໄດ້ບັນທຶກ\nລຶບແລ້ວເລີ່ມປະເມີນ {b} ໃໝ່ບໍ່?',
    hBU:'ເລືອກ BU',backBU:'‹ ເລືອກ BU',buSub:'ແຕ່ລະ BU ມີ Model line 2 ສາຍ · ແຕະ BU ຂອງທ່ານ ເພື່ອປະເມີນຕົນເອງ',noBuLines:'ຍັງບໍ່ມີສາຍການຜະລິດ',buDone:'ປະເມີນແລ້ວ {n}/{m} ສາຍ',showAllAuditLines:'ສະແດງສາຍທີ່ກວດສອບທັງໝົດ',showKpiLines:'ສະແດງສະເພາະສາຍ KPI',buOther:'ອື່ນໆ',
    guide:'<b>ວິທີປະເມີນ:</b> ໝາຍ ☐ ເກນທີ່ຜ່ານ — ລະບົບຄິດໄລ່ຄະແນນໃຫ້ອັດຕະໂນມັດ · ແຕ່ລະຫົວຂໍ້ສູງສຸດ 2 ຄະແນນ ແບ່ງຕາມສັດສ່ວນເກນທີ່ຜ່ານ (ເຊັ່ນ 4 ເກນ ຜ່ານ 3 = 1.5) · ເກນທີ່ໝາຍ (X) ໃຫ້ຂຽນສາເຫດ ແລະ ຖ່າຍຮູບຢືນຢັນ'}
};
UI.th.tabAssess = 'ประเมิน';
UI.th.buSub = 'แต่ละ BU มี Model line 2 ไลน์ · แตะ BU ของคุณเพื่อเข้าไปประเมินตนเอง';
UI.th.buDone = 'ประเมินแล้ว {n}/{m} ไลน์';
UI.th.hLine = 'เลือกไลน์ที่จะประเมิน';
UI.th.hSub = 'วันที่ประเมิน {d} · แตะรูปไลน์เพื่อเริ่มประเมิน';
UI.en.tabAssess = 'Assess';
UI.en.buSub = 'Each BU has 2 model lines · Tap your BU to self-assess';
UI.en.buDone = 'Assessed {n}/{m} lines';
UI.en.hLine = 'Select a line to assess';
UI.en.hSub = 'Assessment date {d} · Tap a line to start';
UI.vi.tabAssess = 'Đánh giá';
UI.vi.buSub = 'Mỗi BU có 2 chuyền mẫu · Chạm vào BU của bạn để tự đánh giá';
UI.vi.buDone = 'Đã đánh giá {n}/{m} chuyền';
UI.vi.hLine = 'Chọn chuyền để đánh giá';
UI.vi.hSub = 'Ngày đánh giá {d} · Chạm vào chuyền để bắt đầu';
UI.lo.tabAssess = 'ປະເມີນ';
UI.lo.buSub = 'ແຕ່ລະ BU ມີ Model line 2 ສາຍ · ແຕະ BU ຂອງທ່ານ ເພື່ອປະເມີນຕົນເອງ';
UI.lo.buDone = 'ປະເມີນແລ້ວ {n}/{m} ສາຍ';
UI.lo.hLine = 'ເລືອກສາຍການຜະລິດທີ່ຈະປະເມີນ';
UI.lo.hSub = 'ວັນທີປະເມີນ {d} · ແຕະສາຍການຜະລິດ ເພື່ອເລີ່ມປະເມີນ';
const TR = {
  en:{cat:{'6S':'6S','SW':'Standard Work','LM':'Line Management','VM':'Visual Management','MM':'Manpower Management','QM':'Quality Management','PR':'Performance Results','KN':'Knowledge'}, tp:{
    1:['Loading table / Loading point','6S Materials',['Loading table clean, only the current S/O–Style; cut parts/accessories just enough for the next hour','Loading point clearly labeled and parts match the Visual']],
    2:['Machine / QC table','6S Workstation',['Machine tables and QC tables are clean','No unnecessary items, thread or documents from other styles','Machines ready to use, no dust/rust, and no unplanned machines in the line']],
    3:['End of line / Packing','6S End-of-line',['Styles separated with clear storage points','Garments in boxes on pallets, not on the floor','Work waiting for packing does not exceed the hourly output','No dust or waste']],
    4:['Floor / Storage points','6S Walkways',['Gangway free of obstructions','Floor clean, no thread, glue, tape or stickers','Power/air lines & hoses, WIP, water bottles and bins kept tidy']],
    5:['All areas / Machines','Cleaning / PM',['Hourly cleaning board used, naming the person responsible each hour','Machines cleaned 2 times/day','PM plan and log book up to date (check at least 3 operations)']],
    6:['Tool cabinet / Register','Metal tools / Samples',['Scissors, pliers and metal tools registered; needle issue/return box per standard','Sorted by type, labeled, easy to pick','Borrow–return/disposal complete, no unregistered items']],
    7:['Operators','Safety',['Needle guards fitted at every station','Scissors/unpickers tied to the machine, cord no longer than 45 cm','ID badge worn, gloves clean and undamaged','Chemicals stored according to standard']],
    8:['CTQ point / QA','CTQ / FMEA',['CTQ points match FMEA–BL2–NiSE before production start','Sample/Mock-up approved by QA before start, and the leader can explain where it came from']],
    9:['All stations / NiSE','Work standards',['SWS, OPL and Quality diagram approved by QC, up to date and complete','Training videos at every station, matching GSD V5']],
    10:['NiSE / Layout','BL2 / Standard TT',['BL2 done 25 days in advance','Headcount, machines and flow match the standard TT','LBR/TT use the approval criteria in the BL standard WI and LBR ≥ 95%']],
    11:['NiSE / Shop floor','BL3 / Manpower',['BL3 done 16 days in advance','Actual people, names, operations, machines and layout match BL2/BL3 and LBR ≥ 90%']],
    12:['Work-split stations','Line balancing',['Work follows BL3: no skipped operations, no off-plan work shifting','Multi-skill training records and actual assignment to run work per target']],
    13:['All stations / NiSE','Time study / AMV',['Time study data up to date (check 3 operations)','Every station is AMV, no HT','Daily actual TT matches the BL3 Forecast and the target']],
    14:['Re-balance BL 3','Line re-balancing',['Performance updated and line re-balanced ≥ 1 time/week','Shop-floor layout reviewed daily against Bullet 3']],
    15:['All stations / Scan','Loading / WIP',['Front-line WIP kept at no less than 1 hour, every hour','Hourly loading controlled to the Target Load','WIP measured at every station, even flow of 3–5 pcs','Hourly packing scan matches the QC Pass quantity']],
    16:['Leader / Plan','Delivery / OTD',['Leader can calculate delivery TT/Eff and correctly compare style status with the delivery plan']],
    17:['Line / QC table','Visual / Signs',['SS/TN/MC/Jumper/CE/QA wear standard-color shirts','Signs for the loading point, CTQ points and QC quality points']],
    18:['Line / Dashboard','Bottleneck',['Bottleneck sign clear, matches the TV Dashboard and updated hourly per Current WIP','CTQ sign clear, matches the Top 3 Defects on the Dashboard and updated hourly','Leader can point out the bottleneck station and explain the action plan']],
    19:['Line / Leader','Andon',['Andon used per system (sound/light/Mobile); calling for help and response explained correctly, referring to the ANDON report']],
    20:['Line / ≥5 stations','Target / Output',['Hourly target visual matches the TV Dashboard and TT (check ≥ 5 stations; operators state the target correctly)']],
    21:['TN / SS / Operators','CTQ / Main skill training',['CTQ and all-operation skill training plan/records (≥ 60% Eff) before QCO','First-piece results and 3-day follow-up after QCO recorded']],
    22:['CSA / SS / NiSE','Multi-skill',['CSA training plan and records for CTQ and bottleneck points','Multi-skill results tracked against the NiSE target of 35% Filled rate','Leader can explain the results']],
    23:['Inline / Center','Jumper',["Inline/center jumpers have skills matching the line's Product type A, B",'Work according to their skills, not stuck at any one operation']],
    24:['Operators','Self check',['Sewing operators check their work (ISQ) before passing it to the next operation']],
    25:['End-line QC','Endline QC',['Inspect per the GICA standard inspection procedure','Defects entered correctly on the tablet, QR tag/badge code matches the device, QC-reject data up to date','QC pass quantity entered continuously every hour']],
    26:['SS / TN / QA','Quality follow-up',['Inline QA every 2 hours per NiSE, focusing on the Top 3 defects from end-line QC and CTQ','Inline Audit records problems factually','Defects followed up until fixed and re-checked; problems do not flow into the next hour']],
    27:['QC / Repair waiting','Repair / Aging',['Leader handles repairs every hour, within 60 minutes, and the pending quantity stays within the approved limit']],
    28:['End of line','Pre-final QA',['Inspect per the approved Pre-final standard','Results recorded; failed work handled and clearly communicated']],
    29:['TV / BL3','Efficiency',['Actual on TV ≥ BL3 and better by ≥ 1% at the current time base']],
    30:['Shop-floor interview','SS/TN understanding',['Can explain BL1/2/3, TV and CTQ','Can state balanced operations, names and pcs/hr matching NiSE','Can point out gaps and who is responsible for fixing them']],
    31:['TN / PE / GSD','Style preparation BL1',['BL1/GSD plan 30 days in advance','QCO Style file (SWS/OPL/GSD VDO), Techpack and Customer comments complete and ready']]}},
  vi:{cat:{'6S':'6S','SW':'Tiêu chuẩn công việc','LM':'Quản lý chuyền','VM':'Quản lý trực quan','MM':'Quản lý nhân lực','QM':'Quản lý chất lượng','PR':'Kết quả hoạt động','KN':'Kiến thức'}, tp:{
    1:['Bàn cấp hàng / Điểm cấp hàng','6S Nguyên liệu',['Bàn cấp hàng sạch, chỉ có hàng S/O–Style hiện tại; bán thành phẩm/phụ liệu vừa đủ cho giờ tiếp theo','Điểm cấp hàng có biển báo rõ ràng và bán thành phẩm đúng theo Visual']],
    2:['Máy may / Bàn QC','6S Trạm làm việc',['Bàn máy và bàn QC sạch sẽ','Không có vật dụng thừa, chỉ hoặc tài liệu của mã hàng khác','Máy sẵn sàng sử dụng, không bụi/rỉ sét và không có máy ngoài kế hoạch trong chuyền']],
    3:['Cuối chuyền / Đóng thùng','6S Khu vực cuối chuyền',['Phân tách theo mã hàng và có vị trí lưu trữ rõ ràng','Hàng nằm trong thùng trên pallet, không để dưới sàn','Hàng chờ đóng thùng không vượt quá sản lượng mỗi giờ','Không có bụi và rác']],
    4:['Sàn / Điểm lưu trữ','6S Lối đi',['Lối đi (Gangway) không có vật cản','Sàn sạch, không có chỉ, keo, băng dính, nhãn dán','Dây điện/hơi/ống, WIP, chai nước, thùng rác được sắp xếp gọn gàng']],
    5:['Mọi khu vực / Máy','Vệ sinh / Bảo trì (PM)',['Sử dụng bảng vệ sinh theo giờ, ghi rõ người chịu trách nhiệm mỗi giờ','Vệ sinh máy 2 lần/ngày','Có kế hoạch và sổ ghi chép PM cập nhật (kiểm tra ngẫu nhiên ít nhất 3 công đoạn)']],
    6:['Tủ dụng cụ / Sổ đăng ký','Dụng cụ kim loại / Hàng mẫu',['Kéo, kìm, dụng cụ kim loại được đăng ký; hộp cấp phát–thu hồi kim đúng tiêu chuẩn','Phân loại, có nhãn, dễ lấy','Mượn–trả/thanh lý đầy đủ, không có vật dụng ngoài sổ đăng ký']],
    7:['Công nhân','An toàn',['Lắp tấm chắn kim đầy đủ tại mọi trạm','Kéo/dụng cụ tháo chỉ được buộc vào máy, dây buộc dài không quá 45 cm','Đeo thẻ, găng tay sạch, không hư hỏng','Hóa chất được bảo quản đúng tiêu chuẩn']],
    8:['Điểm CTQ / QA','CTQ / FMEA',['Điểm CTQ khớp với FMEA–BL2–NiSE trước khi lên chuyền','Có mẫu/Mock-up được QA phê duyệt trước khi lên chuyền và tổ trưởng giải thích được nguồn gốc']],
    9:['Tất cả trạm / NiSE','Tiêu chuẩn công việc',['SWS, OPL, sơ đồ chất lượng được QC phê duyệt, cập nhật và đầy đủ','Video hướng dẫn đầy đủ tại mọi trạm, khớp với GSD V5']],
    10:['NiSE / Layout','BL2 / TT tiêu chuẩn',['Lập BL2 trước 25 ngày','Số người, máy móc và Flow đúng theo TT tiêu chuẩn','LBR/TT áp dụng tiêu chí phê duyệt theo BL standard WI và LBR ≥ 95%']],
    11:['NiSE / Hiện trường','BL3 / Nhân lực',['Lập BL3 trước 16 ngày','Người, tên, công đoạn, máy và layout thực tế khớp với BL2/BL3 và LBR ≥ 90%']],
    12:['Trạm chia việc','Cân bằng chuyền',['Làm theo BL3, không bỏ công đoạn, không chuyển việc ngoài kế hoạch','Có hồ sơ đào tạo đa kỹ năng và phân công chạy việc thực tế theo mục tiêu']],
    13:['Tất cả trạm / NiSE','Bấm giờ / AMV',['Dữ liệu bấm giờ được cập nhật (kiểm tra ngẫu nhiên 3 công đoạn)','Tất cả trạm là AMV, không có HT','TT thực tế hằng ngày khớp với BL3 Forecast và mục tiêu']],
    14:['Cân bằng lại BL 3','Điều chỉnh cân bằng chuyền',['Cập nhật Performance và cân bằng lại ≥ 1 lần/tuần','Rà soát layout hiện trường hằng ngày cho phù hợp với Bullet 3']],
    15:['Tất cả trạm / Scan','Cấp hàng / WIP',['Kiểm soát WIP đầu chuyền không dưới 1 giờ, mỗi giờ','Kiểm soát cấp hàng mỗi giờ theo Target Load','Đo WIP tại mọi trạm, dòng chảy đều 3–5 sản phẩm','Số lượng scan đóng thùng mỗi giờ khớp với số lượng QC Pass']],
    16:['Tổ trưởng / Kế hoạch','Giao hàng / OTD',['Tổ trưởng tính được TT/Eff giao hàng và so sánh đúng tình trạng mã hàng với kế hoạch giao hàng']],
    17:['Chuyền / Bàn QC','Trực quan / Biển báo',['SS/TN/MC/Jumper/CE/QA mặc áo đúng màu tiêu chuẩn','Có biển báo điểm cấp hàng, điểm CTQ và điểm chất lượng QC']],
    18:['Chuyền / Dashboard','Điểm nghẽn',['Biển báo điểm nghẽn rõ ràng, khớp với TV Dashboard và cập nhật mỗi giờ theo Current WIP','Biển báo điểm CTQ rõ ràng, khớp với Top 3 lỗi trên Dashboard và cập nhật mỗi giờ','Tổ trưởng chỉ ra được trạm nghẽn và giải thích kế hoạch xử lý']],
    19:['Chuyền / Tổ trưởng','Andon',['Sử dụng Andon theo hệ thống (âm thanh/đèn/Mobile), giải thích đúng cách gọi hỗ trợ và phản hồi, tham chiếu ANDON report']],
    20:['Chuyền / ≥5 trạm','Mục tiêu / Sản lượng',['Bảng mục tiêu theo giờ khớp với TV Dashboard và TT (kiểm tra ≥ 5 trạm, công nhân trả lời đúng mục tiêu)']],
    21:['TN / SS / Công nhân','Đào tạo CTQ / Kỹ năng chính',['Có kế hoạch/hồ sơ đào tạo CTQ và kỹ năng mọi công đoạn (≥ 60% Eff) trước QCO','Có ghi nhận kết quả sản phẩm đầu tiên và theo dõi 3 ngày sau QCO']],
    22:['CSA / SS / NiSE','Đa kỹ năng',['Có kế hoạch và hồ sơ đào tạo CSA cho điểm CTQ và điểm nghẽn','Theo dõi kết quả đa kỹ năng so với mục tiêu NiSE 35% Filled rate','Tổ trưởng giải thích được kết quả']],
    23:['Inline / Center','Jumper',['Jumper inline/center có kỹ năng phù hợp với Product type A, B của chuyền','Làm việc theo kỹ năng hiện có, không cố định tại một công đoạn']],
    24:['Công nhân','Tự kiểm',['Công nhân may tự kiểm tra (ISQ) trước khi chuyển sang công đoạn tiếp theo']],
    25:['QC cuối chuyền','Endline QC',['Kiểm tra theo quy trình GICA standard inspection','Nhập lỗi chính xác trên máy tính bảng, mã QR tag/thẻ khớp thiết bị, dữ liệu QC-reject được cập nhật','Nhập số lượng QC pass liên tục mỗi giờ']],
    26:['SS / TN / QA','Theo dõi chất lượng',['Inline QA kiểm tra mỗi 2 giờ theo NiSE, tập trung Top 3 lỗi từ QC cuối chuyền và CTQ','Inline Audit ghi nhận vấn đề đúng thực tế','Theo dõi hàng lỗi đến khi sửa xong và kiểm tra lại, vấn đề không chuyển sang giờ tiếp theo']],
    27:['QC / Hàng chờ sửa','Sửa hàng / Aging',['Tổ trưởng xử lý hàng sửa mỗi giờ, không quá 60 phút và số lượng tồn trong giới hạn cho phép']],
    28:['Cuối chuyền','Pre-final QA',['Kiểm tra theo tiêu chuẩn Pre-final đã phê duyệt','Có kết quả kiểm tra, xử lý hàng không đạt và truyền đạt rõ ràng']],
    29:['TV / BL3','Hiệu suất',['Kết quả thực tế trên TV ≥ BL3 và tốt hơn ≥ 1% theo mốc thời gian hiện tại']],
    30:['Phỏng vấn hiện trường','Hiểu biết của SS/TN',['Giải thích được BL1/2/3, TV và CTQ','Nêu được công đoạn cân bằng, tên người và sản phẩm/giờ khớp với NiSE','Chỉ ra được Gap và người chịu trách nhiệm khắc phục']],
    31:['TN / PE / GSD','Chuẩn bị mã hàng BL1',['Kế hoạch BL1/GSD trước 30 ngày','QCO Style file (SWS/OPL/GSD VDO), Techpack, Customer comments đầy đủ và sẵn sàng']]}},
  lo:{cat:{'6S':'6S','SW':'ມາດຕະຖານການເຮັດວຽກ','LM':'ການຄຸ້ມຄອງສາຍການຜະລິດ','VM':'ການຄຸ້ມຄອງດ້ວຍສາຍຕາ','MM':'ການຄຸ້ມຄອງກຳລັງຄົນ','QM':'ການຄຸ້ມຄອງຄຸນນະພາບ','PR':'ຜົນການດຳເນີນງານ','KN':'ຄວາມຮູ້'}, tp:{
    1:['ໂຕະປ້ອນວຽກ / ຈຸດປ້ອນວຽກ','6S ວັດຖຸດິບ',['ໂຕະປ້ອນວຽກສະອາດ ມີແຕ່ວຽກ S/O–Style ປັດຈຸບັນ; ເຄິ່ງສຳເລັດຮູບ/ອຸປະກອນເສີມ ພຽງພໍສຳລັບຊົ່ວໂມງຕໍ່ໄປ','ຈຸດປ້ອນວຽກມີປ້າຍຊັດເຈນ ແລະ ເຄິ່ງສຳເລັດຮູບຖືກຕ້ອງຕາມ Visual']],
    2:['ຈັກຫຍິບ / ໂຕະ QC','6S ຈຸດເຮັດວຽກ',['ໂຕະຈັກ ແລະ ໂຕະ QC ສະອາດ','ບໍ່ມີສິ່ງຂອງເກີນ, ດ້າຍ ຫຼື ເອກະສານຂອງແບບອື່ນ','ຈັກພ້ອມໃຊ້ງານ ບໍ່ມີຝຸ່ນ/ຂີ້ໝ້ຽງ ແລະ ບໍ່ມີຈັກນອກແຜນໃນສາຍ']],
    3:['ທ້າຍສາຍ / ບັນຈຸກ່ອງ','6S ພື້ນທີ່ທ້າຍສາຍ',['ແຍກຕາມແບບ ແລະ ມີບ່ອນເກັບຊັດເຈນ','ວຽກຢູ່ໃນກ່ອງເທິງພາເລັດ ບໍ່ວາງກັບພື້ນ','ວຽກລໍຖ້າບັນຈຸບໍ່ເກີນຍອດຜະລິດຕໍ່ຊົ່ວໂມງ','ບໍ່ມີຝຸ່ນ ແລະ ຂີ້ເຫຍື້ອ']],
    4:['ພື້ນ / ຈຸດເກັບ','6S ທາງຍ່າງ',['ທາງຍ່າງ (Gangway) ບໍ່ມີສິ່ງກີດຂວາງ','ພື້ນສະອາດ ບໍ່ມີດ້າຍ, ກາວ, ເທບ, ສະຕິກເກີ','ສາຍໄຟ/ລົມ/ທໍ່, WIP, ຂວດນ້ຳ, ຖັງຂີ້ເຫຍື້ອ ຈັດວາງເປັນລະບຽບ']],
    5:['ທຸກພື້ນທີ່ / ຈັກ','ທຳຄວາມສະອາດ / ບຳລຸງຮັກສາ (PM)',['ໃຊ້ຕາຕະລາງທຳຄວາມສະອາດລາຍຊົ່ວໂມງ ລະບຸຜູ້ຮັບຜິດຊອບແຕ່ລະຊົ່ວໂມງ','ທຳຄວາມສະອາດຈັກ 2 ຄັ້ງ/ວັນ','ມີແຜນ ແລະ ບັນທຶກ PM ທີ່ອັບເດດ (ສຸ່ມກວດຢ່າງໜ້ອຍ 3 ຂັ້ນຕອນ)']],
    6:['ຕູ້ເຄື່ອງມື / ທະບຽນ','ເຄື່ອງມືໂລຫະ / ຕົວຢ່າງ',['ມີດຕັດ, ຄີມ, ເຄື່ອງມືໂລຫະ ຂຶ້ນທະບຽນ; ກ່ອງເບີກ–ຄືນເຂັມຕາມມາດຕະຖານ','ຈັດປະເພດ ມີປ້າຍ ຫຍິບໃຊ້ງ່າຍ','ຢືມ–ຄືນ/ຖິ້ມ ຄົບຖ້ວນ ບໍ່ມີສິ່ງຂອງນອກທະບຽນ']],
    7:['ພະນັກງານ','ຄວາມປອດໄພ',['ຕິດຕັ້ງແຜ່ນກັນເຂັມຄົບທຸກຈຸດ','ມີດຕັດ/ເຄື່ອງມືແກະດ້າຍ ມັດຕິດກັບຈັກ ສາຍມັດຍາວບໍ່ເກີນ 45 ຊມ','ໃສ່ບັດ, ຖົງມືສະອາດ ບໍ່ເສຍຫາຍ','ສານເຄມີເກັບຮັກສາຖືກຕາມມາດຕະຖານ']],
    8:['ຈຸດ CTQ / QA','CTQ / FMEA',['ຈຸດ CTQ ກົງກັບ FMEA–BL2–NiSE ກ່ອນຂຶ້ນສາຍ','ມີຕົວຢ່າງ/Mock-up ທີ່ QA ອະນຸມັດກ່ອນຂຶ້ນສາຍ ແລະ ຫົວໜ້າສາຍອະທິບາຍທີ່ມາໄດ້']],
    9:['ທຸກຈຸດ / NiSE','ມາດຕະຖານການເຮັດວຽກ',['SWS, OPL, ແຜນຜັງຄຸນນະພາບ ທີ່ QC ອະນຸມັດ ອັບເດດ ແລະ ຄົບຖ້ວນ','ວິດີໂອແນະນຳຄົບທຸກຈຸດ ກົງກັບ GSD V5']],
    10:['NiSE / Layout','BL2 / TT ມາດຕະຖານ',['ເຮັດ BL2 ລ່ວງໜ້າ 25 ວັນ','ຈຳນວນຄົນ, ຈັກ ແລະ Flow ຖືກຕາມ TT ມາດຕະຖານ','LBR/TT ໃຊ້ເກນອະນຸມັດຕາມ BL standard WI ແລະ LBR ≥ 95%']],
    11:['NiSE / ໜ້າງານ','BL3 / ກຳລັງຄົນ',['ເຮັດ BL3 ລ່ວງໜ້າ 16 ວັນ','ຄົນ, ຊື່, ຂັ້ນຕອນ, ຈັກ ແລະ layout ຕົວຈິງ ກົງກັບ BL2/BL3 ແລະ LBR ≥ 90%']],
    12:['ຈຸດແບ່ງວຽກ','ການດຸ່ນດ່ຽງສາຍ',['ເຮັດຕາມ BL3 ບໍ່ຂ້າມຂັ້ນຕອນ ບໍ່ຍ້າຍວຽກນອກແຜນ','ມີບັນທຶກການຝຶກຫຼາຍທັກສະ ແລະ ມອບໝາຍວຽກຕົວຈິງຕາມເປົ້າໝາຍ']],
    13:['ທຸກຈຸດ / NiSE','ຈັບເວລາ / AMV',['ຂໍ້ມູນຈັບເວລາອັບເດດ (ສຸ່ມກວດ 3 ຂັ້ນຕອນ)','ທຸກຈຸດເປັນ AMV ບໍ່ມີ HT','TT ຕົວຈິງປະຈຳວັນ ກົງກັບ BL3 Forecast ແລະ ເປົ້າໝາຍ']],
    14:['ດຸ່ນດ່ຽງໃໝ່ BL 3','ປັບການດຸ່ນດ່ຽງສາຍ',['ອັບເດດ Performance ແລະ ດຸ່ນດ່ຽງໃໝ່ ≥ 1 ຄັ້ງ/ອາທິດ','ທົບທວນ layout ໜ້າງານທຸກວັນ ໃຫ້ສອດຄ່ອງກັບ Bullet 3']],
    15:['ທຸກຈຸດ / Scan','ປ້ອນວຽກ / WIP',['ຄວບຄຸມ WIP ຕົ້ນສາຍບໍ່ຕ່ຳກວ່າ 1 ຊົ່ວໂມງ ທຸກຊົ່ວໂມງ','ຄວບຄຸມການປ້ອນວຽກທຸກຊົ່ວໂມງຕາມ Target Load','ວັດ WIP ທຸກຈຸດ ການໄຫຼສະໝ່ຳສະເໝີ 3–5 ຊິ້ນ','ຈຳນວນ scan ບັນຈຸກ່ອງຕໍ່ຊົ່ວໂມງ ກົງກັບຈຳນວນ QC Pass']],
    16:['ຫົວໜ້າສາຍ / ແຜນ','ການສົ່ງມອບ / OTD',['ຫົວໜ້າສາຍຄິດໄລ່ TT/Eff ການສົ່ງມອບໄດ້ ແລະ ປຽບທຽບສະຖານະແບບກັບແຜນສົ່ງມອບໄດ້ຖືກຕ້ອງ']],
    17:['ສາຍ / ໂຕະ QC','ສາຍຕາ / ປ້າຍ',['SS/TN/MC/Jumper/CE/QA ໃສ່ເສື້ອສີຕາມມາດຕະຖານ','ມີປ້າຍຈຸດປ້ອນວຽກ, ຈຸດ CTQ ແລະ ຈຸດຄຸນນະພາບ QC']],
    18:['ສາຍ / Dashboard','ຈຸດຄໍຂວດ',['ປ້າຍຈຸດຄໍຂວດຊັດເຈນ ກົງກັບ TV Dashboard ແລະ ອັບເດດທຸກຊົ່ວໂມງຕາມ Current WIP','ປ້າຍຈຸດ CTQ ຊັດເຈນ ກົງກັບ Top 3 ຂໍ້ບົກພ່ອງໃນ Dashboard ແລະ ອັບເດດທຸກຊົ່ວໂມງ','ຫົວໜ້າສາຍຊີ້ຈຸດຄໍຂວດ ແລະ ອະທິບາຍແຜນແກ້ໄຂໄດ້']],
    19:['ສາຍ / ຫົວໜ້າສາຍ','Andon',['ໃຊ້ Andon ຕາມລະບົບ (ສຽງ/ໄຟ/Mobile) ອະທິບາຍວິທີເອີ້ນຂໍຄວາມຊ່ວຍເຫຼືອ ແລະ ຕອບສະໜອງໄດ້ຖືກຕ້ອງ ອ້າງອີງ ANDON report']],
    20:['ສາຍ / ≥5 ຈຸດ','ເປົ້າໝາຍ / ຜົນຜະລິດ',['ກະດານເປົ້າໝາຍລາຍຊົ່ວໂມງ ກົງກັບ TV Dashboard ແລະ TT (ກວດ ≥ 5 ຈຸດ ພະນັກງານຕອບເປົ້າໝາຍໄດ້ຖືກ)']],
    21:['TN / SS / ພະນັກງານ','ຝຶກ CTQ / ທັກສະຫຼັກ',['ມີແຜນ/ບັນທຶກການຝຶກ CTQ ແລະ ທັກສະທຸກຂັ້ນຕອນ (≥ 60% Eff) ກ່ອນ QCO','ມີບັນທຶກຜົນຊິ້ນທຳອິດ ແລະ ຕິດຕາມ 3 ວັນຫຼັງ QCO']],
    22:['CSA / SS / NiSE','ຫຼາຍທັກສະ',['ມີແຜນ ແລະ ບັນທຶກການຝຶກ CSA ສຳລັບຈຸດ CTQ ແລະ ຈຸດຄໍຂວດ','ຕິດຕາມຜົນຫຼາຍທັກສະທຽບກັບເປົ້າໝາຍ NiSE 35% Filled rate','ຫົວໜ້າສາຍອະທິບາຍຜົນໄດ້']],
    23:['Inline / Center','Jumper',['Jumper inline/center ມີທັກສະເໝາະກັບ Product type A, B ຂອງສາຍ','ເຮັດວຽກຕາມທັກສະທີ່ມີ ບໍ່ປະຈຳຢູ່ຂັ້ນຕອນດຽວ']],
    24:['ພະນັກງານ','ກວດກາຕົນເອງ',['ພະນັກງານຫຍິບກວດກາຕົນເອງ (ISQ) ກ່ອນສົ່ງຕໍ່ຂັ້ນຕອນຕໍ່ໄປ']],
    25:['QC ທ້າຍສາຍ','Endline QC',['ກວດຕາມຂັ້ນຕອນ GICA standard inspection','ບັນທຶກຂໍ້ບົກພ່ອງຖືກຕ້ອງໃນແທັບເລັດ QR tag/ບັດກົງກັບອຸປະກອນ ຂໍ້ມູນ QC-reject ອັບເດດ','ບັນທຶກຈຳນວນ QC pass ຕໍ່ເນື່ອງທຸກຊົ່ວໂມງ']],
    26:['SS / TN / QA','ຕິດຕາມຄຸນນະພາບ',['Inline QA ກວດທຸກ 2 ຊົ່ວໂມງຕາມ NiSE ເນັ້ນ Top 3 ຂໍ້ບົກພ່ອງຈາກ QC ທ້າຍສາຍ ແລະ CTQ','Inline Audit ບັນທຶກບັນຫາຕາມຄວາມເປັນຈິງ','ຕິດຕາມວຽກເສຍຈົນແກ້ແລ້ວ ແລະ ກວດຄືນ ບັນຫາບໍ່ຂ້າມໄປຊົ່ວໂມງຕໍ່ໄປ']],
    27:['QC / ວຽກລໍແກ້','ແກ້ວຽກ / Aging',['ຫົວໜ້າສາຍຈັດການວຽກແກ້ທຸກຊົ່ວໂມງ ບໍ່ເກີນ 60 ນາທີ ແລະ ຈຳນວນຄ້າງຢູ່ໃນຂອບເຂດທີ່ອະນຸຍາດ']],
    28:['ທ້າຍສາຍ','Pre-final QA',['ກວດຕາມມາດຕະຖານ Pre-final ທີ່ອະນຸມັດ','ມີຜົນການກວດ ການຈັດການວຽກບໍ່ຜ່ານ ແລະ ສື່ສານຊັດເຈນ']],
    29:['TV / BL3','ປະສິດທິພາບ',['ຜົນຕົວຈິງໃນ TV ≥ BL3 ແລະ ດີຂຶ້ນ ≥ 1% ຕາມຊ່ວງເວລາປັດຈຸບັນ']],
    30:['ສຳພາດໜ້າງານ','ຄວາມເຂົ້າໃຈຂອງ SS/TN',['ອະທິບາຍ BL1/2/3, TV ແລະ CTQ ໄດ້','ບອກຂັ້ນຕອນທີ່ດຸ່ນດ່ຽງ ຊື່ຄົນ ແລະ ຜົນຜະລິດ/ຊົ່ວໂມງ ກົງກັບ NiSE ໄດ້','ຊີ້ Gap ແລະ ຜູ້ຮັບຜິດຊອບແກ້ໄຂໄດ້']],
    31:['TN / PE / GSD','ກະກຽມແບບ BL1',['ແຜນ BL1/GSD ລ່ວງໜ້າ 30 ວັນ','QCO Style file (SWS/OPL/GSD VDO), Techpack, Customer comments ຄົບຖ້ວນ ແລະ ພ້ອມໃຊ້']]}}
};
