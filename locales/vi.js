(function (root) {
  const catalogs = root.NISE_LOCALES || (root.NISE_LOCALES = {});
  catalogs.vi = {
    common: {
      documentTitle: 'Đánh giá NiSE',
      loading: 'Đang tải…',
      reportRefreshFailed: 'Không thể cập nhật; đang hiển thị báo cáo đã lưu.',
      saving: 'Đang lưu…',
      otherBU: 'Khác',
      loadFailed: 'Không thể tải dữ liệu: {error}',
      noData: 'Không có dữ liệu',
      noDataInPeriod: 'Không có dữ liệu trong khoảng thời gian này',
      globalError: 'Đã xảy ra lỗi ({version}): {message}\nVui lòng chụp màn hình và gửi cho Admin',
      staticDataLoadFailed: 'Không thể tải dữ liệu tĩnh ({version}): {error}',
      assessmentLoadFailed: 'Không thể tải tiêu chí đánh giá ({version}): {error}',
      weekNumber: 'Tuần {number}',
      weekTitle: 'Tuần {number} ({from}–{to})',
      weekHint: 'Tuần {number}: {from} – {to}',
      previousWeek: 'Tuần trước',
      nextWeek: 'Tuần sau',
      chooseWeek: 'Chọn tuần',
      selectDate: 'Chọn ngày',
      today: 'Hôm nay',
      selectWeek: 'Chọn tuần',
      draftRestored: 'Đã khôi phục bài đánh giá chưa lưu của {auditor} · {line}',
      weekdays: {
        sunday: 'Chủ nhật', monday: 'Thứ hai', tuesday: 'Thứ ba', wednesday: 'Thứ tư',
        thursday: 'Thứ năm', friday: 'Thứ sáu', saturday: 'Thứ bảy'
      },
      weekdaysShort: {
        sunday: 'CN', monday: 'T2', tuesday: 'T3', wednesday: 'T4',
        thursday: 'T5', friday: 'T6', saturday: 'T7'
      },
      months: {
        january: 'tháng 1', february: 'tháng 2', march: 'tháng 3', april: 'tháng 4',
        may: 'tháng 5', june: 'tháng 6', july: 'tháng 7', august: 'tháng 8',
        september: 'tháng 9', october: 'tháng 10', november: 'tháng 11', december: 'tháng 12'
      },
      monthsShort: {
        january: 'T1', february: 'T2', march: 'T3', april: 'T4',
        may: 'T5', june: 'T6', july: 'T7', august: 'T8',
        september: 'T9', october: 'T10', november: 'T11', december: 'T12'
      },
      menu: 'Menu',
      openToolsMenu: 'Mở menu công cụ',
      closeToolsMenu: 'Đóng menu công cụ',
      language: 'Ngôn ngữ',
      changeLanguage: 'Đổi ngôn ngữ: {language}',
      selectLanguage: 'Chọn ngôn ngữ',
      switchToDarkTheme: 'Chuyển sang giao diện tối',
      switchToLightTheme: 'Chuyển sang giao diện sáng',
      print: 'In',
      printBlankForm: 'In mẫu trống (A4)',
      admin: 'Quản trị',
      version: 'Phiên bản'
    },
    nav: {
      assessment: 'Đánh giá',
      dailyReport: 'Báo cáo ngày',
      lineResult: 'Kết quả chuyền',
      actionPlan: 'Kế hoạch hành động',
      openActionsCount: 'Đang mở ({count})',
      closedActionsCount: 'Đã đóng ({count})',
      previousOpenActions: 'Xem mục đang mở từ những ngày trước',
      summary: 'Tổng hợp',
      executive: 'Ban điều hành',
      adminMode: 'Chế độ quản trị',
      lineModel: 'Mô hình chuyền',
      auditors: 'Người đánh giá',
      assessmentConfig: 'Tiêu chí đánh giá',
      administration: 'Quản lý Admin'
    },
    home: {
      selectBU: 'Chọn BU',
      selectLine: 'Chọn chuyền để đánh giá',
      selectAuditor: 'Chọn tên của bạn',
      backToBU: '‹ BU',
      backToLines: '‹ Chuyền',
      noActiveProductionLines: 'Chưa có chuyền sản xuất nào đang hoạt động',
      noLinesInBU: 'BU này chưa có chuyền',
      noLinesYet: 'Chưa có chuyền',
      noRegisteredAuditors: 'BU này chưa đăng ký người đánh giá',
      buAssessments: 'Đã đánh giá {n}/{m} chuyền',
      showAllAuditLines: 'Hiển thị tất cả chuyền đã kiểm tra',
      showKpiLines: 'Chỉ hiển thị chuyền KPI',
      webResult: 'Kết quả từ WEB {bu}',
      lineNotAssessed: 'Chưa đánh giá',
      excludedFromKpi: 'Chuyền ngoài mô hình',
      assessmentCount: '{count} mục · {percentage}%',
      dayAuditSummary: '{weekday}, {date}: {count} {unit}{today}',
      lineUnit: 'chuyền',
      submitted: 'Đã gửi',
      notSubmitted: 'Chưa gửi',
      whoHint: 'Chạm vào ảnh/tên của bạn để bắt đầu đánh giá {line} · {date}',
      lineNotActive: 'Chuyền này chưa được bật Active',
      lineNotFound: 'Không tìm thấy chuyền trong dữ liệu Line',
      qrCode: '▦ Mã QR để quét và bắt đầu đánh giá',
      assessmentCountSingular: '{count} mục · {percentage}%',
      lineUnitSingular: 'chuyền'
    },
    reports: {
      common: {
        allBU: 'Tất cả BU',
        verificationBU: 'Đối chiếu · chỉ Admin xem được · không tính trong Tất cả BU',
        allLines: 'Tất cả chuyền',
        chooseLines: 'Chọn chuyền',
        selectLine: 'Chọn chuyền',
        previousDay: 'Ngày trước',
        nextDay: 'Ngày tiếp theo',
        export: 'Xuất',
        previous: 'Trước',
        next: 'Tiếp',
        pageOf: 'Trang {current}/{total}',
        showingRange: 'Hiển thị {from}–{to} trên {total} chuyền',
        showingRangeShort: '{from}-{to} trên {total}',
        close: 'Đóng',
        cancel: 'Hủy',
        download: 'Tải xuống'
      },
      action: {
        title: 'Kế hoạch hành động',
        showPhotos: 'Hiển thị ảnh',
        allItems: 'Tất cả',
        onlyWithPhotos: 'Chỉ mục có ảnh',
        allLinesInBU: 'Tất cả chuyền (BU {bu})',
        lineScore: 'Điểm {score}%',
        auditorCount: '{count} kiểm toán viên',
        styleLabel: 'Style',
        salesOrderLabel: 'SO',
        actionsDone: 'Đã thực hiện {done}/{total}',
        noMatch: 'Không có vấn đề phù hợp với bộ lọc',
        noOpenActions: 'Không có vấn đề đang mở',
        viewFindingPhotos: 'Xem tất cả {count} ảnh Finding',
        noPhoto: 'Chưa có ảnh',
        photoAfterFixAlt: 'Ảnh sau khắc phục {number}',
        takePhoto: 'Chụp ảnh',
        choosePhoto: 'Thư viện ảnh',
        deletePhoto: 'Xóa ảnh',
        viewDetails: 'Xem chi tiết {topic}',
        finding: 'Finding',
        afterFix: 'Sau khắc phục',
        actionPlaceholder: 'Biện pháp khắc phục',
        showMore: 'Hiển thị thêm',
        updatedBy: 'Cập nhật {date} · {by}',
        updated: 'Cập nhật {date}',
        ownerPlaceholder: 'Người phụ trách',
        dueDate: 'Hạn hoàn thành · ngày/tháng/năm · Audit + 3 ngày',
        closedDate: 'Ngày đóng vấn đề · chưa có thông tin xác nhận',
        statusOpen: 'Mở',
        statusProgress: 'Đang thực hiện',
        statusClose: 'Đóng',
        close: 'Đóng',
        openOriginal: 'Mở ảnh gốc',
        savePending: 'Đang lưu…',
        saveSucceeded: '✓ Đã lưu {date}',
        saveFailed: 'Lưu thất bại: {error}',
        lineNoAudit: '{line}: chưa có kết quả đánh giá ngày {date}',
        historyTitle: 'Các vấn đề còn mở từ trước',
        historyAsOf: 'Tính đến {date}',
        historyOpenCount: 'Số vấn đề còn mở',
        historyRow: 'Mở Kế hoạch hành động của {line} ngày {date}',
        pdf: 'Xuất PDF',
        printTitle: 'NiSE Kế hoạch hành động {line} {date}'
      },
      period: {
        title: 'Tổng kết tuần / tháng',
        week: 'Tuần',
        month: 'Tháng',
        reportPeriod: 'Kỳ báo cáo',
        date: 'Ngày',
        selfAssessment: 'Tự đánh giá',
        weeklySummary: 'Tổng kết tuần',
        monthlySummary: 'Tổng kết tháng',
        allBU: 'Tất cả BU',
        scopeSubtitle: '{buPrefix}{lineCount} · {assessmentCount} · Tự đánh giá',
        lineCount: '{count} chuyền',
        assessmentCount: '{count} lượt đánh giá',
        avgAuditScore: 'Điểm Audit trung bình',
        submitted: 'Đã gửi',
        effVsH1: 'Eff so với H1',
        multiskill: 'Đa kỹ năng',
        categoryAverage: 'Điểm trung bình theo hạng mục',
        gradesTitle: 'Phân bố kết quả đánh giá chuyền · tổng {count} chuyền',
        gradesAria: 'Kết quả trên {total} chuyền: đạt {pass}, không đạt {fail}, chưa đánh giá {unassessed}',
        gradeCountTitle: '{status}: {count} chuyền ({percent}%)',
        pass: 'Đạt',
        fail: 'Không đạt',
        unassessed: 'Chưa đánh giá',
        trend: 'Xu hướng',
        trendMonthly: 'Theo tháng ({count} tháng)',
        trendWeekly: 'Theo tuần ({count} tuần)',
        trendAllLines: '· tất cả chuyền',
        trendAria: 'Xu hướng điểm NiSE, Eff và đa kỹ năng',
        dailyTrendAria: 'Xu hướng điểm Audit hàng ngày',
        target: 'Mục tiêu {target}%',
        targetLabel: 'Mục tiêu',
        noData: 'Chưa có dữ liệu',
        noLines: 'Không có chuyền',
        downloadPng: 'Tải ảnh (PNG)',
        pdfSingle: 'Trang PDF (16:9)',
        pdfSlides: 'PDF trình chiếu (4 trang)',
        allLines: 'Tất cả chuyền',
        chooseLines: 'Chọn chuyền',
        chooseLinesCount: 'Chọn {count} chuyền',
        chooseBU: 'Chọn BU',
        allBUs: 'Tất cả BU',
        line: 'Chuyền',
        average: 'Trung bình',
        averageShort: 'TB',
        latest: 'Mới nhất',
        latestShort: 'Mới',
        noDifference: 'Không có chênh lệch',
        multiSkill: 'Đa kỹ năng',
        multiSkillShort: 'MS',
        effVsH1Short: 'Eff/H1',
        noH1: 'Không có H1',
        latestAudit: 'Đánh giá mới nhất · {date}',
        noLatestAudit: 'Chưa có kết quả đánh giá',
        showingRange: 'Hiển thị {from}–{to} trong tổng số {total} chuyền',
        showingRangeShort: '{from}-{to} trên {total}',
        previous: 'Trước',
        next: 'Tiếp',
        pageOf: 'Trang {current} / {total}',
        changeRankPage: 'Đổi trang xếp hạng chuyền',
        heatAverage: 'Trung bình',
        vsPrevious: 'so với trước',
        heatPageAria: 'Đổi trang bảng kết quả chuyền',
        performanceTrend: 'Performance Trend',
        paretoTitle: 'Pareto Analysis',
        paretoAria: 'Biểu đồ Pareto các tiêu chí không đạt',
        paretoHelpTitle: 'Cách tính Pareto Analysis',
        paretoHelpSub: 'Số lần không đạt và tỷ lệ tích lũy',
        paretoHelpIntro: 'Dùng kết quả đánh giá trong kỳ đã chọn, theo BU và các chuyền thuộc báo cáo.',
        paretoHelpStep1: 'Giữ kết quả mới nhất theo người đánh giá, chuyền và ngày, rồi tổng hợp theo loại đánh giá, chuyền và ngày. Nếu hòa, tính là đạt.',
        paretoHelpStep2: 'Tính một lần không đạt khi điểm tiêu chí của bản ghi loại đánh giá × chuyền × ngày là 0. Bỏ qua điểm trống.',
        paretoHelpStep3: 'Xếp tiêu chí theo số lần không đạt giảm dần và hiển thị Top 10.',
        paretoHelpStep4: 'Tỷ lệ tích lũy chỉ tính trong Top 10 đang hiển thị.',
        paretoHelpFormulaTitle: 'Số lần không đạt',
        paretoHelpFailureFormula: 'Số bản ghi loại đánh giá × chuyền × ngày có điểm 0',
        paretoHelpCumulativeTitle: 'Tỷ lệ tích lũy',
        paretoHelpCumulativeFormula: 'Số lần không đạt tích lũy Top 10 ÷ tổng số lần không đạt Top 10 × 100',
        paretoDetailSub: '{count} nhóm tổng hợp không đạt · bên dưới là kết quả từng người đánh giá',
        paretoBuFailureLabel: 'Người đánh giá không đạt',
        paretoDate: 'Ngày',
        paretoResultHeader: 'Kết quả',
        paretoResultMixed: 'Đạt {pass} · Không đạt {fail}',
        paretoResultPass: 'Đạt {count}',
        paretoResultFail: 'Không đạt {count}',
        issueTitle: 'Mục {item} {topic}: {criterion} · không đạt {count} lần',
        failCount: 'Số lần không đạt',
        cumulativeTop: '% tích lũy của Top {count} ({total} lần)',
        noFailedCriteria: 'Không có tiêu chí bị trừ điểm',
        summaryEfficiency: 'Hiệu suất',
        summaryQuality: 'Chất lượng',
        summaryPTP: 'Lập kế hoạch sản xuất (PTP)',
        processHelpTitle: 'Cách tính điểm Process',
        metricHelpTitle: 'Cách tính điểm đóng góp KPI',
        helpSource: 'Dùng kết quả đánh giá trong kỳ đã chọn: giữ bản ghi mới nhất theo Auditor × chuyền × ngày, lấy trung bình người đánh giá theo từng chuyền và ngày, sau đó tính trung bình trong mỗi BU và chia đều giữa {count} BU; BU không có dữ liệu được tính là {missing}',
        processHelpFormula: 'Process % = Điểm Process ÷ Điểm Process tối đa × 100 · Điểm đóng góp = Process % × 50% (không phải trung bình cộng của 8 dòng)',
        metricHelpFormula: 'Hit = min(Actual ÷ Target × 100, 100) · Điểm KPI = Efficiency hit × 15% + Quality hit × 15% + PTP hit × 20%',
        bu: 'BU',
        processPct: 'Process %',
        contribution: 'Điểm đóng góp',
        efficiencyHit: 'Efficiency hit',
        qualityHit: 'Quality hit',
        ptpHit: 'PTP hit',
        slide: {
          week: 'Tổng kết tuần',
          month: 'Tổng kết tháng',
          categoryTitle: 'Kết quả theo mục',
          wholeWeek: '(cả tuần)',
          wholeMonth: '(cả tháng)',
          category: 'Mục',
          score: 'Điểm',
          vs: 'So với {p}',
          fails: 'Không đạt',
          status: 'Trạng thái',
          pass: 'Đạt',
          watch: 'Theo dõi',
          fail: 'Không đạt',
          fixFirst: 'Top 5 Vấn đề Cần Hành động Khắc phục',
          strengthTitle: 'Top 5 Điểm mạnh Cần duy trì liên tục',
          topStrengthSummary: 'Đạt {pct}% · Đạt {pass} lần · {lines} chuyền · Nhiều nhất: {most}',
          strengthPassRate: 'Tỷ lệ đạt',
          strengthPassedCount: 'Tiêu chí đạt',
          strengthLineCount: 'Số chuyền',
          topStrengthCriteria: 'Tiêu chí mạnh nhất',
          topStrengthLines: 'Chuyền đạt',
          strengthPassCount: 'Đạt {n} lần',
          howCalculated: 'Cách tính',
          formula: 'Công thức',
          issuesHelpTitle: 'Cách tính Top 5 Vấn đề',
          issuesHelpSub: 'Cách xếp hạng các chủ đề gặp lỗi lặp lại',
          issuesHelpIntro: 'Thẻ này xếp hạng chủ đề theo số tiêu chí không đạt trong khoảng thời gian đã chọn.',
          issuesStep1: 'Đọc mọi bản đánh giá và kiểm tra điểm của từng tiêu chí.',
          issuesStep2: 'Đếm tất cả điểm 0 trong từng chủ đề.',
          issuesStep3: 'Sắp xếp chủ đề theo số lần không đạt từ cao xuống thấp.',
          issuesStep4: 'Hiển thị 5 chủ đề đầu tiên kèm chuyền bị ảnh hưởng nhiều nhất.',
          issuesFormula: 'Số lần không đạt = tổng số tiêu chí có điểm bằng 0',
          strengthsHelpTitle: 'Cách tính Top 5 Điểm mạnh',
          strengthsHelpSub: 'Cách xếp hạng các chủ đề đạt ổn định',
          strengthsHelpIntro: 'Thẻ này xác định các chủ đề hoạt động tốt và ổn định trong kỳ.',
          strengthsStep1: 'Đọc mọi bản đánh giá và kiểm tra điểm của từng tiêu chí.',
          strengthsStep2: 'Đếm điểm 1 và tổng tiêu chí 0/1 có dữ liệu của từng chủ đề.',
          strengthsStep3: 'Tính Tỷ lệ đạt = tiêu chí đạt ÷ tiêu chí có dữ liệu × 100.',
          strengthsStep4: 'Sắp xếp theo tỷ lệ đạt và hiển thị 5 chủ đề đầu tiên.',
          strengthsFormula: 'Tỷ lệ đạt = tiêu chí đạt ÷ (tiêu chí đạt + tiêu chí không đạt) × 100',
          times: 'Không đạt {n} lần',
          lines: '{n} chuyền',
          most: 'Nhiều nhất: {l}',
          note: 'Ghi chú: {t}',
          urgent: 'Cần ưu tiên',
          best: 'Tốt nhất',
          meta: '{n} chuyền · {a} lượt đánh giá',
          noData: 'Chưa có kết quả trong kỳ này',
          none: 'Không có tiêu chí không đạt',
          foot: 'Trạng thái: Đạt ≥ 90% · Theo dõi 75–89% · Không đạt < 75% · ▲▼ so với kỳ trước',
          allBU: 'Tất cả BU',
          averageNiSE: 'Điểm NiSE TB',
          efficiencyVsH1: 'Eff vs H1',
          multiSkill: 'Đa kỹ năng',
          people: 'người',
          overview: 'Tổng quan',
          scoreByLineCategory: 'Điểm theo chuyền × mục',
          lineLeader: 'Chuyền / Tổ trưởng',
          result: 'Kết quả',
          topFailed: 'Top 10 tiêu chí không đạt',
          subCriterion: 'Tiêu chí con',
          linesFound: 'Chuyền',
          issueFailureCount: 'Số lần không đạt',
          issueAffectedLines: 'Chuyền bị ảnh hưởng',
          issueCategory: 'Nhóm',
          issueDetailSub: 'Chi tiết chủ đề',
          issueNotes: 'Ghi chú'
        }
      },
      daily: {
        title: 'Báo cáo ngày',
        summaryTab: 'Tổng kết ngày',
        summaryTabShort: 'Ngày',
        ptpTab: 'Tổng kết PTP',
        ptpTabShort: 'PTP',
        tableTitle: 'Chi tiết điểm Audit',
        issuesTitle: 'Các mục cần khắc phục (để thảo luận)',
        submittedLines: 'Chuyền đã gửi kết quả',
        lineAverage: 'Điểm đánh giá',
        weeklyTrend: 'Xu hướng tuần',
        chooseLinesToShow: 'Chọn chuyền cần hiển thị',
        weeklyChartAria: 'Biểu đồ kết quả chuyền theo tuần. Trục X: bảy ngày. Trục Y: phần trăm điểm.',
        weeklyPointTitle: '{line} · {date}: {score}%',
        targetLineLabel: 'Mục tiêu {target}%',
        lineAverageAria: 'Điểm trung bình {line} {score}%{details}',
        minimumScore: 'Điểm thấp nhất {score}% bởi {auditor}',
        maximumScore: 'Điểm cao nhất {score}% bởi {auditor}',
        lineStatusTitle: '{line} · {status} · {submitted}/{roster} người đánh giá đã gửi',
        pass: 'Đạt',
        fail: 'Không đạt',
        notAssessed: 'Chưa đánh giá',
        pendingActual: 'Chờ nhập Actual',
        notSubmitted: 'Chưa gửi',
        lineAuditor: 'Chuyền / Người đánh giá',
        process: 'Quy trình',
        efficiency: 'Hiệu suất',
        quality: 'Chất lượng',
        ptp: 'PTP',
        total: 'Tổng',
        result: 'Kết quả',
        categoryWeightTitle: '{category} · Trọng số {weight}%',
        failedCriteriaTitle: '{category} · {score} / {max} · Chọn để xem tiêu chí không đạt',
        auditorCount: '{count} người đánh giá',
        failedTopicsCount: '{count} chủ đề có lỗi được ghi nhận',
        failedByAuditors: '{failed}/{total} người đánh giá chọn không đạt',
        moreTopics: 'Xem thêm {count} chủ đề',
        everyonePassed: 'Mọi người đều đạt tất cả tiêu chí 🎉',
        noResultsToday: 'Chưa có kết quả đánh giá vào ngày này',
        actualLocked: '🔒 Đã quá hạn nhập Actual hôm nay (ô trống được tính là 0) · Admin vẫn có thể chỉnh sửa',
        actualOpen: 'Mọi người đều có thể nhập Actual · Nhập một lần cho tất cả người đánh giá trong chuyền (kết quả gửi sau sẽ tự dùng giá trị này) · Có thể sửa bất cứ lúc nào',
        auditRecords: '{count} bản ghi Audit',
        notInspected: 'Chưa đánh giá',
        resultKPI: 'Kết quả KPI',
        target: 'Mục tiêu',
        actual: 'Thực tế',
        hitRate: 'Tỷ lệ đạt',
        processAverage: 'Quy trình (trung bình)',
        editLineActual: 'Nhập / sửa Actual của chuyền',
        viewLineResult: 'Xem slide kết quả chuyền',
        findings: 'Phát hiện',
        allCategories: 'Tất cả danh mục',
        viewAllCategories: 'Xem tất cả danh mục',
        closeDetails: 'Đóng ×',
        scorePercent: 'Đạt {score}%',
        failedCriteria: '{count} tiêu chí không đạt',
        auditorPagerLabel: 'Đổi trang danh sách chuyền',
        chartPagerLabel: 'Đổi trang chuyền',
        tablePagerLabel: 'Đổi trang bảng điểm',
        issuesPagerLabel: 'Đổi trang vấn đề',
        passedAll: 'Đạt tất cả',
        passedCategory: 'Đạt tất cả tiêu chí trong danh mục này',
        noFailedCriteria: 'Không có tiêu chí không đạt',
        exportTitle: 'Báo cáo ngày'
      },
      line: {
        title: 'Kết quả chuyền',
        allLinesInBU: 'Tất cả chuyền (BU {bu})',
        noAudits: '{line}: chưa có người đánh giá gửi kết quả ngày {date}',
        improvementLoadFailed: 'Không thể tải dữ liệu Improvement: {error} (hãy kiểm tra Code.gs phiên bản mới nhất đã được triển khai)',
        improvementSaved: 'Improvement ✓ đã lưu {time}',
        noImprovementToday: 'Hôm nay chưa có Improvement',
        export: 'Xuất PNG',
        generating: 'Đang tạo ảnh…',
        noSlides: 'Không có slide để xuất',
        stylesheetLoadFailed: 'Không thể tải stylesheet để xuất (trạng thái {status})',
        imageConversionFailed: 'Không thể chuyển slide thành ảnh',
        previewTitle: 'Xem trước xuất PNG · {count} slide',
        previewInstruction: 'Kiểm tra slide trước khi xác nhận xuất',
        confirmExport: 'Xác nhận và xuất PNG',
        exportedTitle: 'Đã xuất PNG · {count} slide',
        downloadHelp: 'Nếu tệp không tự tải xuống: nhấp chuột phải vào ảnh và chọn Lưu ảnh (điện thoại: nhấn giữ) · Kích thước 2560×1440 phù hợp với một slide PowerPoint',
        lineScore: 'Điểm chuyền',
        lineScoreAverage: 'Điểm trung bình chuyền của {count} người đánh giá',
        beforeAfterImprovement: 'Trước → Sau cải tiến',
        processAudit: 'Đánh giá quy trình',
        efficiency: 'Hiệu suất',
        quality: 'Chất lượng',
        ptp: 'PTP',
        pass: 'Đạt',
        fail: 'Không đạt',
        target: 'Mục tiêu ≥ {target}%',
        auditorRange: 'Khoảng điểm người đánh giá',
        spread: 'Chênh lệch {score} điểm',
        submitted: 'Đã gửi',
        auditors: 'người đánh giá',
        scoreByCategory: 'Điểm theo danh mục',
        averageDashedTarget: '(trung bình · đường gạch = mục tiêu {target}%)',
        auditorResults: 'Kết quả từng người đánh giá',
        beforeImprovement: '(trước cải tiến)',
        process: 'Quy trình',
        total: 'Tổng',
        result: 'Kết quả',
        notSubmitted: 'Chưa gửi',
        topIssues: 'Vấn đề nổi bật',
        failedAuditors: '(số người đánh giá chọn KHÔNG ĐẠT)',
        allAuditorsPassed: 'Tất cả người đánh giá đều đạt mọi tiêu chí',
        kpiActualUpdated: 'Đã cập nhật Actual KPI',
        shopfloorFacilitators: 'Điều phối viên hiện trường',
        totalFormula: 'Tổng = Hiệu suất×15% + Chất lượng×15% + PTP×20% + Quy trình×50% · NiSE V2 · {time}',
        before: 'Trước',
        after: 'Sau cải tiến',
        criteriaFixed: 'Tiêu chí đã khắc phục',
        criteriaStillOpen: 'chưa khắc phục',
        criteriaFixedInTopics: 'Đã khắc phục {criteria} tiêu chí trong {topics} chủ đề · còn {open} tiêu chí',
        keyImprovements: 'Cải tiến chính',
        allCriteriaPassed: 'Đạt tất cả tiêu chí',
        improvementSummary: 'Tổng kết cải tiến',
        bestGain: 'Cải thiện nhiều nhất',
        criteriaPassedAllAuditors: 'Tiêu chí được mọi người đánh giá đạt',
        improvementActualImproved: 'Actual KPI đã cải thiện sau workshop',
        noChecklistChanges: 'Không có tiêu chí Checklist nào thay đổi',
        categoryBeforeAfterHint: '(xám = trước · màu = sau · đường gạch = {target}%)',
        so: 'SO',
        product: 'Sản phẩm',
        style: 'Mã hàng',
        submittedCount: '{submitted}/{roster} người đánh giá đã gửi',
        scorePoints: '{score} điểm'
      }
    },
    assessment: {
      ui: {
        "back": "‹ Chọn chuyền",
        "sum": "Tổng hợp điểm",
        "reset": "Xóa điểm",
        "save": "Lưu kết quả",
        "pass": "Đạt",
        "fail": "Không đạt",
        "passAll": "Đạt cả mục",
        "answered": "Đã trả lời {a}/{n}",
        "pickLine": "— Chọn chuyền —",
        "auditorPlaceholder": "Tên người đánh giá",
        "guideTitle": "Hướng dẫn đánh giá:",
        "guideText": "Đánh dấu ☐ cho tiêu chí đạt — hệ thống tự tính điểm · Mỗi mục tối đa 2 điểm, chia theo tỷ lệ tiêu chí đạt (ví dụ 4 tiêu chí đạt 3 = 1.5) · Tiêu chí nào bị đánh dấu (X) hãy ghi nguyên nhân và chụp ảnh xác nhận",
        "department": "Bộ phận",
        "resultKPI": "Kết quả KPI",
        "target": "Mục tiêu",
        "actual": "Thực tế",
        "hitRate": "Tỷ lệ đạt",
        "weighted": "Trọng số",
        "total": "Tổng",
        "result": "Kết quả",
        "line": "Chuyền",
        "evaluationDate": "Ngày đánh giá",
        "auditor": "Người đánh giá",
        "auditType": "Loại đánh giá",
        "selfAssessment": "Tự đánh giá",
        "efficiency": "Hiệu suất -15%",
        "quality": "Chất lượng -15%",
        "ptp": "PTP -20%",
        "processAudit": "Đánh giá quy trình -50%",
        "efficiencyH1": "Hiệu suất H1 (%)",
        "multiskillActual": "Đa kỹ năng (thực tế)",
        "headcount": "Số nhân viên",
        "checklistTitle": "Danh sách kiểm tra NiSE",
        "findings": "Phát hiện",
        "score": "Điểm",
        "fullMarks": "Điểm tối đa",
        "category": "Danh mục",
        "note": "Ghi chú {code}",
        "photo": "Ảnh {code}",
        "photoTitle": "Ảnh {code} · {count}/{max}",
        "addPhoto": "Thêm ảnh",
        "takePhoto": "Chụp ảnh",
        "chooseFromLibrary": "Chọn từ thư viện ảnh",
        "cancel": "Hủy",
        "done": "Xong",
        "deletePhoto": "Xóa ảnh",
        "photoAlt": "Ảnh {number}",
        "deletePhotoConfirm": "Xóa ảnh {number}?",
        "maxPhotosReached": "Mỗi mục tối đa {max} ảnh",
        "imageOpenFailed": "Không thể mở ảnh",
        "readOnlyMessage": "Chế độ chỉ đọc: bạn có thể thử đánh giá tại đây nhưng không thể lưu kết quả.",
        "readOnlyTitle": "Trang tĩnh chỉ đọc này không thể lưu kết quả.",
        "needAuditorFirst": "Nhập tên để nhóm biết ai đã đánh giá từng mục.",
        "requiredFields": "Vui lòng nhập chuyền, ngày đánh giá và người đánh giá trước khi lưu.",
        "unscoredWarning": "Có {count} mục chưa được đánh dấu ({codes}) và sẽ nhận 0 điểm. Nếu đúng, hãy chọn “Lưu” lần nữa.",
        "unpassedNeedEvidence": "Cần ghi lý do hoặc thêm ảnh minh chứng cho {count} mục chưa đạt ({codes}) trước khi lưu.",
        "clearTeamScoresConfirm": "Xóa điểm đánh giá dùng chung của {line}?",
        "saveFailed": "Không thể lưu: {error}",
        "savedKPI": "Đã lưu giá trị thực tế",
        "pickAuditor": "— Chọn người đánh giá —",
        "otherAuditor": "Khác (nhập tên)",
        "todayAuto": "Tự động đặt ngày hiện tại",
        "efficiencyTarget": "Mục tiêu hiệu suất",
        "efficiencyActual": "Thực tế hiệu suất",
        "qualityTarget": "Mục tiêu chất lượng",
        "qualityActual": "Thực tế chất lượng",
        "ptpTarget": "Mục tiêu PTP",
        "ptpActual": "Thực tế PTP",
        "efficiencyName": "Hiệu suất",
        "qualityName": "Chất lượng",
        "ptpName": "PTP",
        "processName": "Quy trình",
        "resultTitle": "Kết quả đánh giá",
        "resultSaved": "Đã lưu kết quả · {line}",
        "findingsCount": "Không đạt {count} tiêu chí",
        "kpiIncompleteWarning": "Chưa có đủ Actual · Total được tính từ các mục đã nhập · Có thể bổ sung Actual sau trong Báo cáo ngày > Theo chuyền",
        "todayReport": "Xem báo cáo hôm nay",
        "nextLine": "Đánh giá chuyền tiếp theo",
        "teamMemberTitle": "{name} · đã đánh dấu {count} mục",
        "me": "(tôi)",
        "teamHint": "Cùng đánh giá bằng cách mở cùng chuyền và ngày trên điện thoại khác",
        "syncing": "Đang đồng bộ…",
        "synced": "✓ Đã đồng bộ",
        "syncFailed": "Gửi không thành công · đang thử lại",
        "syncOffline": "Ngoại tuyến · sẽ đồng bộ khi có kết nối",
        "savedByOtherTitle": "Đã lưu kết quả · {line}",
        "savedByOtherMessage": "{auditor} đã lưu kết quả đánh giá nhóm lúc {time}.",
        "lineSelection": "Quay lại chọn chuyền",
        "calculationNote": "Total = Hiệu suất × 15% + Chất lượng × 15% + PTP × 20% + Quy trình × 50% · Tỷ lệ đạt = Actual ÷ Target (tối đa 100%) · Đạt ≥ 90% · Không đạt < 90%"
      },
      "sections": {
        "6S": "6S",
        "SW": "Tiêu chuẩn công việc",
        "LM": "Quản lý chuyền",
        "VM": "Quản lý trực quan",
        "MM": "Quản lý nhân lực",
        "QM": "Quản lý chất lượng",
        "PR": "Kết quả hoạt động",
        "KN": "Kiến thức"
      },
      "topics": {
        "1": {
          "title": "Bàn cấp hàng / Điểm cấp hàng",
          "subtitle": "6S Nguyên liệu"
        },
        "2": {
          "title": "Máy may / Bàn QC",
          "subtitle": "6S Trạm làm việc"
        },
        "3": {
          "title": "Cuối chuyền / Đóng thùng",
          "subtitle": "6S Khu vực cuối chuyền"
        },
        "4": {
          "title": "Sàn / Điểm lưu trữ",
          "subtitle": "6S Lối đi"
        },
        "5": {
          "title": "Mọi khu vực / Máy",
          "subtitle": "Vệ sinh / Bảo trì (PM)"
        },
        "6": {
          "title": "Tủ dụng cụ / Sổ đăng ký",
          "subtitle": "Dụng cụ kim loại / Hàng mẫu"
        },
        "7": {
          "title": "Công nhân",
          "subtitle": "An toàn"
        },
        "8": {
          "title": "Điểm CTQ / QA",
          "subtitle": "CTQ / FMEA"
        },
        "9": {
          "title": "Tất cả trạm / NiSE",
          "subtitle": "Tiêu chuẩn công việc"
        },
        "10": {
          "title": "NiSE / Layout",
          "subtitle": "BL2 / TT tiêu chuẩn"
        },
        "11": {
          "title": "NiSE / Hiện trường",
          "subtitle": "BL3 / Nhân lực"
        },
        "12": {
          "title": "Trạm chia việc",
          "subtitle": "Cân bằng chuyền"
        },
        "13": {
          "title": "Tất cả trạm / NiSE",
          "subtitle": "Bấm giờ / AMV"
        },
        "14": {
          "title": "Cân bằng lại BL 3",
          "subtitle": "Điều chỉnh cân bằng chuyền"
        },
        "15": {
          "title": "Tất cả trạm / Scan",
          "subtitle": "Cấp hàng / WIP"
        },
        "16": {
          "title": "Tổ trưởng / Kế hoạch",
          "subtitle": "Giao hàng / OTD"
        },
        "17": {
          "title": "Chuyền / Bàn QC",
          "subtitle": "Trực quan / Biển báo"
        },
        "18": {
          "title": "Chuyền / Dashboard",
          "subtitle": "Điểm nghẽn"
        },
        "19": {
          "title": "Chuyền / Tổ trưởng",
          "subtitle": "Andon"
        },
        "20": {
          "title": "Chuyền / ≥5 trạm",
          "subtitle": "Mục tiêu / Sản lượng"
        },
        "21": {
          "title": "TN / SS / Công nhân",
          "subtitle": "Đào tạo CTQ / Kỹ năng chính"
        },
        "22": {
          "title": "CSA / SS / NiSE",
          "subtitle": "Đa kỹ năng"
        },
        "23": {
          "title": "Inline / Center",
          "subtitle": "Jumper"
        },
        "24": {
          "title": "Công nhân",
          "subtitle": "Tự kiểm"
        },
        "25": {
          "title": "QC cuối chuyền",
          "subtitle": "Endline QC"
        },
        "26": {
          "title": "SS / TN / QA",
          "subtitle": "Theo dõi chất lượng"
        },
        "27": {
          "title": "QC / Hàng chờ sửa",
          "subtitle": "Sửa hàng / Aging"
        },
        "28": {
          "title": "Cuối chuyền",
          "subtitle": "Pre-final QA"
        },
        "29": {
          "title": "TV / BL3",
          "subtitle": "Hiệu suất"
        },
        "30": {
          "title": "Phỏng vấn hiện trường",
          "subtitle": "Hiểu biết của SS/TN"
        },
        "31": {
          "title": "TN / PE / GSD",
          "subtitle": "Chuẩn bị mã hàng BL1"
        }
      },
      "items": {
        "item_1_1": {
          "criterion": "Bàn cấp hàng sạch, chỉ có hàng S/O–Style hiện tại; bán thành phẩm/phụ liệu vừa đủ cho giờ tiếp theo"
        },
        "item_1_2": {
          "criterion": "Điểm cấp hàng có biển báo rõ ràng và bán thành phẩm đúng theo Visual"
        },
        "item_2_1": {
          "criterion": "Bàn máy và bàn QC sạch sẽ"
        },
        "item_2_2": {
          "criterion": "Không có vật dụng thừa, chỉ hoặc tài liệu của mã hàng khác"
        },
        "item_2_3": {
          "criterion": "Máy sẵn sàng sử dụng, không bụi/rỉ sét và không có máy ngoài kế hoạch trong chuyền"
        },
        "item_3_1": {
          "criterion": "Phân tách theo mã hàng và có vị trí lưu trữ rõ ràng"
        },
        "item_3_2": {
          "criterion": "Hàng nằm trong thùng trên pallet, không để dưới sàn"
        },
        "item_3_3": {
          "criterion": "Hàng chờ đóng thùng không vượt quá sản lượng mỗi giờ"
        },
        "item_3_4": {
          "criterion": "Không có bụi và rác"
        },
        "item_4_1": {
          "criterion": "Lối đi (Gangway) không có vật cản"
        },
        "item_4_2": {
          "criterion": "Sàn sạch, không có chỉ, keo, băng dính, nhãn dán"
        },
        "item_4_3": {
          "criterion": "Dây điện/hơi/ống, WIP, chai nước, thùng rác được sắp xếp gọn gàng"
        },
        "item_5_1": {
          "criterion": "Sử dụng bảng vệ sinh theo giờ, ghi rõ người chịu trách nhiệm mỗi giờ"
        },
        "item_5_2": {
          "criterion": "Vệ sinh máy 2 lần/ngày"
        },
        "item_5_3": {
          "criterion": "Có kế hoạch và sổ ghi chép PM cập nhật (kiểm tra ngẫu nhiên ít nhất 3 công đoạn)"
        },
        "item_6_1": {
          "criterion": "Kéo, kìm, dụng cụ kim loại được đăng ký; hộp cấp phát–thu hồi kim đúng tiêu chuẩn"
        },
        "item_6_2": {
          "criterion": "Phân loại, có nhãn, dễ lấy"
        },
        "item_6_3": {
          "criterion": "Mượn–trả/thanh lý đầy đủ, không có vật dụng ngoài sổ đăng ký"
        },
        "item_7_1": {
          "criterion": "Lắp tấm chắn kim đầy đủ tại mọi trạm"
        },
        "item_7_2": {
          "criterion": "Kéo/dụng cụ tháo chỉ được buộc vào máy, dây buộc dài không quá 45 cm"
        },
        "item_7_3": {
          "criterion": "Đeo thẻ, găng tay sạch, không hư hỏng"
        },
        "item_7_4": {
          "criterion": "Hóa chất được bảo quản đúng tiêu chuẩn"
        },
        "item_8_1": {
          "criterion": "Điểm CTQ khớp với FMEA–BL2–NiSE trước khi lên chuyền"
        },
        "item_8_2": {
          "criterion": "Có mẫu/Mock-up được QA phê duyệt trước khi lên chuyền và tổ trưởng giải thích được nguồn gốc"
        },
        "item_9_1": {
          "criterion": "SWS, OPL, sơ đồ chất lượng được QC phê duyệt, cập nhật và đầy đủ"
        },
        "item_9_2": {
          "criterion": "Video hướng dẫn đầy đủ tại mọi trạm, khớp với GSD V5"
        },
        "item_10_1": {
          "criterion": "Lập BL2 trước 25 ngày"
        },
        "item_10_2": {
          "criterion": "Số người, máy móc và Flow đúng theo TT tiêu chuẩn"
        },
        "item_10_3": {
          "criterion": "LBR/TT áp dụng tiêu chí phê duyệt theo BL standard WI và LBR ≥ 95%"
        },
        "item_11_1": {
          "criterion": "Lập BL3 trước 16 ngày"
        },
        "item_11_2": {
          "criterion": "Người, tên, công đoạn, máy và layout thực tế khớp với BL2/BL3 và LBR ≥ 90%"
        },
        "item_12_1": {
          "criterion": "Làm theo BL3, không bỏ công đoạn, không chuyển việc ngoài kế hoạch"
        },
        "item_12_2": {
          "criterion": "Có hồ sơ đào tạo đa kỹ năng và phân công chạy việc thực tế theo mục tiêu"
        },
        "item_13_1": {
          "criterion": "Dữ liệu bấm giờ được cập nhật (kiểm tra ngẫu nhiên 3 công đoạn)"
        },
        "item_13_2": {
          "criterion": "Tất cả trạm là AMV, không có HT"
        },
        "item_13_3": {
          "criterion": "TT thực tế hằng ngày khớp với BL3 Forecast và mục tiêu"
        },
        "item_14_1": {
          "criterion": "Cập nhật Performance và cân bằng lại ≥ 1 lần/tuần"
        },
        "item_14_2": {
          "criterion": "Rà soát layout hiện trường hằng ngày cho phù hợp với Bullet 3"
        },
        "item_15_1": {
          "criterion": "Kiểm soát WIP đầu chuyền không dưới 1 giờ, mỗi giờ"
        },
        "item_15_2": {
          "criterion": "Kiểm soát cấp hàng mỗi giờ theo Target Load"
        },
        "item_15_3": {
          "criterion": "Đo WIP tại mọi trạm, dòng chảy đều 3–5 sản phẩm"
        },
        "item_15_4": {
          "criterion": "Số lượng scan đóng thùng mỗi giờ khớp với số lượng QC Pass"
        },
        "item_16_1": {
          "criterion": "Tổ trưởng tính được TT/Eff giao hàng và so sánh đúng tình trạng mã hàng với kế hoạch giao hàng"
        },
        "item_17_1": {
          "criterion": "SS/TN/MC/Jumper/CE/QA mặc áo đúng màu tiêu chuẩn"
        },
        "item_17_2": {
          "criterion": "Có biển báo điểm cấp hàng, điểm CTQ và điểm chất lượng QC"
        },
        "item_18_1": {
          "criterion": "Biển báo điểm nghẽn rõ ràng, khớp với TV Dashboard và cập nhật mỗi giờ theo Current WIP"
        },
        "item_18_2": {
          "criterion": "Biển báo điểm CTQ rõ ràng, khớp với Top 3 lỗi trên Dashboard và cập nhật mỗi giờ"
        },
        "item_18_3": {
          "criterion": "Tổ trưởng chỉ ra được trạm nghẽn và giải thích kế hoạch xử lý"
        },
        "item_19_1": {
          "criterion": "Sử dụng Andon theo hệ thống (âm thanh/đèn/Mobile), giải thích đúng cách gọi hỗ trợ và phản hồi, tham chiếu ANDON report"
        },
        "item_20_1": {
          "criterion": "Bảng mục tiêu theo giờ khớp với TV Dashboard và TT (kiểm tra ≥ 5 trạm, công nhân trả lời đúng mục tiêu)"
        },
        "item_21_1": {
          "criterion": "Có kế hoạch/hồ sơ đào tạo CTQ và kỹ năng mọi công đoạn (≥ 60% Eff) trước QCO"
        },
        "item_21_2": {
          "criterion": "Có ghi nhận kết quả sản phẩm đầu tiên và theo dõi 3 ngày sau QCO"
        },
        "item_22_1": {
          "criterion": "Có kế hoạch và hồ sơ đào tạo CSA cho điểm CTQ và điểm nghẽn"
        },
        "item_22_2": {
          "criterion": "Theo dõi kết quả đa kỹ năng so với mục tiêu NiSE 35% Filled rate"
        },
        "item_22_3": {
          "criterion": "Tổ trưởng giải thích được kết quả"
        },
        "item_23_1": {
          "criterion": "Jumper inline/center có kỹ năng phù hợp với Product type A, B của chuyền"
        },
        "item_23_2": {
          "criterion": "Làm việc theo kỹ năng hiện có, không cố định tại một công đoạn"
        },
        "item_24_1": {
          "criterion": "Công nhân may tự kiểm tra (ISQ) trước khi chuyển sang công đoạn tiếp theo"
        },
        "item_25_1": {
          "criterion": "Kiểm tra theo quy trình GICA standard inspection"
        },
        "item_25_2": {
          "criterion": "Nhập lỗi chính xác trên máy tính bảng, mã QR tag/thẻ khớp thiết bị, dữ liệu QC-reject được cập nhật"
        },
        "item_25_3": {
          "criterion": "Nhập số lượng QC pass liên tục mỗi giờ"
        },
        "item_26_1": {
          "criterion": "Inline QA kiểm tra mỗi 2 giờ theo NiSE, tập trung Top 3 lỗi từ QC cuối chuyền và CTQ"
        },
        "item_26_2": {
          "criterion": "Inline Audit ghi nhận vấn đề đúng thực tế"
        },
        "item_26_3": {
          "criterion": "Theo dõi hàng lỗi đến khi sửa xong và kiểm tra lại, vấn đề không chuyển sang giờ tiếp theo"
        },
        "item_27_1": {
          "criterion": "Tổ trưởng xử lý hàng sửa mỗi giờ, không quá 60 phút và số lượng tồn trong giới hạn cho phép"
        },
        "item_28_1": {
          "criterion": "Kiểm tra theo tiêu chuẩn Pre-final đã phê duyệt"
        },
        "item_28_2": {
          "criterion": "Có kết quả kiểm tra, xử lý hàng không đạt và truyền đạt rõ ràng"
        },
        "item_29_1": {
          "criterion": "Kết quả thực tế trên TV ≥ BL3 và tốt hơn ≥ 1% theo mốc thời gian hiện tại"
        },
        "item_30_1": {
          "criterion": "Giải thích được BL1/2/3, TV và CTQ"
        },
        "item_30_2": {
          "criterion": "Nêu được công đoạn cân bằng, tên người và sản phẩm/giờ khớp với NiSE"
        },
        "item_30_3": {
          "criterion": "Chỉ ra được Gap và người chịu trách nhiệm khắc phục"
        },
        "item_31_1": {
          "criterion": "Kế hoạch BL1/GSD trước 30 ngày"
        },
        "item_31_2": {
          "criterion": "QCO Style file (SWS/OPL/GSD VDO), Techpack, Customer comments đầy đủ và sẵn sàng"
        }
      },
      print: {
          "line": "Chuyền",
          "leader": "Tổ trưởng",
          "date": "Ngày",
          "auditor": "Người đánh giá",
          "target": "Mục tiêu",
          "actual": "Thực tế",
          "proc": "Process Audit 50%",
          "total": "Tổng / Kết quả",
          "pass": "Đạt",
          "fail": "Không đạt",
          "no": "STT",
          "topic": "Vị trí · Nội dung",
          "crit": "Tiêu chí con (đánh dấu từng mục)",
          "rm": "Ghi chú / bằng chứng",
          "sum": "Tổng hợp điểm",
          "passMin": "Đạt (≥ 90%)",
          "mgr": "Quản lý",
          "foot": "Total = Eff hit × 15% + Quality hit × 15% + PTP hit × 20% + Process × 50% · Đạt ≥ 90% · Không đạt < 90% · Điểm mỗi mục tính theo tỷ lệ tiêu chí con đạt",
          "processLabel": "Quy trình",
          "totalLabel": "Tổng",
          "resultLabel": "Kết quả"
        }
    }
  };
  catalogs.vi.executive = {
    title: 'Tổng quan điều hành',
    t1: 'Tổng quan điều hành',
    t2: 'Điểm theo BU × hạng mục và vấn đề chính',
    t3: 'Xu hướng điểm NiSE và Multi-skill theo BU',
    t4: 'Xếp hạng chuyền mẫu',
    nise: 'Điểm đánh giá',
    auditScore: 'Điểm đánh giá',
    coverage: 'Mức độ đánh giá',
    coverageTip: 'Số chuyền đã được đánh giá / số chuyền đang hoạt động',
    passS: 'Chuyền đạt',
    pass: 'Chuyền đạt (≥ 90%)',
    asm: 'Lượt đánh giá',
    eff: 'Hiệu suất so với H1',
    ms: 'Đa kỹ năng',
    lines: 'chuyền',
    times: 'lần',
    vs: 'So với {p}',
    days: 'Ngày đánh giá',
    top: '5 vấn đề phổ biến nhất toàn công ty',
    fail: 'Không đạt {n} lần · {b} BU',
    bu: 'BU',
    line: 'Chuyền',
    leader: 'Tổ trưởng',
    res: 'Kết quả',
    ok: 'Đạt',
    ng: 'Không đạt',
    nod: 'Không có dữ liệu',
    foot: 'Đánh giá NiSE · Tự đánh giá · Đạt ≥ 90%',
    cat: 'Hạng mục',
    avg: 'Trung bình',
    none: 'Không có lượt đánh giá trong kỳ này',
    allBU: 'Tất cả BU',
    ui: {
      week: 'Tuần',
      weekShort: 'Tuần {number}',
      month: 'Tháng',
      chooseWeek: 'Chọn tuần',
      previousWeek: 'Tuần trước',
      nextWeek: 'Tuần sau',
      today: 'Hôm nay',
      chooseDate: 'Chọn ngày',
      applyWeek: 'Áp dụng tuần',
      reportPeriod: 'Kỳ báo cáo',
      previous: 'Trước',
      next: 'Tiếp',
      export: 'Xuất',
      downloadPng: 'Tải ảnh (PNG)',
      pdfSlides: 'PDF trình bày (4 trang)',
      range: 'Hiển thị {from}–{to} trên {total} chuyền',
      page: 'Trang {current} / {total}',
      rankPagination: 'Chuyển trang xếp hạng chuyền',
      howCalculated: 'Cách tính',
      target: 'Mục tiêu',
      niSETrend: 'Điểm NiSE',
      multiSkillTrend: 'Đa kỹ năng',
      chartAria: '{title} theo BU; trục dọc từ 0 đến 100 phần trăm; đường nét đứt là mục tiêu {target} phần trăm',
      chartPoint: '{bu} · {period} · {score}%'
    },
    modal: {
      passingTitle: 'Chuyền đạt',
      passingSummary: '{count} chuyền đạt trong kỳ đã chọn',
      latestAudit: 'Kết quả mới nhất',
      score: 'Điểm',
      noPassing: 'Không có chuyền đạt trong kỳ này',
      auditTitle: 'Điểm đánh giá theo BU',
      auditSub: 'Kỳ hiện tại · điểm BU được dùng để tính trung bình chung',
      overallAudit: 'Điểm đánh giá chung',
      totalBUs: 'Tổng số BU',
      noData: 'Không có dữ liệu',
      previous: 'Kỳ trước',
      dataStatus: 'Trạng thái dữ liệu',
      zeroInCalculation: 'Tính là 0',
      hasAuditData: 'Có dữ liệu đánh giá',
      noBUData: 'Không có dữ liệu BU',
      auditHelpTitle: 'Cách tính điểm đánh giá',
      auditHelpSub: 'Trung bình điểm của các BU',
      auditHelpIntro: 'Điểm đánh giá chung là trung bình điểm đánh giá của tất cả BU trong kỳ đã chọn.',
      auditStep1: 'Tính điểm đánh giá từng BU từ các lượt đánh giá của BU đó.',
      auditStep2: 'Dùng giá trị 0 khi BU không có dữ liệu đánh giá.',
      auditStep3: 'Cộng điểm các BU rồi chia cho tổng số BU.',
      auditFormula: 'Tổng điểm đánh giá BU / Tổng số BU',
      buAuditTitle: 'Chi tiết cách tính điểm BU',
      buAuditSub: '{bu} · kỳ đã chọn',
      buAuditOpen: 'Mở chi tiết điểm đánh giá của {bu} · {score}',
      buAuditorOpen: 'Mở chi tiết điểm của {auditor} · {score}',
      buAuditorSub: '{line} · {date} · Điểm đánh giá {score}',
      backToBUAudit: 'Quay lại chi tiết đánh giá BU',
      buAuditStep1: 'Với mỗi chuyền và ngày, lấy kết quả mới nhất của từng Auditor rồi tính trung bình thành điểm chuyền-ngày.',
      buAuditStep2: 'Tính điểm chuyền-ngày từ KPI và Process theo trọng số quy định; mục không có giá trị được tính là 0.',
      buAuditStep3: 'Cộng tất cả điểm chuyền-ngày rồi tính điểm trung bình.',
      lineDays: 'Kết quả chuyền-ngày',
      scoreSum: 'Tổng điểm',
      auditDate: 'Ngày',
      auditors: 'Số Auditor',
      scorePerAuditor: 'Điểm theo Auditor',
      lineDayScore: 'Điểm chuyền-ngày',
      noLineDayScore: 'Không có điểm · tính là 0',
      noBUAudits: 'BU này không có kết quả đánh giá trong kỳ đã chọn.',
      assessmentsTitle: 'Dữ liệu đánh giá theo BU',
      assessmentsSub: 'Bản ghi mới nhất theo Auditor × chuyền × ngày',
      totalAssessments: 'Tổng lượt đánh giá',
      buWithData: 'BU có dữ liệu',
      buWithoutData: 'BU không có dữ liệu',
      assessments: 'Lượt đánh giá',
      lines: 'Chuyền',
      assessmentHelpTitle: 'Cách đếm lượt đánh giá',
      assessmentHelpSub: 'Bản ghi mới nhất theo Auditor × chuyền × ngày',
      assessmentHelpIntro: 'Đếm bản ghi đánh giá mới nhất của mỗi Auditor × chuyền × ngày trong kỳ đã chọn.',
      assessmentStep1: 'Dùng bản ghi mới nhất của từng Auditor, chuyền và ngày.',
      assessmentStep2: 'Đếm các bản ghi đó theo từng BU.',
      assessmentStep3: 'Cộng số lượt của tất cả BU để có tổng chung.',
      assessmentFormula: 'Tổng lượt đánh giá theo BU',
      efficiencyTitle: 'Hiệu suất so với H1 theo BU',
      efficiencySub: 'Kỳ hiện tại · Hiệu suất và H1 theo BU',
      overallEfficiency: 'Hiệu suất chung',
      overallH1: 'H1 chung',
      difference: 'Chênh lệch',
      efficiency: 'Hiệu suất',
      diff: 'Chênh lệch',
      efficiencyHelpTitle: 'Cách tính Hiệu suất so với H1',
      efficiencyHelpSub: 'So sánh Hiệu suất với H1',
      efficiencyHelpIntro: 'Chỉ số này so sánh Hiệu suất thực tế với chuẩn H1.',
      efficiencyStep1: 'Tính Hiệu suất trung bình cho mỗi chuyền có dữ liệu đánh giá.',
      efficiencyStep2: 'Tính Hiệu suất trung bình chung từ các chuyền có dữ liệu.',
      efficiencyStep3: 'Tính H1 từ giá trị H1 mới nhất của từng chuyền.',
      efficiencyStep4: 'Chênh lệch = Hiệu suất − H1.',
      efficiencyFormula: 'Hiệu suất − H1',
      passHelpTitle: 'Cách tính số chuyền đạt',
      passHelpSub: 'Kết quả mới nhất của mỗi chuyền',
      passHelpIntro: 'Số chuyền đạt dựa trên kết quả đánh giá mới nhất của mỗi chuyền trong kỳ đã chọn.',
      passStep1: 'Tìm kết quả đánh giá mới nhất của từng chuyền.',
      passStep2: 'Chuyền đạt khi điểm mới nhất từ 90% trở lên.',
      passStep3: 'Đếm số chuyền đạt so với tổng số chuyền.',
      passFormula: 'Số chuyền đạt so với tổng số chuyền'
    }
  };
  catalogs.vi.manage = {
    lineModel: {
      title: 'Mô hình chuyền',
      description: 'Dữ liệu chuyền được tải từ Supabase. Trang này chỉ dùng để xem.',
      cardTitle: 'Danh sách chuyền sản xuất',
      note: 'Thông tin chuyền, BU, tổ trưởng và trạng thái lấy từ Supabase. Hãy cập nhật dữ liệu chính theo quy trình được cấp quyền.',
      count: '{active} đang hoạt động / {total} mục',
      line: 'Chuyền', bu: 'BU', leader: 'Tổ trưởng', image: 'Ảnh', status: 'Trạng thái',
      noLeader: 'Chưa xác định', noImage: 'Chưa có ảnh',
      active: 'Đang hoạt động', inactive: 'Ngừng hoạt động',
      emptyTitle: 'Chưa có chuyền sản xuất',
      emptyHint: 'Không có dữ liệu chuyền trong Supabase.',
      imageAlt: 'Ảnh của {name}',
      loading: 'Đang tải dữ liệu chuyền…',
      loadFailed: 'Không thể tải dữ liệu chuyền: {error}'
    },
    auditors: {
      title: 'Người đánh giá',
      description: 'Danh sách người đánh giá đang hoạt động được tải từ Supabase.',
      cardTitle: 'Danh sách người đánh giá',
      note: 'Nhấp BU để chọn nhiều BU · bản mẫu chỉ thay đổi trên trang này; không lưu và sẽ khôi phục khi tải lại',
      count: '{count} mục',
      name: 'Tên', employeeId: 'Mã nhân viên', position: 'Chức vụ', auditorBU: 'BU của người đánh giá',
      emptyTitle: 'Chưa có người đánh giá',
      emptyHint: 'Không có người đánh giá đang hoạt động trong Supabase.'
    },
    assessment: {
      title: 'Tiêu chí đánh giá',
      description: 'Tiêu chí đánh giá đã phát hành được tải từ Supabase.',
      cardTitle: 'Danh sách kiểm tra quy trình NiSE',
      note: 'Trang này chỉ hiển thị tiêu chí đã phát hành. Giữ nguyên item ID khi quản lý phiên bản để bảo toàn điểm lịch sử.',
      count: '{criteria} tiêu chí · {topics} chủ đề',
      id: 'ID', section: 'Phần', topic: 'Chủ đề', subtitle: 'Mô tả chủ đề', criterion: 'Tiêu chí', score: 'Điểm',
      empty: 'Không có tiêu chí đánh giá đã phát hành trong Supabase.'
    },
    pagination: {
      label: 'Chuyển trang danh sách',
      range: 'Hiển thị {from}–{to} trên {total} · {pageSize} mục/trang',
      previous: 'Trước',
      next: 'Tiếp',
      page: 'Trang {current} / {total}'
    },
    admin: {
      access: 'Quyền Admin',
      loginTitle: 'Đăng nhập Admin',
      authenticatedTitle: 'Đã đăng nhập bằng Supabase Auth',
      signInHint: 'Nhập mật khẩu tài khoản Admin để tiếp tục.',
      authenticatedAs: 'Đã đăng nhập với tên {email}.',
      cancel: 'Hủy',
      signIn: 'Đăng nhập',
      signInFailed: 'Đăng nhập Admin không thành công',
      close: 'Đóng',
      logout: 'Đăng xuất',
      loginSucceeded: 'Đăng nhập Admin thành công',
      logoutSucceeded: 'Đã đăng xuất Admin'
    },
    administration: {
      title: 'Quản lý Admin',
      description: 'Xem và chỉnh sửa thông tin tài khoản Admin của bạn.',
      profileTitle: 'Hồ sơ Admin',
      profileNote: 'Thay đổi email cần được xác nhận. Đăng nhập chỉ bằng mật khẩu sử dụng email đã lưu trên trình duyệt này; trình duyệt khác dùng email trong supabase-config.js.',
      name: 'Tên',
      email: 'Email',
      saveProfile: 'Lưu hồ sơ',
      passwordTitle: 'Mật khẩu',
      passwordNote: 'Không thể xem mật khẩu hiện tại. Supabase Auth lưu mật khẩu an toàn; hãy xác minh mật khẩu hiện tại để đặt mật khẩu mới.',
      currentPassword: 'Mật khẩu hiện tại',
      newPassword: 'Mật khẩu mới',
      confirmPassword: 'Xác nhận mật khẩu mới',
      updatePassword: 'Cập nhật mật khẩu',
      profileSaved: 'Đã cập nhật hồ sơ.',
      emailPending: 'Hãy xác nhận thay đổi qua liên kết đã gửi đến {email}.',
      passwordUpdated: 'Đã cập nhật mật khẩu.',
      passwordMismatch: 'Hai mật khẩu mới không khớp.',
      passwordTooShort: 'Mật khẩu mới phải có ít nhất 8 ký tự.'
    },
    auditorAuth: {
      title: 'Đăng nhập người đánh giá',
      description: 'Xác thực để bắt đầu đánh giá {line}',
      email: 'Email',
      password: 'Mật khẩu',
      employeeId: 'Mã nhân viên',
      signIn: 'Đăng nhập',
      cancel: 'Hủy',
      signInFailed: 'Đăng nhập không thành công',
      signInRequired: 'Vui lòng đăng nhập trước khi bắt đầu đánh giá.',
      lineNotAssigned: 'Tài khoản người đánh giá này không được đăng ký cho {line}.',
      signOut: 'Đăng xuất',
      signOutSucceeded: 'Đã đăng xuất tài khoản người đánh giá.'
    }
  };
})(window);
