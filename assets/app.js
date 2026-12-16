/* AI Office — core: state, i18n, helpers, shell, router */
(function () {
  const SEED = window.SEED;
  const LS = 'aiOffice.v1';
  const AO = (window.AO = {});

  /* ---------------- i18n ---------------- */
  const T = {
    appName: ['مكتب الذكاء الاصطناعي', 'AI Office'],
    studio: ['أحمد الدكروري للتصميم والتطوير', 'Ahmed Eldakroury Web Studio'],
    nav_overview: ['نظرة عامة', 'Overview'],
    nav_agents: ['الوكلاء', 'Agents'],
    nav_tasks: ['المهام', 'Tasks'],
    nav_activity: ['سجل الحركة', 'Activity'],
    nav_leads: ['العملاء المحتملون', 'Leads'],
    nav_projects: ['المشاريع', 'Projects'],
    nav_approvals: ['الموافقات', 'Approvals'],
    nav_reports: ['التقارير', 'Reports'],
    nav_capabilities: ['ما يعمل وما لا يعمل', 'What works'],
    banner_title: ['اقرأ ده الأول', 'Read this first'],
    banner: [
      'النسخة دي توضيحية: الجدول والأرقام أمثلة بشكل الشغل الحقيقي، وبيانات العملاء الحقيقية مش موجودة هنا. أي تغيير تعمله بيتحفظ في المتصفح بتاعك، ومفيش وكلاء ذكاء اصطناعي بيشتغلوا لوحدهم جوه الصفحة.',
      'This build is a sample: the table and numbers are examples of the real format, and no real client data is published here. Anything you change is saved in your browser, and no AI agents run inside this page by themselves.'
    ],
    banner_short: ['عرض للسجل، مش تشغيل حي', 'Recorded log, not live execution'],
    language: ['English', 'العربية'],
    updated: ['آخر تحديث للبيانات', 'Data recorded'],
    kpi_agents: ['الوكلاء', 'Agents'],
    kpi_agents_foot: ['٩ أقسام — ولا واحد شغال بذكاء اصطناعي', '9 departments — none running on AI yet'],
    kpi_running: ['مهام شغالة', 'Tasks running'],
    kpi_completed: ['مهام خلصت', 'Tasks completed'],
    kpi_pending_approval: ['مستني موافقتك', 'Waiting for you'],
    kpi_leads: ['عملاء محتملون', 'Prospects'],
    kpi_leads_foot: ['مصر ٦ · الإمارات ٣ · السعودية ٣ · الكويت ٣ · قطر ١', 'Egypt 6 · UAE 3 · Saudi 3 · Kuwait 3 · Qatar 1'],
    kpi_interested: ['ردوا أو مهتمين', 'Replied or interested'],
    kpi_projects: ['مشاريع', 'Projects'],
    kpi_projects_foot: ['٦ مواقع بورتفوليو · صفر مشاريع عملاء', '6 portfolio sites · 0 client projects'],
    kpi_blocked: ['متوقف', 'Blocked'],
    kpi_blocked_foot: ['محتاج قرار أو صلاحية منك', 'Needs a decision or access from you'],
    agents_title: ['حالة الوكلاء', 'Agent status'],
    agents_hint: ['الحالة من آخر حدث مسجل', 'State from the last recorded event'],
    recent_activity: ['آخر الحركة', 'Latest activity'],
    leads_by_country: ['العملاء حسب البلد', 'Prospects by country'],
    tasks_by_status: ['المهام حسب الحالة', 'Tasks by status'],
    view_all: ['اعرض الكل', 'View all'],
    agent: ['الوكيل', 'Agent'],
    role: ['الدور', 'Role'],
    dept: ['القسم', 'Department'],
    state: ['الحالة', 'State'],
    last_activity: ['آخر نشاط', 'Last activity'],
    current_task: ['المهمة الحالية', 'Current task'],
    no_task: ['مفيش مهمة', 'No task'],
    runtime: ['التشغيل', 'Runtime'],
    runtime_none: ['غير متصل — مفيش موديل', 'Not connected — no model'],
    errors: ['أخطاء', 'Errors'],
    completed: ['خلصت', 'Completed'],
    task_id: ['رقم المهمة', 'Task ID'],
    title: ['العنوان', 'Title'],
    priority: ['الأولوية', 'Priority'],
    status: ['الحالة', 'Status'],
    progress: ['التقدم', 'Progress'],
    deadline: ['الموعد النهائي', 'Deadline'],
    created: ['اتعملت', 'Created'],
    deliverable: ['المُخرَج', 'Deliverable'],
    reviewer: ['المراجع', 'Reviewer'],
    approval: ['الاعتماد', 'Approval'],
    logs: ['سجل التنفيذ', 'Execution log'],
    dependencies: ['يعتمد على', 'Depends on'],
    description: ['الوصف', 'Description'],
    new_task: ['مهمة جديدة', 'New task'],
    start: ['ابدأ', 'Start'],
    pause: ['وقّف مؤقتًا', 'Pause'],
    complete: ['خلّصها', 'Complete'],
    cancel: ['ألغِ', 'Cancel'],
    reassign: ['غيّر الوكيل', 'Reassign'],
    save: ['حفظ', 'Save'],
    close: ['إغلاق', 'Close'],
    filter_all: ['الكل', 'All'],
    search: ['ابحث', 'Search'],
    search_leads: ['ابحث بالاسم أو المدينة أو النشاط', 'Search name, city or sector'],
    country: ['البلد', 'Country'],
    sector: ['النشاط', 'Sector'],
    city: ['المدينة', 'City'],
    score: ['التقييم', 'Score'],
    stage: ['المرحلة', 'Stage'],
    source: ['المصدر', 'Source'],
    phone: ['الرقم', 'Phone'],
    contact: ['تواصل', 'Contact'],
    copy: ['انسخ', 'Copy'],
    copied: ['اتنسخ', 'Copied'],
    export_csv: ['تصدير CSV', 'Export CSV'],
    open: ['افتح', 'Open'],
    why: ['ليه العميل ده', 'Why this lead'],
    ready_message: ['الرسالة الجاهزة', 'Ready message'],
    demo_used: ['النموذج المقترح', 'Suggested demo'],
    has_site: ['عنده موقع', 'Has a site'],
    no_site: ['مفيش موقع', 'No site'],
    stage_new: ['عميل جديد', 'New lead'],
    stage_qualified: ['مؤهل', 'Qualified'],
    stage_contacted: ['اتواصلنا', 'Contacted'],
    stage_replied: ['رد', 'Replied'],
    stage_interested: ['مهتم', 'Interested'],
    stage_meeting: ['اجتماع', 'Meeting'],
    stage_proposal: ['عرض سعر', 'Proposal'],
    stage_negotiation: ['تفاوض', 'Negotiation'],
    stage_won: ['تم', 'Won'],
    stage_lost: ['خسرنا', 'Lost'],
    st_pending: ['في الانتظار', 'Pending'],
    st_assigned: ['مُسندة', 'Assigned'],
    st_in_progress: ['شغالة', 'In progress'],
    st_waiting_owner: ['مستنية قرارك', 'Waiting for you'],
    st_completed: ['خلصت', 'Completed'],
    st_failed: ['فشلت', 'Failed'],
    st_blocked: ['متوقفة', 'Blocked'],
    st_cancelled: ['ملغية', 'Cancelled'],
    st_idle: ['جاهز', 'Idle'],
    st_working: ['شغال', 'Working'],
    st_waiting_approval: ['مستني موافقة', 'Waiting for approval'],
    st_offline: ['غير متصل', 'Offline'],
    pr_urgent: ['عاجل', 'Urgent'],
    pr_high: ['عالي', 'High'],
    pr_medium: ['متوسط', 'Medium'],
    pr_low: ['منخفض', 'Low'],
    ap_pending: ['مستني قرارك', 'Pending'],
    ap_approved: ['موافَق عليه', 'Approved'],
    ap_rejected: ['مرفوض', 'Rejected'],
    ap_declined: ['رفضته قبل كده', 'Declined earlier'],
    approve: ['موافق', 'Approve'],
    reject: ['ارفض', 'Reject'],
    approvals_note: [
      'الموافقة هنا بتسجل قرارك في الداشبورد وبس. مفيش حاجة بتتنفذ لوحدها — التنفيذ بيتم لما تقولي لإنسكتنت في واتساب.',
      'Approving here records your decision in the dashboard only. Nothing executes by itself — execution happens when you tell Instinct on WhatsApp.'
    ],
    cost: ['التكلفة', 'Cost'],
    requirements: ['المطلوب', 'What it needs'],
    projects_note: [
      'كل المواقع دي بورتفوليو — مفيش مشروع عميل مدفوع لسه. ومفيش موقع اتراجع جودته من الداشبورد دي.',
      'All of these are portfolio sites — there is no paid client project yet, and no site has been QA-tested from this dashboard.'
    ],
    portfolio: ['بورتفوليو', 'Portfolio'],
    client: ['العميل', 'Client'],
    type: ['النوع', 'Type'],
    url: ['اللينك', 'Link'],
    payment: ['الدفع', 'Payment'],
    qa: ['مراجعة الجودة', 'QA'],
    not_tested: ['ما اتراجعش', 'Not tested'],
    live: ['شغال', 'Live'],
    daily_report: ['تقرير اليوم', 'Today\'s report'],
    weekly_report: ['تقرير الأسبوع', 'This week'],
    generate: ['حدّث التقرير', 'Refresh report'],
    download_report: ['نزّل التقرير', 'Download report'],
    report_note: [
      'التقرير ده متولد من نفس السجلات اللي في الداشبورد. مفيش رقم فيه من عند نفسه.',
      'This report is generated from the same records the dashboard holds. No number in it is invented.'
    ],
    cap_title: ['إيه اللي شغال فعلًا', 'What actually works'],
    cap_works: ['شغال', 'Works'],
    cap_needs_key: ['محتاج مفتاح موديل', 'Needs a model key'],
    cap_needs_meta: ['محتاج توثيق ميتا', 'Needs Meta verification'],
    cap_needs_setup: ['محتاج إعداد', 'Needs setup'],
    cap_needs_account: ['محتاج حساب تاجر', 'Needs merchant account'],
    cap_not_built: ['لسه ما اتبناش', 'Not built yet'],
    cap_free: ['مجاني', 'Free'],
    whatsapp_section: ['واتساب: أوامر جاهزة', 'WhatsApp: commands'],
    whatsapp_note: [
      'دي الأوامر اللي البريف طلبها. مفيش واحد منها شغال أوتوماتيك دلوقتي — إنت بتبعت لإنسكتنت على واتساب وبيقوم بالشغل فعلًا، وده اللي بيحصل كل يوم.',
      'These are the commands the brief asked for. None of them runs automatically today — you message Instinct on WhatsApp and it does the work, which is what happens every day.'
    ],
    reset: ['رجّع البيانات الأصلية', 'Reset to recorded data'],
    reset_done: ['رجعت للبيانات الأصلية', 'Restored the recorded data'],
    saved: ['اتحفظ', 'Saved'],
    no_results: ['مفيش نتايج', 'No results'],
    total: ['الإجمالي', 'Total'],
    of: ['من', 'of'],
    agent_tasks: ['مهامه', 'Tasks'],
    count: ['العدد', 'Count'],
    version: ['إصدار', 'Version'],
    data_source: ['مصدر البيانات', 'Data source'],
    lead_file: ['ملف العملاء', 'Prospect file'],
    messages_file: ['ملف الرسايل', 'Messages file'],
    no_live: ['مفيش تشغيل حي', 'No live execution'],
    created_task: ['المهمة اتعملت', 'Task created'],
    fill_title: ['اكتب عنوان المهمة', 'Enter a task title'],
    paused: ['اتوقفت', 'Paused'],
    started: ['بدأت', 'Started'],
    done: ['خلصت', 'Completed'],
    cancelled: ['اتلغت', 'Cancelled'],
    approved: ['اتعتمدت', 'Approved'],
    rejected: ['اترفضت', 'Rejected'],
    stage_saved: ['المرحلة اتحدثت', 'Stage updated'],
    hours_ago: ['منذ', 'ago'],
    today: ['النهاردة', 'today'],
    prices: ['الأسعار', 'Prices'],
    prices_note: ['الأسعار اللي انت حددتها. الخليج بالريال.', 'The prices you set. Gulf prices in SAR.'],
    egypt: ['مصر', 'Egypt'],
    gulf: ['الخليج', 'Gulf'],
    addon: ['إضافات', 'Add-ons'],
    per_month: ['/شهر', '/mo'],
    whatsapp_us: ['واتساب', 'WhatsApp'],
    site_link: ['الموقع', 'Website'],
    pipeline_note: ['القيمة دي تقدير لو كل الصفقات المؤهلة قفلت بأسعارك — مش إيراد.', 'This is an estimate if every qualified deal closed at your prices — not revenue.']
  };
  AO.T = T;
  AO.t = (k) => {
    const v = T[k];
    if (!v) return k;
    return v[AO.ui && AO.ui.lang === 'en' ? 1 : 0];
  };
  AO.pick = (ar, en) => (AO.ui && AO.ui.lang === 'en' ? en : ar);

  /* ---------------- helpers ---------------- */
  const CAIRO = 'Africa/Cairo';
  AO.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  AO.fmtDate = (iso, withTime) => {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d)) return '—';
    const opts = withTime === false
      ? { day: '2-digit', month: 'short', timeZone: CAIRO }
      : { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: CAIRO };
    return new Intl.DateTimeFormat(AO.ui && AO.ui.lang === 'en' ? 'en-GB' : 'ar-EG', opts).format(d);
  };
  AO.num = (n) => new Intl.NumberFormat(AO.ui && AO.ui.lang === 'en' ? 'en-GB' : 'ar-EG').format(n);
  AO.ago = (iso) => {
    if (!iso) return '—';
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.round(diff / 60000);
    if (m < 1) return AO.pick('الآن', 'just now');
    if (m < 60) return AO.pick(`منذ ${m} دقيقة`, `${m} min ago`);
    const h = Math.round(m / 60);
    if (h < 24) return AO.pick(`منذ ${h} ساعة`, `${h} h ago`);
    const d = Math.round(h / 24);
    return AO.pick(`منذ ${d} يوم`, `${d} d ago`);
  };

  const ICONS = {
    overview: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
    agents: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 20c0-3 2.5-5.2 5.5-5.2s5.5 2.2 5.5 5.2"/><circle cx="17.5" cy="9.5" r="2.4"/><path d="M15 14.6c2.8-.4 5 1.6 5 4.4"/></svg>',
    tasks: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 6.5l2 2 3.5-3.5"/><path d="M4 15l2 2 3.5-3.5"/><path d="M12.5 7h8M12.5 16h8"/></svg>',
    activity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 12h4l2.5-7 4 14L16 12h5"/></svg>',
    leads: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>',
    projects: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 7.5A1.5 1.5 0 014.5 6h4l2 2.5h9A1.5 1.5 0 0121 10v8a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 18z"/></svg>',
    approvals: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3l7.5 3v5.5c0 4.3-3 8.2-7.5 9.5-4.5-1.3-7.5-5.2-7.5-9.5V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    reports: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 3.5h8l4 4V20a1 1 0 01-1 1H6a1 1 0 01-1-1V4.5a1 1 0 011-1z"/><path d="M13.5 3.6V8H18"/><path d="M8.5 13h7M8.5 16.5h4.5"/></svg>',
    capabilities: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5l3 2"/></svg>'
  };
  AO.ICONS = ICONS;

  const NAV = ['overview', 'agents', 'tasks', 'activity', 'leads', 'projects', 'approvals', 'reports', 'capabilities'];

  /* ---------------- state ---------------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function load() {
    const base = {
      version: SEED.meta.version,
      tasks: clone(SEED.tasks),
      leads: clone(SEED.leads),
      approvals: clone(SEED.approvals),
      projects: clone(SEED.projects),
      activity: clone(SEED.activity),
      agents: clone(SEED.agents),
      lang: null
    };
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { saved = null; }
    if (saved && saved.version === SEED.meta.version) {
      Object.keys(base).forEach((k) => { if (saved[k] !== undefined) base[k] = saved[k]; });
    }
    return base;
  }
  AO.state = load();
  AO.ui = {
    view: 'overview',
    lang: (function () {
      const q = new URLSearchParams(location.search).get('lang');
      if (q === 'en' || q === 'ar') return q;
      return AO.state.lang || (localStorage.getItem(LS + '.lang') === 'en' ? 'en' : 'ar');
    })(),
    filters: { tasks: { status: 'all', agent: 'all', q: '' }, leads: { country: 'all', stage: 'all', q: '' }, activity: { type: 'all' } },
    drawer: null,
    modal: null
  };
  AO.save = () => {
    const s = AO.state;
    const out = {
      version: s.version, tasks: s.tasks, leads: s.leads, approvals: s.approvals,
      projects: s.projects, activity: s.activity, agents: s.agents, lang: AO.ui.lang
    };
    try { localStorage.setItem(LS, JSON.stringify(out)); } catch (e) { /* storage may be blocked */ }
    try { localStorage.setItem(LS + '.lang', AO.ui.lang); } catch (e) {}
  };
  AO.resetAll = () => {
    try { localStorage.removeItem(LS); } catch (e) {}
    AO.state = load();
    AO.render();
    AO.toast(AO.t('reset_done'), 'ok');
  };
  AO.logActivity = (type, ar, en) => {
    AO.state.activity.unshift({ at: new Date().toISOString(), type, ar, en, mine: true });
  };

  /* ---------------- shell ---------------- */
  const counts = () => {
    const s = AO.state;
    return {
      tasks: s.tasks.filter((t) => ['pending', 'assigned', 'in_progress', 'waiting_owner', 'blocked'].includes(t.status)).length,
      leads: s.leads.length,
      approvals: s.approvals.filter((a) => a.status === 'pending').length
    };
  };

  AO.navigate = (view) => {
    AO.ui.view = view;
    location.hash = '#/' + view;
    AO.render();
    window.scrollTo({ top: 0 });
  };

  function renderShell() {
    const lang = AO.ui.lang;
    const dir = lang === 'en' ? 'ltr' : 'rtl';
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.body.dir = dir;
    const c = counts();
    const navCount = { tasks: c.tasks, leads: c.leads, approvals: c.approvals };
    const navHtml = NAV.map((v) => `
      <button class="nav-item ${AO.ui.view === v ? 'active' : ''}" data-nav="${v}">
        ${ICONS[v]}<span>${AO.t('nav_' + v)}</span>
        ${navCount[v] ? `<span class="nav-count mono">${AO.num(navCount[v])}</span>` : ''}
      </button>`).join('');
    const mobileHtml = NAV.map((v) => `
      <button class="${AO.ui.view === v ? 'active' : ''}" data-nav="${v}">${ICONS[v]}<span>${AO.t('nav_' + v)}</span></button>`).join('');

    return `
    <div class="shell">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-mark">AE</div>
          <div class="brand-txt"><b>${AO.esc(AO.t('appName'))}</b><span>${AO.esc(AO.t('studio'))}</span></div>
        </div>
        <nav class="nav">${navHtml}</nav>
        <div class="side-foot">
          <div><span class="dot"></span>${AO.t('no_live')}</div>
          <div>${AO.t('version')} ${AO.esc(SEED.meta.version)}</div>
          <button class="btn small ghost" data-reset style="justify-content:flex-start;padding:4px 8px;margin-top:2px">${AO.t('reset')}</button>
        </div>
      </aside>
      <div class="main">
        <header class="topbar">
          <div>
            <h1 id="page-title"></h1>
            <div class="sub" id="page-sub"></div>
          </div>
          <div class="topbar-spacer"></div>
          <span class="pill warn">${AO.t('banner_short')}</span>
          <div class="lang-switch">
            <button data-lang="ar" class="${lang === 'ar' ? 'on' : ''}">عربي</button>
            <button data-lang="en" class="${lang === 'en' ? 'on' : ''}">EN</button>
          </div>
        </header>
        <div class="content" id="view"></div>
      </div>
      <nav class="mobile-nav">${mobileHtml}</nav>
    </div>
    <div class="scrim" id="scrim"></div>
    <aside class="drawer" id="drawer"></aside>
    <div class="modal" id="modal"></div>
    <div class="toast-wrap" id="toasts"></div>`;
  }

  AO.toast = (msg, kind) => {
    const w = document.getElementById('toasts');
    if (!w) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.textContent = msg;
    w.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(() => el.remove(), 320); }, 2600);
  };

  AO.banner = () => {
    const seen = sessionStorage.getItem('ao.banner');
    if (window.SEED.meta.sample) {
      return `<div class="banner"><div><b>${AO.pick('نسخة توضيحية', 'Sample build')}:</b> ${AO.pick('البيانات الحقيقية للعملاء مش موجودة في النسخة المنشورة دي. الصفوف اللي تحت أمثلة بشكل البيانات وبس.', 'The real prospect data is not in this published build. The rows below are examples of the data shape only.')}</div></div>`;
    }
    if (seen) return '';
    return `<div class="banner" id="banner"><div><b>${AO.t('banner_title')}:</b> ${AO.t('banner')}</div><button class="x" data-dismiss-banner aria-label="close">✕</button></div>`;
  };

  AO.render = () => {
    const app = document.getElementById('app');
    const scrolled = window.scrollY;
    app.innerHTML = renderShell();
    AO.bind(app);
    const view = AO.ui.view;
    const titles = {
      overview: ['nav_overview', 'banner_short'],
      agents: ['nav_agents', 'agents_hint'],
      tasks: ['nav_tasks', ''],
      activity: ['nav_activity', ''],
      leads: ['nav_leads', ''],
      projects: ['nav_projects', ''],
      approvals: ['nav_approvals', ''],
      reports: ['nav_reports', ''],
      capabilities: ['nav_capabilities', '']
    };
    const tv = titles[view] || ['nav_overview', ''];
    document.getElementById('page-title').textContent = AO.t(tv[0]);
    document.getElementById('page-sub').textContent = tv[1] ? AO.t(tv[1]) : AO.pick('مكتب أحمد الدكروري — القاهرة', 'Ahmed Eldakroury Web Studio — Cairo');
    const host = document.getElementById('view');
    const fn = AO.views[view] || AO.views.overview;
    host.innerHTML = AO.banner() + fn();
    AO.bind(host);
    window.scrollTo({ top: scrolled });
  };

  /* ---------------- global event binding ---------------- */
  AO.bind = (root) => {
    root.querySelectorAll('[data-nav]').forEach((b) => {
      b.onclick = () => AO.navigate(b.dataset.nav);
    });
    root.querySelectorAll('[data-lang]').forEach((b) => {
      b.onclick = () => {
        AO.ui.lang = b.dataset.lang;
        AO.save();
        AO.render();
      };
    });
    const d = root.querySelector('[data-dismiss-banner]');
    if (d) d.onclick = () => { sessionStorage.setItem('ao.banner', '1'); d.closest('.banner').remove(); };
    const rs = root.querySelector('[data-reset]');
    if (rs) rs.onclick = () => { if (confirm(AO.t('reset') + '?')) AO.resetAll(); };
    if (AO.afterBind) AO.afterBind(root);
  };

  AO.views = {};

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { AO.closeDrawer(); AO.closeModal(); }
  });

  window.addEventListener('DOMContentLoaded', () => {
    const h = (location.hash || '').replace('#/', '');
    if (NAV.includes(h)) AO.ui.view = h;
    AO.render();
  });
})();
