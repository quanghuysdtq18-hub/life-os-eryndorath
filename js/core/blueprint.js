/* ==========================================================================
   LIFE OS × ARCH-15 — Blueprint (Layer A) & Isolated Demo Seed
   Layer A: Pre-loaded real owner plan for eryndorath (Day 1 = 2026-12-29)
   Layer B: All execution logs MUST start empty (= [] / 0)
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  var ALL_MODULE_IDS = [
    'm01','m02','m03','m04','m05','m06','m07','m08','m09','m10',
    'm11','m12','m13','m14','m15','m16','m17','m18','m19','m20'
  ];

  function createBlueprintState() {
    var nowIso = new Date().toISOString();
    var month = LifeOS.core.utils.currentMonthStr();

    return {
      schemaVersion: '4.0.0',
      isDemoMode: false,
      lastUpdated: nowIso,
      profile: {
        handle: 'eryndorath',
        startDate: '2026-12-29',
        age: 18,
        gender: 'Nam',
        university: 'ĐH Thủy Lợi — Kỹ thuật Phần mềm (HK1)',
        location: 'Hà Nội (ở trọ một mình)',
        baselineStats: {
          heightCm: 162,
          weightKg: 52,
          targetWeightMin: 55,
          targetWeightMax: 57,
          oldSleep: '02:00 – 09:00',
          oldLeakHours: '8–10h/ngày (TikTok/chơi vô định)'
        },
        skinNote: 'Da bình thường, không mụn/thâm nhưng hơi sạm do sinh hoạt cũ; giai đoạn 0đ tối ưu ngủ/nước/bỏ đường/rửa mặt nước mát/giặt vỏ gối 1 lần/tuần/che nắng. Khi có thu nhập trích 450.000đ mua bộ 3 cơ bản.',
        facePostureNote: 'Nhai đều 2 bên, tập nằm ngửa khi ngủ, tuyệt đối không chống cằm 1 bên.',
        principles: [
          {
            id: 'p1',
            title: 'Không chấp nhận Nghèo',
            cluster: 'C10/C11',
            detail: 'Tạo giá trị thực bằng kỹ năng & sản phẩm số 17c; không cờ bạc, không vùng xám Telegram, giữ vốn & quỹ dự phòng tuyệt đối.'
          },
          {
            id: 'p2',
            title: 'Không chấp nhận Xấu',
            cluster: 'C01',
            detail: 'Kỷ luật phần cứng sinh học — giấc ngủ 22:30–06:00, cắt cà phê sau 14:00, đủ 3 bữa + 2–2.5L nước lọc, Calisthenics gọn dáng, chăm da & tác phong chỉn chu.'
          },
          {
            id: 'p3',
            title: 'Không chấp nhận Vô quyền',
            cluster: 'C06/C13',
            detail: 'Làm chủ xung động của chính mình trước khi làm chủ trò chơi bên ngoài; tích lũy năng lực kỹ thuật hiếm (C12) & quyền rời bỏ (Exit — C13).'
          }
        ],
        overturnedBeliefs: [],
        targets: {
          sleepTime: '22:30',
          wakeTime: '06:00',
          sleepHoursMin: 7.5,
          caffeineCutoff: '14:00',
          tiktokLimitMin: 30,
          tiktokWindow: '19:30-20:00',
          englishDailyMin: 50,
          fitnessWeeklyTarget: 4,
          debugLogsWeeklyTarget: 3,
          monthlyLivingCost: 3300000,
          monthlyIncomeTarget: 5000000,
          emergency3mTarget: 9900000,
          exit6mTarget: 19800000,
          hardwareUpgradeTarget: 750000,
          toeicTarget: 650,
          waterTargetLiters: 2.2
        }
      },
      schedules: {
        schoolDay: [
          { id: 'sc_a1', start: '06:00', end: '06:30', cluster: 'C01', title: 'Dậy, 500ml nước, giãn cột sống 5p, ăn sáng đủ đạm', locked: false },
          { id: 'sc_a2', start: '06:30', end: '07:20', cluster: 'C14', title: '50p Tiếng Anh căn bản (15p SRS + 20p Ngữ pháp + 15p Dictation) [PREMACK LOCK]', locked: true },
          { id: 'sc_a3', start: '07:20', end: '08:05', cluster: 'C01', title: 'Tập Calisthenics tại nhà 40p (T2/T3/T5/T6) hoặc đi bộ nắng sáng 20p + giãn cơ', locked: false },
          { id: 'sc_a4', start: '08:05', end: '08:30', cluster: 'C01', title: 'Tắm, chăm da, chuẩn bị', locked: false },
          { id: 'sc_a5', start: '08:30', end: '12:00', cluster: 'C12', title: 'Học ca sáng (nếu có) HOẶC 90p Ôn thi HK1 + 90p Web/AI', locked: false },
          { id: 'sc_a6', start: '12:00', end: '13:30', cluster: 'C01', title: 'Ăn trưa đạm/rau + ngủ trưa 20–30p [CAFFEINE CUTOFF 14:00]', locked: false },
          { id: 'sc_a7', start: '13:30', end: '18:30', cluster: 'EDU', title: 'Học ca chiều ĐH Thủy Lợi (3–6h) + đi bộ về', locked: false },
          { id: 'sc_a8', start: '18:30', end: '19:30', cluster: 'C01', title: 'Ăn tối, nghỉ ngơi không màn hình', locked: false },
          { id: 'sc_a9', start: '19:30', end: '20:00', cluster: 'C05', title: 'Khung TikTok có kiểm soát (<=30p, nghiên cứu nội dung/video)', locked: true },
          { id: 'sc_a10', start: '20:00', end: '21:45', cluster: 'C14', title: 'Ôn bài ĐH Thủy Lợi (60p) + Debug Log/việc nhỏ (45p)', locked: false },
          { id: 'sc_a11', start: '21:45', end: '22:15', cluster: 'C06', title: 'Đọc sách Khắc kỷ 20p + Evening 10-Min Check-in LIFE OS', locked: false },
          { id: 'sc_a12', start: '22:15', end: '22:30', cluster: 'C01', title: 'Cất điện thoại cách giường 2m, nằm ngửa ngủ đúng 22:30', locked: false }
        ],
        freeDay: [
          { id: 'sc_b1', start: '06:00', end: '06:30', cluster: 'C01', title: 'Dậy, 500ml nước, giãn cột sống 5p, ăn sáng đủ đạm (khóa 7/7 ngày)', locked: false },
          { id: 'sc_b2', start: '06:30', end: '07:20', cluster: 'C14', title: '50p Tiếng Anh căn bản (15p SRS + 20p Ngữ pháp + 15p Dictation) [PREMACK LOCK]', locked: true },
          { id: 'sc_b3', start: '07:20', end: '08:05', cluster: 'C01', title: 'Tập Calisthenics tại nhà 40p (T2/T3/T5/T6) hoặc đi bộ nắng sáng 20p + giãn cơ', locked: false },
          { id: 'sc_b4', start: '08:05', end: '08:30', cluster: 'C01', title: 'Tắm, chăm da, chuẩn bị', locked: false },
          { id: 'sc_b5', start: '08:30', end: '12:00', cluster: 'C12', title: 'Phiên sâu 1 (90p) + Phiên sâu 2 (90p): Xây Sản phẩm số Web Antigravity & tự đọc-sửa 30% code', locked: false },
          { id: 'sc_b6', start: '12:00', end: '13:30', cluster: 'C01', title: 'Ăn trưa + ngủ trưa 20–30p [CAFFEINE CUTOFF 14:00]', locked: false },
          { id: 'sc_b7', start: '13:30', end: '18:30', cluster: 'C10', title: 'Phiên sâu 3 (90p): Quay & dựng video ngắn sản phẩm Web + Phiên sâu 4 (90p): Ôn thi HK1 / tối ưu kênh 17c', locked: false },
          { id: 'sc_b8', start: '18:30', end: '19:30', cluster: 'C01', title: 'Ăn tối, nghỉ ngơi không màn hình', locked: false },
          { id: 'sc_b9', start: '19:30', end: '20:00', cluster: 'C05', title: 'Khung TikTok có kiểm soát (<=30p, nghiên cứu nội dung/video)', locked: true },
          { id: 'sc_b10', start: '20:00', end: '21:45', cluster: 'C14', title: 'Ôn bài ĐH Thủy Lợi (60p) + Debug Log/việc nhỏ (45p)', locked: false },
          { id: 'sc_b11', start: '21:45', end: '22:15', cluster: 'C06', title: 'Đọc sách Khắc kỷ 20p + Evening 10-Min Check-in (CN: Xuất Weekly Audit)', locked: false },
          { id: 'sc_b12', start: '22:15', end: '22:30', cluster: 'C01', title: 'Cất điện thoại cách giường 2m, nằm ngửa ngủ đúng 22:30', locked: false }
        ]
      },
      goals: [
        {
          id: 'g1',
          title: 'Khóa nhịp ngủ 22:30–06:00, khống chế TikTok <=30p/ngày & qua sạch 100% môn HK1 ĐH Thủy Lợi',
          category: 'Health & Education',
          cluster: 'C01/EDU',
          horizon: '30 ngày',
          startDate: '2026-12-29',
          dueDate: '2027-01-28',
          priority: 'critical',
          criteria: 'Dịch ngủ từ 02:00 về 22:30; TikTok <=30p trong khung 19:30-20:00; qua 100% môn thi HK1 tháng 1/2027.',
          status: 'active',
          progress: 0
        },
        {
          id: 'g2',
          title: 'Đạt 5.000.000đ đầu tiên từ hướng 17c & phân bổ chuẩn 50/15/15/20',
          category: 'Finance & Product',
          cluster: 'C10/C12',
          horizon: '30 ngày',
          startDate: '2026-12-29',
          dueDate: '2027-01-28',
          priority: 'critical',
          criteria: '3 bộ Template Web Antigravity + 12–15 video ngắn + upsell/affiliate; giải ngân 450k Skincare + 300k Xà đơn/đạm + cất cứng 2.500.000đ dự phòng.',
          status: 'active',
          progress: 0
        },
        {
          id: 'g3',
          title: 'Xong 12 tuần Ngữ pháp + 900 thẻ SRS + Full Test TOEIC lần 1; Quỹ dự phòng 7.500.000đ; >= 36 Debug Logs',
          category: 'Skills & Finance',
          cluster: 'C14/C11',
          horizon: '90 ngày',
          startDate: '2026-12-29',
          dueDate: '2027-03-31',
          priority: 'high',
          criteria: 'Hoàn tất 6 khối ngữ pháp 12 tuần, đạt mốc 900 từ SRS, >= 3 Debug Logs/tuần liên tục.',
          status: 'active',
          progress: 0
        },
        {
          id: 'g4',
          title: 'TOEIC >= 650 (mở khóa HSK), vóc dáng lean 55–57kg, Quỹ dự phòng 9.9tr & chạm Exit 19.8tr',
          category: 'Milestone 1 Năm',
          cluster: 'C01/C11/C14',
          horizon: '1 năm',
          startDate: '2026-12-29',
          dueDate: '2027-12-31',
          priority: 'high',
          criteria: 'Thi thật TOEIC >= 650, BMI & tỷ lệ mỡ gọn 55–57kg, đủ bộ đệm tự chủ 6 tháng.',
          status: 'active',
          progress: 0
        },
        {
          id: 'g5',
          title: 'Ngoại ngữ kép (TOEIC 650+/800+ & HSK), Kỹ sư Phần mềm + sản phẩm số riêng & tự do tài chính thực',
          category: 'Long-term Vision',
          cluster: 'C06/C12',
          horizon: '5 năm',
          startDate: '2026-12-29',
          dueDate: '2031-12-31',
          priority: 'medium',
          criteria: 'Dòng tiền thực bền vững từ năng lực kỹ thuật hiếm và sản phẩm số sở hữu riêng.',
          status: 'active',
          progress: 0
        }
      ],
      milestones: [
        { id: 'ms1', goalId: 'g1', title: 'Đạt nhịp ngủ 22:30–06:00 liên tục 7 ngày', dueDate: '2027-01-14', status: 'pending', progress: 0 },
        { id: 'ms2', goalId: 'g1', title: 'Giữ TikTok <=30p/ngày đủ 2 tuần liên tiếp', dueDate: '2027-01-18', status: 'pending', progress: 0 },
        { id: 'ms3', goalId: 'g1', title: 'Hoàn tất 100% môn thi HK1 ĐH Thủy Lợi', dueDate: '2027-01-28', status: 'pending', progress: 0 },
        { id: 'ms4', goalId: 'g2', title: 'Xuất bản 3 bộ Template Web HTML/App (Antigravity)', dueDate: '2027-01-18', status: 'pending', progress: 0 },
        { id: 'ms5', goalId: 'g2', title: 'Đăng 12–15 video ngắn kéo traffic kênh 17c', dueDate: '2027-01-26', status: 'pending', progress: 0 },
        { id: 'ms6', goalId: 'g2', title: 'Giải ngân 450k Skincare + 300k Xà đơn/đạm & cất 2.5tr dự phòng', dueDate: '2027-01-28', status: 'pending', progress: 0 },
        { id: 'ms7', goalId: 'g3', title: 'Hoàn tất lộ trình Ngữ pháp 12 tuần & thi Full Test ETS lần 1', dueDate: '2027-03-23', status: 'pending', progress: 0 },
        { id: 'ms8', goalId: 'g3', title: 'Tạo >= 900 thẻ SRS & >= 36 Debug Logs', dueDate: '2027-03-31', status: 'pending', progress: 0 },
        { id: 'ms9', goalId: 'g3', title: 'Quỹ dự phòng đạt mốc 7.500.000đ', dueDate: '2027-03-31', status: 'pending', progress: 0 },
        { id: 'ms10', goalId: 'g4', title: 'Chạm mốc Quỹ dự phòng 3 tháng (9.900.000đ)', dueDate: '2027-06-30', status: 'pending', progress: 0 },
        { id: 'ms11', goalId: 'g4', title: 'Chạm mốc Bộ đệm Tự chủ Exit 6 tháng (19.800.000đ)', dueDate: '2027-12-31', status: 'pending', progress: 0 },
        { id: 'ms12', goalId: 'g4', title: 'Đạt TOEIC >= 650 (mở khóa HSK) & cân nặng gọn 55–57kg', dueDate: '2027-12-31', status: 'pending', progress: 0 },
        { id: 'ms13', goalId: 'g5', title: 'Thành thạo TOEIC 800+ & HSK nền tảng', dueDate: '2029-12-31', status: 'pending', progress: 0 },
        { id: 'ms14', goalId: 'g5', title: 'Sở hữu danh mục sản phẩm số có dòng tiền thực ổn định', dueDate: '2031-12-31', status: 'pending', progress: 0 }
      ],
      projects: [],
      tasks: [],
      experiments48h: [],
      healthLogs: [],
      fitness: {
        pullupBarOwned: false,
        templates: [
          {
            id: 'ft_upper',
            name: 'Thứ 2 & Thứ 5 — Khung vai chữ V, Mở ngực & Giải nén cột sống',
            days: ['T2', 'T5'],
            durationMin: 40,
            cluster: 'C01',
            exercises: [
              { id: 'ex1', name: 'Chống đẩy chuẩn', target: '4 hiệp' },
              { id: 'ex2', name: 'Pike Push-up mở vai', target: '3 hiệp' },
              { id: 'ex3', name: 'Y-T-W lưng trên chống gù', target: '3 hiệp' },
              { id: 'ex4', name: 'Cobra Stretch + Cat-Cow giải nén cột sống', target: '10 phút' },
              { id: 'ex5', name: 'Treo xà đơn thả lỏng cột sống', target: '3×45s', unlockWhen: 'Đã mua xà đơn 300k' }
            ]
          },
          {
            id: 'ft_lower',
            name: 'Thứ 3 & Thứ 6 — Chân bật nhảy kích thích vi tải & Core gọn eo',
            days: ['T3', 'T6'],
            durationMin: 40,
            cluster: 'C01',
            exercises: [
              { id: 'ex6', name: 'Bodyweight Squat', target: '4 hiệp' },
              { id: 'ex7', name: 'Bật nhảy nhẹ / Nhảy dây không dây', target: '4 hiệp' },
              { id: 'ex8', name: 'Bulgarian Split Squat', target: '3 hiệp' },
              { id: 'ex9', name: 'Plank + Hollow Body Hold', target: '3 hiệp' }
            ]
          },
          {
            id: 'ft_recovery',
            name: 'Thứ 4, Thứ 7 & CN — Phục hồi chủ động',
            days: ['T4', 'T7', 'CN'],
            durationMin: 30,
            cluster: 'C01',
            exercises: [
              { id: 'ex10', name: 'Đi bộ nắng sáng trước 9h (lấy Vitamin D)', target: '20 phút' },
              { id: 'ex11', name: 'Giãn cơ toàn thân', target: '10 phút' }
            ]
          }
        ],
        logs: []
      },
      appearance: {
        skincareOwned: false,
        products: [],
        logs: [],
        wardrobe: [],
        hairAndCheckins: []
      },
      finance: {
        allocationRule: { emergency: 50, hardware: 15, skills: 15, personal: 20 },
        transactions: [],
        budgets: [
          { id: 'b_rent', month: month, category: 'Trọ & Điện nước', limit: 1300000 },
          { id: 'b_food', month: month, category: 'Ăn uống', limit: 2000000 },
          { id: 'b_commute', month: month, category: 'Đi lại / Về quê', limit: 0 },
          { id: 'b_skin', month: month, category: 'Sức khỏe & Skincare', limit: 0 },
          { id: 'b_study', month: month, category: 'Học tập & Sách', limit: 0 },
          { id: 'b_ai', month: month, category: 'Công cụ AI & Tên miền', limit: 0 },
          { id: 'b_cloth', month: month, category: 'Trang phục', limit: 0 },
          { id: 'b_other', month: month, category: 'Khác', limit: 0 }
        ],
        savingsGoals: [
          {
            id: 'sg_emergency3m',
            key: 'emergency3m',
            name: 'Quỹ Dự Phòng 3 Tháng (C11)',
            targetAmount: 9900000,
            currentAmount: 0,
            deadline: '2027-06-30',
            contributions: []
          },
          {
            id: 'sg_exit6m',
            key: 'exit6m',
            name: 'Bộ Đệm Tự Chủ Exit 6 Tháng (C13)',
            targetAmount: 19800000,
            currentAmount: 0,
            deadline: '2027-12-31',
            contributions: []
          },
          {
            id: 'sg_hardware1',
            key: 'hardware',
            name: 'Quỹ Nâng Cấp Phần Cứng Tháng 1 (Skincare 450k + Xà đơn/Đạm 300k)',
            targetAmount: 750000,
            currentAmount: 0,
            deadline: '2027-01-28',
            contributions: []
          }
        ]
      },
      skills: {
        items: [
          { id: 'sk1', group: 'Kỹ thuật Phần mềm', name: 'HTML/CSS/JS & Đọc ngược mã nguồn (30%)', cluster: 'C12', level: 0, targetLevel: 7, roadmap: 'Đọc hiểu & tự sửa 30% code từ sản phẩm Web Antigravity.' },
          { id: 'sk2', group: 'Điều phối AI', name: 'Antigravity Prompting & Debug Log (70%)', cluster: 'C12', level: 0, targetLevel: 8, roadmap: 'Tạo template web chi tiết & ghi >= 3 Debug Logs/tuần.' },
          { id: 'sk3', group: 'Ngoại ngữ', name: 'Tiếng Anh nền tảng -> TOEIC 650+', cluster: 'C14', level: 0, targetLevel: 7, roadmap: '50p/ngày (15p SRS + 20p Grammar + 15p Dictation). HSK khóa đến khi >= 650.' },
          { id: 'sk4', group: 'Dựng Video & Media', name: 'Dựng Video Ngắn (CapCut) — Kênh 17c', cluster: 'C10', level: 0, targetLevel: 7, roadmap: '3–5 video/tuần trình diễn template web và Affiliate thật.' },
          { id: 'sk5', group: 'Tư duy & Kỷ luật', name: 'Khắc kỷ (Stoicism) & Hiệu chỉnh C04', cluster: 'C06', level: 0, targetLevel: 8, roadmap: 'Đọc sách gốc 20p/tối + Evening 10-Min Check-in + Weekly Audit.' }
        ],
        evidence: []
      },
      education: {
        semester: 'HK1 2026-2027',
        targetGPA: 3.2,
        courses: [],
        exams: [],
        assignments: []
      },
      programming: {
        languages: [
          { id: 'lg_html', name: 'HTML', proficiency: 0, status: 'learning', notes: '' },
          { id: 'lg_css', name: 'CSS', proficiency: 0, status: 'learning', notes: '' },
          { id: 'lg_js', name: 'JavaScript', proficiency: 0, status: 'learning', notes: '' },
          { id: 'lg_c', name: 'C / C++', proficiency: 0, status: 'learning', notes: 'Phục vụ môn nền tảng ĐH Thủy Lợi' },
          { id: 'lg_git', name: 'Git / GitHub', proficiency: 0, status: 'learning', notes: 'Deploy PWA miễn phí & version control' }
        ],
        knowledgeTopics: [],
        exercises: [],
        products17c: [],
        debugLogs: []
      },
      english: {
        vocabCards: [],
        grammarTopics: [
          { id: 'gr_w12', weekRange: 'W1–W2', title: 'Từ loại (Danh / Động / Tính / Trạng từ) & Cấu trúc câu đơn', status: 'not_started', practiceScore: null, notes: '' },
          { id: 'gr_w34', weekRange: 'W3–W4', title: '6 Thì cốt lõi TOEIC (HTĐ, HTTD, HTHT, QKĐ, QKTD, TLĐ)', status: 'not_started', practiceScore: null, notes: '' },
          { id: 'gr_w56', weekRange: 'W5–W6', title: 'Câu bị động (Passive Voice) & Mệnh đề quan hệ (Relative Clauses)', status: 'not_started', practiceScore: null, notes: '' },
          { id: 'gr_w78', weekRange: 'W7–W8', title: 'Giới từ thông dụng, Liên từ (Conjunctions) & Cấu trúc So sánh', status: 'not_started', practiceScore: null, notes: '' },
          { id: 'gr_w910', weekRange: 'W9–W10', title: 'Câu điều kiện (Conditionals), Gerund/Infinitive & Phân từ', status: 'not_started', practiceScore: null, notes: '' },
          { id: 'gr_w1112', weekRange: 'W11–W12', title: 'Tổng ôn Part 5–6 & Thi thử Full Test ETS lần 1 lấy điểm nền', status: 'not_started', practiceScore: null, notes: '' }
        ],
        studySessions: [],
        mockExams: [],
        hskUnlocked: false
      },
      mindset: {
        moodLogs: [],
        procrastinationLogs: [],
        tiktokLogs: [],
        calibrationsC04: []
      },
      habits: [
        { id: 'h1', code: 'H1', cluster: 'C01', title: 'Ngủ đúng lộ trình (lùi 30p/2 ngày: 02:00->22:30) & dậy 06:00', premackKey: false, streak: 0, bestStreak: 0 },
        { id: 'h2', code: 'H2', cluster: 'C01', title: 'Cắt 100% cà phê sau 14:00', premackKey: false, streak: 0, bestStreak: 0 },
        { id: 'h3', code: 'H3', cluster: 'C01', title: 'Ăn đủ 3 bữa (không bỏ sáng) + >=2L nước lọc + 0 nước ngọt', premackKey: false, streak: 0, bestStreak: 0 },
        { id: 'h4', code: 'H4', cluster: 'C01', title: 'Tập Calisthenics (T2/T3/T5/T6) hoặc đi bộ nắng sáng 20p', premackKey: false, streak: 0, bestStreak: 0 },
        { id: 'h5', code: 'H5', cluster: 'C01', title: 'Rửa mặt sạch sáng/tối + nằm ngửa khi ngủ + nhai đều + không chống cằm', premackKey: false, streak: 0, bestStreak: 0 },
        { id: 'h6', code: 'H6', cluster: 'C14', title: '50p Tiếng Anh đầu sáng (06:30–07:20)', premackKey: true, streak: 0, bestStreak: 0 },
        { id: 'h7', code: 'H7', cluster: 'C05', title: 'TikTok Guard <= 30p/ngày (chỉ khung 19:30–20:00)', premackKey: false, streak: 0, bestStreak: 0 },
        { id: 'h8', code: 'H8', cluster: 'C06', title: 'Đọc sách Khắc kỷ 20p + Evening 10-Min Check-in trước 22:15', premackKey: false, streak: 0, bestStreak: 0 }
      ],
      habitLogs: [],
      timeLogs: [],
      calendarEvents: [],
      journals: [],
      zettelkasten: [],
      weeklyAudits: [],
      settings: {
        theme: 'dark',
        currency: 'VND',
        weekStartsOn: 'Monday',
        scheduleMode: 'schoolDay',
        sidebarCollapsed: false,
        collapsedGroups: [],
        enabledModules: ALL_MODULE_IDS.slice(),
        dashboardCardsOrder: ['alerts', 'kpi', 'premack', 'today24h', 'habits', 'finance', 'goals']
      }
    };
  }

  // Strictly isolated Demo Seed — ONLY activated when user clicks "Load Demo Data" in Settings
  function createDemoOverlay(baseState) {
    var s = LifeOS.core.utils.deepClone(baseState);
    var u = LifeOS.core.utils;
    var today = u.todayStr();
    var month = u.currentMonthStr();
    s.isDemoMode = true;
    s.lastUpdated = new Date().toISOString();

    // 7 days of realistic demo logs
    var sleeps = [
      { st: '00:15', en: '07:00', caf: true, skipB: false, water: 1.8, e: 3 },
      { st: '23:45', en: '06:30', caf: false, skipB: true, water: 2.0, e: 3 },
      { st: '23:15', en: '06:15', caf: false, skipB: false, water: 2.2, e: 4 },
      { st: '23:00', en: '06:00', caf: false, skipB: false, water: 2.4, e: 4 },
      { st: '22:45', en: '06:00', caf: false, skipB: false, water: 2.3, e: 4 },
      { st: '22:30', en: '06:00', caf: false, skipB: false, water: 2.5, e: 5 },
      { st: '22:30', en: '06:00', caf: false, skipB: false, water: 2.5, e: 5 }
    ];

    for (var i = 6; i >= 0; i--) {
      var d = u.addDays(today, -i);
      var row = sleeps[6 - i];
      var dur = u.calcSleepDuration(row.st, row.en);
      s.healthLogs.push({
        id: u.uuid('hl'), date: d, sleepStart: row.st, sleepEnd: row.en, durationHours: dur,
        wakeEnergy: row.e, caffeineAfter14: row.caf, mealsCount: row.skipB ? 2 : 3,
        skippedBreakfast: row.skipB, sugaryDrink: i === 6, waterLiters: row.water,
        notes: '[DEMO] Dữ liệu mô phỏng nhịp sinh học.'
      });

      s.mindset.tiktokLogs.push({
        id: u.uuid('tk'), date: d, minutes: i === 5 ? 48 : (i === 3 ? 35 : 22),
        insideAllowedWindow: i !== 5, purposeNote: '[DEMO] Nghiên cứu hook video web template'
      });

      s.appearance.logs.push({
        id: u.uuid('ap'), date: d, washAM: true, washPM: i !== 6, sunscreen: false, moisturizer: false,
        pillowClean: i === 0, chewEven: true, backSleep: i < 4, noChinRest: i < 5, notes: '[DEMO]'
      });

      if (i % 2 === 0 || i === 1) {
        s.fitness.logs.push({
          id: u.uuid('ft'), date: d, templateId: i % 4 === 0 ? 'ft_upper' : 'ft_lower',
          durationMin: 40, exercisesDone: ['Chống đẩy chuẩn', 'Pike Push-up mở vai'],
          walkSun20m: i % 2 === 1, stretchDone: true, weightKg: 52 + (6 - i) * 0.1, heightCm: 162, feeling: 'Tốt [DEMO]'
        });
      }

      if (i !== 4) {
        s.english.studySessions.push({
          id: u.uuid('es'), date: d, durationMin: 50,
          skill: i % 2 === 0 ? 'grammar' : 'listening', method: 'SRS + Dictation', notes: '[DEMO]'
        });
        s.timeLogs.push({
          id: u.uuid('tl'), date: d, startTime: '06:30', endTime: '07:20', durationMin: 50,
          category: 'english', linkedModule: 'm12', note: '[DEMO] 50p Tiếng Anh đầu sáng'
        });
      }

      s.mindset.moodLogs.push({
        id: u.uuid('md'), date: d, mood: row.e, energy: row.e,
        stoicWon: '[DEMO] Giữ được khung giờ ngủ và học sáng.',
        stoicMistake: i === 5 ? '[DEMO] Lỡ mở TikTok ngoài khung 19:30.' : '[DEMO] Chưa tập trung sâu 15p đầu.',
        stoicFix: '[DEMO] Đặt điện thoại xa bàn làm việc.', gratitude: 'Bữa sáng đủ chất.', epistemicTag: 'estimated'
      });

      ['h1','h2','h3','h4','h5','h6','h7','h8'].forEach(function (hid) {
        var missed = (hid === 'h7' && (i === 5 || i === 3)) || (hid === 'h6' && i === 4) || (hid === 'h2' && i === 6);
        s.habitLogs.push({ id: u.uuid('hb'), habitId: hid, date: d, status: missed ? 'missed' : 'completed' });
      });
    }

    s.mindset.procrastinationLogs.push({
      id: u.uuid('pr'), date: today, targetTask: 'Nghe chép chính tả Part 2',
      trigger: 'Mở điện thoại xem thông báo', emotion: 'Chán, ngại nghe sai',
      escapeAction: 'Mở TikTok', counterMeasure: 'Bật Timer 15p Dictation ngay khi mở máy [DEMO]'
    });

    s.mindset.calibrationsC04.push({
      id: u.uuid('c4'), date: u.addDays(today, -3),
      claim: '[DEMO] Xuất bản xong Template Landing Page #1 trước thứ Sáu',
      cluster: 'C12', probabilityPct: 75, verifyByDate: u.addDays(today, -1), outcome: null, brierScore: null
    });
    s.mindset.calibrationsC04.push({
      id: u.uuid('c4'), date: u.addDays(today, -6),
      claim: '[DEMO] Giữ cà phê trước 14:00 trong 5 ngày liền',
      cluster: 'C01', probabilityPct: 80, verifyByDate: u.addDays(today, -1), outcome: 1, brierScore: u.calcBrierScore(80, 1)
    });

    s.finance.transactions.push(
      { id: u.uuid('tx'), date: u.addDays(today, -5), type: 'income', sourceType: 'family', category: 'Hỗ trợ gia đình', amount: 3300000, confirmed: true, allocated: false, note: '[DEMO] Sinh hoạt phí tháng' },
      { id: u.uuid('tx'), date: u.addDays(today, -4), type: 'expense', sourceType: 'other', category: 'Trọ & Điện nước', amount: 1300000, confirmed: true, allocated: false, note: '[DEMO] Tiền trọ tháng ' + month },
      { id: u.uuid('tx'), date: u.addDays(today, -2), type: 'expense', sourceType: 'other', category: 'Ăn uống', amount: 950000, confirmed: true, allocated: false, note: '[DEMO] Ăn uống 3 bữa/ngày' },
      { id: u.uuid('tx'), date: u.addDays(today, -1), type: 'income', sourceType: 'self_earned', category: 'Template Web 17c', amount: 1200000, confirmed: true, allocated: true, note: '[DEMO] Bán 6 bộ HTML template' }
    );
    s.finance.savingsGoals[0].currentAmount = 600000;
    s.finance.savingsGoals[0].contributions.push({ id: u.uuid('ct'), date: u.addDays(today, -1), amount: 600000, note: '[DEMO] Trích 50% từ 1.2tr' });
    s.finance.savingsGoals[2].currentAmount = 180000;
    s.finance.savingsGoals[2].contributions.push({ id: u.uuid('ct'), date: u.addDays(today, -1), amount: 180000, note: '[DEMO] Trích 15% từ 1.2tr' });

    s.english.vocabCards.push(
      { id: u.uuid('vc'), word: 'allocate', ipa: '/ˈæl.ə.keɪt/', meaning: 'phân bổ', pos: 'v', example: 'Allocate 50% of self-earned income to the emergency fund.', topic: 'Finance', box: 2, nextReviewDate: today, reviewCount: 2 },
      { id: u.uuid('vc'), word: 'consistency', ipa: '/kənˈsɪs.tən.si/', meaning: 'sự nhất quán, bền bỉ', pos: 'n', example: 'Consistency beats intensity over 90 days.', topic: 'Mindset', box: 1, nextReviewDate: today, reviewCount: 1 },
      { id: u.uuid('vc'), word: 'deadline', ipa: '/ˈded.laɪn/', meaning: 'hạn chót', pos: 'n', example: 'Submit the proposal before the deadline.', topic: 'TOEIC', box: 3, nextReviewDate: u.addDays(today, 3), reviewCount: 3 }
    );

    s.programming.products17c.push({
      id: u.uuid('p17'), name: '[DEMO] Portfolio Dark SaaS HTML Template', type: 'template',
      status: 'published', publishedAt: u.addDays(today, -2), url: '', views: 1420, salesCount: 6, revenueVnd: 1200000, notes: '[DEMO] 199k/bộ'
    });
    s.programming.debugLogs.push({
      id: u.uuid('db'), date: u.addDays(today, -1), tool: 'Antigravity',
      symptom: '[DEMO] Bảng tràn ngang trên màn hình 375px', rootCause: 'Thiếu min-width: 0 trên grid item',
      fixMethod: 'manual', lessonLearned: 'Luôn kiểm tra flex/grid overflow ở viewport 375px.'
    });

    s.tasks.push(
      { id: u.uuid('tk'), title: '[DEMO] Hoàn thiện đề cương ôn thi môn Lập trình C', desc: 'Tổng hợp cấu trúc con trỏ và mảng', category: 'EDU', priority: 'high', status: 'in_progress', dueDate: u.addDays(today, 2), goalId: 'g1', milestoneId: 'ms3', projectId: '', completedAt: null },
      { id: u.uuid('tk'), title: '[DEMO] Quay video demo Template #1 (45 giây)', desc: 'Dựng bằng CapCut', category: '17c', priority: 'medium', status: 'todo', dueDate: u.addDays(today, 1), goalId: 'g2', milestoneId: 'ms5', projectId: '', completedAt: null }
    );

    s.education.courses.push(
      { id: u.uuid('cr'), name: '[DEMO] Nhập môn Lập trình C', code: 'CSE101', credits: 3, schedule: 'T2, T5 chiều', instructor: 'GV Thủy Lợi', status: 'active', grade: null },
      { id: u.uuid('cr'), name: '[DEMO] Giải tích 1', code: 'MATH101', credits: 3, schedule: 'T3, T6 chiều', instructor: 'GV Thủy Lợi', status: 'active', grade: null }
    );
    s.education.exams.push(
      { id: u.uuid('ex'), courseId: s.education.courses[0].id, title: '[DEMO] Thi cuối kỳ Lập trình C', date: '2027-01-20', time: '08:00', room: 'A2-301', status: 'upcoming', score: null }
    );

    s.experiments48h.push({
      id: u.uuid('ep'), title: '[DEMO] Cất điện thoại ngoài tầm với lúc 22:00', cluster: 'C01',
      hypothesis: 'Cất xa 2m giúp ngủ trước 22:30 nhanh hơn 25 phút.',
      action: 'Cắm sạc ở bàn học từ 22:00.', passCriteria: 'Ngủ <= 22:30 cả 2 đêm.',
      failCriteria: 'Thức quá 22:45 để lướt máy.', startDate: u.addDays(today, -2), endDate: today, status: 'running', result: ''
    });

    s.zettelkasten.push(
      { id: u.uuid('zk'), code: 'ZK-001', title: 'Luật Premack cho Tiếng Anh', body: '[DEMO] Khóa các tác vụ hấp dẫn (Web/AI) cho tới khi hoàn tất 50p Tiếng Anh đầu sáng. Liên kết với [[ZK-002]].', cluster: 'C14', tags: ['premack', 'english'], links: ['ZK-002'], epistemicTag: 'verified', createdAt: today, updatedAt: today },
      { id: u.uuid('zk'), code: 'ZK-002', title: 'Rào chắn chống trì hoãn TikTok', body: '[DEMO] Giới hạn cứng <=30p/ngày trong khung 19:30-20:00 để bảo vệ sự chú ý. Xem lại [[ZK-001]].', cluster: 'C05', tags: ['tiktok', 'focus'], links: ['ZK-001'], epistemicTag: 'estimated', createdAt: today, updatedAt: today }
    );

    s.journals.push({
      id: u.uuid('jn'), date: today, title: '[DEMO] Ghi chép khởi động Ngày 1',
      content: '[DEMO] Tập trung giữ nhịp sinh học, không cầu toàn, hành động dứt khoát từng phiên 50p.', epistemicTag: 'verified', tags: ['day1', 'stoic']
    });

    return s;
  }

  LifeOS.core.blueprint = {
    ALL_MODULE_IDS: ALL_MODULE_IDS,
    createBlueprintState: createBlueprintState,
    createDemoOverlay: createDemoOverlay
  };
})(window.LifeOS);
