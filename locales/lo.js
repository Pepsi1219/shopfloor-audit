(function (root) {
  const catalogs = root.NISE_LOCALES || (root.NISE_LOCALES = {});
  catalogs.lo = {
    common: {
      documentTitle: 'ການປະເມີນ NiSE',
      loading: 'ກຳລັງໂຫຼດ…',
      reportRefreshFailed: 'ອັບເດດຂໍ້ມູນລ່າສຸດບໍ່ໄດ້ ກຳລັງສະແດງຂໍ້ມູນທີ່ບັນທຶກໄວ້',
      saving: 'ກຳລັງບັນທຶກ…',
      otherBU: 'ອື່ນໆ',
      loadFailed: 'ບໍ່ສາມາດໂຫຼດຂໍ້ມູນໄດ້: {error}',
      noData: 'ບໍ່ມີຂໍ້ມູນ',
      noDataInPeriod: 'ບໍ່ມີຂໍ້ມູນໃນຊ່ວງເວລານີ້',
      globalError: 'ເກີດຂໍ້ຜິດພາດ ({version}): {message}\nກະລຸນາຖ່າຍຮູບໜ້າຈໍສົ່ງໃຫ້ Admin',
      staticDataLoadFailed: 'ບໍ່ສາມາດໂຫຼດຂໍ້ມູນ Static ({version}): {error}',
      assessmentLoadFailed: 'ບໍ່ສາມາດໂຫຼດເກນການປະເມີນ ({version}): {error}',
      weekNumber: 'ອາທິດທີ {number}',
      weekTitle: 'ອາທິດທີ {number} ({from}–{to})',
      weekHint: 'ອາທິດທີ {number}: {from} – {to}',
      previousWeek: 'ອາທິດກ່ອນ',
      nextWeek: 'ອາທິດຖັດໄປ',
      chooseWeek: 'ເລືອກອາທິດ',
      selectDate: 'ເລືອກວັນທີ',
      today: 'ມື້ນີ້',
      selectWeek: 'ເລືອກອາທິດ',
      draftRestored: 'ກູ້ຄືນແບບປະເມີນທີ່ຍັງບໍ່ໄດ້ບັນທຶກຂອງ {auditor} · {line}',
      weekdays: {
        sunday: 'ວັນອາທິດ', monday: 'ວັນຈັນ', tuesday: 'ວັນອັງຄານ',
        wednesday: 'ວັນພຸດ', thursday: 'ວັນພະຫັດ', friday: 'ວັນສຸກ', saturday: 'ວັນເສົາ'
      },
      weekdaysShort: {
        sunday: 'ອາ.', monday: 'ຈ.', tuesday: 'ຄ.', wednesday: 'ພ.',
        thursday: 'ພຫ.', friday: 'ສຸ.', saturday: 'ສ.'
      },
      months: {
        january: 'ມັງກອນ', february: 'ກຸມພາ', march: 'ມີນາ', april: 'ເມສາ',
        may: 'ພຶດສະພາ', june: 'ມິຖຸນາ', july: 'ກໍລະກົດ', august: 'ສິງຫາ',
        september: 'ກັນຍາ', october: 'ຕຸລາ', november: 'ພະຈິກ', december: 'ທັນວາ'
      },
      monthsShort: {
        january: 'ມ.ກ.', february: 'ກ.ພ.', march: 'ມ.ນ.', april: 'ມ.ສ.',
        may: 'ພ.ພ.', june: 'ມິ.ຖ.', july: 'ກ.ລ.', august: 'ສ.ຫ.',
        september: 'ກ.ຍ.', october: 'ຕ.ລ.', november: 'ພ.ຈ.', december: 'ທ.ວ.'
      },
      menu: 'ເມນູ',
      openToolsMenu: 'ເປີດເມນູເຄື່ອງມື',
      closeToolsMenu: 'ປິດເມນູເຄື່ອງມື',
      language: 'ພາສາ',
      changeLanguage: 'ປ່ຽນພາສາ: {language}',
      selectLanguage: 'ເລືອກພາສາ',
      switchToDarkTheme: 'ປ່ຽນເປັນຮູບແບບມືດ',
      switchToLightTheme: 'ປ່ຽນເປັນຮູບແບບສະຫວ່າງ',
      print: 'ພິມ',
      printBlankForm: 'ພິມແບບຟອມເປົ່າ (A4)',
      admin: 'ຜູ້ດູແລລະບົບ',
      version: 'ລຸ້ນ'
    },
    nav: {
      assessment: 'ການປະເມີນ',
      dailyReport: 'ລາຍງານປະຈຳວັນ',
      lineResult: 'ຜົນການປະເມີນສາຍ',
      actionPlan: 'ແຜນປະຕິບັດງານ',
      openActionsCount: 'ຄ້າງດຳເນີນການ ({count})',
      closedActionsCount: 'ປິດແລ້ວ ({count})',
      previousOpenActions: 'ເບິ່ງລາຍການຄ້າງຈາກມື້ກ່ອນ',
      summary: 'ສະຫຼຸບ',
      executive: 'ຜູ້ບໍລິຫານ',
      adminMode: 'ໂໝດຜູ້ດູແລລະບົບ',
      lineModel: 'ໂມເດວສາຍ',
      auditors: 'ຜູ້ປະເມີນ',
      assessmentConfig: 'ເກນການປະເມີນ',
      administration: 'ຈັດການບັນຊີ Admin'
    },
    home: {
      selectBU: 'ເລືອກ BU',
      selectLine: 'ເລືອກສາຍການຜະລິດທີ່ຈະປະເມີນ',
      selectAuditor: 'ເລືອກຊື່ຂອງທ່ານ',
      backToBU: '‹ BU',
      backToLines: '‹ ເລືອກສາຍ',
      noActiveProductionLines: 'ຍັງບໍ່ມີສາຍການຜະລິດທີ່ເປີດໃຊ້ງານ',
      noLinesInBU: 'BU ນີ້ຍັງບໍ່ມີສາຍການຜະລິດ',
      noLinesYet: 'ຍັງບໍ່ມີສາຍ',
      noRegisteredAuditors: 'BU ນີ້ຍັງບໍ່ມີຜູ້ປະເມີນທີ່ລົງທະບຽນ',
      buAssessments: 'ປະເມີນແລ້ວ {n}/{m} ສາຍ',
      showAllAuditLines: 'ສະແດງສາຍທີ່ກວດສອບທັງໝົດ',
      showKpiLines: 'ສະແດງສະເພາະສາຍ KPI',
      webResult: 'ຜົນຈາກ WEB {bu}',
      lineNotAssessed: 'ຍັງບໍ່ປະເມີນ',
      excludedFromKpi: 'ບໍ່ແມ່ນໂມເດວໄລນ໌',
      assessmentCount: '{count} ລາຍການ · {percentage}%',
      dayAuditSummary: '{weekday} {date}: {count} {unit}{today}',
      lineUnit: 'ສາຍ',
      submitted: 'ສົ່ງແລ້ວ',
      notSubmitted: 'ຍັງບໍ່ສົ່ງ',
      whoHint: 'ແຕະຮູບ/ຊື່ຂອງທ່ານເພື່ອເລີ່ມປະເມີນ {line} · {date}',
      lineNotActive: 'ສາຍນີ້ບໍ່ໄດ້ເປີດໃຊ້ງານ',
      lineNotFound: 'ບໍ່ພົບສາຍນີ້ໃນຂໍ້ມູນ Line',
      qrCode: '▦ QR code ສຳລັບສະແກນເພື່ອເຂົ້າປະເມີນ',
      assessmentCountSingular: '{count} ລາຍການ · {percentage}%',
      lineUnitSingular: 'ສາຍ'
    },
    reports: {
      common: {
        allBU: 'ທຸກ BU',
        verificationBU: 'ກວດທວນ · ເຫັນສະເພາະ Admin · ບໍ່ລວມໃນທຸກ BU',
        allLines: 'ທຸກສາຍ',
        chooseLines: 'ເລືອກສາຍ',
        selectLine: 'ເລືອກສາຍ',
        previousDay: 'ມື້ກ່ອນ',
        nextDay: 'ມື້ຖັດໄປ',
        export: 'ສົ່ງອອກ',
        previous: 'ກ່ອນໜ້າ',
        next: 'ຖັດໄປ',
        pageOf: 'ໜ້າ {current} / {total}',
        showingRange: 'ສະແດງ {from}–{to} ຈາກ {total} ສາຍ',
        showingRangeShort: '{from}-{to} ຈາກ {total}',
        close: 'ປິດ',
        cancel: 'ຍົກເລີກ',
        download: 'ດາວໂຫຼດ'
      },
      action: {
        title: 'ແຜນປະຕິບັດການ',
        showPhotos: 'ສະແດງຮູບພາບ',
        allItems: 'ທັງໝົດ',
        onlyWithPhotos: 'ສະເພາະລາຍການທີ່ມີຮູບ',
        allLinesInBU: 'ທຸກສາຍ (BU {bu})',
        lineScore: 'ຄະແນນ {score}%',
        auditorCount: '{count} ຜູ້ກວດປະເມີນ',
        styleLabel: 'Style',
        salesOrderLabel: 'SO',
        actionsDone: 'ດຳເນີນການແລ້ວ {done}/{total}',
        noMatch: 'ບໍ່ມີບັນຫາທີ່ກົງກັບຕົວກອງນີ້',
        noOpenActions: 'ບໍ່ມີບັນຫາທີ່ຍັງເປີດຢູ່',
        viewFindingPhotos: 'ເບິ່ງຮູບ Finding ທັງໝົດ {count} ຮູບ',
        noPhoto: 'ຍັງບໍ່ມີຮູບ',
        photoAfterFixAlt: 'ຮູບຫຼັງແກ້ໄຂ {number}',
        takePhoto: 'ຖ່າຍຮູບ',
        choosePhoto: 'ຄັງຮູບ',
        deletePhoto: 'ລຶບຮູບ',
        viewDetails: 'ເບິ່ງລາຍລະອຽດ {topic}',
        finding: 'Finding',
        afterFix: 'ຫຼັງແກ້ໄຂ',
        actionPlaceholder: 'ວິທີແກ້ໄຂ',
        showMore: 'ສະແດງຂໍ້ຄວາມເພີ່ມ',
        updatedBy: 'ອັບເດດ {date} · {by}',
        updated: 'ອັບເດດ {date}',
        ownerPlaceholder: 'ຜູ້ຮັບຜິດຊອບ',
        dueDate: 'ກຳນົດສຳເລັດ · ວັນ/ເດືອນ/ປີ · Audit + 3 ວັນ',
        closedDate: 'ວັນທີປິດບັນຫາ · ຍັງບໍ່ມີຂໍ້ມູນຢືນຢັນ',
        statusOpen: 'ເປີດ',
        statusProgress: 'ກຳລັງດຳເນີນການ',
        statusClose: 'ປິດ',
        close: 'ປິດ',
        openOriginal: 'ເປີດຮູບຕົ້ນສະບັບ',
        savePending: 'ກຳລັງບັນທຶກ…',
        saveSucceeded: '✓ ບັນທຶກແລ້ວ {date}',
        saveFailed: 'ບັນທຶກບໍ່ສຳເລັດ: {error}',
        lineNoAudit: '{line}: ບໍ່ມີຜົນກວດວັນທີ {date}',
        historyTitle: 'ບັນຫາທີ່ຍັງເປີດຈາກມື້ກ່ອນ',
        historyAsOf: 'ຮອດວັນທີ {date}',
        historyOpenCount: 'ຈຳນວນບັນຫາທີ່ຄ້າງ',
        historyRow: 'ເປີດແຜນປະຕິບັດການຂອງ {line} ວັນທີ {date}',
        pdf: 'ສົ່ງອອກ PDF',
        printTitle: 'NiSE ແຜນປະຕິບັດການ {line} {date}'
      },
      period: {
        title: 'ສະຫຼຸບລາຍອາທິດ / ລາຍເດືອນ',
        week: 'ອາທິດ',
        month: 'ເດືອນ',
        reportPeriod: 'ໄລຍະລາຍງານ',
        date: 'ວັນທີ',
        selfAssessment: 'ປະເມີນຕົນເອງ',
        weeklySummary: 'ສະຫຼຸບລາຍອາທິດ',
        monthlySummary: 'ສະຫຼຸບລາຍເດືອນ',
        allBU: 'ທຸກ BU',
        scopeSubtitle: '{buPrefix}{lineCount} · {assessmentCount} · ປະເມີນຕົນເອງ',
        lineCount: '{count} ສາຍ',
        assessmentCount: '{count} ຄັ້ງ',
        avgAuditScore: 'ຄະແນນ Audit ສະເລ່ຍ',
        submitted: 'ສົ່ງແລ້ວ',
        effVsH1: 'Eff ທຽບກັບ H1',
        multiskill: 'ຫຼາຍທັກສະ',
        categoryAverage: 'ຄະແນນສະເລ່ຍຕາມໝວດ',
        gradesTitle: 'ສັດສ່ວນຜົນປະເມີນລາຍສາຍ · ທັງໝົດ {count} ສາຍ',
        gradesAria: 'ຜົນປະເມີນຈາກ {total} ສາຍ: ຜ່ານ {pass}, ບໍ່ຜ່ານ {fail}, ຍັງບໍ່ປະເມີນ {unassessed}',
        gradeCountTitle: '{status}: {count} ສາຍ ({percent}%)',
        pass: 'ຜ່ານ',
        fail: 'ບໍ່ຜ່ານ',
        unassessed: 'ຍັງບໍ່ປະເມີນ',
        trend: 'ແນວໂນ້ມ',
        trendMonthly: 'ລາຍເດືອນ ({count} ເດືອນ)',
        trendWeekly: 'ລາຍອາທິດ ({count} ອາທິດ)',
        trendAllLines: '· ທຸກສາຍ',
        trendAria: 'ແນວໂນ້ມຄະແນນ NiSE, Eff ແລະຫຼາຍທັກສະ',
        dailyTrendAria: 'ແນວໂນ້ມຄະແນນ Audit ປະຈຳວັນ',
        target: 'ເປົ້າໝາຍ {target}%',
        targetLabel: 'ເປົ້າໝາຍ',
        noData: 'ຍັງບໍ່ມີຂໍ້ມູນ',
        noLines: 'ບໍ່ມີສາຍ',
        downloadPng: 'ດາວໂຫຼດຮູບ (PNG)',
        pdfSingle: 'PDF ສະໄລດ໌ (16:9)',
        pdfSlides: 'PDF ຊຸດນຳສະເໜີ (4 ໜ້າ)',
        allLines: 'ທຸກສາຍ',
        chooseLines: 'ເລືອກສາຍ',
        chooseLinesCount: 'ເລືອກ {count} ສາຍ',
        chooseBU: 'ເລືອກ BU',
        allBUs: 'ທຸກ BU',
        line: 'ສາຍ',
        average: 'ສະເລ່ຍ',
        averageShort: 'ສະເລ່ຍ',
        latest: 'ຫຼ້າສຸດ',
        latestShort: 'ຫຼ້າສຸດ',
        noDifference: 'ບໍ່ມີຄວາມແຕກຕ່າງ',
        multiSkill: 'ຫຼາຍທັກສະ',
        multiSkillShort: 'MS',
        effVsH1Short: 'Eff/H1',
        noH1: 'ບໍ່ມີ H1',
        latestAudit: 'ຜົນກວດຫຼ້າສຸດ · {date}',
        noLatestAudit: 'ຍັງບໍ່ມີຜົນກວດ',
        showingRange: 'ສະແດງ {from}–{to} ຈາກທັງໝົດ {total} ສາຍ',
        showingRangeShort: '{from}-{to} ຈາກ {total}',
        previous: 'ກ່ອນໜ້າ',
        next: 'ຕໍ່ໄປ',
        pageOf: 'ໜ້າ {current} / {total}',
        changeRankPage: 'ປ່ຽນໜ້າອັນດັບສາຍ',
        heatAverage: 'ສະເລ່ຍ',
        vsPrevious: 'ທຽບກັບກ່ອນ',
        heatPageAria: 'ປ່ຽນໜ້າຕາຕະລາງຜົນລາຍສາຍ',
        performanceTrend: 'Performance Trend',
        paretoTitle: 'Pareto Analysis',
        paretoAria: 'ກຣາຟ Pareto ຂອງເກນທີ່ບໍ່ຜ່ານ',
        paretoHelpTitle: 'ວິທີຄິດໄລ່ Pareto Analysis',
        paretoHelpSub: 'ຈຳນວນຄັ້ງທີ່ບໍ່ຜ່ານ ແລະ ເປີເຊັນສະສົມ',
        paretoHelpIntro: 'ໃຊ້ຜົນປະເມີນໃນຊ່ວງທີ່ເລືອກ ຕາມ BU ແລະ ສາຍທີ່ຢູ່ໃນລາຍງານ',
        paretoHelpStep1: 'ເລືອກຜົນຫຼ້າສຸດຕໍ່ຜູ້ປະເມີນ, ສາຍ ແລະ ວັນ ແລ້ວລວມຄະແນນຕາມປະເພດການປະເມີນ, ສາຍ ແລະ ວັນ. ຖ້າຄະແນນສະເໝີ ຈະຖືວ່າຜ່ານ',
        paretoHelpStep2: 'ນັບເປັນບໍ່ຜ່ານໜຶ່ງຄັ້ງເມື່ອຄະແນນເກນຂອງລາຍການປະເພດການປະເມີນ × ສາຍ × ວັນເທົ່າກັບ 0. ບໍ່ນັບຄະແນນວ່າງ',
        paretoHelpStep3: 'ຈັດລຽງເກນຕາມຈຳນວນຄັ້ງທີ່ບໍ່ຜ່ານຈາກຫຼາຍໄປໜ້ອຍ ແລະ ສະແດງ 10 ອັນດັບທຳອິດ',
        paretoHelpStep4: 'ເປີເຊັນສະສົມຄິດໄລ່ຈາກ 10 ອັນດັບທີ່ສະແດງເທົ່ານັ້ນ',
        paretoHelpFormulaTitle: 'ຈຳນວນຄັ້ງທີ່ບໍ່ຜ່ານ',
        paretoHelpFailureFormula: 'ຈຳນວນລາຍການປະເພດປະເມີນ × ສາຍ × ວັນທີ່ໄດ້ຄະແນນ 0',
        paretoHelpCumulativeTitle: 'ເປີເຊັນສະສົມ',
        paretoHelpCumulativeFormula: 'ຈຳນວນບໍ່ຜ່ານສະສົມ Top 10 ÷ ຈຳນວນບໍ່ຜ່ານທັງໝົດ Top 10 × 100',
        paretoDetailSub: 'ຄະແນນລວມບໍ່ຜ່ານ {count} ລາຍການ · ດ້ານລຸ່ມແມ່ນຜົນແຍກຕາມຜູ້ປະເມີນ',
        paretoBuFailureLabel: 'ຜູ້ປະເມີນທີ່ບໍ່ຜ່ານ',
        paretoDate: 'ວັນທີ',
        paretoResultHeader: 'ຜົນ',
        paretoResultMixed: 'ຜ່ານ {pass} ຄົນ · ບໍ່ຜ່ານ {fail} ຄົນ',
        paretoResultPass: 'ຜ່ານ {count} ຄົນ',
        paretoResultFail: 'ບໍ່ຜ່ານ {count} ຄົນ',
        issueTitle: 'ຂໍ້ {item} {topic}: {criterion} · ບໍ່ຜ່ານ {count} ຄັ້ງ',
        failCount: 'ຈຳນວນຄັ້ງທີ່ບໍ່ຜ່ານ',
        cumulativeTop: '% ສະສົມຈາກ Top {count} ({total} ຄັ້ງ)',
        noFailedCriteria: 'ບໍ່ມີເກນທີ່ເສຍຄະແນນ',
        summaryEfficiency: 'ປະສິດທິພາບ',
        summaryQuality: 'ຄຸນນະພາບ',
        summaryPTP: 'ການວາງແຜນການຜະລິດ (PTP)',
        processHelpTitle: 'ວິທີຄິດຄະແນນ Process',
        metricHelpTitle: 'ວິທີຄິດຄະແນນ KPI',
        helpSource: 'ໃຊ້ຜົນປະເມີນໃນຊ່ວງທີ່ເລືອກ: ເລືອກລາຍການຫຼ້າສຸດຕໍ່ Auditor × ສາຍ × ວັນທີ, ສະເລ່ຍຜູ້ປະເມີນຕໍ່ສາຍແລະວັນ, ແລ້ວສະເລ່ຍພາຍໃນແຕ່ລະ BU ແລະໃຫ້ {count} BU ມີນ້ຳໜັກເທົ່າກັນ; BU ທີ່ບໍ່ມີຂໍ້ມູນນັບເປັນ {missing}',
        processHelpFormula: 'Process % = ຄະແນນ Process ÷ ຄະແນນ Process ສູງສຸດ × 100 · ຄະແນນສ່ວນນີ້ = Process % × 50% (ບໍ່ແມ່ນຄ່າສະເລ່ຍທຳມະດາຂອງ 8 ແຖວ)',
        metricHelpFormula: 'Hit = min(Actual ÷ Target × 100, 100) · ຄະແນນ KPI = Efficiency hit × 15% + Quality hit × 15% + PTP hit × 20%',
        bu: 'BU',
        processPct: 'Process %',
        contribution: 'ຄະແນນສ່ວນນີ້',
        efficiencyHit: 'Efficiency hit',
        qualityHit: 'Quality hit',
        ptpHit: 'PTP hit',
        slide: {
          week: 'ສະຫຼຸບຜົນປະຈຳອາທິດ',
          month: 'ສະຫຼຸບຜົນປະຈຳເດືອນ',
          categoryTitle: 'ຜົນຕາມໝວດ',
          wholeWeek: '(ທັງອາທິດ)',
          wholeMonth: '(ທັງເດືອນ)',
          category: 'ໝວດ',
          score: 'ຄະແນນ',
          vs: 'ທຽບ {p}',
          fails: 'ບໍ່ຜ່ານ',
          status: 'ສະຖານະ',
          pass: 'ຜ່ານ',
          watch: 'ເຝົ້າລະວັງ',
          fail: 'ບໍ່ຜ່ານ',
          fixFirst: '5 ບັນຫາສຳຄັນທີ່ຕ້ອງດຳເນີນການແກ້ໄຂ',
          strengthTitle: '5 ຈຸດເດັ່ນທີ່ຕ້ອງຮັກສາການບຳລຸງຮັກສາຢ່າງຕ່ອເນື່ອງ',
          topStrengthSummary: 'ຜ່ານ {pct}% · ຜ່ານ {pass} ຄັ້ງ · {lines} ສາຍ · ພົບຫຼາຍສຸດ: {most}',
          strengthPassRate: 'ອັດຕາຜ່ານ',
          strengthPassedCount: 'ເກນທີ່ຜ່ານ',
          strengthLineCount: 'ຈຳນວນສາຍ',
          topStrengthCriteria: 'ເກນທີ່ເຂັ້ມແຂງ',
          topStrengthLines: 'ສາຍທີ່ຜ່ານ',
          strengthPassCount: 'ຜ່ານ {n} ຄັ້ງ',
          howCalculated: 'ວິທີຄິດໄລ່',
          formula: 'ສູດ',
          issuesHelpTitle: 'ວິທີຄິດໄລ່ Top 5 ບັນຫາ',
          issuesHelpSub: 'ວິທີຈັດອັນດັບຫົວຂໍ້ທີ່ບໍ່ຜ່ານຊ້ຳ',
          issuesHelpIntro: 'ກາດນີ້ຈັດອັນດັບຫົວຂໍ້ຕາມຈຳນວນເກນທີ່ບໍ່ຜ່ານໃນຊ່ວງເວລາທີ່ເລືອກ.',
          issuesStep1: 'ອ່ານຜົນປະເມີນທັງໝົດແລະກວດຄະແນນຂອງແຕ່ລະເກນ.',
          issuesStep2: 'ນັບຄະແນນ 0 ຂອງເກນທັງໝົດໃນແຕ່ລະຫົວຂໍ້.',
          issuesStep3: 'ຈັດຮຽງຫົວຂໍ້ຈາກຈຳນວນບໍ່ຜ່ານຫຼາຍສຸດ.',
          issuesStep4: 'ສະແດງ 5 ຫົວຂໍ້ທຳອິດ ແລະສາຍທີ່ພົບຫຼາຍສຸດ.',
          issuesFormula: 'ຈຳນວນບໍ່ຜ່ານ = ຜົນລວມຄະແນນເກນທີ່ເທົ່າກັບ 0',
          strengthsHelpTitle: 'ວິທີຄິດໄລ່ Top 5 ຈຸດເດັ່ນ',
          strengthsHelpSub: 'ວິທີຈັດອັນດັບຫົວຂໍ້ທີ່ຜ່ານສະໝໍ່າສະເໝີ',
          strengthsHelpIntro: 'ກາດນີ້ລະບຸຫົວຂໍ້ທີ່ມີຜົນດີສະໝໍ່າສະເໝີໃນຊ່ວງເວລາທີ່ເລືອກ.',
          strengthsStep1: 'ອ່ານຜົນປະເມີນທັງໝົດແລະກວດຄະແນນຂອງແຕ່ລະເກນ.',
          strengthsStep2: 'ນັບຄະແນນ 1 ແລະເກນ 0/1 ທັງໝົດຂອງແຕ່ລະຫົວຂໍ້.',
          strengthsStep3: 'ຄິດໄລ່ອັດຕາຜ່ານ = ເກນທີ່ຜ່ານ ÷ ເກນທີ່ມີຂໍ້ມູນ × 100.',
          strengthsStep4: 'ຈັດຮຽງຕາມອັດຕາຜ່ານ ແລະສະແດງ 5 ຫົວຂໍ້ທຳອິດ.',
          strengthsFormula: 'ອັດຕາຜ່ານ = ເກນທີ່ຜ່ານ ÷ (ເກນທີ່ຜ່ານ + ເກນທີ່ບໍ່ຜ່ານ) × 100',
          times: 'ບໍ່ຜ່ານ {n} ຄັ້ງ',
          lines: '{n} ສາຍ',
          most: 'ພົບຫຼາຍສຸດ: {l}',
          note: 'ໝາຍເຫດ: {t}',
          urgent: 'ໝວດທີ່ຕ້ອງເລັ່ງ',
          best: 'ດີທີ່ສຸດ',
          meta: '{n} ສາຍ · ຜົນປະເມີນ {a} ຄັ້ງ',
          noData: 'ຍັງບໍ່ມີຜົນປະເມີນໃນຊ່ວງນີ້',
          none: 'ບໍ່ມີຂໍ້ທີ່ບໍ່ຜ່ານ',
          foot: 'ສະຖານະ: ຜ່ານ ≥ 90% · ເຝົ້າລະວັງ 75–89% · ບໍ່ຜ່ານ < 75% · ▲▼ ທຽບຊ່ວງກ່ອນ',
          allBU: 'ທຸກ BU',
          averageNiSE: 'ຄະແນນ NiSE ສະເລ່ຍ',
          efficiencyVsH1: 'Eff vs H1',
          multiSkill: 'ຫຼາຍທັກສະ',
          people: 'ຄົນ',
          overview: 'ພາບລວມ',
          scoreByLineCategory: 'ຄະແນນຕາມສາຍ × ໝວດ',
          lineLeader: 'ສາຍ / ຫົວໜ້າສາຍ',
          result: 'ຜົນ',
          topFailed: 'Top 10 ເກນທີ່ບໍ່ຜ່ານ',
          subCriterion: 'ເກນຍ່ອຍ',
          linesFound: 'ສາຍ',
          issueFailureCount: 'ຈຳນວນບໍ່ຜ່ານ',
          issueAffectedLines: 'ສາຍທີ່ຮັບຜົນກະທົບ',
          issueCategory: 'ໝວດ',
          issueDetailSub: 'ລາຍລະອຽດຫົວຂໍ້',
          issueNotes: 'ໝາຍເຫດ'
        }
      },
      daily: {
        title: 'ລາຍງານປະຈຳວັນ',
        summaryTab: 'ສະຫຼຸບປະຈຳວັນ',
        summaryTabShort: 'ປະຈຳວັນ',
        ptpTab: 'ສະຫຼຸບ PTP',
        ptpTabShort: 'PTP',
        tableTitle: 'ລາຍລະອຽດຄະແນນ Audit',
        issuesTitle: 'ຈຸດທີ່ຕ້ອງແກ້ໄຂ (ໃຊ້ລົມໃນປະຊຸມ)',
        submittedLines: 'ສາຍທີ່ສົ່ງຜົນແລ້ວ',
        lineAverage: 'ຄະແນນການປະເມີນ',
        weeklyTrend: 'ແນວໂນ້ມປະຈຳອາທິດ',
        chooseLinesToShow: 'ເລືອກສາຍທີ່ຈະສະແດງ',
        weeklyChartAria: 'ກຣາຟຜົນສາຍປະຈຳອາທິດ. ແກນ X: 7 ມື້. ແກນ Y: ເປີເຊັນຄະແນນ.',
        weeklyPointTitle: '{line} · {date}: {score}%',
        targetLineLabel: 'ເປົ້າໝາຍ {target}%',
        lineAverageAria: 'ຄະແນນສະເລ່ຍ {line} {score}%{details}',
        minimumScore: 'ຄະແນນຕ່ຳສຸດ {score}% ໂດຍ {auditor}',
        maximumScore: 'ຄະແນນສູງສຸດ {score}% ໂດຍ {auditor}',
        lineStatusTitle: '{line} · {status} · {submitted}/{roster} ຜູ້ປະເມີນສົ່ງແລ້ວ',
        pass: 'ຜ່ານ',
        fail: 'ບໍ່ຜ່ານ',
        notAssessed: 'ຍັງບໍ່ກວດ',
        pendingActual: 'ລໍຖ້າປ້ອນ Actual',
        notSubmitted: 'ຍັງບໍ່ສົ່ງ',
        lineAuditor: 'ສາຍ / ຜູ້ປະເມີນ',
        process: 'ຂະບວນການ',
        efficiency: 'ປະສິດທິພາບ',
        quality: 'ຄຸນນະພາບ',
        ptp: 'PTP',
        total: 'ລວມ',
        result: 'ຜົນ',
        categoryWeightTitle: '{category} · ນ້ຳໜັກ {weight}%',
        failedCriteriaTitle: '{category} · {score} / {max} · ກົດເພື່ອເບິ່ງເກນທີ່ບໍ່ຜ່ານ',
        auditorCount: '{count} ຜູ້ປະເມີນ',
        failedTopicsCount: '{count} ຫົວຂໍ້ມີຄົນໃຫ້ບໍ່ຜ່ານ',
        failedByAuditors: '{failed}/{total} ຄົນໃຫ້ບໍ່ຜ່ານ',
        moreTopics: 'ເບິ່ງອີກ {count} ຫົວຂໍ້',
        everyonePassed: 'ທຸກຄົນຜ່ານທຸກເກນ 🎉',
        noResultsToday: 'ຍັງບໍ່ມີຜົນການກວດຂອງມື້ນີ້',
        actualLocked: '🔒 ໝົດເວລາປ້ອນ Actual ຂອງມື້ນີ້ແລ້ວ (ຊ່ອງວ່າງນັບເປັນ 0) · Admin ຍັງແກ້ໄຂໄດ້',
        actualOpen: 'ທຸກຄົນປ້ອນ Actual ໄດ້ · ປ້ອນຄັ້ງດຽວໃຊ້ກັບຜູ້ປະເມີນທຸກຄົນໃນສາຍ (ຜົນທີ່ສົ່ງພາຍຫຼັງຈະໃຊ້ຄ່ານີ້ອັດຕະໂນມັດ) · ແກ້ໄຂໄດ້ທຸກເວລາ',
        auditRecords: '{count} ລາຍການ Audit',
        notInspected: 'ຍັງບໍ່ກວດ',
        resultKPI: 'ຜົນ KPI',
        target: 'ເປົ້າໝາຍ',
        actual: 'ຜົນຈິງ',
        hitRate: 'ອັດຕາບັນລຸ',
        processAverage: 'ຂະບວນການ (ສະເລ່ຍ)',
        editLineActual: 'ປ້ອນ / ແກ້ Actual ຂອງສາຍ',
        viewLineResult: 'ເບິ່ງສະໄລດ໌ຜົນການປະເມີນສາຍ',
        findings: 'ສິ່ງທີ່ພົບ',
        allCategories: 'ທຸກໝວດ',
        viewAllCategories: 'ເບິ່ງທຸກໝວດ',
        closeDetails: 'ປິດ ×',
        scorePercent: 'ໄດ້ {score}%',
        failedCriteria: 'ບໍ່ຜ່ານ {count} ເກນ',
        auditorPagerLabel: 'ປ່ຽນໜ້າລາຍຊື່ສາຍ',
        chartPagerLabel: 'ປ່ຽນໜ້າສາຍ',
        tablePagerLabel: 'ປ່ຽນໜ້າຕາຕະລາງຄະແນນ',
        issuesPagerLabel: 'ປ່ຽນໜ້າຈຸດທີ່ຕ້ອງແກ້',
        passedAll: 'ຜ່ານຄົບ',
        passedCategory: 'ຜ່ານທຸກເກນໃນໝວດນີ້',
        noFailedCriteria: 'ບໍ່ມີເກນທີ່ບໍ່ຜ່ານ',
        exportTitle: 'ລາຍງານປະຈຳວັນ'
      },
      line: {
        title: 'ຜົນການປະເມີນສາຍ',
        allLinesInBU: 'ທຸກສາຍ (BU {bu})',
        noAudits: '{line}: ຍັງບໍ່ມີຜູ້ປະເມີນສົ່ງຜົນວັນທີ {date}',
        improvementLoadFailed: 'ໂຫຼດຂໍ້ມູນ Improvement ບໍ່ໄດ້: {error} (ກວດວ່າ Deploy Code.gs ເວີຊັນຫຼ້າສຸດແລ້ວ)',
        improvementSaved: 'Improvement ✓ ບັນທຶກ {time}',
        noImprovementToday: 'ມື້ນີ້ຍັງບໍ່ມີ Improvement',
        export: 'ສົ່ງອອກ PNG',
        generating: 'ກຳລັງສ້າງຮູບ…',
        noSlides: 'ຍັງບໍ່ມີສະໄລດ໌ໃຫ້ສົ່ງອອກ',
        stylesheetLoadFailed: 'ໂຫຼດ stylesheet ສຳລັບສົ່ງອອກບໍ່ໄດ້ (ສະຖານະ {status})',
        imageConversionFailed: 'ປ່ຽນສະໄລດ໌ເປັນຮູບບໍ່ໄດ້',
        previewTitle: 'ຕົວຢ່າງສົ່ງອອກ PNG · {count} ສະໄລດ໌',
        previewInstruction: 'ກວດເບິ່ງສະໄລດ໌ກ່ອນຢືນຢັນສົ່ງອອກ',
        confirmExport: 'ຢືນຢັນແລະສົ່ງອອກ PNG',
        exportedTitle: 'ສົ່ງອອກ PNG ແລ້ວ · {count} ສະໄລດ໌',
        downloadHelp: 'ຖ້າໄຟລ໌ບໍ່ດາວໂຫຼດອັດຕະໂນມັດ: ຄລິກຂວາຮູບແລ້ວເລືອກບັນທຶກຮູບ (ມືຖື: ກົດຄ້າງ) · ຂະໜາດ 2560×1440 ເໝາະກັບສະໄລດ໌ PowerPoint',
        lineScore: 'ຄະແນນສາຍ',
        lineScoreAverage: 'ຄະແນນສາຍສະເລ່ຍຈາກ {count} ຜູ້ປະເມີນ',
        beforeAfterImprovement: 'ກ່ອນ → ຫຼັງປັບປຸງ',
        processAudit: 'ກວດປະເມີນຂະບວນການ',
        efficiency: 'ປະສິດທິພາບ',
        quality: 'ຄຸນນະພາບ',
        ptp: 'PTP',
        pass: 'ຜ່ານ',
        fail: 'ບໍ່ຜ່ານ',
        target: 'ເປົ້າໝາຍ ≥ {target}%',
        auditorRange: 'ຊ່ວງຄະແນນຜູ້ປະເມີນ',
        spread: 'ຫ່າງກັນ {score} ຄະແນນ',
        submitted: 'ສົ່ງແລ້ວ',
        auditors: 'ຜູ້ປະເມີນ',
        scoreByCategory: 'ຄະແນນຕາມໝວດ',
        averageDashedTarget: '(ສະເລ່ຍ · ເສັ້ນປະ = ເປົ້າໝາຍ {target}%)',
        auditorResults: 'ຜົນຕາມຜູ້ປະເມີນ',
        beforeImprovement: '(ກ່ອນປັບປຸງ)',
        process: 'ຂະບວນການ',
        total: 'ລວມ',
        result: 'ຜົນ',
        notSubmitted: 'ຍັງບໍ່ສົ່ງ',
        topIssues: 'ບັນຫາທີ່ພົບຫຼາຍ',
        failedAuditors: '(ຈຳນວນຜູ້ປະເມີນທີ່ໃຫ້ບໍ່ຜ່ານ)',
        allAuditorsPassed: 'ຜູ້ປະເມີນທຸກຄົນຜ່ານທຸກເກນ',
        kpiActualUpdated: 'ອັບເດດ Actual ຂອງ KPI ແລ້ວ',
        shopfloorFacilitators: 'ຜູ້ປະສານງານໜ້າງານ',
        totalFormula: 'ລວມ = Efficiency hit×15% + Quality hit×15% + PTP hit×20% + Process×50% · NiSE V2 · {time}',
        before: 'ກ່ອນ',
        after: 'ຫຼັງປັບປຸງ',
        criteriaFixed: 'ເກນທີ່ແກ້ໄຂແລ້ວ',
        criteriaStillOpen: 'ຍັງຄ້າງ',
        criteriaFixedInTopics: 'ແກ້ໄຂແລ້ວ {criteria} ເກນ ໃນ {topics} ຫົວຂໍ້ · ຍັງເຫຼືອ {open} ເກນ',
        keyImprovements: 'ການປັບປຸງສຳຄັນ',
        allCriteriaPassed: 'ຜ່ານທຸກເກນ',
        improvementSummary: 'ສະຫຼຸບການປັບປຸງ',
        bestGain: 'ປັບປຸງດີຂຶ້ນຫຼາຍທີ່ສຸດ',
        criteriaPassedAllAuditors: 'ເກນທີ່ຜູ້ປະເມີນທຸກຄົນໃຫ້ຜ່ານ',
        improvementActualImproved: 'Actual KPI ດີຂຶ້ນຫຼັງ workshop',
        noChecklistChanges: 'ບໍ່ມີການປ່ຽນເກນໃນ Checklist',
        categoryBeforeAfterHint: '(ສີເທົາ = ກ່ອນ · ສີ = ຫຼັງ · ເສັ້ນປະ = {target}%)',
        so: 'SO',
        product: 'ສິນຄ້າ',
        style: 'ສະໄຕລ໌',
        submittedCount: 'ສົ່ງແລ້ວ {submitted}/{roster} ຜູ້ປະເມີນ',
        scorePoints: '{score} ຄະແນນ'
      }
    },
    assessment: {
      ui: {
        "back": "‹ ເລືອກສາຍ",
        "sum": "ສະຫຼຸບຄະແນນ",
        "reset": "ລຶບຄະແນນ",
        "save": "ບັນທຶກຜົນການປະເມີນ",
        "pass": "ຜ່ານ",
        "fail": "ບໍ່ຜ່ານ",
        "passAll": "ຜ່ານທັງໝວດ",
        "answered": "ຕອບແລ້ວ {a}/{n} ຂໍ້",
        "pickLine": "— ເລືອກສາຍການຜະລິດ —",
        "auditorPlaceholder": "ຊື່ຜູ້ປະເມີນ",
        "guideTitle": "ວິທີປະເມີນ:",
        "guideText": "ໝາຍ ☐ ເກນທີ່ຜ່ານ — ລະບົບຄິດໄລ່ຄະແນນໃຫ້ອັດຕະໂນມັດ · ແຕ່ລະຫົວຂໍ້ສູງສຸດ 2 ຄະແນນ ແບ່ງຕາມສັດສ່ວນເກນທີ່ຜ່ານ (ເຊັ່ນ 4 ເກນ ຜ່ານ 3 = 1.5) · ເກນທີ່ໝາຍ (X) ໃຫ້ຂຽນສາເຫດ ແລະ ຖ່າຍຮູບຢືນຢັນ",
        "department": "ພະແນກ",
        "resultKPI": "ຜົນ KPI",
        "target": "ເປົ້າໝາຍ",
        "actual": "ຜົນຕົວຈິງ",
        "hitRate": "ອັດຕາບັນລຸ",
        "weighted": "ຖ່ວງນ້ຳໜັກ",
        "total": "ລວມ",
        "result": "ຜົນໄດ້ຮັບ",
        "line": "ສາຍການຜະລິດ",
        "evaluationDate": "ວັນປະເມີນ",
        "auditor": "ຜູ້ປະເມີນ",
        "auditType": "ປະເພດການກວດ",
        "selfAssessment": "ປະເມີນຕົນເອງ",
        "efficiency": "ປະສິດທິພາບ -15%",
        "quality": "ຄຸນນະພາບ -15%",
        "ptp": "PTP -20%",
        "processAudit": "ການກວດປະເມີນຂະບວນການ -50%",
        "efficiencyH1": "ປະສິດທິພາບ H1 (%)",
        "multiskillActual": "ທັກສະຫຼາຍດ້ານ (ຜົນຈິງ)",
        "headcount": "ຈຳນວນພະນັກງານ",
        "checklistTitle": "ແບບກວດປະເມີນຂະບວນການ NiSE",
        "findings": "ສິ່ງທີ່ພົບ",
        "score": "ຄະແນນ",
        "fullMarks": "ຄະແນນເຕັມ",
        "category": "ໝວດ",
        "note": "ໝາຍເຫດ {code}",
        "photo": "ຮູບປະກອບ {code}",
        "photoTitle": "ຮູບ {code} · {count}/{max}",
        "addPhoto": "ເພີ່ມຮູບ",
        "takePhoto": "ຖ່າຍຮູບ",
        "chooseFromLibrary": "ເລືອກຈາກຄັງຮູບ",
        "cancel": "ຍົກເລີກ",
        "done": "ສຳເລັດ",
        "deletePhoto": "ລຶບຮູບ",
        "photoAlt": "ຮູບທີ {number}",
        "deletePhotoConfirm": "ລຶບຮູບທີ {number}?",
        "maxPhotosReached": "ແຕ່ລະຫົວຂໍ້ເພີ່ມໄດ້ສູງສຸດ {max} ຮູບ",
        "imageOpenFailed": "ເປີດຮູບບໍ່ໄດ້",
        "readOnlyMessage": "ໂໝດອ່ານຢ່າງດຽວ: ທ່ານສາມາດລອງປະເມີນໄດ້ ແຕ່ບໍ່ສາມາດບັນທຶກຜົນໄດ້.",
        "readOnlyTitle": "ເວັບໄຊແບບອ່ານຢ່າງດຽວນີ້ບໍ່ສາມາດບັນທຶກຜົນໄດ້.",
        "needAuditorFirst": "ປ້ອນຊື່ເພື່ອໃຫ້ທີມຮູ້ວ່າໃຜເປັນຜູ້ປະເມີນແຕ່ລະຂໍ້.",
        "requiredFields": "ກະລຸນາປ້ອນສາຍການຜະລິດ, ວັນປະເມີນ ແລະ ຜູ້ປະເມີນກ່ອນບັນທຶກ.",
        "unscoredWarning": "ມີ {count} ຂໍ້ທີ່ຍັງບໍ່ໄດ້ໝາຍ ({codes}) ແລະຈະໄດ້ 0 ຄະແນນ. ຖ້າຖືກຕ້ອງ ໃຫ້ເລືອກ “ບັນທຶກ” ອີກຄັ້ງ.",
        "unpassedNeedEvidence": "ກະລຸນາໃສ່ເຫດຜົນ ຫຼື ຮູບຫຼັກຖານສຳລັບ {count} ຂໍ້ທີ່ບໍ່ຜ່ານ ({codes}) ກ່ອນບັນທຶກ.",
        "clearTeamScoresConfirm": "ລ້າງຄະແນນປະເມີນຮ່ວມຂອງ {line} ຫຼືບໍ່?",
        "saveFailed": "ບັນທຶກບໍ່ສຳເລັດ: {error}",
        "savedKPI": "ບັນທຶກຜົນຕົວຈິງແລ້ວ",
        "pickAuditor": "— ເລືອກຜູ້ປະເມີນ —",
        "otherAuditor": "ອື່ນໆ (ປ້ອນຊື່)",
        "todayAuto": "ຕັ້ງເປັນວັນປັດຈຸບັນອັດຕະໂນມັດ",
        "efficiencyTarget": "ເປົ້າໝາຍປະສິດທິພາບ",
        "efficiencyActual": "ຜົນຈິງປະສິດທິພາບ",
        "qualityTarget": "ເປົ້າໝາຍຄຸນນະພາບ",
        "qualityActual": "ຜົນຈິງຄຸນນະພາບ",
        "ptpTarget": "ເປົ້າໝາຍ PTP",
        "ptpActual": "ຜົນຈິງ PTP",
        "efficiencyName": "ປະສິດທິພາບ",
        "qualityName": "ຄຸນນະພາບ",
        "ptpName": "PTP",
        "processName": "ຂະບວນການ",
        "resultTitle": "ຜົນການກວດ",
        "resultSaved": "ບັນທຶກຜົນແລ້ວ · {line}",
        "findingsCount": "ບໍ່ຜ່ານ {count} ເກນ",
        "kpiIncompleteWarning": "ຍັງມີ Actual ບໍ່ຄົບ · Total ຄຳນວນຈາກຂໍ້ມູນທີ່ປ້ອນແລ້ວ · ສາມາດເພີ່ມ Actual ພາຍຫຼັງໃນລາຍງານປະຈຳວັນ > ຕາມໄລນ໌",
        "todayReport": "ເບິ່ງລາຍງານມື້ນີ້",
        "nextLine": "ກວດໄລນ໌ຖັດໄປ",
        "teamMemberTitle": "{name} · ໝາຍແລ້ວ {count} ຂໍ້",
        "me": "(ຂ້ອຍ)",
        "teamHint": "ກວດຮ່ວມກັນໄດ້ໂດຍເປີດໄລນ໌ ແລະວັນທີດຽວກັນໃນມືຖືອີກເຄື່ອງ",
        "syncing": "ກຳລັງຊິງຄ໌…",
        "synced": "✓ ຊິງຄ໌ແລ້ວ",
        "syncFailed": "ສົ່ງບໍ່ສຳເລັດ · ກຳລັງລອງໃໝ່",
        "syncOffline": "ອອບລາຍ · ຈະຊິງຄ໌ເມື່ອກັບມາເຊື່ອມຕໍ່",
        "savedByOtherTitle": "ບັນທຶກຜົນແລ້ວ · {line}",
        "savedByOtherMessage": "{auditor} ບັນທຶກຜົນກວດຂອງທີມເມື່ອ {time} ໂມງ.",
        "lineSelection": "ກັບໄປໜ້າເລືອກໄລນ໌",
        "calculationNote": "Total = Efficiency hit × 15% + Quality hit × 15% + PTP hit × 20% + Process × 50% · Hit = Actual ÷ Target (ສູງສຸດ 100%) · ຜ່ານ ≥ 90% · ບໍ່ຜ່ານ < 90%"
      },
      "sections": {
        "6S": "6S",
        "SW": "ມາດຕະຖານການເຮັດວຽກ",
        "LM": "ການຄຸ້ມຄອງສາຍການຜະລິດ",
        "VM": "ການຄຸ້ມຄອງດ້ວຍສາຍຕາ",
        "MM": "ການຄຸ້ມຄອງກຳລັງຄົນ",
        "QM": "ການຄຸ້ມຄອງຄຸນນະພາບ",
        "PR": "ຜົນການດຳເນີນງານ",
        "KN": "ຄວາມຮູ້"
      },
      "topics": {
        "1": {
          "title": "ໂຕະປ້ອນວຽກ / ຈຸດປ້ອນວຽກ",
          "subtitle": "6S ວັດຖຸດິບ"
        },
        "2": {
          "title": "ຈັກຫຍິບ / ໂຕະ QC",
          "subtitle": "6S ຈຸດເຮັດວຽກ"
        },
        "3": {
          "title": "ທ້າຍສາຍ / ບັນຈຸກ່ອງ",
          "subtitle": "6S ພື້ນທີ່ທ້າຍສາຍ"
        },
        "4": {
          "title": "ພື້ນ / ຈຸດເກັບ",
          "subtitle": "6S ທາງຍ່າງ"
        },
        "5": {
          "title": "ທຸກພື້ນທີ່ / ຈັກ",
          "subtitle": "ທຳຄວາມສະອາດ / ບຳລຸງຮັກສາ (PM)"
        },
        "6": {
          "title": "ຕູ້ເຄື່ອງມື / ທະບຽນ",
          "subtitle": "ເຄື່ອງມືໂລຫະ / ຕົວຢ່າງ"
        },
        "7": {
          "title": "ພະນັກງານ",
          "subtitle": "ຄວາມປອດໄພ"
        },
        "8": {
          "title": "ຈຸດ CTQ / QA",
          "subtitle": "CTQ / FMEA"
        },
        "9": {
          "title": "ທຸກຈຸດ / NiSE",
          "subtitle": "ມາດຕະຖານການເຮັດວຽກ"
        },
        "10": {
          "title": "NiSE / Layout",
          "subtitle": "BL2 / TT ມາດຕະຖານ"
        },
        "11": {
          "title": "NiSE / ໜ້າງານ",
          "subtitle": "BL3 / ກຳລັງຄົນ"
        },
        "12": {
          "title": "ຈຸດແບ່ງວຽກ",
          "subtitle": "ການດຸ່ນດ່ຽງສາຍ"
        },
        "13": {
          "title": "ທຸກຈຸດ / NiSE",
          "subtitle": "ຈັບເວລາ / AMV"
        },
        "14": {
          "title": "ດຸ່ນດ່ຽງໃໝ່ BL 3",
          "subtitle": "ປັບການດຸ່ນດ່ຽງສາຍ"
        },
        "15": {
          "title": "ທຸກຈຸດ / Scan",
          "subtitle": "ປ້ອນວຽກ / WIP"
        },
        "16": {
          "title": "ຫົວໜ້າສາຍ / ແຜນ",
          "subtitle": "ການສົ່ງມອບ / OTD"
        },
        "17": {
          "title": "ສາຍ / ໂຕະ QC",
          "subtitle": "ສາຍຕາ / ປ້າຍ"
        },
        "18": {
          "title": "ສາຍ / Dashboard",
          "subtitle": "ຈຸດຄໍຂວດ"
        },
        "19": {
          "title": "ສາຍ / ຫົວໜ້າສາຍ",
          "subtitle": "Andon"
        },
        "20": {
          "title": "ສາຍ / ≥5 ຈຸດ",
          "subtitle": "ເປົ້າໝາຍ / ຜົນຜະລິດ"
        },
        "21": {
          "title": "TN / SS / ພະນັກງານ",
          "subtitle": "ຝຶກ CTQ / ທັກສະຫຼັກ"
        },
        "22": {
          "title": "CSA / SS / NiSE",
          "subtitle": "ຫຼາຍທັກສະ"
        },
        "23": {
          "title": "Inline / Center",
          "subtitle": "Jumper"
        },
        "24": {
          "title": "ພະນັກງານ",
          "subtitle": "ກວດກາຕົນເອງ"
        },
        "25": {
          "title": "QC ທ້າຍສາຍ",
          "subtitle": "Endline QC"
        },
        "26": {
          "title": "SS / TN / QA",
          "subtitle": "ຕິດຕາມຄຸນນະພາບ"
        },
        "27": {
          "title": "QC / ວຽກລໍແກ້",
          "subtitle": "ແກ້ວຽກ / Aging"
        },
        "28": {
          "title": "ທ້າຍສາຍ",
          "subtitle": "Pre-final QA"
        },
        "29": {
          "title": "TV / BL3",
          "subtitle": "ປະສິດທິພາບ"
        },
        "30": {
          "title": "ສຳພາດໜ້າງານ",
          "subtitle": "ຄວາມເຂົ້າໃຈຂອງ SS/TN"
        },
        "31": {
          "title": "TN / PE / GSD",
          "subtitle": "ກະກຽມແບບ BL1"
        }
      },
      "items": {
        "item_1_1": {
          "criterion": "ໂຕະປ້ອນວຽກສະອາດ ມີແຕ່ວຽກ S/O–Style ປັດຈຸບັນ; ເຄິ່ງສຳເລັດຮູບ/ອຸປະກອນເສີມ ພຽງພໍສຳລັບຊົ່ວໂມງຕໍ່ໄປ"
        },
        "item_1_2": {
          "criterion": "ຈຸດປ້ອນວຽກມີປ້າຍຊັດເຈນ ແລະ ເຄິ່ງສຳເລັດຮູບຖືກຕ້ອງຕາມ Visual"
        },
        "item_2_1": {
          "criterion": "ໂຕະຈັກ ແລະ ໂຕະ QC ສະອາດ"
        },
        "item_2_2": {
          "criterion": "ບໍ່ມີສິ່ງຂອງເກີນ, ດ້າຍ ຫຼື ເອກະສານຂອງແບບອື່ນ"
        },
        "item_2_3": {
          "criterion": "ຈັກພ້ອມໃຊ້ງານ ບໍ່ມີຝຸ່ນ/ຂີ້ໝ້ຽງ ແລະ ບໍ່ມີຈັກນອກແຜນໃນສາຍ"
        },
        "item_3_1": {
          "criterion": "ແຍກຕາມແບບ ແລະ ມີບ່ອນເກັບຊັດເຈນ"
        },
        "item_3_2": {
          "criterion": "ວຽກຢູ່ໃນກ່ອງເທິງພາເລັດ ບໍ່ວາງກັບພື້ນ"
        },
        "item_3_3": {
          "criterion": "ວຽກລໍຖ້າບັນຈຸບໍ່ເກີນຍອດຜະລິດຕໍ່ຊົ່ວໂມງ"
        },
        "item_3_4": {
          "criterion": "ບໍ່ມີຝຸ່ນ ແລະ ຂີ້ເຫຍື້ອ"
        },
        "item_4_1": {
          "criterion": "ທາງຍ່າງ (Gangway) ບໍ່ມີສິ່ງກີດຂວາງ"
        },
        "item_4_2": {
          "criterion": "ພື້ນສະອາດ ບໍ່ມີດ້າຍ, ກາວ, ເທບ, ສະຕິກເກີ"
        },
        "item_4_3": {
          "criterion": "ສາຍໄຟ/ລົມ/ທໍ່, WIP, ຂວດນ້ຳ, ຖັງຂີ້ເຫຍື້ອ ຈັດວາງເປັນລະບຽບ"
        },
        "item_5_1": {
          "criterion": "ໃຊ້ຕາຕະລາງທຳຄວາມສະອາດລາຍຊົ່ວໂມງ ລະບຸຜູ້ຮັບຜິດຊອບແຕ່ລະຊົ່ວໂມງ"
        },
        "item_5_2": {
          "criterion": "ທຳຄວາມສະອາດຈັກ 2 ຄັ້ງ/ວັນ"
        },
        "item_5_3": {
          "criterion": "ມີແຜນ ແລະ ບັນທຶກ PM ທີ່ອັບເດດ (ສຸ່ມກວດຢ່າງໜ້ອຍ 3 ຂັ້ນຕອນ)"
        },
        "item_6_1": {
          "criterion": "ມີດຕັດ, ຄີມ, ເຄື່ອງມືໂລຫະ ຂຶ້ນທະບຽນ; ກ່ອງເບີກ–ຄືນເຂັມຕາມມາດຕະຖານ"
        },
        "item_6_2": {
          "criterion": "ຈັດປະເພດ ມີປ້າຍ ຫຍິບໃຊ້ງ່າຍ"
        },
        "item_6_3": {
          "criterion": "ຢືມ–ຄືນ/ຖິ້ມ ຄົບຖ້ວນ ບໍ່ມີສິ່ງຂອງນອກທະບຽນ"
        },
        "item_7_1": {
          "criterion": "ຕິດຕັ້ງແຜ່ນກັນເຂັມຄົບທຸກຈຸດ"
        },
        "item_7_2": {
          "criterion": "ມີດຕັດ/ເຄື່ອງມືແກະດ້າຍ ມັດຕິດກັບຈັກ ສາຍມັດຍາວບໍ່ເກີນ 45 ຊມ"
        },
        "item_7_3": {
          "criterion": "ໃສ່ບັດ, ຖົງມືສະອາດ ບໍ່ເສຍຫາຍ"
        },
        "item_7_4": {
          "criterion": "ສານເຄມີເກັບຮັກສາຖືກຕາມມາດຕະຖານ"
        },
        "item_8_1": {
          "criterion": "ຈຸດ CTQ ກົງກັບ FMEA–BL2–NiSE ກ່ອນຂຶ້ນສາຍ"
        },
        "item_8_2": {
          "criterion": "ມີຕົວຢ່າງ/Mock-up ທີ່ QA ອະນຸມັດກ່ອນຂຶ້ນສາຍ ແລະ ຫົວໜ້າສາຍອະທິບາຍທີ່ມາໄດ້"
        },
        "item_9_1": {
          "criterion": "SWS, OPL, ແຜນຜັງຄຸນນະພາບ ທີ່ QC ອະນຸມັດ ອັບເດດ ແລະ ຄົບຖ້ວນ"
        },
        "item_9_2": {
          "criterion": "ວິດີໂອແນະນຳຄົບທຸກຈຸດ ກົງກັບ GSD V5"
        },
        "item_10_1": {
          "criterion": "ເຮັດ BL2 ລ່ວງໜ້າ 25 ວັນ"
        },
        "item_10_2": {
          "criterion": "ຈຳນວນຄົນ, ຈັກ ແລະ Flow ຖືກຕາມ TT ມາດຕະຖານ"
        },
        "item_10_3": {
          "criterion": "LBR/TT ໃຊ້ເກນອະນຸມັດຕາມ BL standard WI ແລະ LBR ≥ 95%"
        },
        "item_11_1": {
          "criterion": "ເຮັດ BL3 ລ່ວງໜ້າ 16 ວັນ"
        },
        "item_11_2": {
          "criterion": "ຄົນ, ຊື່, ຂັ້ນຕອນ, ຈັກ ແລະ layout ຕົວຈິງ ກົງກັບ BL2/BL3 ແລະ LBR ≥ 90%"
        },
        "item_12_1": {
          "criterion": "ເຮັດຕາມ BL3 ບໍ່ຂ້າມຂັ້ນຕອນ ບໍ່ຍ້າຍວຽກນອກແຜນ"
        },
        "item_12_2": {
          "criterion": "ມີບັນທຶກການຝຶກຫຼາຍທັກສະ ແລະ ມອບໝາຍວຽກຕົວຈິງຕາມເປົ້າໝາຍ"
        },
        "item_13_1": {
          "criterion": "ຂໍ້ມູນຈັບເວລາອັບເດດ (ສຸ່ມກວດ 3 ຂັ້ນຕອນ)"
        },
        "item_13_2": {
          "criterion": "ທຸກຈຸດເປັນ AMV ບໍ່ມີ HT"
        },
        "item_13_3": {
          "criterion": "TT ຕົວຈິງປະຈຳວັນ ກົງກັບ BL3 Forecast ແລະ ເປົ້າໝາຍ"
        },
        "item_14_1": {
          "criterion": "ອັບເດດ Performance ແລະ ດຸ່ນດ່ຽງໃໝ່ ≥ 1 ຄັ້ງ/ອາທິດ"
        },
        "item_14_2": {
          "criterion": "ທົບທວນ layout ໜ້າງານທຸກວັນ ໃຫ້ສອດຄ່ອງກັບ Bullet 3"
        },
        "item_15_1": {
          "criterion": "ຄວບຄຸມ WIP ຕົ້ນສາຍບໍ່ຕ່ຳກວ່າ 1 ຊົ່ວໂມງ ທຸກຊົ່ວໂມງ"
        },
        "item_15_2": {
          "criterion": "ຄວບຄຸມການປ້ອນວຽກທຸກຊົ່ວໂມງຕາມ Target Load"
        },
        "item_15_3": {
          "criterion": "ວັດ WIP ທຸກຈຸດ ການໄຫຼສະໝ່ຳສະເໝີ 3–5 ຊິ້ນ"
        },
        "item_15_4": {
          "criterion": "ຈຳນວນ scan ບັນຈຸກ່ອງຕໍ່ຊົ່ວໂມງ ກົງກັບຈຳນວນ QC Pass"
        },
        "item_16_1": {
          "criterion": "ຫົວໜ້າສາຍຄິດໄລ່ TT/Eff ການສົ່ງມອບໄດ້ ແລະ ປຽບທຽບສະຖານະແບບກັບແຜນສົ່ງມອບໄດ້ຖືກຕ້ອງ"
        },
        "item_17_1": {
          "criterion": "SS/TN/MC/Jumper/CE/QA ໃສ່ເສື້ອສີຕາມມາດຕະຖານ"
        },
        "item_17_2": {
          "criterion": "ມີປ້າຍຈຸດປ້ອນວຽກ, ຈຸດ CTQ ແລະ ຈຸດຄຸນນະພາບ QC"
        },
        "item_18_1": {
          "criterion": "ປ້າຍຈຸດຄໍຂວດຊັດເຈນ ກົງກັບ TV Dashboard ແລະ ອັບເດດທຸກຊົ່ວໂມງຕາມ Current WIP"
        },
        "item_18_2": {
          "criterion": "ປ້າຍຈຸດ CTQ ຊັດເຈນ ກົງກັບ Top 3 ຂໍ້ບົກພ່ອງໃນ Dashboard ແລະ ອັບເດດທຸກຊົ່ວໂມງ"
        },
        "item_18_3": {
          "criterion": "ຫົວໜ້າສາຍຊີ້ຈຸດຄໍຂວດ ແລະ ອະທິບາຍແຜນແກ້ໄຂໄດ້"
        },
        "item_19_1": {
          "criterion": "ໃຊ້ Andon ຕາມລະບົບ (ສຽງ/ໄຟ/Mobile) ອະທິບາຍວິທີເອີ້ນຂໍຄວາມຊ່ວຍເຫຼືອ ແລະ ຕອບສະໜອງໄດ້ຖືກຕ້ອງ ອ້າງອີງ ANDON report"
        },
        "item_20_1": {
          "criterion": "ກະດານເປົ້າໝາຍລາຍຊົ່ວໂມງ ກົງກັບ TV Dashboard ແລະ TT (ກວດ ≥ 5 ຈຸດ ພະນັກງານຕອບເປົ້າໝາຍໄດ້ຖືກ)"
        },
        "item_21_1": {
          "criterion": "ມີແຜນ/ບັນທຶກການຝຶກ CTQ ແລະ ທັກສະທຸກຂັ້ນຕອນ (≥ 60% Eff) ກ່ອນ QCO"
        },
        "item_21_2": {
          "criterion": "ມີບັນທຶກຜົນຊິ້ນທຳອິດ ແລະ ຕິດຕາມ 3 ວັນຫຼັງ QCO"
        },
        "item_22_1": {
          "criterion": "ມີແຜນ ແລະ ບັນທຶກການຝຶກ CSA ສຳລັບຈຸດ CTQ ແລະ ຈຸດຄໍຂວດ"
        },
        "item_22_2": {
          "criterion": "ຕິດຕາມຜົນຫຼາຍທັກສະທຽບກັບເປົ້າໝາຍ NiSE 35% Filled rate"
        },
        "item_22_3": {
          "criterion": "ຫົວໜ້າສາຍອະທິບາຍຜົນໄດ້"
        },
        "item_23_1": {
          "criterion": "Jumper inline/center ມີທັກສະເໝາະກັບ Product type A, B ຂອງສາຍ"
        },
        "item_23_2": {
          "criterion": "ເຮັດວຽກຕາມທັກສະທີ່ມີ ບໍ່ປະຈຳຢູ່ຂັ້ນຕອນດຽວ"
        },
        "item_24_1": {
          "criterion": "ພະນັກງານຫຍິບກວດກາຕົນເອງ (ISQ) ກ່ອນສົ່ງຕໍ່ຂັ້ນຕອນຕໍ່ໄປ"
        },
        "item_25_1": {
          "criterion": "ກວດຕາມຂັ້ນຕອນ GICA standard inspection"
        },
        "item_25_2": {
          "criterion": "ບັນທຶກຂໍ້ບົກພ່ອງຖືກຕ້ອງໃນແທັບເລັດ QR tag/ບັດກົງກັບອຸປະກອນ ຂໍ້ມູນ QC-reject ອັບເດດ"
        },
        "item_25_3": {
          "criterion": "ບັນທຶກຈຳນວນ QC pass ຕໍ່ເນື່ອງທຸກຊົ່ວໂມງ"
        },
        "item_26_1": {
          "criterion": "Inline QA ກວດທຸກ 2 ຊົ່ວໂມງຕາມ NiSE ເນັ້ນ Top 3 ຂໍ້ບົກພ່ອງຈາກ QC ທ້າຍສາຍ ແລະ CTQ"
        },
        "item_26_2": {
          "criterion": "Inline Audit ບັນທຶກບັນຫາຕາມຄວາມເປັນຈິງ"
        },
        "item_26_3": {
          "criterion": "ຕິດຕາມວຽກເສຍຈົນແກ້ແລ້ວ ແລະ ກວດຄືນ ບັນຫາບໍ່ຂ້າມໄປຊົ່ວໂມງຕໍ່ໄປ"
        },
        "item_27_1": {
          "criterion": "ຫົວໜ້າສາຍຈັດການວຽກແກ້ທຸກຊົ່ວໂມງ ບໍ່ເກີນ 60 ນາທີ ແລະ ຈຳນວນຄ້າງຢູ່ໃນຂອບເຂດທີ່ອະນຸຍາດ"
        },
        "item_28_1": {
          "criterion": "ກວດຕາມມາດຕະຖານ Pre-final ທີ່ອະນຸມັດ"
        },
        "item_28_2": {
          "criterion": "ມີຜົນການກວດ ການຈັດການວຽກບໍ່ຜ່ານ ແລະ ສື່ສານຊັດເຈນ"
        },
        "item_29_1": {
          "criterion": "ຜົນຕົວຈິງໃນ TV ≥ BL3 ແລະ ດີຂຶ້ນ ≥ 1% ຕາມຊ່ວງເວລາປັດຈຸບັນ"
        },
        "item_30_1": {
          "criterion": "ອະທິບາຍ BL1/2/3, TV ແລະ CTQ ໄດ້"
        },
        "item_30_2": {
          "criterion": "ບອກຂັ້ນຕອນທີ່ດຸ່ນດ່ຽງ ຊື່ຄົນ ແລະ ຜົນຜະລິດ/ຊົ່ວໂມງ ກົງກັບ NiSE ໄດ້"
        },
        "item_30_3": {
          "criterion": "ຊີ້ Gap ແລະ ຜູ້ຮັບຜິດຊອບແກ້ໄຂໄດ້"
        },
        "item_31_1": {
          "criterion": "ແຜນ BL1/GSD ລ່ວງໜ້າ 30 ວັນ"
        },
        "item_31_2": {
          "criterion": "QCO Style file (SWS/OPL/GSD VDO), Techpack, Customer comments ຄົບຖ້ວນ ແລະ ພ້ອມໃຊ້"
        }
      },
      print: {
          "line": "ສາຍການຜະລິດ",
          "leader": "ຫົວໜ້າສາຍ",
          "date": "ວັນທີ",
          "auditor": "ຜູ້ປະເມີນ",
          "target": "ເປົ້າໝາຍ",
          "actual": "ຕົວຈິງ",
          "proc": "Process Audit 50%",
          "total": "Total / ຜົນ",
          "pass": "ຜ່ານ",
          "fail": "ບໍ່ຜ່ານ",
          "no": "ຂໍ້",
          "topic": "ຈຸດກວດ · ຫົວຂໍ້",
          "crit": "ເກນຍ່ອຍ (ໝາຍແຕ່ລະຂໍ້)",
          "rm": "ໝາຍເຫດ / ຫຼັກຖານ",
          "sum": "ສະຫຼຸບຄະແນນ",
          "passMin": "ຜ່ານ (≥ 90%)",
          "mgr": "ຜູ້ຈັດການ",
          "foot": "Total = Eff hit × 15% + Quality hit × 15% + PTP hit × 20% + Process × 50% · ຜ່ານ ≥ 90% · ບໍ່ຜ່ານ < 90% · ຄະແນນຫົວຂໍ້ຄິດຕາມສັດສ່ວນເກນຍ່ອຍທີ່ຜ່ານ",
          "processLabel": "ຂະບວນການ",
          "totalLabel": "ລວມ",
          "resultLabel": "ຜົນໄດ້ຮັບ"
        }
    }
  };
  catalogs.lo.executive = {
    title: 'ສະຫຼຸບສຳລັບຜູ້ບໍລິຫານ',
    t1: 'ສະຫຼຸບສຳລັບຜູ້ບໍລິຫານ',
    t2: 'ຄະແນນຕາມ BU × ໝວດ ແລະ ບັນຫາສຳຄັນ',
    t3: 'ແນວໂນ້ມຄະແນນ NiSE ແລະ ທັກສະຫຼາຍດ້ານຕາມ BU',
    t4: 'ຈັດອັນດັບສາຍຕົວແບບ',
    nise: 'ຄະແນນການກວດ',
    auditScore: 'ຄະແນນການກວດ',
    coverage: 'ຄວາມຄອບຄຸມ',
    coverageTip: 'ຈຳນວນສາຍທີ່ມີຜົນປະເມີນ / ຈຳນວນສາຍທີ່ເປີດໃຊ້',
    passS: 'ສາຍທີ່ຜ່ານ',
    pass: 'ສາຍທີ່ຜ່ານ (≥ 90%)',
    asm: 'ຜົນປະເມີນ',
    eff: 'Eff ທຽບກັບ H1',
    ms: 'ທັກສະຫຼາຍດ້ານ',
    lines: 'ສາຍ',
    times: 'ຄັ້ງ',
    vs: 'ທຽບກັບ {p}',
    days: 'ມື້ທີ່ປະເມີນ',
    top: '5 ບັນຫາທີ່ພົບຫຼາຍທີ່ສຸດທົ່ວບໍລິສັດ',
    fail: 'ບໍ່ຜ່ານ {n} ຄັ້ງ · {b} BU',
    bu: 'BU',
    line: 'ສາຍ',
    leader: 'ຫົວໜ້າສາຍ',
    res: 'ຜົນໄດ້ຮັບ',
    ok: 'ຜ່ານ',
    ng: 'ບໍ່ຜ່ານ',
    nod: 'ບໍ່ມີຂໍ້ມູນ',
    foot: 'NiSE Assessment · ປະເມີນຕົນເອງ · ຜ່ານ ≥ 90%',
    cat: 'ໝວດ',
    avg: 'ສະເລ່ຍ',
    none: 'ບໍ່ມີຜົນປະເມີນໃນຊ່ວງນີ້',
    allBU: 'ທຸກ BU',
    ui: {
      week: 'ອາທິດ',
      weekShort: 'ອາທິດ {number}',
      month: 'ເດືອນ',
      chooseWeek: 'ເລືອກອາທິດ',
      previousWeek: 'ອາທິດກ່ອນ',
      nextWeek: 'ອາທິດຖັດໄປ',
      today: 'ມື້ນີ້',
      chooseDate: 'ເລືອກວັນທີ',
      applyWeek: 'ນຳໃຊ້ອາທິດ',
      reportPeriod: 'ຊ່ວງລາຍງານ',
      previous: 'ກ່ອນໜ້າ',
      next: 'ຖັດໄປ',
      export: 'ສົ່ງອອກ',
      downloadPng: 'ດາວໂຫຼດຮູບ (PNG)',
      pdfSlides: 'PDF ນຳສະເໜີ (4 ໜ້າ)',
      range: 'ສະແດງ {from}–{to} ຈາກ {total} ສາຍ',
      page: 'ໜ້າ {current} / {total}',
      rankPagination: 'ປ່ຽນໜ້າຈັດອັນດັບສາຍ',
      howCalculated: 'ວິທີຄິດໄລ່',
      target: 'ເປົ້າໝາຍ',
      niSETrend: 'ຄະແນນ NiSE',
      multiSkillTrend: 'ທັກສະຫຼາຍດ້ານ',
      chartAria: '{title} ຕາມ BU; ແກນຕັ້ງ 0 ຫາ 100 ເປີເຊັນ; ເສັ້ນປະແມ່ນເປົ້າໝາຍ {target} ເປີເຊັນ',
      chartPoint: '{bu} · {period} · {score}%'
    },
    modal: {
      passingTitle: 'ສາຍທີ່ຜ່ານ',
      passingSummary: '{count} ສາຍຜ່ານໃນຊ່ວງທີ່ເລືອກ',
      latestAudit: 'ຜົນກວດລ່າສຸດ',
      score: 'ຄະແນນ',
      noPassing: 'ບໍ່ມີສາຍທີ່ຜ່ານໃນຊ່ວງນີ້',
      auditTitle: 'ຄະແນນການກວດຕາມ BU',
      auditSub: 'ຊ່ວງປັດຈຸບັນ · ຄະແນນ BU ທີ່ໃຊ້ຄິດຄ່າສະເລ່ຍລວມ',
      overallAudit: 'ຄະແນນການກວດລວມ',
      totalBUs: 'ຈຳນວນ BU ທັງໝົດ',
      noData: 'ບໍ່ມີຂໍ້ມູນ',
      previous: 'ຊ່ວງກ່ອນ',
      dataStatus: 'ສະຖານະຂໍ້ມູນ',
      zeroInCalculation: 'ນັບເປັນ 0 ໃນການຄິດໄລ່',
      hasAuditData: 'ມີຂໍ້ມູນປະເມີນ',
      noBUData: 'ບໍ່ມີຂໍ້ມູນ BU',
      auditHelpTitle: 'ວິທີຄິດຄະແນນການກວດ',
      auditHelpSub: 'ຄ່າສະເລ່ຍຄະແນນລາຍ BU',
      auditHelpIntro: 'ຄະແນນການກວດລວມແມ່ນຄ່າສະເລ່ຍຂອງທຸກ BU ໃນຊ່ວງທີ່ເລືອກ.',
      auditStep1: 'ຄິດຄະແນນການກວດຂອງແຕ່ລະ BU ຈາກຜົນປະເມີນຂອງ BU ນັ້ນ.',
      auditStep2: 'ຖ້າ BU ບໍ່ມີຂໍ້ມູນ ໃຫ້ໃຊ້ຄ່າ 0.',
      auditStep3: 'ບວກຄະແນນທຸກ BU ແລ້ວຫານດ້ວຍຈຳນວນ BU ທັງໝົດ.',
      auditFormula: 'ຜົນບວກຄະແນນ BU / ຈຳນວນ BU ທັງໝົດ',
      buAuditTitle: 'ລາຍລະອຽດການຄິດຄະແນນ BU',
      buAuditSub: '{bu} · ຊ່ວງທີ່ເລືອກ',
      buAuditOpen: 'ເປີດລາຍລະອຽດຄະແນນການກວດຂອງ {bu} · {score}',
      buAuditorOpen: 'ເປີດລາຍລະອຽດຄະແນນຂອງ {auditor} · {score}',
      buAuditorSub: '{line} · {date} · ຄະແນນ {score}',
      backToBUAudit: 'ກັບໄປລາຍລະອຽດຄະແນນ BU',
      buAuditStep1: 'ສຳລັບແຕ່ລະສາຍແລະວັນທີ ໃຊ້ຜົນລ່າສຸດຂອງ Auditor ແຕ່ລະຄົນ ແລ້ວຫາຄ່າສະເລ່ຍເປັນຄະແນນລາຍສາຍຕໍ່ມື້.',
      buAuditStep2: 'ຄິດຄະແນນສາຍ-ວັນຈາກ KPI ແລະ Process ຕາມນ້ຳໜັກທີ່ກຳນົດ; ລາຍການທີ່ບໍ່ມີຄ່າໃຫ້ນັບເປັນ 0.',
      buAuditStep3: 'ລວມຄະແນນສາຍ-ວັນທັງໝົດ ແລ້ວຫາຄ່າສະເລ່ຍ.',
      lineDays: 'ລາຍການສາຍ-ວັນ',
      scoreSum: 'ຜົນບວກຄະແນນ',
      auditDate: 'ວັນທີ',
      auditors: 'ຈຳນວນ Auditor',
      scorePerAuditor: 'ຄະແນນຂອງ Auditor',
      lineDayScore: 'ຄະແນນສາຍ-ວັນ',
      noLineDayScore: 'ບໍ່ມີຄະແນນ · ນັບເປັນ 0',
      noBUAudits: 'BU ນີ້ບໍ່ມີຜົນກວດໃນຊ່ວງທີ່ເລືອກ.',
      assessmentsTitle: 'ຂໍ້ມູນປະເມີນຕາມ BU',
      assessmentsSub: 'ລາຍການລ່າສຸດຕໍ່ Auditor × ສາຍ × ວັນທີ',
      totalAssessments: 'ຜົນປະເມີນທັງໝົດ',
      buWithData: 'BU ທີ່ມີຂໍ້ມູນ',
      buWithoutData: 'BU ທີ່ບໍ່ມີຂໍ້ມູນ',
      assessments: 'ຜົນປະເມີນ',
      lines: 'ສາຍ',
      assessmentHelpTitle: 'ວິທີນັບຜົນປະເມີນ',
      assessmentHelpSub: 'ລາຍການລ່າສຸດຕໍ່ Auditor × ສາຍ × ວັນທີ',
      assessmentHelpIntro: 'ນັບຜົນກວດລ່າສຸດຂອງແຕ່ລະ Auditor × ສາຍ × ວັນທີໃນຊ່ວງທີ່ເລືອກ.',
      assessmentStep1: 'ໃຊ້ລາຍການລ່າສຸດຂອງແຕ່ລະ Auditor, ສາຍ ແລະ ວັນທີ.',
      assessmentStep2: 'ນັບລາຍການເຫຼົ່ານັ້ນແຍກຕາມ BU.',
      assessmentStep3: 'ບວກຈຳນວນຂອງທຸກ BU ເພື່ອໄດ້ຍອດລວມ.',
      assessmentFormula: 'ຜົນບວກຜົນປະເມີນລາຍ BU',
      efficiencyTitle: 'Efficiency ທຽບກັບ H1 ຕາມ BU',
      efficiencySub: 'ຊ່ວງປັດຈຸບັນ · Efficiency ແລະ H1 ຕາມ BU',
      overallEfficiency: 'Efficiency ລວມ',
      overallH1: 'H1 ລວມ',
      difference: 'ຜົນຕ່າງ',
      efficiency: 'Efficiency',
      diff: 'ຜົນຕ່າງ',
      efficiencyHelpTitle: 'ວິທີຄິດ Eff ທຽບກັບ H1',
      efficiencyHelpSub: 'ປຽບທຽບ Efficiency ກັບ H1',
      efficiencyHelpIntro: 'Eff ທຽບກັບ H1 ແມ່ນການປຽບທຽບ Efficiency ຈິງກັບຄ່າມາດຕະຖານ H1.',
      efficiencyStep1: 'ຄິດ Efficiency ສະເລ່ຍຂອງແຕ່ລະສາຍທີ່ມີຂໍ້ມູນ.',
      efficiencyStep2: 'ຄິດ Efficiency ສະເລ່ຍລວມຈາກສາຍທີ່ມີຂໍ້ມູນ.',
      efficiencyStep3: 'ຄິດ H1 ຈາກຄ່າ H1 ລ່າສຸດຂອງແຕ່ລະສາຍ.',
      efficiencyStep4: 'ຜົນຕ່າງ = Efficiency − H1.',
      efficiencyFormula: 'Efficiency − H1',
      passHelpTitle: 'ວິທີນັບສາຍທີ່ຜ່ານ',
      passHelpSub: 'ຜົນລ່າສຸດຕໍ່ສາຍ',
      passHelpIntro: 'ສາຍທີ່ຜ່ານໃຊ້ຜົນກວດລ່າສຸດຂອງແຕ່ລະສາຍໃນຊ່ວງທີ່ເລືອກ.',
      passStep1: 'ຊອກຫາຜົນກວດລ່າສຸດຂອງແຕ່ລະສາຍ.',
      passStep2: 'ສາຍຜ່ານເມື່ອຄະແນນລ່າສຸດແມ່ນ 90% ຂຶ້ນໄປ.',
      passStep3: 'ນັບສາຍທີ່ຜ່ານທຽບກັບຈຳນວນສາຍທັງໝົດ.',
      passFormula: 'ຈຳນວນສາຍທີ່ຜ່ານທຽບກັບສາຍທັງໝົດ'
    }
  };
  catalogs.lo.manage = {
    lineModel: {
      title: 'ໂມເດວສາຍ',
      description: 'ຂໍ້ມູນສາຍການຜະລິດໂຫຼດຈາກ Supabase · ໜ້ານີ້ສຳລັບເບິ່ງເທົ່ານັ້ນ',
      cardTitle: 'ລາຍການສາຍການຜະລິດ',
      note: 'ຂໍ້ມູນ Line, BU, ຫົວໜ້າສາຍ ແລະ ສະຖານະໂຫຼດຈາກ Supabase · ການແກ້ໄຂຕ້ອງເຮັດຜ່ານຂັ້ນຕອນຈັດການຂໍ້ມູນທີ່ມີສິດ',
      count: '{active} ເປີດໃຊ້ / {total} ລາຍການ',
      line: 'ສາຍ', bu: 'BU', leader: 'ຫົວໜ້າສາຍ', image: 'ຮູບ', status: 'ສະຖານະ',
      noLeader: 'ບໍ່ລະບຸ', noImage: 'ບໍ່ມີຮູບ',
      active: 'ເປີດໃຊ້', inactive: 'ປິດໃຊ້',
      emptyTitle: 'ຍັງບໍ່ມີສາຍການຜະລິດ',
      emptyHint: 'ບໍ່ມີຂໍ້ມູນສາຍການຜະລິດໃນ Supabase',
      imageAlt: 'ຮູບຂອງ {name}',
      loading: 'ກຳລັງໂຫຼດຂໍ້ມູນສາຍການຜະລິດ…',
      loadFailed: 'ໂຫຼດຂໍ້ມູນສາຍການຜະລິດບໍ່ໄດ້: {error}'
    },
    auditors: {
      title: 'ຜູ້ປະເມີນ',
      description: 'ລາຍຊື່ຜູ້ປະເມີນທີ່ໃຊ້ງານໂຫຼດຈາກ Supabase',
      cardTitle: 'ລາຍຊື່ຜູ້ປະເມີນ',
      note: 'ຄລິກ BU ເພື່ອເລືອກຫຼາຍ BU ໄດ້ · ຕົວຢ່າງນີ້ປ່ຽນສະເພາະໜ້ານີ້; ບໍ່ບັນທຶກ ແລະ ຄ່າຈະກັບຄືນເມື່ອໂຫຼດໃໝ່',
      count: '{count} ລາຍການ',
      name: 'ຊື່', employeeId: 'ລະຫັດພະນັກງານ', position: 'ຕຳແໜ່ງ', auditorBU: 'BU ຂອງຜູ້ປະເມີນ',
      emptyTitle: 'ຍັງບໍ່ມີລາຍຊື່ຜູ້ປະເມີນ',
      emptyHint: 'ບໍ່ມີລາຍຊື່ຜູ້ປະເມີນທີ່ໃຊ້ງານໃນ Supabase'
    },
    assessment: {
      title: 'ເກນການປະເມີນ',
      description: 'ເກນປະເມີນສະບັບເຜີຍແຜ່ໂຫຼດຈາກ Supabase',
      cardTitle: 'NiSE Process Checklist',
      note: 'ໜ້ານີ້ສະແດງເກນສະບັບເຜີຍແຜ່ເທົ່ານັ້ນ · ຮັກສາ item ID ເມື່ອຈັດການເວີຊັນເພື່ອຮັກສາຄະແນນເກົ່າ',
      count: '{criteria} ເກນ · {topics} ຫົວຂໍ້',
      id: 'ID', section: 'ພາກ', topic: 'ຫົວຂໍ້', subtitle: 'ຄຳອະທິບາຍຫົວຂໍ້', criterion: 'ເກນຍ່ອຍ', score: 'ຄະແນນ',
      empty: 'ບໍ່ມີເກນປະເມີນສະບັບເຜີຍແຜ່ໃນ Supabase'
    },
    pagination: {
      label: 'ປ່ຽນໜ້າລາຍການ',
      range: 'ສະແດງ {from}–{to} ຈາກ {total} · {pageSize} ລາຍການ/ໜ້າ',
      previous: 'ກ່ອນໜ້າ',
      next: 'ຖັດໄປ',
      page: 'ໜ້າ {current} / {total}'
    },
    admin: {
      access: 'ສິດ Admin',
      loginTitle: 'ເຂົ້າລະບົບ Admin',
      authenticatedTitle: 'ເຂົ້າລະບົບດ້ວຍ Supabase Auth ແລ້ວ',
      signInHint: 'ປ້ອນລະຫັດຜ່ານບັນຊີ Admin ເພື່ອດຳເນີນຕໍ່',
      authenticatedAs: 'ເຂົ້າລະບົບເປັນ {email}',
      cancel: 'ຍົກເລີກ',
      signIn: 'ເຂົ້າລະບົບ',
      signInFailed: 'ເຂົ້າລະບົບ Admin ບໍ່ສຳເລັດ',
      close: 'ປິດ',
      logout: 'ອອກຈາກລະບົບ',
      loginSucceeded: 'ເຂົ້າລະບົບ Admin ສຳເລັດ',
      logoutSucceeded: 'ອອກຈາກລະບົບ Admin ແລ້ວ'
    },
    administration: {
      title: 'ຈັດການບັນຊີ Admin',
      description: 'ເບິ່ງ ແລະ ແກ້ໄຂຂໍ້ມູນບັນຊີ Admin ຂອງທ່ານ',
      profileTitle: 'ຂໍ້ມູນ Admin',
      profileNote: 'ການປ່ຽນອີເມວຕ້ອງຢືນຢັນກ່ອນ. ການເຂົ້າລະບົບດ້ວຍລະຫັດຜ່ານຢ່າງດຽວຈະໃຊ້ອີເມວທີ່ບັນທຶກໃນ browser ນີ້; browser ອື່ນໃຊ້ອີເມວຈາກ supabase-config.js',
      name: 'ຊື່',
      email: 'ອີເມວ',
      saveProfile: 'ບັນທຶກຂໍ້ມູນ',
      passwordTitle: 'ລະຫັດຜ່ານ',
      passwordNote: 'ບໍ່ສາມາດເບິ່ງລະຫັດຜ່ານເກົ່າໄດ້ Supabase Auth ເກັບລະຫັດຜ່ານຢ່າງປອດໄພ; ຢືນຢັນລະຫັດປັດຈຸບັນເພື່ອຕັ້ງລະຫັດໃໝ່',
      currentPassword: 'ລະຫັດຜ່ານປັດຈຸບັນ',
      newPassword: 'ລະຫັດຜ່ານໃໝ່',
      confirmPassword: 'ຢືນຢັນລະຫັດຜ່ານໃໝ່',
      updatePassword: 'ປ່ຽນລະຫັດຜ່ານ',
      profileSaved: 'ອັບເດດຂໍ້ມູນແລ້ວ',
      emailPending: 'ຢືນຢັນການປ່ຽນຜ່ານລິ້ງທີ່ສົ່ງໄປຫາ {email}',
      passwordUpdated: 'ອັບເດດລະຫັດຜ່ານແລ້ວ',
      passwordMismatch: 'ລະຫັດຜ່ານໃໝ່ບໍ່ກົງກັນ',
      passwordTooShort: 'ລະຫັດຜ່ານໃໝ່ຕ້ອງມີຢ່າງນ້ອຍ 8 ຕົວອັກສອນ'
    },
    auditorAuth: {
      title: 'ເຂົ້າລະບົບຜູ້ປະເມີນ',
      description: 'ຢືນຢັນຕົວຕົນເພື່ອເລີ່ມປະເມີນ {line}',
      email: 'ອີເມວ',
      password: 'ລະຫັດຜ່ານ',
      employeeId: 'ລະຫັດພະນັກງານ',
      signIn: 'ເຂົ້າລະບົບ',
      cancel: 'ຍົກເລີກ',
      signInFailed: 'ເຂົ້າລະບົບບໍ່ສຳເລັດ',
      signInRequired: 'ກະລຸນາເຂົ້າລະບົບກ່ອນເລີ່ມການປະເມີນ.',
      lineNotAssigned: 'ບັນຊີຜູ້ປະເມີນນີ້ບໍ່ມີລາຍຊື່ສຳລັບ {line}.',
      signOut: 'ອອກຈາກລະບົບ',
      signOutSucceeded: 'ອອກຈາກບັນຊີຜູ້ປະເມີນແລ້ວ'
    }
  };
})(window);
