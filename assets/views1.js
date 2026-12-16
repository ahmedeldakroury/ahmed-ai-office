/* AI Office — views part 1: overview, agents, tasks, activity */
(function () {
  const AO = window.AO;
  const V = AO.views;

  /* ---- shared bits ---- */
  const ST_CLASS = {
    pending: 'grey', assigned: 'blue', in_progress: 'blue', waiting_owner: 'amber', completed: 'green',
    failed: 'red', blocked: 'red', cancelled: 'grey',
    idle: 'grey', working: 'blue', waiting_approval: 'amber', offline: 'grey', online: 'green',
    approved: 'green', rejected: 'red', declined: 'grey',
    live: 'green', new: 'blue', contacted: 'amber', replied: 'violet', interested: 'violet',
    qualified: 'blue', meeting: 'violet', proposal: 'amber', negotiation: 'amber', won: 'green', lost: 'grey'
  };
  const PR_CLASS = { urgent: 'red', high: 'amber', medium: 'blue', low: 'grey' };

  AO.statusBadge = (status, labelKey) => {
    const cls = ST_CLASS[status] || 'grey';
    const label = AO.t(labelKey || ('st_' + status)) || status;
    return `<span class="badge ${cls}">${AO.esc(label)}</span>`;
  };
  AO.prioBadge = (p) => `<span class="badge ${PR_CLASS[p] || 'grey'}">${AO.esc(AO.t('pr_' + p))}</span>`;
  AO.agentById = (id) => AO.state.agents.find((a) => a.id === id);
  AO.agentName = (id) => { const a = AO.agentById(id); return a ? AO.pick(a.nameAr, a.nameEn) : '—'; };
  AO.taskById = (id) => AO.state.tasks.find((t) => t.id === id);
  AO.progressBar = (p) => `<div class="progress" style="flex:1" title="${p}%"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;

  const kpi = (label, value, foot, extra) => `
    <div class="card">
      <div class="kpi-label">${AO.esc(label)}</div>
      <div class="kpi-value mono">${value}${extra ? `<small>${extra}</small>` : ''}</div>
      ${foot ? `<div class="kpi-foot">${AO.esc(foot)}</div>` : ''}
    </div>`;

  /* ---- overview ---- */
  V.overview = () => {
    const s = AO.state;
    const running = s.tasks.filter((t) => t.status === 'in_progress').length;
    const completed = s.tasks.filter((t) => t.status === 'completed').length;
    const pendingApprovals = s.approvals.filter((a) => a.status === 'pending').length;
    const waiting = s.tasks.filter((t) => t.status === 'waiting_owner').length;
    const blocked = s.tasks.filter((t) => t.status === 'blocked').length;
    const interested = s.leads.filter((l) => ['replied', 'interested', 'meeting', 'proposal', 'negotiation', 'won'].includes(l.stage)).length;
    const countries = ['EG', 'UAE', 'SA', 'KW', 'QA'];
    const maxC = Math.max(...countries.map((c) => s.leads.filter((l) => l.country === c).length), 1);
    const cName = { EG: AO.t('egypt'), UAE: AO.pick('الإمارات', 'UAE'), SA: AO.pick('السعودية', 'Saudi'), KW: AO.pick('الكويت', 'Kuwait'), QA: AO.pick('قطر', 'Qatar') };

    const statuses = ['pending', 'in_progress', 'waiting_owner', 'completed', 'blocked'];
    const recent = s.activity.slice(0, 7);

    return `
    <div class="grid kpis">
      ${kpi(AO.t('kpi_agents'), AO.num(s.agents.length), AO.t('kpi_agents_foot'))}
      ${kpi(AO.t('kpi_running'), AO.num(running), AO.pick(`${waiting} مستنية قرارك`, `${waiting} waiting for you`))}
      ${kpi(AO.t('kpi_completed'), AO.num(completed), AO.pick('من أصل ' + s.tasks.length + ' مهمة مسجلة', `of ${s.tasks.length} recorded tasks`))}
      ${kpi(AO.t('kpi_pending_approval'), AO.num(pendingApprovals), AO.t('kpi_blocked_foot'))}
      ${kpi(AO.t('kpi_leads'), AO.num(s.leads.length), countries.filter((c) => s.leads.some((l) => l.country === c)).map((c) => (cName[c] || c) + ' ' + AO.num(s.leads.filter((l) => l.country === c).length)).join(' · '))}
      ${kpi(AO.t('kpi_interested'), AO.num(interested), interested ? AO.pick(interested + ' من الجدول التجريبي', interested + ' from the sample table') : AO.pick('مفيش ردود لحد الآن', 'no replies yet'))}
      ${kpi(AO.t('kpi_projects'), AO.num(s.projects.length), AO.t('kpi_projects_foot'))}
      ${kpi(AO.t('kpi_blocked'), AO.num(blocked), AO.pick('واتساب الرسمي محتاج توثيق ميتا', 'the official WhatsApp API needs Meta verification'))}
    </div>

    <div class="two-col" style="margin-top:14px">
      <div class="card">
        <div class="card-head"><h2>${AO.t('agents_title')}</h2><span class="hint">${AO.t('agents_hint')}</span>
          <button class="btn small ghost" data-nav="agents">${AO.t('view_all')}</button></div>
        <div class="grid agents-grid">
          ${s.agents.slice(0, 6).map((a) => agentCard(a, true)).join('')}
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:14px">
        <div class="card">
          <div class="card-head"><h2>${AO.t('leads_by_country')}</h2></div>
          <div class="bars">
            ${countries.map((c) => {
              const n = s.leads.filter((l) => l.country === c).length;
              return `<div class="bar-row"><span class="muted">${cName[c]}</span>
                <span class="bar-track"><span class="bar-fill" style="width:${(n / maxC) * 100}%"></span></span>
                <span class="bar-val">${AO.num(n)}</span></div>`;
            }).join('')}
          </div>
          <div class="sep" style="margin:14px 0"></div>
          <div class="card-head" style="margin-bottom:8px"><h2>${AO.t('tasks_by_status')}</h2></div>
          <div class="bars">
            ${statuses.map((st) => {
              const n = s.tasks.filter((t) => t.status === st).length;
              const max = Math.max(...statuses.map((x) => s.tasks.filter((t) => t.status === x).length), 1);
              return `<div class="bar-row"><span class="muted">${AO.t('st_' + st)}</span>
                <span class="bar-track"><span class="bar-fill" style="width:${(n / max) * 100}%"></span></span>
                <span class="bar-val">${AO.num(n)}</span></div>`;
            }).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h2>${AO.t('recent_activity')}</h2>
            <button class="btn small ghost" data-nav="activity">${AO.t('view_all')}</button></div>
          <div class="feed">
            ${recent.map((e) => `
              <div class="feed-item">
                <div class="feed-ico ${e.type}">${e.type === 'error' ? '!' : e.type === 'owner' ? '★' : e.type === 'result' ? '✓' : '›'}</div>
                <div class="feed-body"><div class="feed-text">${AO.esc(AO.pick(e.ar, e.en))}</div>
                <div class="feed-time">${AO.fmtDate(e.at)}</div></div>
              </div>`).join('')}
          </div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top:14px">
      <div class="card-head"><h2>${AO.t('prices')}</h2><span class="hint">${AO.t('prices_note')}</span></div>
      <div class="three-col">
        ${window.SEED.prices.map((p) => `
          <div class="card flat">
            <div class="kpi-label">${AO.esc(AO.pick(p.nameAr, p.nameEn))}</div>
            <div class="kpi-value mono" style="font-size:21px">${AO.num(p.egp)} <small>${AO.pick('ج.م', 'EGP')}</small></div>
            <div class="kpi-foot">${AO.pick('الخليج', 'Gulf')}: ${AO.num(p.sar)} ${AO.pick('ريال', 'SAR')}${p.usd ? ` · $${p.usd}` : ''}</div>
            <div class="cell-sub" style="margin-top:6px">${AO.esc(AO.pick(p.descAr, p.descEn))}</div>
          </div>`).join('')}
      </div>
      <div class="chip-list" style="margin-top:12px">
        ${window.SEED.addons.map((a) => `<span class="badge">${AO.esc(AO.pick(a.nameAr, a.nameEn))}: ${AO.num(a.egp)} ${AO.pick('ج.م', 'EGP')} / ${AO.num(a.sar)} ${AO.pick('ريال', 'SAR')}</span>`).join('')}
      </div>
    </div>`;
  };

  /* ---- agent card ---- */
  function agentCard(a, compact) {
    const initials = AO.pick(a.nameAr, a.nameEn).slice(0, 2);
    const task = a.currentTaskId ? AO.taskById(a.currentTaskId) : null;
    return `
    <div class="card agent-card" data-agent="${a.id}">
      <div class="agent-top">
        <div class="avatar">${AO.esc(initials)}</div>
        <div style="min-width:0">
          <div class="agent-name">${AO.esc(AO.pick(a.nameAr, a.nameEn))}</div>
          <div class="agent-role">${AO.esc(AO.pick(a.deptAr, a.deptEn))}</div>
        </div>
        <div style="margin-inline-start:auto">${AO.statusBadge(a.state)}</div>
      </div>
      ${compact ? '' : `<div class="agent-role">${AO.esc(AO.pick(a.roleAr, a.roleEn))}</div>`}
      <div class="agent-meta">
        <span class="runtime-tag"><i></i>${AO.t('runtime_none')}</span>
        <span>·</span>
        <span>${a.lastEventAt ? AO.t('last_activity') + ': ' + AO.fmtDate(a.lastEventAt) : AO.pick('مفيش نشاط مسجل', 'no recorded activity')}</span>
      </div>
      <div class="agent-task">${task
        ? `${AO.t('current_task')}: <b>${AO.esc(AO.pick(task.titleAr, task.titleEn))}</b>`
        : AO.esc(AO.pick(a.lastEventAr, a.lastEventEn))}</div>
    </div>`;
  }
  AO.agentCard = agentCard;

  /* ---- agents view ---- */
  V.agents = () => {
    const s = AO.state;
    return `
    <div class="note warn" style="margin-bottom:14px">
      <b>${AO.pick('مهم:', 'Important:')}</b>
      ${AO.pick(
        'الوكلاء التسعة دول تعريف بالأدوار مش برامج شغالة. الحالة اللي تحت كل وكيل جاية من آخر حدث مسجل في سجل الشغل، مش من تنفيذ حي جوه الصفحة. لتشغيلهم فعليًا محتاج مفتاح موديل — شوف «ما يعمل وما لا يعمل».',
        'These nine agents are role definitions, not running programs. The state under each one comes from the last recorded event in the work log, not from live execution inside this page. Making them actually run needs a model key — see "What works".')}
    </div>
    <div class="grid agents-grid">
      ${s.agents.map((a) => agentCard(a, false)).join('')}
    </div>`;
  };

  /* ---- tasks view ---- */
  V.tasks = () => {
    const s = AO.state;
    const f = AO.ui.filters.tasks;
    const list = s.tasks.filter((t) => {
      if (f.status !== 'all' && t.status !== f.status) return false;
      if (f.agent !== 'all' && t.agent !== f.agent) return false;
      if (f.q) {
        const q = f.q.toLowerCase();
        if (!(t.titleAr + ' ' + t.titleEn + ' ' + t.id).toLowerCase().includes(q)) return false;
      }
      return true;
    });
    const statuses = ['all', 'in_progress', 'waiting_owner', 'pending', 'completed', 'blocked', 'cancelled'];
    return `
    <div class="toolbar">
      <button class="btn primary" data-new-task>+ ${AO.t('new_task')}</button>
      <div class="field">
        <select data-f-status>
          ${statuses.map((st) => `<option value="${st}" ${f.status === st ? 'selected' : ''}>${st === 'all' ? AO.t('filter_all') : AO.t('st_' + st)}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <select data-f-agent>
          <option value="all">${AO.t('filter_all')} — ${AO.t('agent')}</option>
          ${s.agents.map((a) => `<option value="${a.id}" ${f.agent === a.id ? 'selected' : ''}>${AO.esc(AO.pick(a.nameAr, a.nameEn))}</option>`).join('')}
        </select>
      </div>
      <div class="field grow"><input data-f-q placeholder="${AO.t('search')}" value="${AO.esc(f.q)}" /></div>
      <span class="muted" style="font-size:12px">${AO.num(list.length)} ${AO.t('of')} ${AO.num(s.tasks.length)}</span>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr>
          <th>${AO.t('task_id')}</th><th>${AO.t('title')}</th><th>${AO.t('agent')}</th>
          <th>${AO.t('priority')}</th><th>${AO.t('status')}</th><th>${AO.t('progress')}</th><th>${AO.t('deadline')}</th>
        </tr></thead>
        <tbody>
        ${list.length ? list.map((t) => `
          <tr data-task-row="${t.id}" style="cursor:pointer">
            <td class="mono muted">${t.id}</td>
            <td class="cell-strong">${AO.esc(AO.pick(t.titleAr, t.titleEn))}</td>
            <td>${AO.esc(AO.agentName(t.agent))}</td>
            <td>${AO.prioBadge(t.priority)}</td>
            <td>${AO.statusBadge(t.status)}</td>
            <td style="min-width:120px"><div style="display:flex;align-items:center;gap:8px">${AO.progressBar(t.progress)}<span class="cell-sub mono nowrap">${AO.num(t.progress)}%</span></div></td>
            <td class="nowrap cell-sub">${t.deadline ? AO.fmtDate(t.deadline) : '—'}</td>
          </tr>`).join('') : `<tr><td colspan="7"><div class="empty">${AO.t('no_results')}</div></td></tr>`}
        </tbody>
      </table>
    </div>`;
  };

  /* ---- activity view ---- */
  V.activity = () => {
    const f = AO.ui.filters.activity;
    const types = ['all', 'task', 'result', 'error', 'owner'];
    const list = AO.state.activity.filter((e) => f.type === 'all' || e.type === f.type);
    return `
    <div class="toolbar">
      <div class="field"><select data-f-type>
        ${types.map((t) => `<option value="${t}" ${f.type === t ? 'selected' : ''}>${t === 'all' ? AO.t('filter_all') : ({ task: AO.pick('مهمة', 'Task'), result: AO.pick('نتيجة', 'Result'), error: AO.pick('خطأ', 'Error'), owner: AO.pick('منك', 'From you') })[t]}</option>`).join('')}
      </select></div>
      <span class="muted" style="font-size:12px">${AO.num(list.length)}</span>
    </div>
    <div class="card">
      <div class="feed">
        ${list.length ? list.map((e) => `
          <div class="feed-item">
            <div class="feed-ico ${e.type}">${e.type === 'error' ? '!' : e.type === 'owner' ? '★' : e.type === 'result' ? '✓' : '›'}</div>
            <div class="feed-body">
              <div class="feed-text">${AO.esc(AO.pick(e.ar, e.en))}${e.mine ? ` <span class="badge grey">${AO.pick('من الداشبورد', 'from dashboard')}</span>` : ''}</div>
              <div class="feed-time">${AO.fmtDate(e.at)}</div>
            </div>
          </div>`).join('') : `<div class="empty">${AO.t('no_results')}</div>`}
      </div>
    </div>`;
  };
})();
