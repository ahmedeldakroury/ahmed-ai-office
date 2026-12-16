/* AI Office — interactions: drawers, modals, task and lead actions, CSV, reports */
(function () {
  const AO = window.AO;
  const esc = AO.esc;
  const pick = AO.pick;

  /* ---------- drawer / modal ---------- */
  AO.closeDrawer = () => {
    const d = document.getElementById('drawer');
    const s = document.getElementById('scrim');
    if (d) d.classList.remove('on');
    if (s) s.classList.remove('on');
    AO.ui.drawer = null;
  };
  AO.openDrawer = (html) => {
    const d = document.getElementById('drawer');
    const s = document.getElementById('scrim');
    d.innerHTML = html;
    d.classList.add('on');
    s.classList.add('on');
    s.onclick = AO.closeDrawer;
    d.querySelectorAll('[data-close]').forEach((b) => (b.onclick = AO.closeDrawer));
    if (AO.bindDrawer) AO.bindDrawer(d);
  };
  AO.closeModal = () => {
    const m = document.getElementById('modal');
    if (m) { m.classList.remove('on'); m.innerHTML = ''; }
    AO.ui.modal = null;
  };
  AO.openModal = (html) => {
    const m = document.getElementById('modal');
    m.innerHTML = html;
    m.classList.add('on');
    m.onclick = (e) => { if (e.target === m) AO.closeModal(); };
    m.querySelectorAll('[data-close]').forEach((b) => (b.onclick = AO.closeModal));
    if (AO.bindModal) AO.bindModal(m);
  };

  /* ---------- task detail ---------- */
  const STATUS_ACTIONS = {
    pending: ['start', 'cancel'],
    assigned: ['start', 'cancel'],
    in_progress: ['pause', 'complete', 'cancel'],
    waiting_owner: ['complete', 'pause'],
    completed: [],
    blocked: ['start', 'cancel'],
    cancelled: []
  };

  AO.showTask = (id) => {
    const t = AO.taskById(id);
    if (!t) return;
    const agent = AO.agentById(t.agent);
    const acts = STATUS_ACTIONS[t.status] || [];
    const btn = (a) => `<button class="btn ${a === 'complete' ? 'ok' : a === 'cancel' ? 'danger' : ''}" data-task-act="${a}" data-id="${t.id}">${AO.t(a)}</button>`;
    AO.openDrawer(`
      <div class="drawer-head">
        <div>
          <h3>${esc(pick(t.titleAr, t.titleEn))}</h3>
          <div class="cell-sub mono" style="margin-top:4px">${t.id} · ${esc(AO.agentName(t.agent))}</div>
        </div>
        <button class="drawer-close" data-close>✕</button>
      </div>
      <div class="drawer-body">
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${AO.statusBadge(t.status)} ${AO.prioBadge(t.priority)}
          <span class="badge">${AO.t('progress')} ${AO.num(t.progress)}%</span>
          ${t.approval && t.approval !== 'none' ? AO.statusBadge(t.approval === 'pending' ? 'waiting_owner' : t.approval, t.approval === 'pending' ? 'st_waiting_owner' : 'ap_' + t.approval) : ''}
        </div>
        <div>${AO.progressBar(t.progress)}</div>
        <div>
          <div class="kpi-label" style="margin-bottom:4px">${AO.t('description')}</div>
          <div style="font-size:13.5px">${esc(pick(t.descAr, t.descEn))}</div>
        </div>
        <dl class="kv">
          <dt>${AO.t('agent')}</dt><dd>${esc(AO.agentName(t.agent))}${agent ? ` <span class="muted">· ${esc(pick(agent.deptAr, agent.deptEn))}</span>` : ''}</dd>
          <dt>${AO.t('created')}</dt><dd>${AO.fmtDate(t.createdAt)}</dd>
          <dt>${AO.t('deadline')}</dt><dd>${t.deadline ? AO.fmtDate(t.deadline) : '—'}</dd>
          <dt>${AO.t('reviewer')}</dt><dd>${esc(AO.agentName(t.reviewer))}</dd>
          <dt>${AO.t('dependencies')}</dt><dd>${t.deps && t.deps.length ? t.deps.map((d) => { const x = AO.taskById(d); return x ? esc(pick(x.titleAr, x.titleEn)) : d; }).join(' · ') : '—'}</dd>
          <dt>${AO.t('deliverable')}</dt><dd>${t.deliverable ? `<a href="${t.deliverable}" target="_blank" rel="noopener" dir="ltr">${esc(t.deliverable)}</a>` : '—'}</dd>
        </dl>
        ${acts.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap">${acts.map(btn).join('')}
          <button class="btn ghost" data-task-reassign="${t.id}">${AO.t('reassign')}</button>
          <select class="inp" data-task-prio="${t.id}" style="max-width:150px">
            ${['urgent', 'high', 'medium', 'low'].map((p) => `<option value="${p}" ${t.priority === p ? 'selected' : ''}>${AO.t('pr_' + p)}</option>`).join('')}
          </select></div>` : `<div class="cell-sub">${pick('المهمة دي مقفولة — مفيش إجراءات.', 'This task is closed — no actions.')}</div>`}
        <div>
          <div class="kpi-label" style="margin-bottom:6px">${AO.t('logs')}</div>
          ${(t.logs || []).length ? t.logs.map((l) => `<div class="logline"><time>${AO.fmtDate(l.at)}</time><span>${esc(pick(l.ar, l.en))}</span></div>`).join('') : `<div class="cell-sub">${pick('مفيش سجل تنفيذ.', 'No execution log.')}</div>`}
        </div>
      </div>`);
  };

  /* ---------- agent detail ---------- */
  AO.showAgent = (id) => {
    const a = AO.agentById(id);
    if (!a) return;
    const tasks = AO.state.tasks.filter((t) => t.agent === a.id);
    AO.openDrawer(`
      <div class="drawer-head">
        <div>
          <h3>${esc(pick(a.nameAr, a.nameEn))}</h3>
          <div class="cell-sub" style="margin-top:4px">${esc(pick(a.deptAr, a.deptEn))}</div>
        </div>
        <button class="drawer-close" data-close>✕</button>
      </div>
      <div class="drawer-body">
        <div style="display:flex;gap:8px;flex-wrap:wrap">${AO.statusBadge(a.state)}<span class="badge grey">${AO.t('runtime_none')}</span></div>
        <div style="font-size:13.5px">${esc(pick(a.roleAr, a.roleEn))}</div>
        <dl class="kv">
          <dt>${AO.t('last_activity')}</dt><dd>${a.lastEventAt ? AO.fmtDate(a.lastEventAt) : '—'}<div class="cell-sub">${esc(pick(a.lastEventAr, a.lastEventEn))}</div></dd>
          <dt>${AO.t('completed')}</dt><dd class="mono">${AO.num(a.completed)}</dd>
          <dt>${AO.t('errors')}</dt><dd class="mono">${AO.num(a.errors)}</dd>
        </dl>
        <div>
          <div class="kpi-label" style="margin-bottom:6px">${AO.t('agent_tasks')} (${AO.num(tasks.length)})</div>
          ${tasks.length ? tasks.map((t) => `<div class="logline" style="cursor:pointer" data-task-row="${t.id}">
            <time>${AO.fmtDate(t.createdAt, false)}</time>
            <span>${esc(pick(t.titleAr, t.titleEn))} ${AO.statusBadge(t.status)}</span></div>`).join('') : `<div class="cell-sub">—</div>`}
        </div>
        <div class="note warn">${pick(
          'الوكيل ده مش شغال بذكاء اصطناعي. دوره موصوف، وحالته من السجل. التشغيل الحقيقي محتاج مفتاح موديل وسيرفر.',
          'This agent is not running on AI. Its role is described and its state comes from the log. Real execution needs a model key and a server.')}</div>
      </div>`);
  };

  /* ---------- lead detail ---------- */
  AO.showLead = (id) => {
    const l = AO.state.leads.find((x) => x.id === id);
    if (!l) return;
    AO.openDrawer(`
      <div class="drawer-head">
        <div>
          <h3>${esc(l.name)}</h3>
          <div class="cell-sub" style="margin-top:4px">${esc(l.sector)} · ${esc(l.city)} · ${AO.countryName(l.country)}</div>
        </div>
        <button class="drawer-close" data-close>✕</button>
      </div>
      <div class="drawer-body">
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${AO.statusBadge(l.stage, 'stage_' + l.stage)}
          <span class="badge blue">${AO.t('score')} ${AO.num(l.score)}/10</span>
          ${l.hasSite ? `<span class="badge grey">${AO.t('has_site')}</span>` : `<span class="badge amber">${AO.t('no_site')}</span>`}
        </div>
        <dl class="kv">
          <dt>${AO.t('phone')}</dt><dd dir="ltr">${l.phone ? esc(l.phone) : (l.socialLabel || '—')}${l.phoneNote ? `<div class="cell-sub">${esc(l.phoneNote)}</div>` : ''}</dd>
          <dt>${AO.t('source')}</dt><dd>${l.sourceUrl ? `<a href="${l.sourceUrl}" target="_blank" rel="noopener" dir="ltr">${esc(l.sourceLabel || 'source')}</a>` : (l.social ? `<a href="${l.social}" target="_blank" rel="noopener" dir="ltr">${esc(l.socialLabel || l.social)}</a>` : '—')}</dd>
          <dt>${AO.t('reviews') || 'Reviews'}</dt><dd>${esc(l.reviews || '—')}</dd>
          <dt>${AO.t('demo_used')}</dt><dd>${l.demoUrl ? `<a href="${l.demoUrl}" target="_blank" rel="noopener" dir="ltr">${esc(l.demo)}</a>` : esc(l.demo || '—')}</dd>
        </dl>
        <div>
          <div class="kpi-label" style="margin-bottom:4px">${AO.t('why')}</div>
          <div style="font-size:13px" dir="rtl">${esc(l.reason || '—')}</div>
        </div>
        <div>
          <label class="lbl">${AO.t('stage')}</label>
          <select class="inp" data-lead-stage="${l.id}">
            ${['new', 'qualified', 'contacted', 'replied', 'interested', 'meeting', 'proposal', 'negotiation', 'won', 'lost'].map((st) => `<option value="${st}" ${l.stage === st ? 'selected' : ''}>${AO.t('stage_' + st)}</option>`).join('')}
          </select>
        </div>
        ${l.message ? `
        <div>
          <div class="kpi-label" style="margin-bottom:6px;display:flex;align-items:center;gap:8px">${AO.t('ready_message')}
            <button class="btn small ghost" data-copy-msg="${l.id}">${AO.t('copy')}</button></div>
          <div class="msg-box" dir="rtl">${esc(l.message)}</div>
        </div>` : ''}
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${l.waUrl ? `<a class="btn primary" href="${l.waUrl}" target="_blank" rel="noopener">${AO.t('whatsapp_us')} ↗</a>` : ''}
          ${l.social ? `<a class="btn" href="${l.social}" target="_blank" rel="noopener">${esc(l.socialLabel || 'social')} ↗</a>` : ''}
        </div>
        <div class="note">${pick('لينك واتساب بيفتح المحادثة برسالة جاهزة — إنت اللي بتبعت. الداشبورد مابتبعتش حاجة لوحدها.',
          'The WhatsApp link opens the chat with the message ready — you press send. The dashboard sends nothing by itself.')}</div>
      </div>`);
  };

  /* ---------- new task ---------- */
  AO.newTask = () => {
    AO.openModal(`
      <div class="modal-card">
        <div class="modal-head"><h3>${AO.t('new_task')}</h3><button class="drawer-close" data-close>✕</button></div>
        <form id="task-form">
          <div class="modal-body">
            <div><label class="lbl">${AO.t('title')}</label><input class="inp" name="title" required maxlength="120" /></div>
            <div><label class="lbl">${AO.t('description')}</label><textarea class="inp" name="desc" maxlength="600"></textarea></div>
            <div class="form-row">
              <div><label class="lbl">${AO.t('agent')}</label>
                <select class="inp" name="agent">${AO.state.agents.map((a) => `<option value="${a.id}">${esc(pick(a.nameAr, a.nameEn))}</option>`).join('')}</select></div>
              <div><label class="lbl">${AO.t('priority')}</label>
                <select class="inp" name="priority">
                  <option value="high">${AO.t('pr_high')}</option><option value="medium" selected>${AO.t('pr_medium')}</option><option value="low">${AO.t('pr_low')}</option><option value="urgent">${AO.t('pr_urgent')}</option>
                </select></div>
            </div>
            <div><label class="lbl">${AO.t('deadline')}</label><input class="inp" type="date" name="deadline" /></div>
            <div class="note">${pick('المهمة بتتسجل هنا وبس — مفيش وكيل بيبدأ ينفذها لوحده.', 'The task is recorded here only — no agent starts executing it.')}</div>
          </div>
          <div class="modal-foot">
            <button type="button" class="btn ghost" data-close>${AO.t('cancel')}</button>
            <button type="submit" class="btn primary">${AO.t('save')}</button>
          </div>
        </form>
      </div>`);
  };

  AO.bindModal = (m) => {
    const form = m.querySelector('#task-form');
    if (!form) return;
    form.onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const title = String(fd.get('title') || '').trim();
      if (!title) { AO.toast(AO.t('fill_title'), 'bad'); return; }
      const id = 't' + (AO.state.tasks.length + 1) + '-' + Math.random().toString(36).slice(2, 5);
      const dl = String(fd.get('deadline') || '');
      const task = {
        id,
        titleAr: title, titleEn: title,
        descAr: String(fd.get('desc') || ''), descEn: String(fd.get('desc') || ''),
        agent: String(fd.get('agent')),
        priority: String(fd.get('priority')),
        status: 'pending',
        createdAt: new Date().toISOString(),
        startedAt: '', deadline: dl ? dl + 'T18:00:00+02:00' : '',
        completedAt: '', progress: 0, deps: [], reviewer: 'ag-gm', approval: 'none', deliverable: '',
        logs: [{ at: new Date().toISOString(), ar: 'اتعملت من الداشبورد', en: 'Created from the dashboard' }],
        mine: true
      };
      AO.state.tasks.unshift(task);
      AO.logActivity('task', `مهمة جديدة: ${title}`, `New task: ${title}`);
      AO.save();
      AO.closeModal();
      AO.render();
      AO.toast(AO.t('created_task'), 'ok');
    };
  };

  /* ---------- task mutations ---------- */
  const nowIso = () => new Date().toISOString();
  AO.taskAction = (id, action) => {
    const t = AO.taskById(id);
    if (!t) return;
    const stamp = nowIso();
    if (action === 'start') {
      t.status = 'in_progress';
      t.startedAt = t.startedAt || stamp;
      if (t.progress === 0) t.progress = 10;
      t.logs = t.logs || []; t.logs.push({ at: stamp, ar: 'بدأت', en: 'Started' });
      AO.logActivity('task', `بدأت: ${t.titleAr}`, `Started: ${t.titleEn}`);
      AO.toast(AO.t('started'), 'ok');
    } else if (action === 'pause') {
      t.status = 'pending';
      t.logs.push({ at: stamp, ar: 'اتوقفت مؤقتًا', en: 'Paused' });
      AO.logActivity('task', `اتوقفت: ${t.titleAr}`, `Paused: ${t.titleEn}`);
      AO.toast(AO.t('paused'));
    } else if (action === 'complete') {
      t.status = 'completed';
      t.progress = 100;
      t.completedAt = stamp;
      t.logs.push({ at: stamp, ar: 'خلصت من الداشبورد', en: 'Completed from the dashboard' });
      AO.logActivity('result', `خلصت: ${t.titleAr}`, `Completed: ${t.titleEn}`);
      AO.toast(AO.t('done'), 'ok');
    } else if (action === 'cancel') {
      t.status = 'cancelled';
      t.logs.push({ at: stamp, ar: 'اتلغت', en: 'Cancelled' });
      AO.logActivity('task', `اتلغت: ${t.titleAr}`, `Cancelled: ${t.titleEn}`);
      AO.toast(AO.t('cancelled'));
    }
    AO.save();
    AO.render();
    AO.showTask(id);
  };

  AO.reassign = (id) => {
    const t = AO.taskById(id);
    if (!t) return;
    const next = AO.state.agents[(AO.state.agents.findIndex((a) => a.id === t.agent) + 1) % AO.state.agents.length];
    t.agent = next.id;
    t.logs.push({ at: nowIso(), ar: `اتنقلت لـ ${next.nameAr}`, en: `Reassigned to ${next.nameEn}` });
    AO.logActivity('task', `تنقلت: ${t.titleAr} → ${next.nameAr}`, `Reassigned: ${t.titleEn} → ${next.nameEn}`);
    AO.save(); AO.render(); AO.showTask(id);
    AO.toast(AO.t('saved'), 'ok');
  };

  /* ---------- lead stage ---------- */
  AO.setLeadStage = (id, stage) => {
    const l = AO.state.leads.find((x) => x.id === id);
    if (!l) return;
    l.stage = stage;
    if (stage !== 'new') l.lastContact = new Date().toISOString().slice(0, 10);
    AO.logActivity('task', `مرحلة ${l.name}: ${AO.t('stage_' + stage)}`, `Stage ${l.name}: ${stage}`);
    AO.save(); AO.render(); AO.toast(AO.t('stage_saved'), 'ok');
  };

  /* ---------- approvals ---------- */
  AO.decide = (id, decision) => {
    const a = AO.state.approvals.find((x) => x.id === id);
    if (!a) return;
    a.status = decision === 'approve' ? 'approved' : 'rejected';
    a.decidedAt = nowIso();
    AO.logActivity('owner', `${decision === 'approve' ? 'وافقت على' : 'رفضت'}: ${a.titleAr}`, `${decision === 'approve' ? 'Approved' : 'Rejected'}: ${a.titleEn}`);
    AO.save(); AO.render();
    AO.toast(AO.t(decision === 'approve' ? 'approved' : 'rejected'), 'ok');
  };

  /* ---------- CSV ---------- */
  AO.exportCSV = () => {
    const rows = [[
      'ID', 'Name', 'Sector', 'City', 'Country', 'Phone', 'Score', 'Stage', 'Has site', 'Source', 'Social', 'Demo', 'Reason', 'Ready message'
    ]];
    AO.state.leads.forEach((l) => {
      rows.push([l.id, l.name, l.sector, l.city, AO.countryName(l.country), l.phone, l.score, AO.t('stage_' + l.stage),
        l.hasSite ? 'yes' : 'no', l.sourceUrl || l.sourceLabel, l.social, l.demoUrl || l.demo, l.reason, l.message]);
    });
    const csv = '\uFEFF' + rows.map((r) => r.map((c) => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ahmed-eldakroury-leads.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    AO.toast(AO.t('export_csv'), 'ok');
  };

  AO.downloadReport = () => {
    const txt = AO.buildReport();
    const blob = new Blob(['\uFEFF' + txt], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ai-office-report.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  AO.copyText = async (text) => {
    try { await navigator.clipboard.writeText(text); AO.toast(AO.t('copied'), 'ok'); }
    catch (e) { AO.toast(AO.t('copied') + ' — ' + pick('انسخه يدوي', 'copy manually'), 'bad'); }
  };

  /* ---------- delegated bindings ---------- */
  AO.afterBind = (root) => {
    root.querySelectorAll('[data-task-row]').forEach((el) => {
      el.onclick = (e) => { e.stopPropagation(); AO.showTask(el.dataset.taskRow); };
    });
    root.querySelectorAll('[data-agent]').forEach((el) => {
      el.onclick = () => AO.showAgent(el.dataset.agent);
    });
    root.querySelectorAll('[data-lead-row]').forEach((el) => {
      el.onclick = () => AO.showLead(el.dataset.leadRow);
    });
    const nt = root.querySelector('[data-new-task]');
    if (nt) nt.onclick = AO.newTask;

    const fs = root.querySelector('[data-f-status]');
    if (fs) fs.onchange = () => { AO.ui.filters.tasks.status = fs.value; AO.render(); };
    const fa = root.querySelector('[data-f-agent]');
    if (fa) fa.onchange = () => { AO.ui.filters.tasks.agent = fa.value; AO.render(); };
    const fq = root.querySelector('[data-f-q]');
    if (fq) fq.oninput = () => {
      AO.ui.filters.tasks.q = fq.value;
      clearTimeout(AO._qt);
      AO._qt = setTimeout(() => { AO.render(); const i = document.querySelector('[data-f-q]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 320);
    };
    const ft = root.querySelector('[data-f-type]');
    if (ft) ft.onchange = () => { AO.ui.filters.activity.type = ft.value; AO.render(); };

    const lq = root.querySelector('[data-l-q]');
    if (lq) lq.oninput = () => {
      AO.ui.filters.leads.q = lq.value;
      clearTimeout(AO._lt);
      AO._lt = setTimeout(() => { AO.render(); const i = document.querySelector('[data-l-q]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 320);
    };
    const lc = root.querySelector('[data-l-country]');
    if (lc) lc.onchange = () => { AO.ui.filters.leads.country = lc.value; AO.render(); };
    const ls = root.querySelector('[data-l-stage]');
    if (ls) ls.onchange = () => { AO.ui.filters.leads.stage = ls.value; AO.render(); };
    const csv = root.querySelector('[data-csv]');
    if (csv) csv.onclick = AO.exportCSV;

    root.querySelectorAll('[data-approve]').forEach((b) => (b.onclick = () => AO.decide(b.dataset.approve, 'approve')));
    root.querySelectorAll('[data-reject]').forEach((b) => (b.onclick = () => AO.decide(b.dataset.reject, 'reject')));
    const rd = root.querySelector('[data-report-download]');
    if (rd) rd.onclick = AO.downloadReport;
    const rc = root.querySelector('[data-report-copy]');
    if (rc) rc.onclick = () => AO.copyText(AO.buildReport());
  };

  AO.bindDrawer = (d) => {
    d.querySelectorAll('[data-task-act]').forEach((b) => (b.onclick = () => AO.taskAction(b.dataset.id, b.dataset.taskAct)));
    d.querySelectorAll('[data-task-reassign]').forEach((b) => (b.onclick = () => AO.reassign(b.dataset.taskReassign)));
    d.querySelectorAll('[data-task-prio]').forEach((s) => (s.onchange = () => {
      const t = AO.taskById(s.dataset.taskPrio);
      if (t) { t.priority = s.value; AO.save(); AO.render(); AO.showTask(t.id); }
    }));
    d.querySelectorAll('[data-lead-stage]').forEach((s) => (s.onchange = () => AO.setLeadStage(s.dataset.leadStage, s.value)));
    d.querySelectorAll('[data-copy-msg]').forEach((b) => (b.onclick = () => {
      const l = AO.state.leads.find((x) => x.id === b.dataset.copyMsg);
      if (l) AO.copyText(l.message);
    }));
  };

  window.addEventListener('hashchange', () => {
    const h = (location.hash || '').replace('#/', '');
    if (AO.ui && h && AO.views[h] && AO.ui.view !== h) { AO.ui.view = h; AO.render(); }
  });
})();
