(function (root) {
  const catalogs = root.NISE_LOCALES || (root.NISE_LOCALES = {});
  catalogs.en = {
    common: {
      documentTitle: 'NiSE Assessment',
      loading: 'Loading…',
      reportRefreshFailed: 'Could not refresh; showing the saved report.',
      saving: 'Saving…',
      otherBU: 'Other',
      loadFailed: 'Unable to load data: {error}',
      noData: 'No data',
      noDataInPeriod: 'No data in this period',
      globalError: 'An error occurred ({version}): {message}\nPlease send a screenshot to Admin',
      staticDataLoadFailed: 'Unable to load static data ({version}): {error}',
      assessmentLoadFailed: 'Unable to load assessment criteria ({version}): {error}',
      weekNumber: 'Week {number}',
      weekTitle: 'Week {number} ({from}–{to})',
      weekHint: 'Week {number}: {from} – {to}',
      previousWeek: 'Previous week',
      nextWeek: 'Next week',
      chooseWeek: 'Choose week',
      selectDate: 'Select a date',
      today: 'Today',
      selectWeek: 'Select week',
      draftRestored: 'Restored unsaved assessment for {auditor} · {line}',
      weekdays: {
        sunday: 'Sunday', monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday',
        thursday: 'Thursday', friday: 'Friday', saturday: 'Saturday'
      },
      weekdaysShort: {
        sunday: 'Sun', monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed',
        thursday: 'Thu', friday: 'Fri', saturday: 'Sat'
      },
      months: {
        january: 'January', february: 'February', march: 'March', april: 'April',
        may: 'May', june: 'June', july: 'July', august: 'August',
        september: 'September', october: 'October', november: 'November', december: 'December'
      },
      monthsShort: {
        january: 'Jan', february: 'Feb', march: 'Mar', april: 'Apr',
        may: 'May', june: 'Jun', july: 'Jul', august: 'Aug',
        september: 'Sep', october: 'Oct', november: 'Nov', december: 'Dec'
      },
      menu: 'Menu',
      openToolsMenu: 'Open tools menu',
      closeToolsMenu: 'Close tools menu',
      language: 'Language',
      changeLanguage: 'Change language: {language}',
      selectLanguage: 'Select language',
      switchToDarkTheme: 'Switch to dark theme',
      switchToLightTheme: 'Switch to light theme',
      print: 'Print',
      printBlankForm: 'Print blank form (A4)',
      admin: 'Admin',
      version: 'Version'
    },
    nav: {
      assessment: 'Assessment',
      dailyReport: 'Daily report',
      lineResult: 'Line results',
      actionPlan: 'Action plan',
      openActionsCount: 'Open ({count})',
      closedActionsCount: 'Closed ({count})',
      previousOpenActions: 'View open items from previous days',
      summary: 'Summary',
      executive: 'Executive',
      adminMode: 'Admin mode',
      lineModel: 'Line model',
      auditors: 'Auditors',
      assessmentConfig: 'Assessment criteria',
      administration: 'Administration'
    },
    home: {
      selectBU: 'Select BU',
      selectLine: 'Select a line to assess',
      selectAuditor: 'Select your name',
      backToBU: '‹ BU',
      backToLines: '‹ Lines',
      noActiveProductionLines: 'No active production lines',
      noLinesInBU: 'No lines in this BU',
      noLinesYet: 'No lines yet',
      noRegisteredAuditors: 'No auditors are registered for this BU',
      buAssessments: 'Assessed {n}/{m} lines',
      showAllAuditLines: 'Show all audited lines',
      showKpiLines: 'Show KPI lines only',
      webResult: 'Results from WEB {bu}',
      lineNotAssessed: 'Not assessed',
      excludedFromKpi: 'Non - Model Line',
      assessmentCount: '{count} items · {percentage}%',
      dayAuditSummary: '{weekday}, {date}: {count} {unit}{today}',
      lineUnit: 'lines',
      submitted: 'Submitted',
      notSubmitted: 'Not submitted',
      whoHint: 'Tap your photo/name to start assessing {line} · {date}',
      lineNotActive: 'This line is not active',
      lineNotFound: 'Line not found in the Line data',
      qrCode: '▦ QR code for scanning to assess',
      assessmentCountSingular: '{count} item · {percentage}%',
      lineUnitSingular: 'line'
    },
    reports: {
      common: {
        allBU: 'All BU',
        verificationBU: 'Verification · visible to Admin only · excluded from All BU',
        allLines: 'All lines',
        chooseLines: 'Choose lines',
        selectLine: 'Select line',
        previousDay: 'Previous day',
        nextDay: 'Next day',
        export: 'Export',
        previous: 'Previous',
        next: 'Next',
        pageOf: 'Page {current} of {total}',
        showingRange: 'Showing {from}–{to} of {total} lines',
        showingRangeShort: '{from}-{to} of {total}',
        close: 'Close',
        cancel: 'Cancel',
        download: 'Download'
      },
      action: {
        title: 'Action Plan',
        showPhotos: 'Show photos',
        allItems: 'All items',
        onlyWithPhotos: 'Only items with photos',
        allLinesInBU: 'All lines (BU {bu})',
        lineScore: 'Score {score}%',
        auditorCount: 'Auditor count: {count}',
        styleLabel: 'Style',
        salesOrderLabel: 'SO',
        actionsDone: 'Actions done {done}/{total}',
        noMatch: 'No issues match these filters',
        noOpenActions: 'No open issues',
        viewFindingPhotos: 'View all {count} Finding photos',
        noPhoto: 'No photo yet',
        photoAfterFixAlt: 'After-fix photo {number}',
        takePhoto: 'Take photo',
        choosePhoto: 'Photo library',
        deletePhoto: 'Delete photo',
        viewDetails: 'View details for {topic}',
        finding: 'Finding',
        afterFix: 'After fix',
        actionPlaceholder: 'Corrective action',
        showMore: 'Show more text',
        updatedBy: 'Updated {date} · {by}',
        updated: 'Updated {date}',
        ownerPlaceholder: 'Responsible person',
        dueDate: 'Due date · day/month/year · Audit + 3 days',
        closedDate: 'Closure date · no confirmed value',
        statusOpen: 'Open',
        statusProgress: 'In progress',
        statusClose: 'Close',
        close: 'Close',
        openOriginal: 'Open original image',
        savePending: 'Saving…',
        saveSucceeded: '✓ Saved {date}',
        saveFailed: 'Save failed: {error}',
        lineNoAudit: '{line}: no audit result for {date}',
        historyTitle: 'Previously open issues',
        historyAsOf: 'As of {date}',
        historyOpenCount: 'Open issues',
        historyRow: 'Open Action Plan for {line} on {date}',
        pdf: 'Export PDF',
        printTitle: 'NiSE Action Plan {line} {date}'
      },
      period: {
        title: 'Weekly / Monthly Summary',
        week: 'Week',
        month: 'Month',
        reportPeriod: 'Report period',
        date: 'Date',
        selfAssessment: 'Self Assessment',
        weeklySummary: 'Weekly summary',
        monthlySummary: 'Monthly summary',
        allBU: 'All BU',
        scopeSubtitle: '{buPrefix}{lineCount} · {assessmentCount} · Self Assessment',
        lineCount: '{count} lines',
        assessmentCount: '{count} assessments',
        avgAuditScore: 'Average audit score',
        submitted: 'Submitted',
        effVsH1: 'Eff vs H1',
        multiskill: 'Multi-skill',
        categoryAverage: 'Average score by category',
        gradesTitle: 'Line assessment distribution · {count} lines total',
        gradesAria: 'Assessments out of {total} lines: {pass} passed, {fail} failed, {unassessed} not assessed',
        gradeCountTitle: '{status}: {count} lines ({percent}%)',
        pass: 'Passed',
        fail: 'Failed',
        unassessed: 'Not assessed',
        trend: 'Trend',
        trendMonthly: 'Monthly ({count} months)',
        trendWeekly: 'Weekly ({count} weeks)',
        trendAllLines: '· all lines',
        trendAria: 'NiSE, Eff and Multi-skill score trend',
        dailyTrendAria: 'Daily audit score trend',
        target: 'Target {target}%',
        targetLabel: 'Target',
        noData: 'No data yet',
        noLines: 'No lines',
        downloadPng: 'Download image (PNG)',
        pdfSingle: 'PDF slide (16:9)',
        pdfSlides: 'Presentation PDF (4 slides)',
        allLines: 'All lines',
        chooseLines: 'Choose lines',
        chooseLinesCount: 'Choose {count} lines',
        chooseBU: 'Choose BU',
        allBUs: 'All BUs',
        line: 'Line',
        average: 'Average',
        averageShort: 'Avg',
        latest: 'Latest',
        latestShort: 'Latest',
        noDifference: 'No difference',
        multiSkill: 'Multi-skill',
        multiSkillShort: 'MS',
        effVsH1Short: 'Eff/H1',
        noH1: 'No H1',
        latestAudit: 'Latest audit · {date}',
        noLatestAudit: 'No audit result yet',
        showingRange: 'Showing {from}–{to} of {total} lines',
        showingRangeShort: '{from}-{to} of {total}',
        previous: 'Previous',
        next: 'Next',
        pageOf: 'Page {current} / {total}',
        changeRankPage: 'Change line ranking page',
        heatAverage: 'Average',
        vsPrevious: 'vs previous',
        heatPageAria: 'Change line results table page',
        performanceTrend: 'Performance Trend',
        paretoTitle: 'Pareto Analysis',
        paretoAria: 'Pareto chart of failed criteria',
        paretoHelpTitle: 'How Pareto Analysis is calculated',
        paretoHelpSub: 'Failure counts and cumulative percentage',
        paretoHelpIntro: 'Uses audit results for the selected period, BU, and reportable lines.',
        paretoHelpStep1: 'Keep the latest record per auditor, line, and date, then combine auditors by audit type, line, and date. A tie is treated as a pass.',
        paretoHelpStep2: 'Count one failure when a criterion score for an audit-type × line × day record is 0. Missing scores are excluded.',
        paretoHelpStep3: 'Rank criteria by failure count and show the top 10.',
        paretoHelpStep4: 'Cumulative percentage uses only the displayed top 10.',
        paretoHelpFormulaTitle: 'Failure count',
        paretoHelpFailureFormula: 'Audit-type × line × day records with a score of 0',
        paretoHelpCumulativeTitle: 'Cumulative percentage',
        paretoHelpCumulativeFormula: 'Running Top 10 failures ÷ all Top 10 failures × 100',
        paretoDetailSub: '{count} aggregate failures · auditor-level breakdown below',
        paretoBuFailureLabel: 'Failed auditors',
        paretoDate: 'Date',
        paretoResultHeader: 'Result',
        paretoResultMixed: 'Pass {pass} · Fail {fail}',
        paretoResultPass: 'Pass {count}',
        paretoResultFail: 'Fail {count}',
        issueTitle: 'Item {item} {topic}: {criterion} · failed {count} times',
        failCount: 'Failure count',
        cumulativeTop: 'Cumulative % of Top {count} ({total} failures)',
        noFailedCriteria: 'No failed criteria',
        summaryEfficiency: 'Efficiency',
        summaryQuality: 'Quality',
        summaryPTP: 'Plan To Produce (PTP)',
        processHelpTitle: 'How Process Score is calculated',
        metricHelpTitle: 'How KPI contribution is calculated',
        helpSource: 'Uses audits in the selected period: the latest record per Auditor × Line × Date is retained, auditors are averaged per line and date, then scores are averaged within each BU and equally across {count} BUs; a BU with no audit data counts as {missing}',
        processHelpFormula: 'Process % = Process score ÷ maximum Process score × 100 · Contribution = Process % × 50% (not a simple average of the 8 rows)',
        metricHelpFormula: 'Hit = min(Actual ÷ Target × 100, 100) · KPI contribution = Efficiency hit × 15% + Quality hit × 15% + PTP hit × 20%',
        bu: 'BU',
        processPct: 'Process %',
        contribution: 'Contribution',
        efficiencyHit: 'Efficiency hit',
        qualityHit: 'Quality hit',
        ptpHit: 'PTP hit',
        slide: {
          week: 'Weekly Summary Result',
          month: 'Monthly Summary Result',
          categoryTitle: 'Result by category',
          wholeWeek: '(whole week)',
          wholeMonth: '(whole month)',
          category: 'Category',
          score: 'Score',
          vs: 'vs {p}',
          fails: 'Fails',
          status: 'Status',
          pass: 'Pass',
          watch: 'Watch',
          fail: 'Fail',
          fixFirst: 'Top 5 Issues Requiring Corrective Action',
          strengthTitle: 'Top 5 Strengths Requiring Continuous Maintenance',
          topStrengthSummary: '{pct}% pass · {pass} passed · {lines} lines · Most: {most}',
          strengthPassRate: 'Pass rate',
          strengthPassedCount: 'Passed criteria',
          strengthLineCount: 'Lines',
          topStrengthCriteria: 'Strongest criteria',
          topStrengthLines: 'Lines with passes',
          strengthPassCount: '{n} passes',
          howCalculated: 'How this is calculated',
          formula: 'Formula',
          issuesHelpTitle: 'Top 5 Issues calculation',
          issuesHelpSub: 'How recurring failure topics are ranked',
          issuesHelpIntro: 'This card ranks assessment topics by the number of recorded failed criteria within the selected period.',
          issuesStep1: 'Read every assessment record and check each criterion score.',
          issuesStep2: 'Count every score of 0 under each topic.',
          issuesStep3: 'Sort topics from the highest failure count to the lowest.',
          issuesStep4: 'Show the first five topics, with the most affected line and representative criterion.',
          issuesFormula: 'Failure count = total number of criterion scores equal to 0',
          strengthsHelpTitle: 'Top 5 Strengths calculation',
          strengthsHelpSub: 'How consistently passed topics are ranked',
          strengthsHelpIntro: 'This card identifies topics that perform consistently well in the selected period.',
          strengthsStep1: 'Read every assessment record and check each criterion score.',
          strengthsStep2: 'Count scores of 1 and the total available 0/1 scores for each topic.',
          strengthsStep3: 'Calculate Pass rate = passed criteria / available criteria × 100.',
          strengthsStep4: 'Sort by Pass rate and show the top five topics.',
          strengthsFormula: 'Pass rate = passed criteria ÷ (passed + failed criteria) × 100',
          times: 'Failed {n} times',
          lines: '{n} lines',
          most: 'Most: {l}',
          note: 'Note: {t}',
          urgent: 'Needs urgent focus',
          best: 'Best',
          meta: '{n} lines · {a} assessments',
          noData: 'No assessments in this period',
          none: 'No failed criteria',
          foot: 'Status: Pass ≥ 90% · Watch 75–89% · Fail < 75% · ▲▼ vs previous period',
          allBU: 'All BU',
          averageNiSE: 'Average NiSE score',
          efficiencyVsH1: 'Eff vs H1',
          multiSkill: 'Multi-skill',
          people: 'ppl',
          overview: 'Overview',
          scoreByLineCategory: 'Score by line × category',
          lineLeader: 'Line / Line leader',
          result: 'Result',
          topFailed: 'Top 10 failed criteria',
          subCriterion: 'Sub-criterion',
          linesFound: 'Lines',
          issueFailureCount: 'Failure count',
          issueAffectedLines: 'Affected lines',
          issueCategory: 'Category',
          issueDetailSub: 'Topic details',
          issueNotes: 'Notes'
        }
      },
      daily: {
        title: 'Daily report',
        summaryTab: 'Daily summary',
        summaryTabShort: 'Daily',
        ptpTab: 'PTP summary',
        ptpTabShort: 'PTP',
        tableTitle: 'Audit score details',
        issuesTitle: 'Items to address (for discussion)',
        submittedLines: 'Lines with submitted results',
        lineAverage: 'Assessment score',
        weeklyTrend: 'Weekly trend',
        chooseLinesToShow: 'Select lines to display',
        weeklyChartAria: 'Weekly line results chart. X axis: seven days. Y axis: score percentage.',
        weeklyPointTitle: '{line} · {date}: {score}%',
        targetLineLabel: 'Target {target}%',
        lineAverageAria: '{line} average score {score}%{details}',
        minimumScore: 'Lowest score {score}% by {auditor}',
        maximumScore: 'Highest score {score}% by {auditor}',
        lineStatusTitle: '{line} · {status} · {submitted}/{roster} auditors submitted',
        pass: 'Pass',
        fail: 'Fail',
        notAssessed: 'Not assessed',
        pendingActual: 'Actual pending',
        notSubmitted: 'Not submitted',
        lineAuditor: 'Line / Auditor',
        process: 'Process',
        efficiency: 'Efficiency',
        quality: 'Quality',
        ptp: 'PTP',
        total: 'Total',
        result: 'Result',
        categoryWeightTitle: '{category} · Weight {weight}%',
        failedCriteriaTitle: '{category} · {score} / {max} · Select to view failed criteria',
        auditorCount: '{count} auditors',
        failedTopicsCount: '{count} topics with reported failures',
        failedByAuditors: '{failed}/{total} auditors marked as failed',
        moreTopics: 'Show {count} more topics',
        everyonePassed: 'Everyone passed every criterion 🎉',
        noResultsToday: 'No assessment results for this date',
        actualLocked: '🔒 The Actual entry deadline for today has passed (blank values count as 0) · Admin can still edit',
        actualOpen: 'Everyone can enter Actual values · Enter once for all auditors on the line (later submissions inherit these values) · Edit any time',
        auditRecords: '{count} audit records',
        notInspected: 'Not assessed',
        resultKPI: 'KPI result',
        target: 'Target',
        actual: 'Actual',
        hitRate: 'Hit rate',
        processAverage: 'Process (average)',
        editLineActual: 'Enter / edit line Actual',
        viewLineResult: 'View line result slides',
        findings: 'Findings',
        allCategories: 'All categories',
        viewAllCategories: 'View all categories',
        closeDetails: 'Close ×',
        scorePercent: 'Score {score}%',
        failedCriteria: '{count} failed criteria',
        auditorPagerLabel: 'Change auditor list page',
        chartPagerLabel: 'Change line page',
        tablePagerLabel: 'Change score table page',
        issuesPagerLabel: 'Change issues page',
        passedAll: 'All passed',
        passedCategory: 'All criteria in this category passed',
        noFailedCriteria: 'No failed criteria',
        exportTitle: 'Daily report'
      },
      line: {
        title: 'Line results',
        allLinesInBU: 'All lines (BU {bu})',
        noAudits: '{line}: no auditor submitted results on {date}',
        improvementLoadFailed: 'Unable to load Improvement data: {error} (confirm the latest Code.gs has been deployed)',
        improvementSaved: 'Improvement ✓ saved {time}',
        noImprovementToday: 'No Improvement recorded today',
        export: 'Export PNG',
        generating: 'Creating image…',
        noSlides: 'No slides available to export',
        stylesheetLoadFailed: 'Unable to load the export stylesheet (status {status})',
        imageConversionFailed: 'Unable to convert the slide to an image',
        previewTitle: 'PNG export preview · {count} slides',
        previewInstruction: 'Review the slides before confirming export',
        confirmExport: 'Confirm and export PNG',
        exportedTitle: 'PNG exported · {count} slides',
        downloadHelp: 'If the file does not download automatically: right-click the image and choose Save image (mobile: press and hold) · 2560×1440 fits a PowerPoint slide',
        lineScore: 'Line score',
        lineScoreAverage: 'Line score · average of {count} auditors',
        beforeAfterImprovement: 'Before → After Improvement',
        processAudit: 'Process audit',
        efficiency: 'Efficiency',
        quality: 'Quality',
        ptp: 'PTP',
        pass: 'Pass',
        fail: 'Fail',
        target: 'Target ≥ {target}%',
        auditorRange: 'Auditor score range',
        spread: 'Spread {score} pts',
        submitted: 'Submitted',
        auditors: 'auditors',
        scoreByCategory: 'Score by category',
        averageDashedTarget: '(average · dashed line = {target}% target)',
        auditorResults: 'Auditor results',
        beforeImprovement: '(before improvement)',
        process: 'Process',
        total: 'Total',
        result: 'Result',
        notSubmitted: 'Not submitted',
        topIssues: 'Top issues',
        failedAuditors: '(number of auditors marking FAIL)',
        allAuditorsPassed: 'All auditors passed every criterion',
        kpiActualUpdated: 'KPI Actual updated',
        shopfloorFacilitators: 'Shopfloor facilitators',
        totalFormula: 'Total = Efficiency hit×15% + Quality hit×15% + PTP hit×20% + Process×50% · NiSE V2 · {time}',
        before: 'Before',
        after: 'After improvement',
        criteriaFixed: 'Criteria fixed',
        criteriaStillOpen: 'still open',
        criteriaFixedInTopics: '{criteria} criteria fixed in {topics} topics · {open} criteria still open',
        keyImprovements: 'Key improvements',
        allCriteriaPassed: 'All criteria passed',
        improvementSummary: 'Improvement summary',
        bestGain: 'Biggest improvement',
        criteriaPassedAllAuditors: 'Criteria passed by all auditors',
        improvementActualImproved: 'KPI Actual improved after the workshop',
        noChecklistChanges: 'No checklist criteria changed',
        categoryBeforeAfterHint: '(grey = before · color = after · dashed = {target}%)',
        so: 'SO',
        product: 'Product',
        style: 'Style',
        submittedCount: '{submitted}/{roster} auditors submitted',
        scorePoints: '{score} pts'
      }
    },
    assessment: {
      ui: {
        "back": "‹ Lines",
        "sum": "Score summary",
        "reset": "Clear",
        "save": "Save assessment",
        "pass": "Pass",
        "fail": "Fail",
        "passAll": "Pass all",
        "answered": "Answered {a}/{n}",
        "pickLine": "— Select line —",
        "auditorPlaceholder": "Auditor name",
        "guideTitle": "Assessment guide:",
        "guideText": "Tick ☐ for each criterion that is met — the score is calculated automatically · Each topic is worth 2 points, split by the share of criteria passed (e.g. 3 of 4 passed = 1.5) · For any criterion marked (X), write the reason and take a photo as evidence",
        "department": "Department",
        "resultKPI": "KPI Result",
        "target": "Target",
        "actual": "Actual",
        "hitRate": "Hit Rate",
        "weighted": "Weighted",
        "total": "Total",
        "result": "Result",
        "line": "Line",
        "evaluationDate": "Evaluation date",
        "auditor": "Auditor",
        "auditType": "Audit type",
        "selfAssessment": "Self-assessment",
        "efficiency": "Efficiency -15%",
        "quality": "Quality -15%",
        "ptp": "PTP -20%",
        "processAudit": "Process Audit -50%",
        "efficiencyH1": "Efficiency H1 (%)",
        "multiskillActual": "Multi-skill actual",
        "headcount": "Headcount",
        "checklistTitle": "NiSE Process Checklist",
        "findings": "Findings",
        "score": "Score",
        "fullMarks": "Full marks",
        "category": "Category",
        "note": "Notes {code}",
        "photo": "Photos {code}",
        "photoTitle": "Photos for {code} · {count}/{max}",
        "addPhoto": "Add photo",
        "takePhoto": "Take a photo",
        "chooseFromLibrary": "Choose from photo library",
        "cancel": "Cancel",
        "done": "Done",
        "deletePhoto": "Delete photo",
        "photoAlt": "Photo {number}",
        "deletePhotoConfirm": "Delete photo {number}?",
        "maxPhotosReached": "A topic can have up to {max} photos",
        "imageOpenFailed": "Unable to open image",
        "readOnlyMessage": "Read-only mode: you can try the assessment here, but results cannot be saved.",
        "readOnlyTitle": "This static read-only site cannot save results.",
        "needAuditorFirst": "Enter your name so the team can see who assessed each item.",
        "requiredFields": "Complete the line, assessment date, and auditor before saving.",
        "unscoredWarning": "{count} items have not been marked ({codes}) and will score 0. If this is correct, select “Save” again.",
        "unpassedNeedEvidence": "Add a reason or photo evidence for each of the {count} failed items ({codes}) before saving.",
        "clearTeamScoresConfirm": "Clear the shared assessment scores for {line}?",
        "saveFailed": "Could not save: {error}",
        "savedKPI": "Actual values saved",
        "pickAuditor": "— Select auditor —",
        "otherAuditor": "Other (enter name)",
        "todayAuto": "Automatically set to today",
        "efficiencyTarget": "Efficiency target",
        "efficiencyActual": "Efficiency actual",
        "qualityTarget": "Quality target",
        "qualityActual": "Quality actual",
        "ptpTarget": "PTP target",
        "ptpActual": "PTP actual",
        "efficiencyName": "Efficiency",
        "qualityName": "Quality",
        "ptpName": "PTP",
        "processName": "Process",
        "resultTitle": "Assessment result",
        "resultSaved": "Assessment saved · {line}",
        "findingsCount": "{count} failed criteria",
        "kpiIncompleteWarning": "Some Actual values are missing · Total is based on entered fields · Add Actual values later from Daily Report > By line",
        "todayReport": "View today's report",
        "nextLine": "Assess next line",
        "teamMemberTitle": "{name} · marked {count} items",
        "me": "(me)",
        "teamHint": "Assess together by opening the same line and date on another phone",
        "syncing": "Syncing…",
        "synced": "✓ Synced",
        "syncFailed": "Send failed · retrying",
        "syncOffline": "Offline · will sync when connection returns",
        "savedByOtherTitle": "Assessment saved · {line}",
        "savedByOtherMessage": "{auditor} saved the team assessment at {time}.",
        "lineSelection": "Back to line selection",
        "calculationNote": "Total = Efficiency hit × 15% + Quality hit × 15% + PTP hit × 20% + Process × 50% · Hit = Actual ÷ Target (maximum 100%) · Pass ≥ 90% · Fail < 90%"
      },
      "sections": {
        "6S": "6S",
        "SW": "Standard Work",
        "LM": "Line Management",
        "VM": "Visual Management",
        "MM": "Manpower Management",
        "QM": "Quality Management",
        "PR": "Performance Results",
        "KN": "Knowledge"
      },
      "topics": {
        "1": {
          "title": "Loading table / Loading point",
          "subtitle": "6S Materials"
        },
        "2": {
          "title": "Machine / QC table",
          "subtitle": "6S Workstation"
        },
        "3": {
          "title": "End of line / Packing",
          "subtitle": "6S End-of-line"
        },
        "4": {
          "title": "Floor / Storage points",
          "subtitle": "6S Walkways"
        },
        "5": {
          "title": "All areas / Machines",
          "subtitle": "Cleaning / PM"
        },
        "6": {
          "title": "Tool cabinet / Register",
          "subtitle": "Metal tools / Samples"
        },
        "7": {
          "title": "Operators",
          "subtitle": "Safety"
        },
        "8": {
          "title": "CTQ point / QA",
          "subtitle": "CTQ / FMEA"
        },
        "9": {
          "title": "All stations / NiSE",
          "subtitle": "Work standards"
        },
        "10": {
          "title": "NiSE / Layout",
          "subtitle": "BL2 / Standard TT"
        },
        "11": {
          "title": "NiSE / Shop floor",
          "subtitle": "BL3 / Manpower"
        },
        "12": {
          "title": "Work-split stations",
          "subtitle": "Line balancing"
        },
        "13": {
          "title": "All stations / NiSE",
          "subtitle": "Time study / AMV"
        },
        "14": {
          "title": "Re-balance BL 3",
          "subtitle": "Line re-balancing"
        },
        "15": {
          "title": "All stations / Scan",
          "subtitle": "Loading / WIP"
        },
        "16": {
          "title": "Leader / Plan",
          "subtitle": "Delivery / OTD"
        },
        "17": {
          "title": "Line / QC table",
          "subtitle": "Visual / Signs"
        },
        "18": {
          "title": "Line / Dashboard",
          "subtitle": "Bottleneck"
        },
        "19": {
          "title": "Line / Leader",
          "subtitle": "Andon"
        },
        "20": {
          "title": "Line / ≥5 stations",
          "subtitle": "Target / Output"
        },
        "21": {
          "title": "TN / SS / Operators",
          "subtitle": "CTQ / Main skill training"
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
          "title": "Operators",
          "subtitle": "Self check"
        },
        "25": {
          "title": "End-line QC",
          "subtitle": "Endline QC"
        },
        "26": {
          "title": "SS / TN / QA",
          "subtitle": "Quality follow-up"
        },
        "27": {
          "title": "QC / Repair waiting",
          "subtitle": "Repair / Aging"
        },
        "28": {
          "title": "End of line",
          "subtitle": "Pre-final QA"
        },
        "29": {
          "title": "TV / BL3",
          "subtitle": "Efficiency"
        },
        "30": {
          "title": "Shop-floor interview",
          "subtitle": "SS/TN understanding"
        },
        "31": {
          "title": "TN / PE / GSD",
          "subtitle": "Style preparation BL1"
        }
      },
      "items": {
        "item_1_1": {
          "criterion": "Loading table clean, only the current S/O–Style; cut parts/accessories just enough for the next hour"
        },
        "item_1_2": {
          "criterion": "Loading point clearly labeled and parts match the Visual"
        },
        "item_2_1": {
          "criterion": "Machine tables and QC tables are clean"
        },
        "item_2_2": {
          "criterion": "No unnecessary items, thread or documents from other styles"
        },
        "item_2_3": {
          "criterion": "Machines ready to use, no dust/rust, and no unplanned machines in the line"
        },
        "item_3_1": {
          "criterion": "Styles separated with clear storage points"
        },
        "item_3_2": {
          "criterion": "Garments in boxes on pallets, not on the floor"
        },
        "item_3_3": {
          "criterion": "Work waiting for packing does not exceed the hourly output"
        },
        "item_3_4": {
          "criterion": "No dust or waste"
        },
        "item_4_1": {
          "criterion": "Gangway free of obstructions"
        },
        "item_4_2": {
          "criterion": "Floor clean, no thread, glue, tape or stickers"
        },
        "item_4_3": {
          "criterion": "Power/air lines & hoses, WIP, water bottles and bins kept tidy"
        },
        "item_5_1": {
          "criterion": "Hourly cleaning board used, naming the person responsible each hour"
        },
        "item_5_2": {
          "criterion": "Machines cleaned 2 times/day"
        },
        "item_5_3": {
          "criterion": "PM plan and log book up to date (check at least 3 operations)"
        },
        "item_6_1": {
          "criterion": "Scissors, pliers and metal tools registered; needle issue/return box per standard"
        },
        "item_6_2": {
          "criterion": "Sorted by type, labeled, easy to pick"
        },
        "item_6_3": {
          "criterion": "Borrow–return/disposal complete, no unregistered items"
        },
        "item_7_1": {
          "criterion": "Needle guards fitted at every station"
        },
        "item_7_2": {
          "criterion": "Scissors/unpickers tied to the machine, cord no longer than 45 cm"
        },
        "item_7_3": {
          "criterion": "ID badge worn, gloves clean and undamaged"
        },
        "item_7_4": {
          "criterion": "Chemicals stored according to standard"
        },
        "item_8_1": {
          "criterion": "CTQ points match FMEA–BL2–NiSE before production start"
        },
        "item_8_2": {
          "criterion": "Sample/Mock-up approved by QA before start, and the leader can explain where it came from"
        },
        "item_9_1": {
          "criterion": "SWS, OPL and Quality diagram approved by QC, up to date and complete"
        },
        "item_9_2": {
          "criterion": "Training videos at every station, matching GSD V5"
        },
        "item_10_1": {
          "criterion": "BL2 done 25 days in advance"
        },
        "item_10_2": {
          "criterion": "Headcount, machines and flow match the standard TT"
        },
        "item_10_3": {
          "criterion": "LBR/TT use the approval criteria in the BL standard WI and LBR ≥ 95%"
        },
        "item_11_1": {
          "criterion": "BL3 done 16 days in advance"
        },
        "item_11_2": {
          "criterion": "Actual people, names, operations, machines and layout match BL2/BL3 and LBR ≥ 90%"
        },
        "item_12_1": {
          "criterion": "Work follows BL3: no skipped operations, no off-plan work shifting"
        },
        "item_12_2": {
          "criterion": "Multi-skill training records and actual assignment to run work per target"
        },
        "item_13_1": {
          "criterion": "Time study data up to date (check 3 operations)"
        },
        "item_13_2": {
          "criterion": "Every station is AMV, no HT"
        },
        "item_13_3": {
          "criterion": "Daily actual TT matches the BL3 Forecast and the target"
        },
        "item_14_1": {
          "criterion": "Performance updated and line re-balanced ≥ 1 time/week"
        },
        "item_14_2": {
          "criterion": "Shop-floor layout reviewed daily against Bullet 3"
        },
        "item_15_1": {
          "criterion": "Front-line WIP kept at no less than 1 hour, every hour"
        },
        "item_15_2": {
          "criterion": "Hourly loading controlled to the Target Load"
        },
        "item_15_3": {
          "criterion": "WIP measured at every station, even flow of 3–5 pcs"
        },
        "item_15_4": {
          "criterion": "Hourly packing scan matches the QC Pass quantity"
        },
        "item_16_1": {
          "criterion": "Leader can calculate delivery TT/Eff and correctly compare style status with the delivery plan"
        },
        "item_17_1": {
          "criterion": "SS/TN/MC/Jumper/CE/QA wear standard-color shirts"
        },
        "item_17_2": {
          "criterion": "Signs for the loading point, CTQ points and QC quality points"
        },
        "item_18_1": {
          "criterion": "Bottleneck sign clear, matches the TV Dashboard and updated hourly per Current WIP"
        },
        "item_18_2": {
          "criterion": "CTQ sign clear, matches the Top 3 Defects on the Dashboard and updated hourly"
        },
        "item_18_3": {
          "criterion": "Leader can point out the bottleneck station and explain the action plan"
        },
        "item_19_1": {
          "criterion": "Andon used per system (sound/light/Mobile); calling for help and response explained correctly, referring to the ANDON report"
        },
        "item_20_1": {
          "criterion": "Hourly target visual matches the TV Dashboard and TT (check ≥ 5 stations; operators state the target correctly)"
        },
        "item_21_1": {
          "criterion": "CTQ and all-operation skill training plan/records (≥ 60% Eff) before QCO"
        },
        "item_21_2": {
          "criterion": "First-piece results and 3-day follow-up after QCO recorded"
        },
        "item_22_1": {
          "criterion": "CSA training plan and records for CTQ and bottleneck points"
        },
        "item_22_2": {
          "criterion": "Multi-skill results tracked against the NiSE target of 35% Filled rate"
        },
        "item_22_3": {
          "criterion": "Leader can explain the results"
        },
        "item_23_1": {
          "criterion": "Inline/center jumpers have skills matching the line's Product type A, B"
        },
        "item_23_2": {
          "criterion": "Work according to their skills, not stuck at any one operation"
        },
        "item_24_1": {
          "criterion": "Sewing operators check their work (ISQ) before passing it to the next operation"
        },
        "item_25_1": {
          "criterion": "Inspect per the GICA standard inspection procedure"
        },
        "item_25_2": {
          "criterion": "Defects entered correctly on the tablet, QR tag/badge code matches the device, QC-reject data up to date"
        },
        "item_25_3": {
          "criterion": "QC pass quantity entered continuously every hour"
        },
        "item_26_1": {
          "criterion": "Inline QA every 2 hours per NiSE, focusing on the Top 3 defects from end-line QC and CTQ"
        },
        "item_26_2": {
          "criterion": "Inline Audit records problems factually"
        },
        "item_26_3": {
          "criterion": "Defects followed up until fixed and re-checked; problems do not flow into the next hour"
        },
        "item_27_1": {
          "criterion": "Leader handles repairs every hour, within 60 minutes, and the pending quantity stays within the approved limit"
        },
        "item_28_1": {
          "criterion": "Inspect per the approved Pre-final standard"
        },
        "item_28_2": {
          "criterion": "Results recorded; failed work handled and clearly communicated"
        },
        "item_29_1": {
          "criterion": "Actual on TV ≥ BL3 and better by ≥ 1% at the current time base"
        },
        "item_30_1": {
          "criterion": "Can explain BL1/2/3, TV and CTQ"
        },
        "item_30_2": {
          "criterion": "Can state balanced operations, names and pcs/hr matching NiSE"
        },
        "item_30_3": {
          "criterion": "Can point out gaps and who is responsible for fixing them"
        },
        "item_31_1": {
          "criterion": "BL1/GSD plan 30 days in advance"
        },
        "item_31_2": {
          "criterion": "QCO Style file (SWS/OPL/GSD VDO), Techpack and Customer comments complete and ready"
        }
      },
      print: {
          "line": "Line",
          "leader": "Line leader",
          "date": "Date",
          "auditor": "Auditor",
          "target": "Target",
          "actual": "Actual",
          "proc": "Process Audit 50%",
          "total": "Total / Result",
          "pass": "Pass",
          "fail": "Fail",
          "no": "No.",
          "topic": "Location · Topic",
          "crit": "Sub-criteria (tick each)",
          "rm": "Remarks / evidence",
          "sum": "Score summary",
          "passMin": "Pass (≥ 90%)",
          "mgr": "Manager",
          "foot": "Total = Eff hit × 15% + Quality hit × 15% + PTP hit × 20% + Process × 50% · Pass ≥ 90% · Fail < 90% · Topic points are proportional to passed sub-criteria",
          "processLabel": "Process",
          "totalLabel": "Total",
          "resultLabel": "Result"
        }
    }
  };
  catalogs.en.executive = {
    title: 'Executive Summary',
    t1: 'Executive Summary',
    t2: 'BU × category scores and key issues',
    t3: 'NiSE and Multi-skill trends by BU',
    t4: 'Model line ranking',
    nise: 'Audit Score',
    auditScore: 'Audit Score',
    coverage: 'Coverage',
    coverageTip: 'Lines with an assessment / active lines',
    passS: 'Passing lines',
    pass: 'Lines passing (≥ 90%)',
    asm: 'Assessments',
    eff: 'Eff vs H1',
    ms: 'Multi-skill',
    lines: 'lines',
    times: 'times',
    vs: 'vs {p}',
    days: 'Days assessed',
    top: 'Top 5 issues across the company',
    fail: 'Failed {n} times · {b} BU',
    bu: 'BU',
    line: 'Line',
    leader: 'Line leader',
    res: 'Result',
    ok: 'Pass',
    ng: 'Fail',
    nod: 'No data',
    foot: 'NiSE Assessment · Self Assessment · Pass ≥ 90%',
    cat: 'Category',
    avg: 'Average',
    none: 'No assessments in this period',
    allBU: 'All BU',
    ui: {
      week: 'Week',
      weekShort: 'Week {number}',
      month: 'Month',
      chooseWeek: 'Choose week',
      previousWeek: 'Previous week',
      nextWeek: 'Next week',
      today: 'Today',
      chooseDate: 'Choose date',
      applyWeek: 'Apply week',
      reportPeriod: 'Report period',
      previous: 'Previous',
      next: 'Next',
      export: 'Export',
      downloadPng: 'Download image (PNG)',
      pdfSlides: 'Presentation PDF (4 slides)',
      range: 'Showing {from}–{to} of {total} lines',
      page: 'Page {current} / {total}',
      rankPagination: 'Change line ranking page',
      howCalculated: 'How it is calculated',
      target: 'Target',
      niSETrend: 'NiSE score',
      multiSkillTrend: 'Multi-skill',
      chartAria: '{title} by BU; vertical axis from 0 to 100 percent; dashed line is the {target} percent target',
      chartPoint: '{bu} · {period} · {score}%'
    },
    modal: {
      passingTitle: 'Passing lines',
      passingSummary: '{count} lines passed in the selected period',
      latestAudit: 'Latest audit',
      score: 'Score',
      noPassing: 'No passing lines in this period',
      auditTitle: 'Audit Score by BU',
      auditSub: 'Current period · BU scores used in the overall average',
      overallAudit: 'Overall Audit Score',
      totalBUs: 'Total BUs',
      noData: 'No data',
      previous: 'Previous',
      dataStatus: 'Data status',
      zeroInCalculation: 'Counted as 0 in calculation',
      hasAuditData: 'Has audit data',
      noBUData: 'No BU data',
      auditHelpTitle: 'How Audit Score is calculated',
      auditHelpSub: 'Average of BU scores',
      auditHelpIntro: 'Overall Audit Score is the average of all BU Audit Scores in the selected period.',
      auditStep1: 'Calculate the Audit Score for each BU from its audit records.',
      auditStep2: 'Use 0 when a BU has no audit data.',
      auditStep3: 'Add all BU scores and divide by the total number of BUs.',
      auditFormula: 'Sum of BU Audit Scores / Total BUs',
      buAuditTitle: 'BU Audit Score calculation details',
      buAuditSub: '{bu} · selected period',
      buAuditOpen: 'Open Audit Score details for {bu} · {score}',
      buAuditorOpen: 'Open score details for {auditor} · {score}',
      buAuditorSub: '{line} · {date} · Audit Score {score}',
      backToBUAudit: 'Back to BU audit details',
      buAuditStep1: 'For each line and date, use each auditor’s latest result, then average those results into one line-day score.',
      buAuditStep2: 'Calculate the line-day score from KPI and Process using the defined weights; items without a value count as 0.',
      buAuditStep3: 'Add all line-day scores and calculate the average.',
      lineDays: 'Line-day results',
      scoreSum: 'Sum of scores',
      auditDate: 'Date',
      auditors: 'Auditor count',
      scorePerAuditor: 'Score per auditor',
      lineDayScore: 'Line-day score',
      noLineDayScore: 'No score · counted as 0',
      noBUAudits: 'This BU has no audit results in the selected period.',
      assessmentsTitle: 'Assessment data by BU',
      assessmentsSub: 'Latest record per Auditor × Line × Date',
      totalAssessments: 'Total assessments',
      buWithData: 'BUs with data',
      buWithoutData: 'BUs without data',
      assessments: 'Assessments',
      lines: 'Lines',
      assessmentHelpTitle: 'How assessments are counted',
      assessmentHelpSub: 'Latest record per Auditor × Line × Date',
      assessmentHelpIntro: 'Assessments count the latest audit record for each Auditor × Line × Date in the selected period.',
      assessmentStep1: 'Use the latest record for each Auditor, Line and Date.',
      assessmentStep2: 'Count those records for each BU.',
      assessmentStep3: 'Add all BU counts to get the overall total.',
      assessmentFormula: 'Sum of assessments by BU',
      efficiencyTitle: 'Efficiency vs H1 by BU',
      efficiencySub: 'Current period · Efficiency and H1 by BU',
      overallEfficiency: 'Overall Efficiency',
      overallH1: 'Overall H1',
      difference: 'Difference',
      efficiency: 'Efficiency',
      diff: 'Difference',
      efficiencyHelpTitle: 'How Eff vs H1 is calculated',
      efficiencyHelpSub: 'Efficiency compared with H1',
      efficiencyHelpIntro: 'Eff vs H1 compares actual Efficiency with the H1 benchmark.',
      efficiencyStep1: 'Calculate average Efficiency for each line with audit data.',
      efficiencyStep2: 'Calculate the overall Efficiency average from lines with data.',
      efficiencyStep3: 'Calculate H1 from the latest H1 value of each line.',
      efficiencyStep4: 'Difference = Efficiency − H1.',
      efficiencyFormula: 'Efficiency − H1',
      passHelpTitle: 'How Lines passing is calculated',
      passHelpSub: 'Latest result per line',
      passHelpIntro: 'Lines passing uses the latest audit result of each line within the selected period.',
      passStep1: 'Find the latest audit result for each line.',
      passStep2: 'A line passes when its latest score is 90% or higher.',
      passStep3: 'Count the passing lines against the total number of lines.',
      passFormula: 'Passing lines compared with total lines'
    }
  };
  catalogs.en.manage = {
    lineModel: {
      title: 'Line model',
      description: 'Production-line data is loaded from Supabase. This page is read-only.',
      cardTitle: 'Production lines',
      note: 'Line, BU, leader, and status values come from Supabase. Update master records through the authorized data-management process.',
      count: '{active} Active / {total} items',
      line: 'Line', bu: 'BU', leader: 'Leader', image: 'Image', status: 'Status',
      noLeader: 'Not specified', noImage: 'No image',
      active: 'Active', inactive: 'Inactive',
      emptyTitle: 'No production lines',
      emptyHint: 'No production lines are available from Supabase.',
      imageAlt: 'Photo of {name}',
      loading: 'Loading production lines…',
      loadFailed: 'Unable to load production lines: {error}'
    },
    auditors: {
      title: 'Auditors',
      description: 'Active Auditor accounts are loaded from Supabase.',
      cardTitle: 'Auditor list',
      note: 'Select multiple BUs by clicking them · this prototype only changes the current page; changes are not saved and reset on reload',
      count: '{count} items',
      name: 'Name', employeeId: 'Employee ID', position: 'Position', auditorBU: 'Auditor BU',
      emptyTitle: 'No auditors',
      emptyHint: 'No active Auditors are available from Supabase.'
    },
    assessment: {
      title: 'Assessment criteria',
      description: 'Published assessment criteria are loaded from Supabase.',
      cardTitle: 'NiSE Process Checklist',
      note: 'Published criteria are read-only in this view. Keep item IDs stable when managing assessment versions to preserve historical scores.',
      count: '{criteria} criteria · {topics} topics',
      id: 'ID', section: 'Section', topic: 'Topic', subtitle: 'Topic subtitle', criterion: 'Criterion', score: 'Score',
      empty: 'No published assessment criteria are available from Supabase.'
    },
    pagination: {
      label: 'Change list page',
      range: 'Showing {from}–{to} of {total} · {pageSize} items/page',
      previous: 'Previous',
      next: 'Next',
      page: 'Page {current} / {total}'
    },
    admin: {
      access: 'Admin access',
      loginTitle: 'Admin sign in',
      authenticatedTitle: 'Signed in with Supabase Auth',
      signInHint: 'Enter the Admin account password to continue.',
      authenticatedAs: 'Signed in as {email}.',
      cancel: 'Cancel',
      signIn: 'Sign in',
      signInFailed: 'Admin sign-in failed',
      close: 'Close',
      logout: 'Sign out',
      loginSucceeded: 'Admin sign-in successful',
      logoutSucceeded: 'Signed out of Admin'
    },
    administration: {
      title: 'Administration',
      description: 'Manage your Admin account profile and credentials.',
      profileTitle: 'Admin profile',
      profileNote: 'Email changes require confirmation. Password-only sign-in uses the saved email on this browser; other browsers use the email configured in supabase-config.js.',
      name: 'Name',
      email: 'Email',
      saveProfile: 'Save profile',
      passwordTitle: 'Password',
      passwordNote: 'Passwords are never displayed. Supabase Auth stores them securely; verify your current password to set a new one.',
      currentPassword: 'Current password',
      newPassword: 'New password',
      confirmPassword: 'Confirm new password',
      updatePassword: 'Update password',
      profileSaved: 'Profile updated.',
      emailPending: 'Confirm the change using the link sent to {email}.',
      passwordUpdated: 'Password updated.',
      passwordMismatch: 'The new passwords do not match.',
      passwordTooShort: 'Use at least 8 characters for the new password.'
    },
    auditorAuth: {
      title: 'Auditor sign in',
      description: 'Authenticate to start the assessment for {line}',
      email: 'Email',
      password: 'Password',
      employeeId: 'Employee ID',
      signIn: 'Sign in',
      cancel: 'Cancel',
      signInFailed: 'Sign-in failed',
      signInRequired: 'Sign in before starting an assessment.',
      lineNotAssigned: 'This Auditor account is not listed for {line}.',
      signOut: 'Sign out',
      signOutSucceeded: 'Signed out of the Auditor account.'
    }
  };
})(window);
