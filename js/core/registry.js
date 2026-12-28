/* ==========================================================================
   LIFE OS × ARCH-15 — Module Registry (20 Modules in 5 Groups)
   Modify/add/toggle modules centrally without touching shell code
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  var GROUPS = [
    { id: 'cmd',      label: '1. Command Center' },
    { id: 'hardware', label: '2. Hardware & Body (C01)' },
    { id: 'finance',  label: '3. Finance (C10/C11)' },
    { id: 'skills',   label: '4. Skills, Edu & 17c' },
    { id: 'systems',  label: '5. Mind, Time & Systems' }
  ];

  var MODULES = [
    { id: 'm01', route: 'dashboard',   group: 'cmd',      title: 'Dashboard',        shortTitle: 'Dashboard',   icon: 'dashboard',    cluster: 'ALL',     desc: 'Trung tâm chỉ huy tổng hợp, 5 KPI, Alert Strip, lịch 24h' },
    { id: 'm02', route: 'profile',     group: 'cmd',      title: 'Profile & Principles', shortTitle: 'Hồ sơ',   icon: 'user',         cluster: 'C01-C15', desc: 'Hồ sơ eryndorath, 3 Nguyên tắc sống & mục tiêu chỉnh sửa' },
    { id: 'm03', route: 'goals',       group: 'cmd',      title: 'Goals & 48h Exp',  shortTitle: 'Mục tiêu',    icon: 'target',       cluster: 'C09',     desc: 'Cây Goal → Milestone → Task & Thực nghiệm 48 giờ' },
    { id: 'm04', route: 'tasks',       group: 'cmd',      title: 'Tasks & Projects', shortTitle: 'Công việc',   icon: 'checkSquare',  cluster: 'EXEC',    desc: '5 chế độ xem: List, Kanban, Priority, Calendar, Completed' },

    { id: 'm05', route: 'health',      group: 'hardware', title: 'Health & Sleep',   shortTitle: 'Sức khỏe',    icon: 'heartPulse',   cluster: 'C01',     desc: 'Giấc ngủ 02:00→22:30, cắt cà phê 14h, 3 bữa & nước lọc' },
    { id: 'm06', route: 'fitness',     group: 'hardware', title: 'Fitness',          shortTitle: 'Luyện tập',   icon: 'dumbbell',     cluster: 'C01',     desc: 'Lịch Calisthenics 4 buổi/tuần, cân nặng/chiều cao, đi bộ' },
    { id: 'm07', route: 'appearance',  group: 'hardware', title: 'Appearance & Skin',shortTitle: 'Ngoại hình',  icon: 'sparkles',     cluster: 'C01',     desc: 'Chăm da 0đ → bộ 3 450k, tủ đồ 1m62 & tư thế mặt cân đối' },

    { id: 'm08', route: 'finance',     group: 'finance',  title: 'Finance Command',  shortTitle: 'Tài chính',   icon: 'wallet',       cluster: 'C10/C11', desc: 'Ngân sách 3.3tr, chia 50/15/15/20, Quỹ 9.9tr & Exit 19.8tr' },

    { id: 'm09', route: 'skills',      group: 'skills',   title: 'Skills Matrix',    shortTitle: 'Kỹ năng',     icon: 'award',        cluster: 'C12/C14', desc: '5 nhóm kỹ năng lõi, lộ trình & bằng chứng năng lực' },
    { id: 'm10', route: 'education',   group: 'skills',   title: 'ĐH Thủy Lợi',      shortTitle: 'Đại học',     icon: 'graduation',   cluster: 'EDU',     desc: 'Lịch 4 buổi/tuần, môn học, lịch thi HK1 T1/2027 & GPA' },
    { id: 'm11', route: 'programming', group: 'skills',   title: 'Code, AI & 17c',   shortTitle: 'Dev & 17c',   icon: 'code',         cluster: 'C12',     desc: 'Luật 70/30, Debug Log >=3/tuần, Template Web & Video 17c' },
    { id: 'm12', route: 'english',     group: 'skills',   title: 'English TOEIC',    shortTitle: 'Tiếng Anh',   icon: 'languages',    cluster: 'C14',     desc: '50p/ngày, SRS 5 hộp, Ngữ pháp 12 tuần, Mock ETS & Khóa HSK' },

    { id: 'm13', route: 'mindset',     group: 'systems',  title: 'Mindset & Guard',  shortTitle: 'Tâm trí',     icon: 'brain',        cluster: 'C04-C07', desc: 'TikTok Guard <=30p, Khắc kỷ, Trì hoãn & C04 Brier Score' },
    { id: 'm14', route: 'habits',      group: 'systems',  title: 'Habits & Matrix',  shortTitle: 'Thói quen',   icon: 'flame',        cluster: 'C01-C14', desc: '8 thói quen lõi, Streak, Ma trận & Khóa Premack H6' },
    { id: 'm15', route: 'time',        group: 'systems',  title: 'Focus Timer',      shortTitle: 'Tập trung',   icon: 'timer',        cluster: 'C05',     desc: 'Đồng hồ thật (50p EN/90p Deep/40p Fit) tự sync đa phân hệ' },
    { id: 'm16', route: 'calendar',    group: 'systems',  title: 'Calendar',         shortTitle: 'Lịch',        icon: 'calendar',     cluster: 'TIME',    desc: 'Lịch hợp nhất Sự kiện + Tasks + Lịch thi + Tài chính' },
    { id: 'm17', route: 'knowledge',   group: 'systems',  title: 'Journal & Zettel', shortTitle: 'Tri thức',    icon: 'book',         cluster: 'C14',     desc: 'Nhật ký ngày & Zettelkasten [[wikilink]] + Backlinks' },
    { id: 'm18', route: 'analytics',   group: 'systems',  title: 'Analytics',        shortTitle: 'Phân tích',   icon: 'barChart',     cluster: 'DATA',    desc: 'Phân tích liên phân hệ, 6 biểu đồ SVG live & so sánh kỳ' },
    { id: 'm19', route: 'audit',       group: 'systems',  title: 'Weekly Audit',     shortTitle: 'Kiểm toán',   icon: 'shieldCheck',  cluster: 'C15',     desc: 'Báo cáo Kiểm toán Chủ nhật + YAML Ledger gửi AI Coach' },
    { id: 'm20', route: 'settings',    group: 'systems',  title: 'Settings',         shortTitle: 'Cài đặt',     icon: 'settings',     cluster: 'SYS',     desc: 'Giao diện, bật/tắt module, Backup/Restore JSON, Demo Mode' }
  ];

  function getByRoute(route) {
    return MODULES.find(function (m) { return m.route === route; }) || MODULES[0];
  }

  function getById(id) {
    return MODULES.find(function (m) { return m.id === id; }) || null;
  }

  function isEnabled(moduleId) {
    if (moduleId === 'm20') return true;
    var s = LifeOS.core.store.getState();
    return (s.settings.enabledModules || []).indexOf(moduleId) !== -1;
  }

  function getGroup(groupId) {
    return GROUPS.find(function (g) { return g.id === groupId; }) || { id: groupId, label: groupId };
  }

  LifeOS.core.registry = {
    GROUPS: GROUPS,
    MODULES: MODULES,
    getByRoute: getByRoute,
    getById: getById,
    isEnabled: isEnabled,
    getGroup: getGroup
  };
})(window.LifeOS);
