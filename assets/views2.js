/* AI Office — views part 2: leads, projects, approvals, reports, capabilities */
(function () {
  const AO = window.AO;
  const V = AO.views;
  const CNAME = { EG: ['مصر', 'Egypt'], UAE: ['الإمارات', 'UAE'], SA: ['السعودية', 'Saudi'], KW: ['الكويت', 'Kuwait'], QA: ['قطر', 'Qatar'], OTHER: ['غير محدد', 'Unknown'] };
  AO.countryName = (c) => { const v = CNAME[c] || CNAME.OTHER; return AO.pick(v[0], v[1]); };
  const STAGES = ['new', 'qualified', 'contacted', 'replied', 'interested', 'meeting', 'proposal', 'negotiation', 'won', 'lost'];

  /* ---- leads ---- */
  V.leads = () => {
    const f = AO.ui.filters.leads;
    const list = AO.state.leads.filter((l) => {
      if (f.country !== 'all' && l.country !== f.country) return false;
      if (f.stage !== 'all' && l.stage !== f.stage) return false;
      if (f.q) {
        const q = f.q.toLowerCase();
        if (!((l.name || '') + ' ' + (l.city || '') + ' ' + (l.sector || '') + ' ' + (l.phone || '')).toLowerCase().includes(q)) return false;
      }
      return true;
    });
    return `
    <div class="toolbar">
      <div class="field grow"><input data-l-q placeholder="${AO.t('search_leads')}" value="${AO.esc(f.q)}" /></div>
      <div class="field"><select data-l-country>
        <option value="all">${AO.t('filter_all')} — ${AO.t('country')}</option>
        ${Object.keys(CNAME).filter((c) => c !== 'OTHER').map((c) => `<option value="${c}" ${f.country === c ? 'selected' : ''}>${AO.countryName(c)} (${AO.state.leads.filter((l) => l.country === c).length})</option>`).join('')}
      </select></div>
      <div class="field"><select data-l-stage>
        <option value="all">${AO.t('filter_all')} — ${AO.t('stage')}</option>
        ${STAGES.map((st) => `<option value="${st}" ${f.stage === st ? 'selected' : ''}>${AO.t('stage_' + st)}</option>`).join('')}
      </select></div>
      <button class="btn" data-csv>↓ ${AO.t('export_csv')}</button>
      <span class="muted" style="font-size:12px">${AO.num(list.length)} ${AO.t('of')} ${AO.num(AO.state.leads.length)}</span>
    </div>
    <div class="table-wrap tall">
      <table>
        <thead><tr>
          <th>${AO.t('title')}</th><th>${AO.t('sector')}</th><th>${AO.t('city')}</th><th>${AO.t('country')}</th>
          <th>${AO.t('score')}</th><th>${AO.t('stage')}</th><th>${AO.t('contact')}</th>
        </tr></thead>
        <tbody>
        ${list.length ? list.map((l) => `
          <tr data-lead-row="${l.id}" style="cursor:pointer">
            <td class="cell-strong" style="max-width:280px">${AO.esc(l.name)}<div class="cell-sub">${l.hasSite ? AO.t('has_site') : AO.esc(l.siteNote || AO.t('no_site'))}</div></td>
            <td class="cell-sub">${AO.esc(l.sector)}</td>
            <td class="cell-sub">${AO.esc(l.city)}</td>
            <td class="nowrap">${AO.countryName(l.country)}</td>
            <td class="mono">${AO.num(l.score)}</td>
            <td>${AO.statusBadge(l.stage, 'stage_' + l.stage)}</td>
            <td class="nowrap cell-sub">${l.phone ? `<span dir="ltr">${AO.esc(l.phone)}</span>` : `<span class="muted">${AO.esc(l.socialLabel || '—')}</span>`}</td>
          </tr>`).join('') : `<tr><td colspan="7"><div class="empty">${AO.t('no_results')}</div></td></tr>`}
        </tbody>
      </table>
    </div>
    <div class="note" style="margin-top:12px">
      ${AO.pick('الصفوف الـ١٦ دي أمثلة تجريبية بشكل الجدول وبس — مش عملاء حقيقيين، ومفيش أرقام ولا لينكات ولا رسايل حقيقية في النسخة المنشورة.',
        'These 16 rows are sample data that shows the table layout only — not real prospects, and no real numbers, links or messages in the published build.')}
    </div>`;
  };

  /* ---- projects ---- */
  V.projects = () => {
    const s = AO.state;
    return `
    <div class="note warn" style="margin-bottom:14px">${AO.t('projects_note')}</div>
    <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">
      ${s.projects.map((p) => `
        <div class="card">
          <div class="agent-top">
            <div class="avatar">${p.type === 'portfolio' ? 'PF' : 'CL'}</div>
            <div style="min-width:0">
              <div class="agent-name">${AO.esc(AO.pick(p.nameAr, p.nameEn))}</div>
              <div class="agent-role">${AO.esc(AO.t('portfolio'))} · ${AO.esc(p.deliverables)}</div>
            </div>
            <div style="margin-inline-start:auto">${AO.statusBadge(p.status)}</div>
          </div>
          <div class="agent-meta" style="margin-top:6px">
            <span>${AO.t('qa')}: ${AO.t('not_tested')}</span>
          </div>
          <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
            <a class="btn small" href="${p.url}" target="_blank" rel="noopener">${AO.t('open')} ↗</a>
          </div>
        </div>`).join('')}
    </div>
    <div class="card" style="margin-top:14px">
      <div class="card-head"><h2>${AO.pick('مشاريع العملاء', 'Client projects')}</h2></div>
      <div class="empty">${AO.pick('مفيش مشروع عميل مدفوع لحد الآن. أول مشروع حقيقي يتحول هنا من مهمة «تم» في المبيعات.',
        'No paid client project yet. The first real one moves here from a "won" task in Sales.')}</div>
    </div>`;
  };

  /* ---- approvals ---- */
  V.approvals = () => {
    const list = AO.state.approvals;
    return `
    <div class="note" style="margin-bottom:14px">${AO.t('approvals_note')}</div>
    <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(330px,1fr))">
      ${list.map((a) => `
        <div class="card" style="display:flex;flex-direction:column;gap:10px">
          <div style="display:flex;gap:10px;align-items:flex-start">
            <div style="font-size:14px;font-weight:600;line-height:1.4">${AO.esc(AO.pick(a.titleAr, a.titleEn))}</div>
            <div style="margin-inline-start:auto">${AO.statusBadge(a.status, 'ap_' + a.status)}</div>
          </div>
          <div class="cell-sub">${AO.esc(AO.pick(a.detailAr, a.detailEn))}</div>
          <div class="kv" style="grid-template-columns:96px 1fr">
            <dt>${AO.t('cost')}</dt><dd>${AO.esc(AO.pick(a.costAr, a.costEn))}</dd>
          </div>
          ${a.source ? `<div class="cell-sub" dir="ltr" style="word-break:break-all"><a href="${a.source}" target="_blank" rel="noopener">${AO.esc(a.source)}</a></div>` : ''}
          ${a.status === 'pending' ? `
          <div style="display:flex;gap:8px;margin-top:auto">
            <button class="btn ok" data-approve="${a.id}">${AO.t('approve')}</button>
            <button class="btn danger" data-reject="${a.id}">${AO.t('reject')}</button>
          </div>` : `<div class="cell-sub">${AO.fmtDate(a.createdAt)}</div>`}
        </div>`).join('')}
    </div>`;
  };

  /* ---- reports ---- */
  V.reports = () => {
    const s = AO.state;
    const r = AO.buildReport();
    return `
    <div class="toolbar">
      <button class="btn" data-report-download>↓ ${AO.t('download_report')}</button>
      <button class="btn ghost" data-report-copy>${AO.t('copy')}</button>
      <span class="muted" style="font-size:12px">${AO.t('report_note')}</span>
    </div>
    <div class="card">
      <pre id="report-text" style="white-space:pre-wrap;margin:0;font-family:inherit;font-size:13.5px;line-height:1.9">${AO.esc(r)}</pre>
    </div>
    <div class="two-col" style="margin-top:14px">
      <div class="card">
        <div class="card-head"><h2>${AO.pick('مسار العملاء', 'Lead funnel')}</h2></div>
        <div class="bars">
          ${STAGES.map((st) => {
            const n = s.leads.filter((l) => l.stage === st).length;
            const max = Math.max(...STAGES.map((x) => s.leads.filter((l) => l.stage === x).length), 1);
            return `<div class="bar-row"><span class="muted">${AO.t('stage_' + st)}</span>
              <span class="bar-track"><span class="bar-fill" style="width:${(n / max) * 100}%"></span></span>
              <span class="bar-val">${AO.num(n)}</span></div>`;
          }).join('')}
        </div>
      </div>
      <div class="card">
        <div class="card-head"><h2>${AO.pick('أداء الوكلاء', 'Agent performance')}</h2></div>
        <table>
          <thead><tr><th>${AO.t('agent')}</th><th>${AO.t('completed')}</th><th>${AO.t('state')}</th></tr></thead>
          <tbody>${s.agents.map((a) => `<tr>
            <td>${AO.esc(AO.pick(a.nameAr, a.nameEn))}</td>
            <td class="mono">${AO.num(a.completed)}</td>
            <td>${AO.statusBadge(a.state)}</td></tr>`).join('')}</tbody>
        </table>
      </div>
    </div>`;
  };

  AO.buildReport = () => {
    const s = AO.state;
    const byStatus = {};
    s.tasks.forEach((t) => { byStatus[t.status] = (byStatus[t.status] || 0) + 1; });
    const byCountry = {};
    s.leads.forEach((l) => { byCountry[l.country] = (byCountry[l.country] || 0) + 1; });
    const replied = s.leads.filter((l) => l.stage !== 'new' && l.stage !== 'contacted').length;
    const contacted = s.leads.filter((l) => l.stage === 'contacted').length;
    const lines = [];
    if (AO.ui.lang === 'en') {
      lines.push(`AI OFFICE — DAILY REPORT`);
      lines.push(`Generated ${AO.fmtDate(new Date().toISOString())} (Cairo) from the recorded work log.`);
      lines.push('');
      lines.push(`TASKS (${s.tasks.length} recorded)`);
      Object.keys(byStatus).forEach((k) => lines.push(`  ${AO.t('st_' + k)}: ${byStatus[k]}`));
      lines.push('');
      lines.push(`PROSPECTS (${s.leads.length} total)`);
      Object.keys(byCountry).forEach((k) => lines.push(`  ${AO.countryName(k)}: ${byCountry[k]}`));
      lines.push(`  Contacted: ${contacted}`);
      lines.push(`  Replied or beyond: ${replied}`);
      lines.push('');
      lines.push(`WAITING FOR YOUR DECISION (${s.approvals.filter((a) => a.status === 'pending').length})`);
      s.approvals.filter((a) => a.status === 'pending').forEach((a) => lines.push(`  - ${a.titleEn} — ${a.costEn}`));
      lines.push('');
      lines.push(`WHAT DID NOT HAPPEN`);
      lines.push(`  No AI agent ran inside the dashboard. No message was sent to a client automatically.`);
      lines.push(`  No site has been QA-tested from this dashboard.`);
    } else {
      lines.push(`مكتب الذكاء الاصطناعي — تقرير اليوم`);
      lines.push(`اتولد ${AO.fmtDate(new Date().toISOString())} بتوقيت القاهرة من سجل الشغل المسجل.`);
      lines.push('');
      lines.push(`المهام (${s.tasks.length} مسجلة)`);
      Object.keys(byStatus).forEach((k) => lines.push(`  ${AO.t('st_' + k)}: ${byStatus[k]}`));
      lines.push('');
      lines.push(`العملاء المحتملون (${s.leads.length})`);
      Object.keys(byCountry).forEach((k) => lines.push(`  ${AO.countryName(k)}: ${byCountry[k]}`));
      lines.push(`  اتواصلنا مع: ${contacted}`);
      lines.push(`  ردوا أو أكتر: ${replied}`);
      lines.push('');
      lines.push(`مستني قرارك (${s.approvals.filter((a) => a.status === 'pending').length})`);
      s.approvals.filter((a) => a.status === 'pending').forEach((a) => lines.push(`  - ${a.titleAr} — ${a.costAr}`));
      lines.push('');
      lines.push(`اللي محصلش`);
      lines.push(`  مفيش وكيل ذكاء اصطناعي اشتغل جوه الداشبورد. مفيش رسالة اتبعتت لعميل أوتوماتيك.`);
      lines.push(`  مفيش موقع اتراجع جودته من الداشبورد دي.`);
    }
    return lines.join('\n');
  };

  /* ---- capabilities ---- */
  V.capabilities = () => {
    const caps = window.SEED.capabilities;
    const stateLabel = { works: 'cap_works', needs_key: 'cap_needs_key', needs_meta: 'cap_needs_meta', needs_setup: 'cap_needs_setup', needs_account: 'cap_needs_account', not_built: 'cap_not_built' };
    const stateClass = { works: 'green', needs_key: 'amber', needs_meta: 'amber', needs_setup: 'amber', needs_account: 'amber', not_built: 'grey' };
    const cmds = [
      ['اعرض حالة المكتب', 'Show the office status'],
      ['مين شغال دلوقتي؟', 'Who is working now?'],
      ['هات ٢٠ عميل محتمل من السعودية', 'Get 20 prospects from Saudi Arabia'],
      ['إيه المهام المتأخرة؟', 'Which tasks are late?'],
      ['اعرض تقرير النهارده', 'Show today\'s report'],
      ['ابعتلي تقرير نهاية اليوم', 'Send me the end-of-day report']
    ];
    return `
    <div class="card">
      <div class="card-head"><h2>${AO.t('cap_title')}</h2><span class="hint">${AO.pick('من غير تجميل', 'No gloss')}</span></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>${AO.t('title')}</th><th>${AO.t('state')}</th><th>${AO.t('description')}</th></tr></thead>
          <tbody>
            ${caps.map((c) => `<tr>
              <td class="cell-strong nowrap">${AO.esc(AO.pick(c.nameAr, c.nameEn))}</td>
              <td>${AO.statusBadge(c.state, stateLabel[c.state])}</td>
              <td class="cell-sub">${AO.esc(AO.pick(c.noteAr, c.noteEn))}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="two-col" style="margin-top:14px">
      <div class="card">
        <div class="card-head"><h2>${AO.t('whatsapp_section')}</h2></div>
        <div class="cell-sub" style="margin-bottom:10px">${AO.t('whatsapp_note')}</div>
        <div class="chip-list">
          ${cmds.map((c) => `<span class="badge" style="padding:6px 10px">${AO.esc(AO.pick(c[0], c[1]))}</span>`).join('')}
        </div>
        <div class="sep" style="margin:14px 0"></div>
        <div class="kv">
          <dt>${AO.t('cost')}</dt>
          <dd>${AO.pick('ميتا بتحاسب على كل رسالة توصيل حسب نوعها والسوق', 'Meta charges per delivered message by category and market')}</dd>
          <dt>${AO.t('requirements')}</dt>
          <dd>${AO.pick('توثيق بيزنس من ميتا + رقم مخصص', 'Meta business verification + a dedicated number')}</dd>
          <dt>${AO.t('source')}</dt>
          <dd dir="ltr" style="word-break:break-all"><a href="https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing" target="_blank" rel="noopener">developers.facebook.com — WhatsApp pricing</a></dd>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><h2>${AO.pick('تشغيل الوكلاء فعليًا', 'Making the agents actually run')}</h2></div>
        <div class="cell-sub">${AO.pick(
          'المسار المجاني: مفتاح من Google AI Studio (طبقة مجانية بحدود استخدام) + Cloudflare Worker مجاني يخفي المفتاح. من غير الـ Worker المفتاح هيبقى ظاهر لأي حد يفتح الصفحة، وده خطر أمني حقيقي.',
          'The free path: a Google AI Studio key (free tier with usage limits) plus a free Cloudflare Worker to hide the key. Without the Worker the key sits in the page for anyone to read, which is a real security problem.')}</div>
        <div class="kv" style="margin-top:12px">
          <dt>${AO.t('cost')}</dt>
          <dd>${AO.pick('٠ على الطبقة المجانية — المدفوع لو الاستخدام زاد', 'EGP 0 on the free tier — paid above its limits')}</dd>
          <dt>${AO.t('source')}</dt>
          <dd dir="ltr" style="word-break:break-all"><a href="https://aistudio.google.com/docs/pricing" target="_blank" rel="noopener">aistudio.google.com — Gemini API pricing</a></dd>
        </div>
        <div class="sep" style="margin:14px 0"></div>
        <div class="kv">
          <dt>${AO.t('data_source')}</dt>
          <dd dir="ltr" style="word-break:break-all"><a href="${window.SEED.meta.leadSource}" target="_blank" rel="noopener">${AO.esc(window.SEED.meta.leadSource)}</a></dd>
          <dt>${AO.t('messages_file')}</dt>
          <dd dir="ltr" style="word-break:break-all"><a href="${window.SEED.meta.messagesSource}" target="_blank" rel="noopener">${AO.esc(window.SEED.meta.messagesSource)}</a></dd>
        </div>
      </div>
    </div>`;
  };
})();
