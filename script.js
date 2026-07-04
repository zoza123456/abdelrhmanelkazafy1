(function(){
  const SERVICE_COLORS = {
    'نتفليكس': '#C1594A',
    'شاهد VIP': '#4FA0D9',
    'سبوتيفاي': '#6FA287',
    'OSN+': '#D9A54C',
    'أمازون برايم': '#7F9CD9',
    'ديزني+': '#B08AD9'
  };

  const DOW = ['أحد','إثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'];
  const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

  function todayMidnight(){
    const d = new Date();
    d.setHours(0,0,0,0);
    return d;
  }
  function addDays(date, days){
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  }
  function fmtDate(d){
    return d.getDate() + ' ' + MONTHS[d.getMonth()];
  }
  function fmtMoney(n){
    return n.toLocaleString('en-US');
  }

  const TODAY = todayMidnight();

  // seed data: renewalOffset is days from today
  let customers = [
    { id:1, name:'كريم عادل السيد', phone:'01012345678', service:'نتفليكس', plan:'شهري', value:250, offset:-3 },
    { id:2, name:'منة الله فتحي', phone:'01123456789', service:'شاهد VIP', plan:'ربع سنوي', value:270, offset:-1 },
    { id:3, name:'يوسف طارق حسن', phone:'01234567890', service:'سبوتيفاي', plan:'شهري', value:60, offset:0 },
    { id:4, name:'سارة إبراهيم', phone:'01555512345', service:'أمازون برايم', plan:'سنوي', value:900, offset:1 },
    { id:5, name:'أحمد جمال مصطفى', phone:'01098765432', service:'نتفليكس', plan:'شهري', value:250, offset:2 },
    { id:6, name:'نور الهدى وائل', phone:'01187654321', service:'ديزني+', plan:'شهري', value:180, offset:2 },
    { id:7, name:'محمود رشدي', phone:'01276543210', service:'OSN+', plan:'ربع سنوي', value:420, offset:3 },
    { id:8, name:'إيمان صلاح', phone:'01512340987', service:'شاهد VIP', plan:'شهري', value:90, offset:5 },
    { id:9, name:'عمر خالد فؤاد', phone:'01023456781', service:'سبوتيفاي', plan:'سنوي', value:600, offset:6 },
    { id:10, name:'دينا محسن', phone:'01134567892', service:'نتفليكس', plan:'شهري', value:250, offset:8 },
    { id:11, name:'حسن عبد الرحمن', phone:'01245678903', service:'أمازون برايم', plan:'شهري', value:90, offset:9 },
    { id:12, name:'رنا يحيى', phone:'01556789034', service:'ديزني+', plan:'ربع سنوي', value:480, offset:11 },
    { id:13, name:'طارق منير', phone:'01067891234', service:'OSN+', plan:'شهري', value:150, offset:13 },
    { id:14, name:'لمياء عصام', phone:'01178902345', service:'شاهد VIP', plan:'سنوي', value:1000, offset:20 },
    { id:15, name:'زياد هشام', phone:'01289013456', service:'نتفليكس', plan:'شهري', value:250, offset:-6 },
  ];

  let nextId = customers.length + 1;
  let selectedDayOffset = null; // null = no filter
  let searchTerm = '';

  function statusOf(offset){
    if (offset < 0) return 'danger';
    if (offset <= 3) return 'warn';
    return 'ok';
  }
  function statusLabel(s){
    return s === 'danger' ? 'متأخر' : (s === 'warn' ? 'يجدد قريبًا' : 'نشط');
  }

  // ---------- Header date ----------
  document.getElementById('todayLine').textContent =
    'اليوم — ' + fmtDate(TODAY) + ' — ' + DOW[TODAY.getDay()];

  // ---------- Render KPIs ----------
  function renderKpis(){
    const active = customers.filter(c => statusOf(c.offset) !== 'danger').length;
    const upcoming = customers.filter(c => c.offset >= 0 && c.offset <= 7).length;
    const overdue = customers.filter(c => c.offset < 0).length;
    const revenue = customers.reduce((s,c) => s + c.value, 0);

    document.getElementById('kpiActive').textContent = active;
    document.getElementById('kpiUpcoming').textContent = upcoming;
    document.getElementById('kpiOverdue').textContent = overdue;
    document.getElementById('kpiRevenue').innerHTML = fmtMoney(revenue) + '<span class="unit">ج.م</span>';
  }

  // ---------- Render pulse strip ----------
  function renderPulse(){
    const strip = document.getElementById('pulseStrip');
    strip.innerHTML = '';
    const counts = {};
    let maxCount = 1;
    for(let i=0;i<14;i++){
      const c = customers.filter(cu => cu.offset === i).length;
      counts[i] = c;
      if (c > maxCount) maxCount = c;
    }

    for(let i=0;i<14;i++){
      const date = addDays(TODAY, i);
      const count = counts[i];
      const dayCustomers = customers.filter(c => c.offset === i);
      const hasDanger = i === 0 && customers.some(c => c.offset < 0); // overdue folded into "today" visually only via note
      const hasWarn = dayCustomers.some(c => statusOf(c.offset) === 'warn');
      const hasOk = count > 0 && !hasWarn;

      const btn = document.createElement('button');
      btn.className = 'pulse-day' + (i===0 ? ' is-today' : '') + (selectedDayOffset===i ? ' selected' : '');
      if (hasWarn) btn.classList.add('has-warn');
      else if (hasOk) btn.classList.add('has-ok');

      const barHeight = count === 0 ? 4 : Math.max(10, Math.round((count / maxCount) * 46));

      btn.innerHTML = `
        <span class="pulse-count">${count > 0 ? count : ''}</span>
        <span class="pulse-bar" style="height:${barHeight}px;"></span>
        <span class="pulse-label"><span class="dow">${DOW[date.getDay()]}</span>${date.getDate()}</span>
      `;
      btn.addEventListener('click', () => {
        selectedDayOffset = (selectedDayOffset === i) ? null : i;
        renderPulse();
        renderTable();
      });
      strip.appendChild(btn);
    }

    const note = document.getElementById('pulseFilterNote');
    if (selectedDayOffset !== null){
      const d = addDays(TODAY, selectedDayOffset);
      note.innerHTML = `الجدول متفلتر على تجديدات يوم ${fmtDate(d)} <button id="clearDayFilter">مسح الفلتر</button>`;
      document.getElementById('clearDayFilter').addEventListener('click', () => {
        selectedDayOffset = null;
        renderPulse();
        renderTable();
      });
    } else {
      const overdueCount = customers.filter(c => c.offset < 0).length;
      note.textContent = overdueCount > 0
        ? `في ${overdueCount} اشتراك متأخر عن الدفع — راجعيهم في الجدول`
        : '';
    }
  }

  // ---------- Render table ----------
  function renderTable(){
    const body = document.getElementById('tableBody');
    let list = customers.slice();

    if (selectedDayOffset !== null){
      list = list.filter(c => c.offset === selectedDayOffset);
    }
    if (searchTerm.trim() !== ''){
      const q = searchTerm.trim();
      list = list.filter(c => c.name.includes(q) || c.service.includes(q));
    }

    list.sort((a,b) => a.offset - b.offset);

    document.getElementById('rowCount').textContent = list.length + ' سجل';

    if (list.length === 0){
      body.innerHTML = `<tr class="empty-row"><td colspan="7">مفيش اشتراكات مطابقة — جربي تمسحي الفلتر أو تضيفي اشتراك جديد</td></tr>`;
      return;
    }

    body.innerHTML = list.map(c => {
      const s = statusOf(c.offset);
      const renewDate = addDays(TODAY, c.offset);
      const color = SERVICE_COLORS[c.service] || '#999';
      return `
        <tr data-id="${c.id}">
          <td>
            <div class="cust-name">${c.name}</div>
            <div class="cust-phone">${c.phone}</div>
          </td>
          <td><span class="svc-badge"><span class="svc-dot" style="background:${color}"></span>${c.service}</span></td>
          <td>${c.plan}</td>
          <td>${fmtDate(renewDate)}${c.offset===0 ? ' (النهاردة)' : ''}</td>
          <td><span class="status-pill ${s}">${statusLabel(s)}</span></td>
          <td class="value-cell">${fmtMoney(c.value)}<span class="cur">ج.م</span></td>
          <td>
            <div class="row-actions">
              <button class="icon-btn" title="تعليم كمدفوع" data-action="pay" data-id="${c.id}">✓</button>
              <button class="icon-btn danger-hover" title="حذف" data-action="delete" data-id="${c.id}">✕</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  document.getElementById('tableBody').addEventListener('click', (e) => {
    const btn = e.target.closest('.icon-btn');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;
    const cust = customers.find(c => c.id === id);
    if (!cust) return;

    if (action === 'pay'){
      const cycleDays = cust.plan === 'سنوي' ? 365 : (cust.plan === 'ربع سنوي' ? 90 : 30);
      cust.offset = cust.offset + cycleDays;
      showToast(`تم تجديد اشتراك ${cust.name}`);
    } else if (action === 'delete'){
      customers = customers.filter(c => c.id !== id);
      showToast(`تم حذف ${cust.name} من القايمة`);
    }
    renderAll();
  });

  // ---------- Search ----------
  document.getElementById('searchInput').addEventListener('input', (e) => {
    searchTerm = e.target.value;
    renderTable();
  });

  // ---------- Chart ----------
  let revChart = null;
  function renderChart(){
    const ctx = document.getElementById('revChart');
    const monthlyBase = [8200, 9100, 8700, 10200, 11400, customers.reduce((s,c)=>s+c.value,0) + 2100];
    const labels = [];
    const now = new Date();
    for(let i=5;i>=0;i--){
      const d = new Date(now.getFullYear(), now.getMonth()-i, 1);
      labels.push(MONTHS[d.getMonth()]);
    }

    if (revChart) revChart.destroy();
    revChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          data: monthlyBase,
          backgroundColor: (ctxD) => {
            const idx = ctxD.dataIndex;
            return idx === monthlyBase.length - 1 ? '#D9A54C' : 'rgba(217,165,76,0.28)';
          },
          borderRadius: 4,
          maxBarThickness: 26
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display:false }, tooltip: {
          callbacks: { label: (item) => item.parsed.y.toLocaleString('en-US') + ' ج.م' }
        }},
        scales: {
          x: { grid: { display:false }, ticks: { color:'#9FB0A6', font:{ family:'IBM Plex Sans Arabic', size:10 } } },
          y: { display:false, beginAtZero:true }
        }
      }
    });

    const avg = Math.round(monthlyBase.reduce((a,b)=>a+b,0) / monthlyBase.length);
    const top = Math.max(...monthlyBase);
    document.getElementById('avgRev').textContent = fmtMoney(avg) + ' ج.م';
    document.getElementById('topRev').textContent = fmtMoney(top) + ' ج.م';
  }

  function renderServiceBreak(){
    const totals = {};
    customers.forEach(c => { totals[c.service] = (totals[c.service]||0) + c.value; });
    const wrap = document.getElementById('serviceBreak');
    wrap.innerHTML = Object.entries(totals)
      .sort((a,b)=>b[1]-a[1])
      .map(([svc,val]) => `
        <div class="mi-row">
          <span class="lbl"><span class="dot" style="background:${SERVICE_COLORS[svc]||'#999'}"></span>${svc}</span>
          <span class="val">${fmtMoney(val)} ج.م</span>
        </div>
      `).join('');
  }

  function renderAll(){
    renderKpis();
    renderPulse();
    renderTable();
    renderChart();
    renderServiceBreak();
  }

  // ---------- Modal ----------
  const overlay = document.getElementById('modalOverlay');
  document.getElementById('openAddBtn').addEventListener('click', () => {
    overlay.classList.add('open');
    const dInput = document.getElementById('fDate');
    const def = addDays(TODAY, 7);
    dInput.value = def.toISOString().slice(0,10);
  });
  document.getElementById('cancelAddBtn').addEventListener('click', () => overlay.classList.remove('open'));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.remove('open'); });

  document.getElementById('saveAddBtn').addEventListener('click', () => {
    const name = document.getElementById('fName').value.trim();
    const phone = document.getElementById('fPhone').value.trim();
    const service = document.getElementById('fService').value;
    const plan = document.getElementById('fPlan').value;
    const value = Number(document.getElementById('fValue').value) || 0;
    const dateVal = document.getElementById('fDate').value;

    if (!name || !dateVal){
      showToast('اكتبي اسم العميل وتاريخ التجديد الأول');
      return;
    }

    const chosen = new Date(dateVal + 'T00:00:00');
    const offset = Math.round((chosen - TODAY) / 86400000);

    customers.push({ id: nextId++, name, phone: phone || '—', service, plan, value, offset });

    overlay.classList.remove('open');
    document.getElementById('fName').value = '';
    document.getElementById('fPhone').value = '';
    document.getElementById('fValue').value = '';

    showToast(`تم إضافة اشتراك ${name}`);
    renderAll();
  });

  // ---------- Toast ----------
  let toastTimer = null;
  function showToast(msg){
    const t = document.getElementById('toast');
    document.getElementById('toastText').textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  renderAll();
})();
