(function (root) {
  const catalogs = root.NISE_LOCALES || (root.NISE_LOCALES = {});
  catalogs.th = {
    common: {
      documentTitle: 'การประเมิน NiSE',
      loading: 'กำลังโหลด…',
      reportRefreshFailed: 'อัปเดตข้อมูลล่าสุดไม่ได้ กำลังแสดงข้อมูลที่บันทึกไว้',
      saving: 'กำลังบันทึก…',
      otherBU: 'อื่น ๆ',
      loadFailed: 'โหลดข้อมูลไม่ได้: {error}',
      noData: 'ไม่มีข้อมูล',
      noDataInPeriod: 'ไม่มีข้อมูลในช่วงนี้',
      globalError: 'เกิดข้อผิดพลาด ({version}): {message}\nแคปหน้าจอนี้ส่งให้ Admin',
      staticDataLoadFailed: 'โหลดข้อมูล Static ไม่ได้ ({version}): {error}',
      assessmentLoadFailed: 'โหลดไฟล์เกณฑ์การประเมินไม่ได้ ({version}): {error}',
      weekNumber: 'สัปดาห์ที่ {number}',
      weekTitle: 'สัปดาห์ที่ {number} ({from}–{to})',
      weekHint: 'สัปดาห์ที่ {number}: {from} – {to}',
      previousWeek: 'สัปดาห์ก่อนหน้า',
      nextWeek: 'สัปดาห์ถัดไป',
      chooseWeek: 'เลือกสัปดาห์',
      selectDate: 'เลือกวันที่',
      today: 'วันนี้',
      selectWeek: 'เลือกสัปดาห์',
      draftRestored: 'กู้คืนแบบประเมินที่ยังไม่ได้บันทึกของ {auditor} · {line}',
      weekdays: {
        sunday: 'วันอาทิตย์', monday: 'วันจันทร์', tuesday: 'วันอังคาร',
        wednesday: 'วันพุธ', thursday: 'วันพฤหัสบดี', friday: 'วันศุกร์', saturday: 'วันเสาร์'
      },
      weekdaysShort: {
        sunday: 'อา.', monday: 'จ.', tuesday: 'อ.', wednesday: 'พ.',
        thursday: 'พฤ.', friday: 'ศ.', saturday: 'ส.'
      },
      months: {
        january: 'มกราคม', february: 'กุมภาพันธ์', march: 'มีนาคม', april: 'เมษายน',
        may: 'พฤษภาคม', june: 'มิถุนายน', july: 'กรกฎาคม', august: 'สิงหาคม',
        september: 'กันยายน', october: 'ตุลาคม', november: 'พฤศจิกายน', december: 'ธันวาคม'
      },
      monthsShort: {
        january: 'ม.ค.', february: 'ก.พ.', march: 'มี.ค.', april: 'เม.ย.',
        may: 'พ.ค.', june: 'มิ.ย.', july: 'ก.ค.', august: 'ส.ค.',
        september: 'ก.ย.', october: 'ต.ค.', november: 'พ.ย.', december: 'ธ.ค.'
      },
      menu: 'เมนู',
      openToolsMenu: 'เปิดเมนูเครื่องมือ',
      closeToolsMenu: 'ปิดเมนูเครื่องมือ',
      language: 'ภาษา',
      changeLanguage: 'เปลี่ยนภาษา: {language}',
      selectLanguage: 'เลือกภาษา',
      switchToDarkTheme: 'เปลี่ยนเป็นธีมมืด',
      switchToLightTheme: 'เปลี่ยนเป็นธีมสว่าง',
      print: 'พิมพ์',
      printBlankForm: 'พิมพ์ฟอร์มเปล่า (A4)',
      admin: 'ผู้ดูแลระบบ',
      version: 'เวอร์ชัน'
    },
    nav: {
      assessment: 'การประเมิน',
      dailyReport: 'รายงานรายวัน',
      lineResult: 'ผลการประเมินไลน์',
      actionPlan: 'แผนดำเนินการ',
      openActionsCount: 'ค้างดำเนินการ ({count})',
      closedActionsCount: 'ปิดแล้ว ({count})',
      previousOpenActions: 'ดูรายการค้างจากวันก่อน',
      summary: 'สรุปผล',
      executive: 'ผู้บริหาร',
      adminMode: 'โหมดผู้ดูแลระบบ',
      lineModel: 'โมเดลไลน์',
      auditors: 'ผู้ตรวจประเมิน',
      assessmentConfig: 'เกณฑ์การประเมิน',
      administration: 'จัดการบัญชี Admin'
    },
    home: {
      selectBU: 'เลือก BU',
      selectLine: 'เลือกไลน์ที่จะประเมิน',
      selectAuditor: 'เลือกชื่อของคุณ',
      backToBU: '‹ เลือก BU',
      backToLines: '‹ เลือกไลน์',
      noActiveProductionLines: 'ยังไม่มี Production line ที่เปิด Active',
      noLinesInBU: 'BU นี้ยังไม่มี Line',
      noLinesYet: 'ยังไม่มีไลน์',
      noRegisteredAuditors: 'BU นี้ยังไม่มี Auditor ที่ลงทะเบียน',
      buAssessments: 'ประเมินแล้ว {n}/{m} ไลน์',
      showAllAuditLines: 'แสดงทุกไลน์ที่ออดิท',
      showKpiLines: 'แสดงเฉพาะไลน์ KPI',
      webResult: 'ผลจาก WEB {bu}',
      lineNotAssessed: 'ยังไม่ประเมิน',
      excludedFromKpi: 'ไม่ใช่ไลน์โมเดล',
      assessmentCount: '{count} รายการ · {percentage}%',
      dayAuditSummary: '{weekday} {date}: {count} {unit}{today}',
      lineUnit: 'ไลน์',
      submitted: 'ส่งแล้ว',
      notSubmitted: 'ยังไม่ส่ง',
      whoHint: 'แตะที่รูป/ชื่อของคุณเพื่อเริ่มประเมิน {line} · {date}',
      lineNotActive: 'ไลน์นี้ไม่ได้เปิด Active',
      lineNotFound: 'ไม่พบไลน์นี้ในข้อมูล Line',
      qrCode: '▦ QR code สำหรับสแกนเข้าประเมิน',
      assessmentCountSingular: '{count} รายการ · {percentage}%',
      lineUnitSingular: 'ไลน์'
    },
    reports: {
      common: {
        allBU: 'ทุก BU',
        verificationBU: 'ทวนสอบ · เห็นเฉพาะ Admin · ไม่นับรวมในทุก BU',
        allLines: 'ทุกไลน์',
        chooseLines: 'เลือกไลน์',
        selectLine: 'เลือกไลน์',
        previousDay: 'วันก่อนหน้า',
        nextDay: 'วันถัดไป',
        export: 'ส่งออก',
        previous: 'ก่อนหน้า',
        next: 'ถัดไป',
        pageOf: 'หน้า {current} / {total}',
        showingRange: 'แสดง {from}–{to} จาก {total} ไลน์',
        showingRangeShort: '{from}-{to} จาก {total}',
        close: 'ปิด',
        cancel: 'ยกเลิก',
        download: 'ดาวน์โหลด'
      },
      action: {
        title: 'แผนดำเนินการ',
        showPhotos: 'แสดงรูปภาพ',
        allItems: 'ทั้งหมด',
        onlyWithPhotos: 'เฉพาะรายการที่มีรูป',
        allLinesInBU: 'ทุกไลน์ (BU {bu})',
        lineScore: 'คะแนน {score}%',
        auditorCount: '{count} ผู้ตรวจประเมิน',
        styleLabel: 'Style',
        salesOrderLabel: 'SO',
        actionsDone: 'ดำเนินการแล้ว {done}/{total}',
        noMatch: 'ไม่มีประเด็นที่ตรงกับตัวกรองนี้',
        noOpenActions: 'ไม่มีประเด็นที่ยังเปิดอยู่',
        viewFindingPhotos: 'ดูรูป Finding ทั้งหมด {count} รูป',
        noPhoto: 'ยังไม่มีรูป',
        photoAfterFixAlt: 'รูปหลังแก้ {number}',
        takePhoto: 'ถ่ายรูป',
        choosePhoto: 'คลังภาพ',
        deletePhoto: 'ลบรูป',
        viewDetails: 'ดูรายละเอียด {topic}',
        finding: 'Finding',
        afterFix: 'หลังแก้',
        actionPlaceholder: 'แนวทางแก้ไข / Action',
        showMore: 'แสดงข้อความต่อ',
        updatedBy: 'อัปเดต {date} · {by}',
        updated: 'อัปเดต {date}',
        ownerPlaceholder: 'ผู้รับผิดชอบ',
        dueDate: 'กำหนดเสร็จ · วัน/เดือน/ปี · Audit + 3 วัน',
        closedDate: 'วันที่ปิดประเด็น · ยังไม่มีข้อมูลยืนยัน',
        statusOpen: 'เปิด',
        statusProgress: 'กำลังดำเนินการ',
        statusClose: 'ปิด',
        close: 'ปิด',
        openOriginal: 'เปิดรูปต้นฉบับ',
        savePending: 'กำลังบันทึก…',
        saveSucceeded: '✓ บันทึกแล้ว {date}',
        saveFailed: 'บันทึกไม่สำเร็จ: {error}',
        lineNoAudit: '{line}: ยังไม่มีผลตรวจวันที่ {date}',
        historyTitle: 'รายการประเด็นปัญหาที่ยังไม่ปิด',
        historyAsOf: 'ณ วันที่ {date}',
        historyOpenCount: 'จำนวนประเด็นค้าง',
        historyRow: 'เปิด Action Plan ของ {line} วันที่ {date}',
        pdf: 'ส่งออก PDF',
        printTitle: 'NiSE แผนดำเนินการ {line} {date}'
      },
      period: {
        title: 'สรุปรายสัปดาห์ / รายเดือน',
        week: 'สัปดาห์',
        month: 'เดือน',
        reportPeriod: 'ช่วงเวลารายงาน',
        date: 'วันที่',
        selfAssessment: 'Self Assessment',
        weeklySummary: 'สรุปรายสัปดาห์',
        monthlySummary: 'สรุปรายเดือน',
        allBU: 'ทุก BU',
        scopeSubtitle: '{buPrefix}{lineCount} · {assessmentCount} · Self Assessment',
        lineCount: '{count} ไลน์',
        assessmentCount: '{count} ครั้ง',
        avgAuditScore: 'คะแนน Audit เฉลี่ย',
        submitted: 'ส่งผลแล้ว',
        effVsH1: 'Eff เทียบ H1',
        multiskill: 'Multi-skill',
        categoryAverage: 'คะแนนเฉลี่ยรายหมวด',
        gradesTitle: 'สัดส่วนผลประเมินรายไลน์ · ทั้งหมด {count} ไลน์',
        gradesAria: 'ผลประเมินจากทั้งหมด {total} ไลน์: ผ่าน {pass}, ไม่ผ่าน {fail}, ยังไม่ประเมิน {unassessed}',
        gradeCountTitle: '{status}: {count} ไลน์ ({percent}%)',
        pass: 'ผ่าน',
        fail: 'ไม่ผ่าน',
        unassessed: 'ยังไม่ประเมิน',
        trend: 'แนวโน้ม',
        trendMonthly: 'รายเดือน ({count} เดือน)',
        trendWeekly: 'รายสัปดาห์ ({count} สัปดาห์)',
        trendAllLines: '· ไลน์รวม',
        trendAria: 'แนวโน้มคะแนน NiSE, Eff และ Multi-skill',
        dailyTrendAria: 'แนวโน้มคะแนน Audit รายวัน',
        target: 'เป้า {target}%',
        targetLabel: 'เป้า',
        noData: 'ยังไม่มีข้อมูล',
        noLines: 'ไม่มีไลน์',
        downloadPng: 'ดาวน์โหลดรูป (PNG)',
        pdfSingle: 'PDF 16:9',
        pdfSlides: 'PDF ชุดนำเสนอ (4 หน้า)',
        allLines: 'ทุกไลน์',
        chooseLines: 'เลือกไลน์',
        chooseLinesCount: 'เลือก {count} ไลน์',
        chooseBU: 'เลือก BU',
        allBUs: 'ทุก BU',
        line: 'ไลน์',
        average: 'คะแนนเฉลี่ย',
        averageShort: 'เฉลี่ย',
        latest: 'ล่าสุด',
        latestShort: 'ล่าสุด',
        noDifference: 'ไม่มีความต่าง',
        multiSkill: 'Multi-skill',
        multiSkillShort: 'MS',
        effVsH1Short: 'Eff/H1',
        noH1: 'ไม่มี H1',
        latestAudit: 'ผลออดิทล่าสุด · {date}',
        noLatestAudit: 'ยังไม่มีผลออดิท',
        showingRange: 'แสดง {from}–{to} จาก {total} ไลน์',
        showingRangeShort: '{from}-{to} จาก {total}',
        previous: 'ก่อนหน้า',
        next: 'ถัดไป',
        pageOf: 'หน้า {current} / {total}',
        changeRankPage: 'เปลี่ยนหน้าอันดับไลน์',
        heatAverage: 'เฉลี่ย',
        vsPrevious: 'เทียบก่อน',
        heatPageAria: 'เปลี่ยนหน้าตารางผลรายไลน์',
        performanceTrend: 'Performance Trend',
        paretoTitle: 'Pareto Analysis',
        paretoAria: 'กราฟ Pareto แนวตั้งของเกณฑ์ที่ไม่ผ่าน',
        paretoHelpTitle: 'วิธีคำนวณ Pareto Analysis',
        paretoHelpSub: 'จำนวนครั้งที่ไม่ผ่านและเปอร์เซ็นต์สะสม',
        paretoHelpIntro: 'ใช้ผลประเมินในช่วงเวลาที่เลือก โดยจำกัดตาม BU และไลน์ที่อยู่ในรายงาน',
        paretoHelpStep1: 'เลือกผลล่าสุดต่อผู้ประเมิน ไลน์ และวัน แล้วรวมคะแนนตามประเภทการประเมิน ไลน์ และวัน หากคะแนนผู้ประเมินเสมอกัน จะถือว่าผ่าน',
        paretoHelpStep2: 'นับเป็นไม่ผ่านหนึ่งครั้งเมื่อคะแนนของเกณฑ์ในรายการประเภทการประเมิน × ไลน์ × วันเป็น 0; ไม่นับรายการที่ไม่มีคะแนน',
        paretoHelpStep3: 'เรียงเกณฑ์ตามจำนวนครั้งที่ไม่ผ่านจากมากไปน้อย แล้วแสดง 10 อันดับแรก',
        paretoHelpStep4: 'เปอร์เซ็นต์สะสมคำนวณจาก 10 อันดับแรกที่แสดงเท่านั้น',
        paretoHelpFormulaTitle: 'จำนวนครั้งที่ไม่ผ่าน',
        paretoHelpFailureFormula: 'จำนวนรายการประเภทการประเมิน × ไลน์ × วันที่ได้คะแนน 0',
        paretoHelpCumulativeTitle: 'เปอร์เซ็นต์สะสม',
        paretoHelpCumulativeFormula: 'จำนวนไม่ผ่านสะสมใน Top 10 ÷ จำนวนไม่ผ่านทั้งหมดใน Top 10 × 100',
        paretoDetailSub: 'คะแนนรวมไม่ผ่าน {count} รายการ · ด้านล่างแสดงผลแยกตามผู้ประเมิน',
        paretoBuFailureLabel: 'ผู้ประเมินที่ไม่ผ่าน',
        paretoDate: 'วันที่',
        paretoResultHeader: 'ผลการประเมิน',
        paretoResultMixed: 'ผ่าน {pass} คน · ไม่ผ่าน {fail} คน',
        paretoResultPass: 'ผ่าน {count} คน',
        paretoResultFail: 'ไม่ผ่าน {count} คน',
        issueTitle: 'ข้อ {item} {topic}: {criterion} · ไม่ผ่าน {count} ครั้ง',
        failCount: 'จำนวนครั้งที่ไม่ผ่าน',
        cumulativeTop: '% สะสมจาก Top {count} ({total} ครั้ง)',
        noFailedCriteria: 'ไม่มีข้อที่เสียคะแนน',
        summaryEfficiency: 'ประสิทธิภาพ',
        summaryQuality: 'คุณภาพ',
        summaryPTP: 'การวางแผนการผลิต (PTP)',
        processHelpTitle: 'วิธีคำนวณ Process Score',
        metricHelpTitle: 'วิธีคำนวณคะแนน KPI',
        helpSource: 'ใช้ผลประเมินในช่วงเวลาที่เลือก โดยเลือกผลล่าสุดต่อ Auditor × Line × Date แล้วเฉลี่ยผู้ตรวจต่อไลน์และวัน จากนั้นเฉลี่ยคะแนนภายใน BU และเฉลี่ยเท่ากันระหว่าง {count} BU; BU ที่ไม่มีผลประเมินนับเป็น {missing}',
        processHelpFormula: 'Process % = คะแนน Process ÷ คะแนนเต็ม Process × 100 · ส่วนที่นำไปรวม = Process % × 50% (ไม่ใช่ค่าเฉลี่ยธรรมดาของ 8 แถว)',
        metricHelpFormula: 'Hit = min(Actual ÷ Target × 100, 100) · KPI contribution = Efficiency hit × 15% + Quality hit × 15% + PTP hit × 20%',
        bu: 'BU',
        processPct: 'Process %',
        contribution: 'ส่วนที่นำไปรวม',
        efficiencyHit: 'Efficiency hit',
        qualityHit: 'Quality hit',
        ptpHit: 'PTP hit',
        slide: {
          week: 'Weekly Summary Result',
          month: 'Monthly Summary Result',
          categoryTitle: 'ผลรายหมวด',
          wholeWeek: '(ทั้งสัปดาห์)',
          wholeMonth: '(ทั้งเดือน)',
          category: 'หมวด',
          score: 'คะแนน',
          vs: 'เทียบ {p}',
          fails: 'ไม่ผ่าน',
          status: 'สถานะ',
          pass: 'ผ่าน',
          watch: 'เฝ้าระวัง',
          fail: 'ไม่ผ่าน',
          fixFirst: '5 ประเด็นสำคัญที่ต้องดำเนินการแก้ไข',
          strengthTitle: '5 จุดแข็งที่ต้องรักษาสภาพการใช้งานอย่างต่อเนื่อง',
          topStrengthSummary: 'ผ่าน {pct}% · ผ่าน {pass} ครั้ง · {lines} ไลน์ · พบมากสุด: {most}',
          strengthPassRate: 'อัตราผ่าน',
          strengthPassedCount: 'เกณฑ์ที่ผ่าน',
          strengthLineCount: 'จำนวนไลน์',
          topStrengthCriteria: 'เกณฑ์ที่แข็งแรง',
          topStrengthLines: 'ไลน์ที่ผ่าน',
          strengthPassCount: 'ผ่าน {n} ครั้ง',
          howCalculated: 'วิธีคำนวณ',
          formula: 'สูตร',
          issuesHelpTitle: 'วิธีคำนวณ Top 5 Issues',
          issuesHelpSub: 'การจัดอันดับหัวข้อที่พบปัญหาซ้ำ',
          issuesHelpIntro: 'การ์ดนี้จัดอันดับหัวข้อจากจำนวนเกณฑ์ที่ไม่ผ่านในช่วงเวลาที่เลือก',
          issuesStep1: 'อ่านผลประเมินทุกรายการและตรวจคะแนนแต่ละเกณฑ์',
          issuesStep2: 'นับคะแนน 0 ของเกณฑ์ทั้งหมดภายใต้แต่ละหัวข้อ',
          issuesStep3: 'เรียงหัวข้อจากจำนวนที่ไม่ผ่านมากที่สุดไปน้อยที่สุด',
          issuesStep4: 'แสดง 5 หัวข้อแรก พร้อมไลน์ที่พบมากที่สุดและเกณฑ์ตัวอย่าง',
          issuesFormula: 'จำนวนที่ไม่ผ่าน = ผลรวมของคะแนนเกณฑ์ที่เท่ากับ 0',
          strengthsHelpTitle: 'วิธีคำนวณ Top 5 Strengths',
          strengthsHelpSub: 'การจัดอันดับหัวข้อที่ผ่านอย่างสม่ำเสมอ',
          strengthsHelpIntro: 'การ์ดนี้ระบุหัวข้อที่มีผลงานดีสม่ำเสมอในช่วงเวลาที่เลือก',
          strengthsStep1: 'อ่านผลประเมินทุกรายการและตรวจคะแนนแต่ละเกณฑ์',
          strengthsStep2: 'นับคะแนน 1 และจำนวนเกณฑ์ 0/1 ทั้งหมดของแต่ละหัวข้อ',
          strengthsStep3: 'คำนวณอัตราผ่าน = เกณฑ์ที่ผ่าน ÷ เกณฑ์ที่มีทั้งหมด × 100',
          strengthsStep4: 'เรียงตามอัตราผ่านจากมากไปน้อยและแสดง 5 หัวข้อแรก',
          strengthsFormula: 'อัตราผ่าน = เกณฑ์ที่ผ่าน ÷ (เกณฑ์ที่ผ่าน + เกณฑ์ที่ไม่ผ่าน) × 100',
          times: 'ไม่ผ่าน {n} ครั้ง',
          lines: '{n} ไลน์',
          most: 'พบมากสุด: {l}',
          note: 'หมายเหตุ: {t}',
          urgent: 'หมวดที่ต้องเร่ง',
          best: 'ดีที่สุด',
          meta: '{n} ไลน์ · ผลประเมิน {a} ครั้ง',
          noData: 'ยังไม่มีผลประเมินในช่วงนี้',
          none: 'ไม่มีข้อที่ไม่ผ่าน',
          foot: 'สถานะ: ผ่าน ≥ 90% · เฝ้าระวัง 75–89% · ไม่ผ่าน < 75% · ▲▼ เทียบช่วงก่อนหน้า',
          allBU: 'ทุก BU',
          averageNiSE: 'คะแนน NiSE เฉลี่ย',
          efficiencyVsH1: 'Eff vs H1',
          multiSkill: 'Multi-skill',
          people: 'คน',
          overview: 'ภาพรวม',
          scoreByLineCategory: 'คะแนนรายไลน์ × หมวด',
          lineLeader: 'ไลน์ / หัวหน้าไลน์',
          result: 'Result',
          topFailed: 'Top 10 เกณฑ์ที่ไม่ผ่าน',
          subCriterion: 'เกณฑ์ย่อย',
          linesFound: 'ไลน์ที่พบ',
          issueFailureCount: 'จำนวนที่ไม่ผ่าน',
          issueAffectedLines: 'ไลน์ที่ได้รับผล',
          issueCategory: 'หมวด',
          issueDetailSub: 'รายละเอียดหัวข้อ',
          issueNotes: 'หมายเหตุ'
        }
      },
      daily: {
        title: 'รายงานผลประจำวัน',
        summaryTab: 'สรุปรายวัน',
        summaryTabShort: 'รายวัน',
        ptpTab: 'สรุป PTP',
        ptpTabShort: 'PTP',
        tableTitle: 'รายละเอียดคะแนนการ Audit',
        issuesTitle: 'จุดที่ต้องแก้ไข (ใช้คุยในประชุม)',
        submittedLines: 'ไลน์ที่ส่งผลแล้ว',
        lineAverage: 'คะแนนการตรวจประเมิน',
        weeklyTrend: 'แนวโน้มรายสัปดาห์',
        chooseLinesToShow: 'เลือกไลน์ที่ต้องการแสดง',
        weeklyChartAria: 'กราฟผลไลน์รายสัปดาห์ แกน X วันที่ 7 วัน แกน Y คะแนนเปอร์เซ็นต์',
        weeklyPointTitle: '{line} · {date}: {score}%',
        targetLineLabel: 'เป้า {target}%',
        lineAverageAria: 'คะแนนเฉลี่ย {line} {score}%{details}',
        minimumScore: 'คะแนนต่ำสุด {score}% โดย {auditor}',
        maximumScore: 'คะแนนสูงสุด {score}% โดย {auditor}',
        lineStatusTitle: '{line} · {status} · {submitted}/{roster} auditor ส่งผลแล้ว',
        pass: 'ผ่าน',
        fail: 'ไม่ผ่าน',
        notAssessed: 'ยังไม่ได้ตรวจ',
        pendingActual: 'รอกรอก Actual',
        notSubmitted: 'ยังไม่ส่งผล',
        lineAuditor: 'ไลน์ / Auditor',
        process: 'กระบวนการ',
        efficiency: 'ประสิทธิภาพ',
        quality: 'คุณภาพ',
        ptp: 'PTP',
        total: 'รวม',
        result: 'ผล',
        categoryWeightTitle: '{category} · น้ำหนัก {weight}%',
        failedCriteriaTitle: '{category} · {score} / {max} · กดเพื่อดูข้อที่ไม่ผ่าน',
        auditorCount: '{count} auditors',
        failedTopicsCount: 'หัวข้อที่มีคนให้ไม่ผ่าน {count} หัวข้อ',
        failedByAuditors: '{failed}/{total} คนให้ไม่ผ่าน',
        moreTopics: 'ดูหัวข้ออื่นอีก {count} หัวข้อ',
        everyonePassed: 'ทุกคนให้ผ่านทุกเกณฑ์ 🎉',
        noResultsToday: 'ยังไม่มีผลการตรวจของวันนี้',
        actualLocked: '🔒 เลยเวลากรอก Actual ของวันนี้แล้ว (ช่องที่ว่างนับเป็น 0) · Admin ยังแก้ได้',
        actualOpen: 'ทุกคนกรอก Actual ได้ · กรอกครั้งเดียวใช้กับทุก auditor ของไลน์ (คนที่ส่งผลทีหลังจะได้ค่านี้อัตโนมัติ) · กรอก / แก้ได้ทุกเวลา',
        auditRecords: '{count} รายการตรวจ',
        notInspected: 'ยังไม่ตรวจ',
        resultKPI: 'ผล KPI',
        target: 'เป้าหมาย',
        actual: 'ผลจริง',
        hitRate: 'อัตราบรรลุ',
        processAverage: 'กระบวนการ (เฉลี่ย)',
        editLineActual: 'ใส่ / แก้ Actual ของไลน์',
        viewLineResult: 'ดูสไลด์ผลประเมินไลน์',
        findings: 'สิ่งที่พบ',
        allCategories: 'ทุกหมวด',
        viewAllCategories: 'ดูทุกหมวด',
        closeDetails: 'ปิด ×',
        scorePercent: 'ได้ {score}%',
        failedCriteria: 'ไม่ผ่าน {count} เกณฑ์',
        auditorPagerLabel: 'เปลี่ยนหน้ารายชื่อไลน์',
        chartPagerLabel: 'เปลี่ยนหน้าไลน์',
        tablePagerLabel: 'เปลี่ยนหน้าตารางคะแนน',
        issuesPagerLabel: 'เปลี่ยนหน้าจุดที่ต้องแก้ไข',
        passedAll: 'ผ่านครบ',
        passedCategory: 'ผ่านทุกเกณฑ์ในหมวดนี้',
        noFailedCriteria: 'ไม่มีข้อที่ไม่ผ่าน',
        exportTitle: 'รายงานผลประจำวัน'
      },
      line: {
        title: 'ผลประเมินไลน์',
        allLinesInBU: 'ทุกไลน์ (BU {bu})',
        noAudits: '{line}: ยังไม่มี auditor ส่งผลวันที่ {date}',
        improvementLoadFailed: 'โหลดข้อมูล Improvement ไม่ได้: {error} (ตรวจว่า Deploy Code.gs เวอร์ชันล่าสุดแล้ว)',
        improvementSaved: 'Improvement ✓ บันทึก {time}',
        noImprovementToday: 'วันนี้ยังไม่มี Improvement',
        export: 'ส่งออก PNG',
        generating: 'กำลังสร้างรูป…',
        noSlides: 'ยังไม่มีสไลด์ให้ส่งออก',
        stylesheetLoadFailed: 'โหลด stylesheet สำหรับส่งออกไม่สำเร็จ (สถานะ {status})',
        imageConversionFailed: 'แปลงสไลด์เป็นรูปไม่ได้',
        previewTitle: 'ตัวอย่างส่งออก PNG · {count} สไลด์',
        previewInstruction: 'ตรวจสอบสไลด์ก่อนยืนยันส่งออก',
        confirmExport: 'ยืนยันและส่งออก PNG',
        exportedTitle: 'ส่งออก PNG แล้ว · {count} สไลด์',
        downloadHelp: 'หากไฟล์ไม่ดาวน์โหลดอัตโนมัติ: คลิกขวาที่รูปแล้วเลือกบันทึกรูปภาพ (มือถือ: กดค้างที่รูป) · ขนาด 2560×1440 เหมาะกับสไลด์ PowerPoint',
        lineScore: 'คะแนนไลน์',
        lineScoreAverage: 'คะแนนไลน์เฉลี่ยจาก {count} auditor',
        beforeAfterImprovement: 'ก่อน → หลังปรับปรุง',
        processAudit: 'ตรวจประเมินกระบวนการ',
        efficiency: 'ประสิทธิภาพ',
        quality: 'คุณภาพ',
        ptp: 'PTP',
        pass: 'ผ่าน',
        fail: 'ไม่ผ่าน',
        target: 'เป้าหมาย ≥ {target}%',
        auditorRange: 'ช่วงคะแนนผู้ประเมิน',
        spread: 'ช่วงห่าง {score} คะแนน',
        submitted: 'ส่งผลแล้ว',
        auditors: 'ผู้ประเมิน',
        scoreByCategory: 'คะแนนแยกตามหมวด',
        averageDashedTarget: '(ค่าเฉลี่ย · เส้นประ = เป้าหมาย {target}%)',
        auditorResults: 'ผลรายผู้ประเมิน',
        beforeImprovement: '(ก่อนปรับปรุง)',
        process: 'กระบวนการ',
        total: 'รวม',
        result: 'ผล',
        notSubmitted: 'ยังไม่ส่งผล',
        topIssues: 'ประเด็นที่พบมาก',
        failedAuditors: '(จำนวนผู้ประเมินที่ให้ไม่ผ่าน)',
        allAuditorsPassed: 'ผู้ประเมินทุกคนผ่านทุกเกณฑ์',
        kpiActualUpdated: 'อัปเดต Actual ของ KPI แล้ว',
        shopfloorFacilitators: 'ผู้ประสานงานหน้างาน',
        totalFormula: 'รวม = Eff hit×15% + Quality hit×15% + PTP hit×20% + Process×50% · NiSE V2 · {time}',
        before: 'ก่อน',
        after: 'หลังปรับปรุง',
        criteriaFixed: 'แก้ไขเกณฑ์แล้ว',
        criteriaStillOpen: 'ยังค้าง',
        criteriaFixedInTopics: 'แก้ไขแล้ว {criteria} เกณฑ์ ใน {topics} หัวข้อ · ยังเหลือ {open} เกณฑ์',
        keyImprovements: 'การปรับปรุงสำคัญ',
        allCriteriaPassed: 'ผ่านครบทุกเกณฑ์',
        improvementSummary: 'สรุปผลการปรับปรุง',
        bestGain: 'พัฒนาขึ้นมากที่สุด',
        criteriaPassedAllAuditors: 'เกณฑ์ที่ผู้ประเมินทุกคนให้ผ่าน',
        improvementActualImproved: 'Actual KPI ดีขึ้นหลังการปรับปรุง',
        noChecklistChanges: 'ไม่มีการเปลี่ยนแปลงเกณฑ์ใน Checklist',
        categoryBeforeAfterHint: '(สีเทา = ก่อน · สี = หลัง · เส้นประ = {target}%)',
        so: 'SO',
        product: 'สินค้า',
        style: 'สไตล์',
        submittedCount: 'ส่งผลแล้ว {submitted}/{roster} ผู้ประเมิน',
        scorePoints: '{score} คะแนน'
      }
    },
    assessment: {
      ui: {
        "back": "‹ เลือกไลน์",
        "sum": "สรุปคะแนน",
        "reset": "ล้างคะแนน",
        "save": "บันทึกผลการตรวจ",
        "pass": "ผ่าน",
        "fail": "ไม่ผ่าน",
        "passAll": "ผ่านทั้งหมวด",
        "answered": "ตอบแล้ว {a}/{n} ข้อ",
        "pickLine": "— เลือกไลน์ —",
        "auditorPlaceholder": "ชื่อผู้ประเมิน",
        "guideTitle": "แนวทางการประเมิน:",
        "guideText": "เลือกเครื่องหมายในช่อง ☐ ระบบจะคิดคะแนนให้อัตโนมัติ · คะแนนเต็มข้อละ 2 คะแนน แบ่งตามสัดส่วนหัวข้อย่อยที่ผ่าน (เช่น มี 4 หัวข้อย่อย ผ่าน 3 ได้ 1.5) · หากหัวข้อย่อยใดมีเครื่องหมาย (X) ให้เขียนสาเหตุและถ่ายรูปยืนยัน",
        "department": "แผนก",
        "resultKPI": "ผล KPI",
        "target": "เป้าหมาย",
        "actual": "ผลจริง",
        "hitRate": "อัตราบรรลุ",
        "weighted": "ถ่วงน้ำหนัก",
        "total": "รวม",
        "result": "ผลลัพธ์",
        "line": "ไลน์",
        "evaluationDate": "วันที่ประเมิน",
        "auditor": "ผู้ประเมิน",
        "auditType": "ประเภทการประเมิน",
        "selfAssessment": "ประเมินตนเอง",
        "efficiency": "ประสิทธิภาพ -15%",
        "quality": "คุณภาพ -15%",
        "ptp": "PTP -20%",
        "processAudit": "ตรวจประเมินกระบวนการ -50%",
        "efficiencyH1": "ประสิทธิภาพ H1 (%)",
        "multiskillActual": "ทักษะงานหลายอย่าง (ผลจริง)",
        "headcount": "จำนวนพนักงาน",
        "checklistTitle": "แบบตรวจประเมินกระบวนการ NiSE",
        "findings": "สิ่งที่พบ",
        "score": "คะแนน",
        "fullMarks": "คะแนนเต็ม",
        "category": "หมวด",
        "note": "หมายเหตุ {code}",
        "photo": "รูปประกอบ {code}",
        "photoTitle": "รูปประกอบ {code} · {count}/{max}",
        "addPhoto": "เพิ่มรูป",
        "takePhoto": "ถ่ายรูป",
        "chooseFromLibrary": "เลือกจากคลังภาพ",
        "cancel": "ยกเลิก",
        "done": "เสร็จ",
        "deletePhoto": "ลบรูป",
        "photoAlt": "รูปที่ {number}",
        "deletePhotoConfirm": "ลบรูปที่ {number}?",
        "maxPhotosReached": "หนึ่งหัวข้อเพิ่มรูปได้สูงสุด {max} รูป",
        "imageOpenFailed": "เปิดรูปไม่ได้",
        "readOnlyMessage": "โหมดอ่านอย่างเดียว: ทดลองกรอกแบบประเมินในหน้านี้ได้ แต่ไม่สามารถบันทึกผลได้",
        "readOnlyTitle": "เว็บ Static แบบอ่านอย่างเดียวไม่สามารถบันทึกผลได้",
        "needAuditorFirst": "กรอกชื่อผู้ประเมินก่อน เพื่อให้ทีมเห็นว่าใครตรวจข้อไหน",
        "requiredFields": "กรอกไลน์ / วันที่ตรวจ / ผู้ประเมินให้ครบก่อนบันทึก",
        "unscoredWarning": "มี {count} ข้อที่ยังไม่ได้ติ๊ก ({codes}) จะได้ 0 คะแนน · ถ้าถูกต้องแล้วกด “บันทึก” อีกครั้ง",
        "unpassedNeedEvidence": "ข้อที่ไม่ผ่าน {count} ข้อ ({codes}) ต้องใส่เหตุผลหรือถ่ายรูปอย่างใดอย่างหนึ่งก่อนบันทึก",
        "clearTeamScoresConfirm": "ล้างคะแนนของทุกคนที่กำลังตรวจ {line} ร่วมกันหรือไม่?",
        "saveFailed": "บันทึกไม่สำเร็จ: {error}",
        "savedKPI": "บันทึก Actual แล้ว",
        "pickAuditor": "— เลือกชื่อของคุณ —",
        "otherAuditor": "อื่น ๆ (พิมพ์ชื่อ)",
        "todayAuto": "กำหนดวันที่ปัจจุบันอัตโนมัติ",
        "efficiencyTarget": "เป้าหมายประสิทธิภาพ",
        "efficiencyActual": "ผลจริงประสิทธิภาพ",
        "qualityTarget": "เป้าหมายคุณภาพ",
        "qualityActual": "ผลจริงคุณภาพ",
        "ptpTarget": "เป้าหมาย PTP",
        "ptpActual": "ผลจริง PTP",
        "efficiencyName": "ประสิทธิภาพ",
        "qualityName": "คุณภาพ",
        "ptpName": "PTP",
        "processName": "กระบวนการ",
        "resultTitle": "ผลการตรวจ",
        "resultSaved": "บันทึกผลแล้ว · {line}",
        "findingsCount": "ไม่ผ่าน {count} เกณฑ์",
        "kpiIncompleteWarning": "ยังไม่มี Actual ครบ · Total นี้คำนวณจากช่องที่กรอกแล้ว · กรอก Actual เพิ่มได้ที่รายงานรายวันในแท็บรายไลน์",
        "todayReport": "ดูรายงานวันนี้",
        "nextLine": "ตรวจไลน์ถัดไป",
        "teamMemberTitle": "{name} · ติ๊ก {count} ข้อ",
        "me": "(ฉัน)",
        "teamHint": "ตรวจร่วมกันได้: เปิดไลน์และวันที่เดียวกันบนมือถืออีกเครื่อง",
        "syncing": "กำลังซิงก์…",
        "synced": "✓ ซิงก์แล้ว",
        "syncFailed": "ส่งไม่สำเร็จ · กำลังลองใหม่",
        "syncOffline": "ออฟไลน์ · จะซิงก์เมื่อเชื่อมต่อได้",
        "savedByOtherTitle": "บันทึกผลแล้ว · {line}",
        "savedByOtherMessage": "{auditor} กดบันทึกผลการตรวจของทีมเมื่อ {time} น.",
        "lineSelection": "กลับหน้าเลือกไลน์",
        "calculationNote": "Total = Eff hit × 15% + Quality hit × 15% + PTP hit × 20% + Process × 50% · Hit = Actual ÷ Target (สูงสุด 100%) · ผ่าน ≥ 90% · ไม่ผ่าน < 90%"
      },
      "sections": {
        "6S": "6ส",
        "SW": "มาตรฐานการทำงาน",
        "LM": "การจัดการไลน์",
        "VM": "การจัดการที่มองเห็นได้",
        "MM": "การจัดการกำลังคน",
        "QM": "การจัดการคุณภาพ",
        "PR": "ผลการดำเนินงาน",
        "KN": "ความรู้"
      },
      "topics": {
        "1": {
          "title": "โต๊ะโหลด / จุดโหลด",
          "subtitle": "6S วัตถุดิบ"
        },
        "2": {
          "title": "จักร / โต๊ะ QC",
          "subtitle": "6S สถานี"
        },
        "3": {
          "title": "ท้ายไลน์ / ลงกล่อง",
          "subtitle": "6S งานท้ายไลน์"
        },
        "4": {
          "title": "พื้น / จุดเก็บ",
          "subtitle": "6S ทางเดิน"
        },
        "5": {
          "title": "ทุกพื้นที่ / จักร",
          "subtitle": "ทำสะอาด / PM"
        },
        "6": {
          "title": "ตู้เก็บอุปกรณ์ / ทะเบียน",
          "subtitle": "อุปกรณ์โลหะ / งานตัวอย่าง"
        },
        "7": {
          "title": "ผู้ปฏิบัติงาน",
          "subtitle": "Safety"
        },
        "8": {
          "title": "จุด CTQ / QA",
          "subtitle": "CTQ / FMEA"
        },
        "9": {
          "title": "ทุกสถานี / NiSE",
          "subtitle": "มาตรฐานงาน"
        },
        "10": {
          "title": "NiSE / Layout",
          "subtitle": "BL2 / TT มาตรฐาน"
        },
        "11": {
          "title": "NiSE / หน้างาน",
          "subtitle": "BL3 / กำลังคน"
        },
        "12": {
          "title": "สถานีที่แบ่งงาน",
          "subtitle": "การบาลานซ์งาน"
        },
        "13": {
          "title": "ทุกสถานี / NiSE",
          "subtitle": "จับเวลา / AMV"
        },
        "14": {
          "title": "Re-balance BL 3",
          "subtitle": "ปรับสมดุลไลน์"
        },
        "15": {
          "title": "ทุกสถานี / Scan",
          "subtitle": "โหลด / WIP"
        },
        "16": {
          "title": "หัวหน้า / แผน",
          "subtitle": "ส่งมอบ / OTD"
        },
        "17": {
          "title": "ไลน์ / โต๊ะ QC",
          "subtitle": "Visual / ป้าย"
        },
        "18": {
          "title": "ไลน์ / Dashboard",
          "subtitle": "คอขวด"
        },
        "19": {
          "title": "ไลน์ / หัวหน้า",
          "subtitle": "Andon"
        },
        "20": {
          "title": "ไลน์ / ≥5 สถานี",
          "subtitle": "เป้า / Output"
        },
        "21": {
          "title": "TN / SS / พนักงาน",
          "subtitle": "ฝึก CTQ / Main Skill"
        },
        "22": {
          "title": "CSA / SS / NiSE",
          "subtitle": "Multi-skill"
        },
        "23": {
          "title": "Inline / Center",
          "subtitle": "Jumper"
        },
        "24": {
          "title": "พนักงาน",
          "subtitle": "Self"
        },
        "25": {
          "title": "QC ท้ายไลน์",
          "subtitle": "Endline QC"
        },
        "26": {
          "title": "SS / TN / QA",
          "subtitle": "ติดตามคุณภาพ"
        },
        "27": {
          "title": "QC / งานรอซ่อม",
          "subtitle": "งานซ่อม / Aging"
        },
        "28": {
          "title": "ท้ายไลน์",
          "subtitle": "Pre-final QA"
        },
        "29": {
          "title": "TV / BL3",
          "subtitle": "ประสิทธิภาพ"
        },
        "30": {
          "title": "สัมภาษณ์หน้างาน",
          "subtitle": "ความเข้าใจ SS/TN"
        },
        "31": {
          "title": "TN / PE / GSD",
          "subtitle": "เตรียมสไตล์ BL1"
        }
      },
      "items": {
        "item_1_1": {
          "criterion": "โต๊ะโหลดสะอาด   มีเฉพาะงาน S/O–Style ปัจจุบัน ชิ้นงานตัด/อุปกรณ์พอดีโหลดชั่วโมงถัดไป"
        },
        "item_1_2": {
          "criterion": "จุดโหลดมีป้ายระบุชัดเจน   และชิ้นงานตรงตาม Visual"
        },
        "item_2_1": {
          "criterion": "โต๊ะจักรและโต๊ะ QC   สะอาด"
        },
        "item_2_2": {
          "criterion": "ไม่มีของเกินจำเป็น   ด้ายหรือเอกสารต่างสไตล์"
        },
        "item_2_3": {
          "criterion": "จักรพร้อมใช้   ไม่มีฝุ่น/สนิม และไม่มีจักรนอกแผนอยู่ในไลน์"
        },
        "item_3_1": {
          "criterion": "แยกสไตล์   และมีจุดเก็บชัดเจน"
        },
        "item_3_2": {
          "criterion": "งานอยู่ในกล่องบนพาเลท   ไม่วางพื้น"
        },
        "item_3_3": {
          "criterion": "งานรอลงกล่องไม่เกินยอดตัวต่อชั่วโมง"
        },
        "item_3_4": {
          "criterion": "ไม่มีฝุ่นและขยะ"
        },
        "item_4_1": {
          "criterion": "ทางเดิน (Gangway)   ไม่มีสิ่งกีดขวาง"
        },
        "item_4_2": {
          "criterion": "พื้นสะอาด ไม่มีด้าย   กาว เทป สติ๊กเกอร์"
        },
        "item_4_3": {
          "criterion": "สายไฟ/ลม/ท่อ, WIP,   ขวดน้ำ, ถังขยะ จัดเป็นระเบียบ"
        },
        "item_5_1": {
          "criterion": "ใช้ป้ายทำความสะอาดรายชั่วโมง   ระบุผู้รับผิดชอบทุกชั่วโมง"
        },
        "item_5_2": {
          "criterion": "ทำความสะอาดจักร 2   รอบ/วัน"
        },
        "item_5_3": {
          "criterion": "มีแผนและบันทึก PM   ในสมุดเป็นปัจจุบัน (สุ่มอย่างน้อย 3 ขั้นตอน)"
        },
        "item_6_1": {
          "criterion": "กรรไกร คีม โลหะ   ขึ้นทะเบียน กล่องเบิก-จ่ายเข็มถูกต้องตามมาตรฐาน"
        },
        "item_6_2": {
          "criterion": "แยกประเภท มีป้าย   หยิบง่าย"
        },
        "item_6_3": {
          "criterion": "ยืม–คืน/โละครบ   ไม่พบของนอกทะเบียน"
        },
        "item_7_1": {
          "criterion": "ใช้การ์ดกันเข็มครบทุกสถานี"
        },
        "item_7_2": {
          "criterion": "กรรไกร/ไม้เลาะผูกกับจักร   เชือกที่ผูกยาวไม่เกิน 45 cm"
        },
        "item_7_3": {
          "criterion": "ใส่บัตร ถุงมือสะอาด   ไม่ชำรุด"
        },
        "item_7_4": {
          "criterion": "เก็บสารเคมีถูกต้องตามมาตรฐาน"
        },
        "item_8_1": {
          "criterion": "จุด CTQ ตรงกับ   FMEA–BL2–NiSE ก่อนขึ้นงาน"
        },
        "item_8_2": {
          "criterion": "มีตัวอย่าง/Mock-up   ที่ QA approve ก่อนขึ้นงาน และหัวหน้าอธิบายที่มาได้"
        },
        "item_9_1": {
          "criterion": "SWS, OPL, Quality   diagram ที่ QC approve เป็นปัจจุบันครบ"
        },
        "item_9_2": {
          "criterion": "วิดีโอสอนงานครบทุกสถานี   ตรงกับ GSD V5"
        },
        "item_10_1": {
          "criterion": "ทำ BL2 ล่วงหน้า 25   วัน"
        },
        "item_10_2": {
          "criterion": "จำนวนคน เครื่องจักร   และ Flow ตรงตาม TT มาตรฐาน"
        },
        "item_10_3": {
          "criterion": "LBR/TT   ใช้เกณฑ์อนุมัติตาม BL standard WI และ LBR ≥ 95%"
        },
        "item_11_1": {
          "criterion": "ทำ BL3 ล่วงหน้า 16   วัน"
        },
        "item_11_2": {
          "criterion": "คน ชื่อ งาน จักร   Layout จริงตรงกับ BL2/BL3 และ LBR ≥ 90%"
        },
        "item_12_1": {
          "criterion": "ทำงานตาม BL3   ไม่ข้ามขั้นตอน ไม่เหวี่ยงงานนอกแผน"
        },
        "item_12_2": {
          "criterion": "มีบันทึกการฝึก Multi   skill และการมอบหมายให้วิ่งงานจริงตามเป้าหมาย"
        },
        "item_13_1": {
          "criterion": "ข้อมูลจับเวลาเป็นปัจจุบัน   (สุ่ม 3 ขั้นตอน)"
        },
        "item_13_2": {
          "criterion": "ทุกสถานีเป็น AMV   ไม่มี HT"
        },
        "item_13_3": {
          "criterion": "TT actual   รายวันตรงกับ BL3 Forecast และเป้าหมายตรงกัน"
        },
        "item_14_1": {
          "criterion": "อัปเดต Performance   และ Re-balance ≥ 1 ครั้ง/สัปดาห์"
        },
        "item_14_2": {
          "criterion": "ทวน Layout   หน้างานให้สอดคล้องกับ Bullet 3 ประจำวัน"
        },
        "item_15_1": {
          "criterion": "ควบคุม Front line WIP   ไม่ต่ำกว่า 1 ชั่วโมง ทุกชั่วโมง"
        },
        "item_15_2": {
          "criterion": "ควบคุมโหลดรายชั่วโมงตามยอด   Target Load"
        },
        "item_15_3": {
          "criterion": "วัด WIP ทุกสถานี   ไหลสม่ำเสมอ 3–5 ตัว"
        },
        "item_15_4": {
          "criterion": "ยอดสแกนลงกล่องทุกชั่วโมงตรงกับยอด   QC Pass"
        },
        "item_16_1": {
          "criterion": "หัวหน้าคำนวณ TT/Eff   ส่งมอบให้ดูได้ และเทียบสถานะสไตล์กับแผนส่งมอบได้ถูกต้อง"
        },
        "item_17_1": {
          "criterion": "SS/TN/MC/Jumper/CE/QA   ใส่เสื้อตามสีมาตรฐาน"
        },
        "item_17_2": {
          "criterion": "มีป้ายจุดโหลด จุด CTQ   และจุดคุณภาพ QC"
        },
        "item_18_1": {
          "criterion": "ป้ายจุดคอขวดชัดเจน   ตรงกับ TV Dashboard และปรับรายชั่วโมงตาม Current WIP"
        },
        "item_18_2": {
          "criterion": "ป้ายจุด CTQ ชัดเจน   ตรงกับ Top 3 Defects ใน Dashboard และปรับรายชั่วโมง"
        },
        "item_18_3": {
          "criterion": "หัวหน้าชี้สถานีคอขวดและอธิบายแผนจัดการได้"
        },
        "item_19_1": {
          "criterion": "ใช้ Andon ตามระบบ   (เสียง/ไฟ/Mobile) อธิบายการเรียกช่วยและการตอบสนองได้ถูกต้อง อ้างอิง ANDON   report"
        },
        "item_20_1": {
          "criterion": "Visual   เป้าหมายรายชั่วโมงตรงกับ TV Dashboard และ TT (สุ่ม ≥ 5 สถานี   พนักงานตอบเป้าหมายได้ถูกต้อง)"
        },
        "item_21_1": {
          "criterion": "มีแผน/บันทึกฝึก CTQ   และทักษะทุกขั้นตอน (≥ 60% Eff) ก่อน QCO"
        },
        "item_21_2": {
          "criterion": "มีบันทึกผลตัวแรกและผลติดตาม   3 วันหลัง QCO"
        },
        "item_22_1": {
          "criterion": "มีแผนและบันทึกฝึก CSA   ของจุด CTQ และคอขวด"
        },
        "item_22_2": {
          "criterion": "ติดตามผล Multi-skill   เทียบเป้า NiSE 35% Filled rate"
        },
        "item_22_3": {
          "criterion": "หัวหน้าอธิบายผลได้"
        },
        "item_23_1": {
          "criterion": "Jumper inline/center   มีทักษะตรงกับ Product type A, B ของไลน์"
        },
        "item_23_2": {
          "criterion": "ทำงานตามทักษะที่มี   ไม่ฝังอยู่ขั้นตอนใดขั้นตอนหนึ่ง"
        },
        "item_24_1": {
          "criterion": "พนักงานเย็บตรวจงาน   ISQ ก่อนส่งต่อขั้นตอนถัดไป"
        },
        "item_25_1": {
          "criterion": "ตรวจตามขั้นตอน GICA   standard inspection"
        },
        "item_25_2": {
          "criterion": "ลง Defect   ถูกต้องในแท็บเล็ต ใช้ QR tag รหัสบัตรตรงอุปกรณ์ ข้อมูล QC-reject เป็นปัจจุบัน"
        },
        "item_25_3": {
          "criterion": "กดยอดงาน QC pass   ต่อเนื่องทุกชั่วโมง"
        },
        "item_26_1": {
          "criterion": "Inline QA เข้าทุก 2   ชั่วโมงตาม NiSE โฟกัส Top 3 defects จาก QC End line และ CTQ"
        },
        "item_26_2": {
          "criterion": "Inline Audit   บันทึกปัญหาตรงข้อเท็จจริง"
        },
        "item_26_3": {
          "criterion": "ติดตามงานเสียจนแก้ไขและตรวจซ้ำ   ปัญหาไม่ไหลไปชั่วโมงถัดไป"
        },
        "item_27_1": {
          "criterion": "หัวหน้าจัดการงานซ่อมทุกชั่วโมง   ไม่เกิน 60 นาที และจำนวนค้างอยู่ในเกณฑ์อนุมัติ"
        },
        "item_28_1": {
          "criterion": "ตรวจตามมาตรฐาน   Pre-final ที่อนุมัติ"
        },
        "item_28_2": {
          "criterion": "มีผลตรวจ   และจัดการงานไม่ผ่านพร้อมสื่อสารชัดเจน"
        },
        "item_29_1": {
          "criterion": "ผลจริงบน TV ≥ BL3   และดีกว่า ≥ 1% ตามฐานเวลาปัจจุบัน"
        },
        "item_30_1": {
          "criterion": "อธิบาย BL1/2/3, TV   และ CTQ ได้"
        },
        "item_30_2": {
          "criterion": "ระบุงาน Bal ชื่อคน   และชิ้น/ชม. ตรงกับ NiSE"
        },
        "item_30_3": {
          "criterion": "ชี้ Gap   และผู้รับผิดชอบแก้ไขได้"
        },
        "item_31_1": {
          "criterion": "แผน BL1/GSD ล่วงหน้า   30 วัน"
        },
        "item_31_2": {
          "criterion": "QCO Style file (SWS/OPL/GSD VDO), Techpack,   Customer comments ครบและพร้อมใช้"
        }
      },
      print: {
          "line": "ไลน์",
          "leader": "หัวหน้าไลน์",
          "date": "วันที่",
          "auditor": "ผู้ตรวจ",
          "target": "Target",
          "actual": "Actual",
          "proc": "Process Audit 50%",
          "total": "Total / Result",
          "pass": "ผ่าน",
          "fail": "ไม่ผ่าน",
          "no": "ข้อ",
          "topic": "จุดตรวจ · หัวข้อ",
          "crit": "เกณฑ์ย่อย (ติ๊กทีละข้อ)",
          "rm": "หมายเหตุ / หลักฐาน",
          "sum": "สรุปคะแนน",
          "passMin": "ผ่าน (≥ 90%)",
          "mgr": "ผู้จัดการ",
          "foot": "Total = Eff hit × 15% + Quality hit × 15% + PTP hit × 20% + Process × 50% · ผ่าน ≥ 90% · ไม่ผ่าน < 90% · คะแนนแต่ละหัวข้อแบ่งตามสัดส่วนเกณฑ์ย่อยที่ผ่าน",
          "processLabel": "กระบวนการ",
          "totalLabel": "รวม",
          "resultLabel": "ผลลัพธ์"
        }
    }
  };
  catalogs.th.executive = {
    title: 'สรุปผลสำหรับผู้บริหาร',
    t1: 'สรุปผลสำหรับผู้บริหาร',
    t2: 'คะแนน BU × หมวด และประเด็นหลัก',
    t3: 'แนวโน้มคะแนน NiSE และทักษะหลากหลายราย BU',
    t4: 'อันดับ Model line',
    nise: 'คะแนนการตรวจ',
    auditScore: 'คะแนนการตรวจ',
    coverage: 'ความครอบคลุม',
    coverageTip: 'จำนวนไลน์ที่มีผลประเมิน / จำนวนไลน์ที่ใช้งานอยู่',
    passS: 'ไลน์ผ่าน',
    pass: 'ไลน์ที่ผ่าน (≥ 90%)',
    asm: 'ผลประเมิน',
    eff: 'ประสิทธิภาพเทียบ H1',
    ms: 'ทักษะหลากหลาย',
    lines: 'ไลน์',
    times: 'ครั้ง',
    vs: 'เทียบ {p}',
    days: 'วันที่ประเมิน',
    top: '5 ประเด็นที่พบมากที่สุดทั้งบริษัท',
    fail: 'ไม่ผ่าน {n} ครั้ง · {b} BU',
    bu: 'BU',
    line: 'ไลน์',
    leader: 'หัวหน้าไลน์',
    res: 'ผลลัพธ์',
    ok: 'ผ่าน',
    ng: 'ไม่ผ่าน',
    nod: 'ไม่มีข้อมูล',
    foot: 'NiSE Assessment · ประเมินตนเอง · ผ่าน ≥ 90%',
    cat: 'หมวด',
    avg: 'เฉลี่ย',
    none: 'ยังไม่มีผลประเมินในช่วงนี้',
    allBU: 'ทุก BU',
    ui: {
      week: 'สัปดาห์',
      weekShort: 'สัปดาห์ที่ {number}',
      month: 'เดือน',
      chooseWeek: 'เลือกสัปดาห์',
      previousWeek: 'สัปดาห์ก่อนหน้า',
      nextWeek: 'สัปดาห์ถัดไป',
      today: 'วันนี้',
      chooseDate: 'เลือกวันที่',
      applyWeek: 'เลือกสัปดาห์',
      reportPeriod: 'ช่วงเวลารายงาน',
      previous: 'ก่อนหน้า',
      next: 'ถัดไป',
      export: 'ส่งออก',
      downloadPng: 'ดาวน์โหลดรูป (PNG)',
      pdfSlides: 'PDF ชุดนำเสนอ (4 หน้า)',
      range: 'แสดง {from}–{to} จาก {total} ไลน์',
      page: 'หน้า {current} / {total}',
      rankPagination: 'เปลี่ยนหน้าอันดับไลน์',
      howCalculated: 'วิธีคำนวณ',
      target: 'เป้าหมาย',
      niSETrend: 'คะแนน NiSE',
      multiSkillTrend: 'ทักษะหลากหลาย',
      chartAria: '{title} ตาม BU แกนตั้ง 0 ถึง 100 เปอร์เซ็นต์ เส้นประคือเป้าหมาย {target} เปอร์เซ็นต์',
      chartPoint: '{bu} · {period} · {score}%'
    },
    modal: {
      passingTitle: 'ไลน์ที่ผ่าน',
      passingSummary: 'ผ่าน {count} ไลน์ในช่วงเวลาที่เลือก',
      latestAudit: 'ผลล่าสุด',
      score: 'คะแนน',
      noPassing: 'ไม่มีไลน์ที่ผ่านในช่วงเวลานี้',
      auditTitle: 'คะแนนการตรวจราย BU',
      auditSub: 'ช่วงเวลาปัจจุบัน · คะแนน BU ที่ใช้ในค่าเฉลี่ยรวม',
      overallAudit: 'คะแนนการตรวจรวม',
      totalBUs: 'จำนวน BU',
      noData: 'ไม่มีข้อมูล',
      previous: 'ช่วงก่อน',
      dataStatus: 'สถานะข้อมูล',
      zeroInCalculation: 'นับเป็น 0 ในการคำนวณ',
      hasAuditData: 'มีข้อมูลประเมิน',
      noBUData: 'ไม่มีข้อมูล BU',
      auditHelpTitle: 'วิธีคำนวณคะแนนการตรวจ',
      auditHelpSub: 'ค่าเฉลี่ยจากคะแนนราย BU',
      auditHelpIntro: 'คะแนนการตรวจรวมคือค่าเฉลี่ยคะแนนการตรวจของทุก BU ในช่วงเวลาที่เลือก',
      auditStep1: 'คำนวณคะแนนการตรวจของแต่ละ BU จากผลประเมินของ BU นั้น',
      auditStep2: 'BU ที่ไม่มีข้อมูลประเมินให้ใช้ค่า 0',
      auditStep3: 'รวมคะแนนทุก BU แล้วหารด้วยจำนวน BU ทั้งหมด',
      auditFormula: 'รวมคะแนนการตรวจทุก BU / จำนวน BU ทั้งหมด',
      buAuditTitle: 'รายละเอียดการคำนวณคะแนน BU',
      buAuditSub: '{bu} · ช่วงเวลาที่เลือก',
      buAuditOpen: 'เปิดรายละเอียดคะแนนการตรวจของ {bu} · {score}',
      buAuditorOpen: 'เปิดรายละเอียดคะแนนของ {auditor} · {score}',
      buAuditorSub: '{line} · {date} · คะแนน {score}',
      backToBUAudit: 'กลับไปยังรายละเอียดคะแนน BU',
      buAuditStep1: 'ในแต่ละไลน์และวันที่ ใช้ผลล่าสุดของ Auditor แต่ละคน แล้วเฉลี่ยเป็นคะแนนของไลน์ต่อวัน',
      buAuditStep2: 'คะแนนไลน์คำนวณจาก KPI และ Process ตามน้ำหนักที่กำหนด โดยข้อที่ไม่มีค่าจะนับเป็น 0',
      buAuditStep3: 'นำคะแนนไลน์-วันทั้งหมดมารวมกันแล้วหาค่าเฉลี่ย',
      lineDays: 'รายการไลน์-วัน',
      scoreSum: 'ผลรวมคะแนน',
      auditDate: 'วันที่',
      auditors: 'จำนวน Auditor',
      scorePerAuditor: 'คะแนนราย Auditor',
      lineDayScore: 'คะแนนไลน์/วัน',
      noLineDayScore: 'ไม่มีคะแนน · นับเป็น 0',
      noBUAudits: 'BU นี้ไม่มีผลประเมินในช่วงเวลาที่เลือก',
      assessmentsTitle: 'ข้อมูลผลประเมินราย BU',
      assessmentsSub: 'ผลล่าสุดต่อ Auditor × ไลน์ × วันที่',
      totalAssessments: 'ผลประเมินทั้งหมด',
      buWithData: 'BU ที่มีข้อมูล',
      buWithoutData: 'BU ที่ไม่มีข้อมูล',
      assessments: 'ผลประเมิน',
      lines: 'ไลน์',
      assessmentHelpTitle: 'วิธีคำนวณผลประเมิน',
      assessmentHelpSub: 'ผลล่าสุดต่อ Auditor × ไลน์ × วันที่',
      assessmentHelpIntro: 'ผลประเมินนับผลตรวจล่าสุดต่อ Auditor × ไลน์ × วันที่ในช่วงเวลาที่เลือก',
      assessmentStep1: 'ใช้ผลล่าสุดของแต่ละ Auditor, ไลน์ และวันที่',
      assessmentStep2: 'นับผลเหล่านั้นแยกตาม BU',
      assessmentStep3: 'รวมจำนวนของทุก BU เพื่อได้ผลประเมินทั้งหมด',
      assessmentFormula: 'รวมผลประเมินราย BU',
      efficiencyTitle: 'Efficiency vs H1 ราย BU',
      efficiencySub: 'ช่วงเวลาปัจจุบัน · Efficiency และ H1 ราย BU',
      overallEfficiency: 'Efficiency รวม',
      overallH1: 'H1 รวม',
      difference: 'ส่วนต่าง',
      efficiency: 'ประสิทธิภาพ',
      diff: 'ส่วนต่าง',
      efficiencyHelpTitle: 'วิธีคำนวณ Eff vs H1',
      efficiencyHelpSub: 'Efficiency เทียบกับ H1',
      efficiencyHelpIntro: 'Eff vs H1 เปรียบเทียบ Efficiency จริงกับค่า H1',
      efficiencyStep1: 'หาค่า Efficiency เฉลี่ยของแต่ละไลน์ที่มีข้อมูลประเมิน',
      efficiencyStep2: 'หาค่า Efficiency เฉลี่ยรวมจากไลน์ที่มีข้อมูล',
      efficiencyStep3: 'หาค่า H1 จากค่า H1 ล่าสุดของแต่ละไลน์',
      efficiencyStep4: 'ส่วนต่าง = Efficiency − H1',
      efficiencyFormula: 'Efficiency − H1',
      passHelpTitle: 'วิธีคำนวณ Lines passing',
      passHelpSub: 'ผลล่าสุดต่อไลน์',
      passHelpIntro: 'Lines passing ใช้ผลประเมินล่าสุดของแต่ละไลน์ในช่วงเวลาที่เลือก',
      passStep1: 'หาผลประเมินล่าสุดของแต่ละไลน์',
      passStep2: 'ไลน์จะผ่านเมื่อคะแนนล่าสุด ≥ 90%',
      passStep3: 'นับจำนวนไลน์ที่ผ่าน โดยเทียบกับจำนวนไลน์ทั้งหมด',
      passFormula: 'ไลน์ที่ผ่าน เทียบกับ ไลน์ทั้งหมด'
    }
  };
  catalogs.th.manage = {
    lineModel: {
      title: 'จัดการข้อมูลไลน์',
      description: 'ข้อมูลไลน์โหลดจาก Supabase · หน้านี้ใช้ดูข้อมูลเท่านั้น',
      cardTitle: 'รายการสายการผลิต',
      note: 'ข้อมูลไลน์, BU, หัวหน้าไลน์ และสถานะโหลดจาก Supabase · หากต้องแก้ไขให้ใช้ขั้นตอนจัดการข้อมูลที่ได้รับอนุญาต',
      count: 'ใช้งาน {active} / ทั้งหมด {total} รายการ',
      line: 'ไลน์', bu: 'BU', leader: 'หัวหน้าไลน์', image: 'รูปภาพ', status: 'สถานะ',
      noLeader: 'ยังไม่ระบุ', noImage: 'ยังไม่มีรูป',
      active: 'ใช้งาน', inactive: 'ไม่ใช้งาน',
      emptyTitle: 'ยังไม่มีสายการผลิต',
      emptyHint: 'ไม่พบข้อมูลไลน์จาก Supabase',
      imageAlt: 'รูป {name}',
      loading: 'กำลังโหลดข้อมูลไลน์…',
      loadFailed: 'โหลดข้อมูลไลน์ไม่ได้: {error}'
    },
    auditors: {
      title: 'ผู้ประเมิน',
      description: 'รายชื่อผู้ประเมินที่ใช้งานโหลดจาก Supabase',
      cardTitle: 'รายชื่อผู้ประเมิน',
      note: 'คลิก BU เพื่อเลือกได้หลาย BU · ตัวอย่างนี้เปลี่ยนเฉพาะในหน้านี้ ไม่บันทึก และจะคืนค่าเมื่อโหลดหน้าใหม่',
      count: '{count} รายการ',
      name: 'ชื่อ', employeeId: 'รหัสพนักงาน', position: 'ตำแหน่ง', auditorBU: 'BU ที่ประเมิน',
      emptyTitle: 'ยังไม่มีรายชื่อผู้ประเมิน',
      emptyHint: 'ไม่พบรายชื่อผู้ประเมินที่ใช้งานใน Supabase'
    },
    assessment: {
      title: 'เกณฑ์การประเมิน',
      description: 'เกณฑ์ประเมินฉบับเผยแพร่โหลดจาก Supabase',
      cardTitle: 'รายการตรวจประเมินกระบวนการ NiSE',
      note: 'หน้านี้ใช้ดูเกณฑ์ฉบับเผยแพร่เท่านั้น · คง item ID เดิมเมื่อตั้งค่าเวอร์ชันใหม่เพื่อรักษาคะแนนย้อนหลัง',
      count: '{criteria} เกณฑ์ · {topics} หัวข้อ',
      id: 'ID', section: 'หมวด', topic: 'หัวข้อ', subtitle: 'คำอธิบายหัวข้อ', criterion: 'เกณฑ์', score: 'คะแนน',
      empty: 'ไม่พบเกณฑ์ประเมินฉบับเผยแพร่จาก Supabase'
    },
    pagination: {
      label: 'เปลี่ยนหน้ารายการ',
      range: 'แสดง {from}–{to} จาก {total} · {pageSize} รายการ/หน้า',
      previous: 'ก่อนหน้า',
      next: 'ถัดไป',
      page: 'หน้า {current} / {total}'
    },
    admin: {
      access: 'สิทธิ์ Admin',
      loginTitle: 'เข้าสู่ระบบ Admin',
      authenticatedTitle: 'เข้าสู่ระบบด้วย Supabase Auth แล้ว',
      signInHint: 'กรอกรหัสผ่านบัญชี Admin เพื่อเข้าสู่ระบบ',
      authenticatedAs: 'เข้าสู่ระบบในชื่อ {email}',
      cancel: 'ยกเลิก',
      signIn: 'เข้าสู่ระบบ',
      signInFailed: 'เข้าสู่ระบบ Admin ไม่สำเร็จ',
      close: 'ปิด',
      logout: 'ออกจากระบบ',
      loginSucceeded: 'เข้าสู่ระบบ Admin สำเร็จ',
      logoutSucceeded: 'ออกจากระบบ Admin แล้ว'
    },
    administration: {
      title: 'จัดการบัญชี Admin',
      description: 'ดูและแก้ไขข้อมูลบัญชี Admin ของคุณ',
      profileTitle: 'ข้อมูลบัญชี',
      profileNote: 'การเปลี่ยนอีเมลต้องยืนยันก่อน การเข้าสู่ระบบด้วยรหัสผ่านอย่างเดียวจะใช้อีเมลที่บันทึกในเบราว์เซอร์นี้ ส่วนเบราว์เซอร์อื่นใช้อีเมลใน supabase-config.js',
      name: 'ชื่อ',
      email: 'อีเมล',
      saveProfile: 'บันทึกข้อมูล',
      passwordTitle: 'รหัสผ่าน',
      passwordNote: 'ระบบไม่สามารถแสดงรหัสผ่านเดิมได้ Supabase Auth เก็บรหัสผ่านอย่างปลอดภัย คุณสามารถยืนยันรหัสผ่านปัจจุบันแล้วตั้งรหัสผ่านใหม่ได้',
      currentPassword: 'รหัสผ่านปัจจุบัน',
      newPassword: 'รหัสผ่านใหม่',
      confirmPassword: 'ยืนยันรหัสผ่านใหม่',
      updatePassword: 'เปลี่ยนรหัสผ่าน',
      profileSaved: 'อัปเดตข้อมูลบัญชีแล้ว',
      emailPending: 'ยืนยันการเปลี่ยนอีเมลจากลิงก์ที่ส่งไปยัง {email}',
      passwordUpdated: 'เปลี่ยนรหัสผ่านแล้ว',
      passwordMismatch: 'รหัสผ่านใหม่ไม่ตรงกัน',
      passwordTooShort: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร'
    },
    auditorAuth: {
      title: 'เข้าสู่ระบบผู้ประเมิน',
      description: 'ยืนยันตัวตนเพื่อเริ่มประเมิน {line}',
      email: 'อีเมล',
      password: 'รหัสผ่าน',
      employeeId: 'รหัสพนักงาน',
      signIn: 'เข้าสู่ระบบ',
      cancel: 'ยกเลิก',
      signInFailed: 'เข้าสู่ระบบไม่สำเร็จ',
      signInRequired: 'กรุณาเข้าสู่ระบบก่อนเริ่มการประเมิน',
      lineNotAssigned: 'บัญชีผู้ประเมินนี้ไม่มีรายชื่อสำหรับ {line}',
      signOut: 'ออกจากบัญชี',
      signOutSucceeded: 'ออกจากบัญชีผู้ประเมินแล้ว'
    }
  };
})(window);
