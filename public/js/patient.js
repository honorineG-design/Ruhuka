document.addEventListener('DOMContentLoaded', async () => {
  let user = getUser();
  if (!user.id || user.role !== 'patient') { window.location.href = '/index.html'; return; }

  const $ = (id) => document.getElementById(id);
  const sections = document.querySelectorAll('.dash-section');
  const navLinks = document.querySelectorAll('.sidebar a[data-section]');

  const langToggle = document.getElementById('langToggle');
  if (langToggle) langToggle.addEventListener('click', () => { setLang(getLang() === 'en' ? 'fr' : 'en'); applyLang(); location.reload(); });

  function applyLang() {
    const lang = getLang();
    if (langToggle) langToggle.textContent = lang === 'en' ? 'EN / FR' : 'FR / EN';
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (val && val !== key) el.textContent = val;
    });
    document.querySelectorAll('[data-placeholder]').forEach(el => {
      const key = el.getAttribute('data-placeholder');
      const val = t(key);
      if (val && val !== key) el.placeholder = val;
    });
    document.title = lang === 'fr' ? 'Tableau de bord Patient -- Ruhuka' : 'Patient Dashboard -- Ruhuka';
  }

  function showSection(id) {
    sections.forEach(s => s.classList.toggle('active', s.id === id));
    navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('data-section') === id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  navLinks.forEach(l => l.addEventListener('click', (e) => { e.preventDefault(); showSection(l.getAttribute('data-section')); }));
  $('logoutBtn').addEventListener('click', (e) => { e.preventDefault(); logout(); });

  function renderSidebar() {
    renderAvatar($('sideAvatar'), user);
    $('sideName').textContent = user.name || 'Patient';
    $('sideRole').textContent = t('auth_patient');
  }

  async function refreshUser() {
    try {
      const fresh = await api('/me');
      setUser(Object.assign({}, user, fresh));
      user = getUser();
      renderSidebar();
    } catch (err) {
      if (err.status === 401) { clearAuth(); window.location.href = '/index.html'; return; }
    }
  }

  await refreshUser();
  renderSidebar();

  async function renderOverview() {
    const [moods, journal] = await Promise.all([api('/mood'), api('/journal')]).catch(() => [[], []]);
    const m = moods[0];
    $('ovMood').innerHTML = m
      ? '<p class="muted"><span class="mood-dot" style="background:' + moodColor(m.mood) + '"></span>' + esc(moodLabel(m.mood)) + ' &middot; ' + esc(fmtDate(m.created_at)) + '</p>'
      : '<p class="muted">' + t('ov_no_checkins') + '</p>';
    $('ovJournal').innerHTML = journal.length ? '<p class="muted">' + journal.length + ' entr' + (journal.length === 1 ? 'y' : 'ies') + '</p>' : '<p class="muted">' + t('ov_no_entries') + '</p>';
    $('ovTherapist').innerHTML = user.assigned_professional_id
      ? '<p class="muted">' + esc(user.assigned_professional_name || 'Assigned') + ' &middot; <a class="ov-link" data-goto="therapist">' + t('assessment_my_therapist') + '</a></p>'
      : '<p class="muted">' + t('ov_not_assigned') + ' &middot; <a class="ov-link" data-goto="assessment">' + t('ov_take_assessment') + '</a></p>';
    $('ovNotif').innerHTML = '<p class="muted"><a class="ov-link" data-goto="notifications">' + t('ov_open_notifs') + '</a></p>';
    document.querySelectorAll('#ovTherapist [data-goto], #ovNotif [data-goto]').forEach(a => {
      a.addEventListener('click', (e) => { e.preventDefault(); showSection(a.getAttribute('data-goto')); });
    });
    $('greeting').textContent = greetingFor(user.name);
  }

  const QUESTIONS = [
    { q: 'How have you been feeling over the past two weeks?', name: 'q1', options: [
      { v: 'Good', t: 'So far so good -- I\'ve been feeling well' },
      { v: 'mild', t: 'Mild -- some days are harder' },
      { v: 'moderate', t: 'Moderate -- I\'ve been struggling regularly' },
      { v: 'severe', t: 'Severe -- I\'ve been feeling very down' } ] },
    { q: 'How is your sleep quality?', name: 'q2', options: [
      { v: 'good', t: 'Good -- I sleep well' },
      { v: 'fair', t: 'Fair -- sometimes I struggle' },
      { v: 'poor', t: 'Poor -- I often wake up tired' },
      { v: 'very_poor', t: 'Very poor -- sleep is very disrupted' } ] },
    { q: 'Have you been able to enjoy activities you used to like?', name: 'q3', options: [
      { v: 'yes', t: 'Yes -- I still find joy' },
      { v: 'sometimes', t: 'Sometimes -- it\'s harder now' },
      { v: 'rarely', t: 'Rarely -- most things feel flat' },
      { v: 'never', t: 'Never -- nothing feels enjoyable' } ] },
    { q: 'Do you feel you need professional support right now?', name: 'q4', options: [
      { v: 'no', t: 'No -- I\'m doing okay on my own' },
      { v: 'maybe', t: 'Maybe -- it might help to talk' },
      { v: 'yes', t: 'Yes -- I\'d like to speak with someone' },
      { v: 'urgent', t: 'Urgently -- I need help right away' } ] }
  ];

  const answers = {};
  let qi = 0;

  function renderQuestion(i) {
    const q = QUESTIONS[i];
    const opts = q.options.map(o =>
      '<label class="option-card"><input type="radio" name="' + q.name + '" value="' + o.v + '"' + (answers[q.name] === o.v ? ' checked' : '') + ' /><span class="box">' + esc(o.t) + '</span></label>'
    ).join('');
    $('questions').innerHTML = '<h3 style="font-size:17px;">' + (i + 1) + '. ' + esc(q.q) + '</h3><div class="options">' + opts + '</div>';
    $('progressFill').style.width = (((i + 1) / QUESTIONS.length) * 100) + '%';
    $('prevBtn').style.display = i > 0 ? 'inline-flex' : 'none';
    $('nextBtn').textContent = i < QUESTIONS.length - 1 ? 'Continue' : 'Submit assessment';
    document.querySelectorAll('.option-card input').forEach(inp => {
      inp.addEventListener('change', () => { answers[q.name] = inp.value; });
    });
    if (answers[q.name]) { const el = document.querySelector('.option-card input[value="' + answers[q.name] + '"]'); if (el) el.checked = true; }
  }

  $('prevBtn').addEventListener('click', () => { if (qi > 0) { qi--; renderQuestion(qi); } });
  $('nextBtn').addEventListener('click', async () => {
    const q = QUESTIONS[qi];
    if (!answers[q.name]) { toast(t('error_select_answer'), 'error'); return; }
    if (qi < QUESTIONS.length - 1) { qi++; renderQuestion(qi); return; }
    try {
      $('nextBtn').disabled = true;
      $('nextBtn').textContent = 'Submitting...';
      const res = await api('/assessment', { method: 'POST', body: JSON.stringify({ answers }) });
      $('assessmentForm').style.display = 'none';
      $('assessmentDone').style.display = 'block';
      const msgs = {
        high: t('assessment_msg_high') + ' <b>112</b>.',
        moderate: t('assessment_msg_moderate'),
        low: t('assessment_msg_low')
      };
      $('doneTitle').textContent = t('assessment_received');
      $('doneText').innerHTML = msgs[res.riskLevel] || msgs.moderate;
      $('doneTherapist').style.display = 'none';
      toast(t('assessment_received') + '!', 'success');
      await refreshUser();
      renderOverview();
      renderTherapist();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      $('nextBtn').disabled = false;
      $('nextBtn').textContent = 'Submit assessment';
    }
  });

  $('goTherapistBtn').addEventListener('click', () => showSection('therapist'));
  $('goOverviewBtn').addEventListener('click', (e) => { e.preventDefault(); showSection('overview'); });

  $('moodGrid').innerHTML = MOODS.map(m =>
    '<div class="mood-option" data-mood="' + m.key + '"><span class="mood-dot big" style="background:' + m.color + '"></span><span>' + m.label + '</span></div>'
  ).join('');
  let selectedMood = null;
  document.querySelectorAll('.mood-option').forEach(el => {
    el.addEventListener('click', () => {
      document.querySelectorAll('.mood-option').forEach(x => x.classList.remove('selected'));
      el.classList.add('selected');
      selectedMood = el.getAttribute('data-mood');
    });
  });
  $('saveMoodBtn').addEventListener('click', async () => {
    if (!selectedMood) { toast(t('error_select_mood'), 'error'); return; }
    try {
      await api('/mood', { method: 'POST', body: JSON.stringify({ mood: selectedMood, note: $('moodNote').value }) });
      $('moodNote').value = '';
      document.querySelectorAll('.mood-option').forEach(x => x.classList.remove('selected'));
      selectedMood = null;
      await renderMoodList();
      renderOverview();
      toast(t('mood_saved'), 'success');
    } catch (err) { toast(err.message, 'error'); }
  });

  async function renderMoodList() {
    try {
      const moods = await api('/mood');
      if (!moods.length) { $('moodList').innerHTML = '<p class="empty">' + t('mood_no_checkins') + '</p>'; return; }
      $('moodList').innerHTML = moods.map(m => {
        const label = moodLabel(m.mood);
        return '<div class="list-item"><div class="row"><span><span class="mood-dot" style="background:' + moodColor(m.mood) + '"></span>' + esc(label) + '</span><span class="when">' + esc(fmtDate(m.created_at)) + '</span></div>' + (m.note ? '<p class="muted" style="font-size:13px;margin-top:4px;">' + esc(m.note) + '</p>' : '') + '</div>';
      }).join('');
    } catch { $('moodList').innerHTML = '<p class="empty">Failed to load check-ins.</p>'; }
  }

  $('saveJournalBtn').addEventListener('click', async () => {
    const title = $('jTitle').value.trim();
    const content = $('jContent').value.trim();
    if (!title || !content) { toast(t('error_title_content'), 'error'); return; }
    try {
      await api('/journal', { method: 'POST', body: JSON.stringify({ title, content }) });
      $('jTitle').value = '';
      $('jContent').value = '';
      await renderJournalList();
      renderOverview();
      toast(t('journal_saved'), 'success');
    } catch (err) { toast(err.message, 'error'); }
  });

  async function renderJournalList() {
    try {
      const entries = await api('/journal');
      if (!entries.length) { $('journalList').innerHTML = '<p class="empty">' + t('journal_no_entries') + '</p>'; return; }
      $('journalList').innerHTML = entries.map(j =>
        '<div class="list-item"><div class="row"><strong style="font-size:14px;">' + esc(j.title) + '</strong><span class="when">' + esc(fmtDate(j.created_at)) + '</span></div><p class="muted" style="font-size:14px;margin-top:6px;">' + esc(j.content) + '</p></div>'
      ).join('');
    } catch { $('journalList').innerHTML = '<p class="empty">Failed to load entries.</p>'; }
  }

  async function renderTherapist() {
    let data = { assigned: false };
    try { data = await api('/therapist'); } catch { data = { assigned: false }; }
    if (!data.assigned || !data.professional) {
      $('therapistView').innerHTML = '<div class="card"><h3>' + t('therapist_none') + '</h3><p class="muted" style="margin-bottom:16px;">' + t('therapist_none_sub') + '</p><button class="btn btn-primary" id="goAssessment">' + t('therapist_start') + '</button></div>';
      $('goAssessment').addEventListener('click', () => showSection('assessment'));
      return;
    }
    const p = data.professional;
    $('therapistView').innerHTML =
      '<div class="card"><div class="therapist">' +
      '<div class="avatar lg" data-tp></div>' +
      '<div class="details"><h3>' + esc(p.name) + '</h3>' +
      '<p class="title">' + t('therapist_your') + '</p>' +
      '<p class="bio">' + esc(p.name) + ' has access to your assessment and can schedule a consultation with you. Send a message below and they will get back to you.</p>' +
      (p.phone ? '<div class="contact-line"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg><span>Call or text ' + esc(p.phone) + '</span></div>' : '') +
      '<div class="contact-line"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/></svg><span>' + esc(p.email) + '</span></div>' +
      '</div></div>' +
      '<div class="msg-layout" style="margin-top:16px;">' +
      '<div class="msg-main" style="border:1px solid var(--border);border-radius:var(--radius);">' +
      '<div class="msg-header"><strong>' + t('therapist_send_msg') + '</strong></div>' +
      '<div class="msg-thread" id="patientMsgThread"></div>' +
      '<div class="msg-compose" style="display:flex;">' +
      '<textarea id="tpMessage" placeholder="' + t('therapist_msg_ph') + '" rows="2"></textarea>' +
      '<button class="btn btn-primary" id="tpSend">' + t('therapist_send_btn') + '</button>' +
      '</div></div></div>';
    renderAvatar(document.querySelector('#therapistView .avatar[data-tp]'), p);

    async function loadPatientThread() {
      try {
        const msgs = await api('/messages/self');
        const thread = document.getElementById('patientMsgThread');
        if (!msgs.length) { thread.innerHTML = '<div class="msg-empty">Start the conversation below.</div>'; return; }
        thread.innerHTML = msgs.map(m =>
          '<div class="msg-bubble ' + (m.sender_role === 'patient' ? 'sent' : 'received') + '">' +
          '<p>' + esc(m.content) + '</p>' +
          '<span class="msg-time">' + esc(fmtDate(m.created_at)) + '</span>' +
          '</div>'
        ).join('');
        thread.scrollTop = thread.scrollHeight;
      } catch {}
    }

    $('tpSend').addEventListener('click', async () => {
      const message = $('tpMessage').value.trim();
      if (!message) { toast(t('error_write_message'), 'error'); return; }
      try {
        await api('/session-request', { method: 'POST', body: JSON.stringify({ message }) });
        $('tpMessage').value = '';
        toast((getLang() === 'fr' ? 'Message envoye a ' : 'Message sent to ') + p.name + '!', 'success');
        loadPatientThread();
      } catch (err) { toast(err.message, 'error'); }
    });

    $('tpMessage').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('tpSend').click(); }
    });

    loadPatientThread();
  }

  async function renderNotifications() {
    try {
      const notifs = await api('/my-notifications');
      if (!notifs.length) { $('notifList').innerHTML = '<div class="card"><p class="empty" style="margin:0;">' + t('notif_caught_up') + '</p></div>'; return; }
      $('notifList').innerHTML = notifs.map(n =>
        '<div class="notif ' + (n.read ? 'read' : '') + '" data-id="' + n.id + '" style="cursor:pointer;">' +
        '<span class="dot"></span>' +
        '<div><div class="who">' + esc(n.title) + ' <span class="when">' + esc(fmtDate(n.created_at)) + '</span></div>' +
        '<p class="what">' + esc(n.message) + '</p></div>' +
        '</div>'
      ).join('');
      document.querySelectorAll('#notifList .notif:not(.read)').forEach(el => {
        el.addEventListener('click', async () => {
          try { await api('/my-notifications/' + el.getAttribute('data-id') + '/read', { method: 'POST' }); el.classList.add('read'); }
          catch (err) { toast(err.message, 'error'); }
        });
      });
    } catch (err) {
      $('notifList').innerHTML = '<div class="card"><p class="empty">Failed to load notifications.</p></div>';
    }
  }

  let avatarData = null;
  function renderProfile() {
    $('profName').value = user.name || '';
    $('profPhone').value = user.phone || '';
    $('profLang').value = user.language || 'en';
    renderAvatar($('profAvatar'), user);
  }
  $('avatarInput').addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) { toast(t('error_pw_image'), 'error'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      avatarData = reader.result;
      $('profAvatar').innerHTML = '<img src="' + esc(avatarData) + '" alt="" />';
      toast(t('error_pw_save'), 'info');
    };
    reader.readAsDataURL(f);
  });
  $('saveProfileBtn').addEventListener('click', async () => {
    const name = $('profName').value.trim();
    if (!name) { toast(t('error_name'), 'error'); return; }
    const body = { name, phone: $('profPhone').value.trim() || null, language: $('profLang').value };
    if (avatarData !== null) body.avatar = avatarData;
    try {
      const updated = await api('/me', { method: 'PATCH', body: JSON.stringify(body) });
      setUser(Object.assign({}, user, updated));
      user = getUser();
      renderSidebar();
      renderProfile();
      renderOverview();
      toast(t('profile_saved'), 'success');
    } catch (err) { toast(err.message, 'error'); }
  });

  const SCREEN = [
    { q: 'Little interest or pleasure in doing things?', d: 'depression' },
    { q: 'Feeling nervous, anxious or on edge?', d: 'anxiety' },
    { q: 'Feeling unable to relax or wind down?', d: 'stress' },
    { q: 'Trouble falling or staying asleep?', d: 'sleep' },
    { q: 'Feeling down, depressed or hopeless?', d: 'depression' },
    { q: 'Finding it hard to stop worrying?', d: 'anxiety' },
    { q: 'Feeling irritable or easily frustrated?', d: 'stress' },
    { q: 'Feeling tired and having little energy?', d: 'depression' },
    { q: 'Finding it hard to concentrate because of your thoughts?', d: 'anxiety' },
    { q: 'Feeling restless or unable to sit still?', d: 'stress' },
    { q: 'Waking up feeling unrefreshed?', d: 'sleep' }
  ];
  const SCREEN_OPTS = [
    { v: 0, t: 'Not at all' },
    { v: 1, t: 'Several days' },
    { v: 2, t: 'More than half the days' },
    { v: 3, t: 'Nearly every day' }
  ];
  const DOMAIN_MAX = { depression: 9, anxiety: 9, stress: 9, sleep: 6 };
  const DOMAIN_LABEL = { depression: 'Depression', anxiety: 'Anxiety', stress: 'Stress', sleep: 'Sleep difficulties' };

  const sAnswers = {};
  let sIdx = 0;

  function renderQuiz(i) {
    const q = SCREEN[i];
    $('quizProgress').innerHTML = SCREEN.map((_, n) => '<div class="quiz-dot' + (n < i ? ' done' : n === i ? ' current' : '') + '"></div>').join('');
    $('quizQuestion').innerHTML = '<h3 style="font-size:17px;">Over the past two weeks, how often have you been ' + esc(q.q.toLowerCase()) + '</h3>';
    $('quizOptions').innerHTML = SCREEN_OPTS.map(o =>
      '<label class="option-card"><input type="radio" name="sq" value="' + o.v + '"' + (sAnswers[i] === o.v ? ' checked' : '') + ' /><span class="box">' + esc(o.t) + '</span></label>'
    ).join('');
    $('quizPrev').style.display = i > 0 ? 'inline-flex' : 'none';
    $('quizNext').textContent = i < SCREEN.length - 1 ? 'Continue' : 'See my results';
    document.querySelectorAll('#quizOptions input').forEach(inp => {
      inp.addEventListener('change', () => { sAnswers[i] = parseInt(inp.value, 10); });
    });
    if (sAnswers[i] !== undefined) { const el = document.querySelector('#quizOptions input[value="' + sAnswers[i] + '"]'); if (el) el.checked = true; }
  }

  $('quizPrev').addEventListener('click', () => { if (sIdx > 0) { sIdx--; renderQuiz(sIdx); } });
  $('quizNext').addEventListener('click', () => {
    if (sAnswers[sIdx] === undefined) { toast(t('error_select_answer'), 'error'); return; }
    if (sIdx < SCREEN.length - 1) { sIdx++; renderQuiz(sIdx); return; }
    showQuizResult();
  });
  $('quizRetake').addEventListener('click', () => {
    for (const k in sAnswers) delete sAnswers[k];
    sIdx = 0;
    $('quizResult').style.display = 'none';
    $('quizForm').style.display = 'block';
    renderQuiz(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  function showQuizResult() {
    const scores = { depression: 0, anxiety: 0, stress: 0, sleep: 0 };
    SCREEN.forEach((q, i) => { scores[q.d] += sAnswers[i] || 0; });
    const ratios = {};
    let top = 'depression', topRatio = -1;
    for (const d in scores) {
      ratios[d] = scores[d] / DOMAIN_MAX[d];
      if (ratios[d] > topRatio) { topRatio = ratios[d]; top = d; }
    }
    let level, bannerCls;
    if (topRatio < 0.34) { level = 'mild'; bannerCls = 'result-low'; }
    else if (topRatio < 0.67) { level = 'moderate'; bannerCls = 'result-moderate'; }
    else { level = 'high'; bannerCls = 'result-high'; }

    const head = level === 'mild'
      ? 'You seem to be managing fairly well right now.'
      : 'Signs of possible ' + DOMAIN_LABEL[top].toLowerCase() + ' were noticed.';
    const msg = level === 'mild'
      ? 'Keep up your self-care routines and reach out if things change.'
      : level === 'moderate'
        ? 'This may be worth watching. Consider talking to a professional.'
        : 'Your answers suggest you may benefit from professional support soon. If you are in crisis, call <b>112</b>.';

    const bars = Object.keys(DOMAIN_LABEL).map(d =>
      '<div class="domain-bar-row"><span>' + esc(DOMAIN_LABEL[d]) + '</span>' +
      '<div class="domain-bar-track"><div class="domain-bar-fill' + (d === top && level !== 'mild' ? ' hot' : '') + '" style="width:' + Math.round(ratios[d] * 100) + '%"></div></div>' +
      '<span>' + scores[d] + '/' + DOMAIN_MAX[d] + '</span></div>'
    ).join('');

    $('quizResultContent').innerHTML =
      '<div class="result-banner ' + bannerCls + '"><span>' + esc(head) + '</span></div>' +
      '<p class="section-sub" style="max-width:520px;margin:0 auto 8px;">' + msg + '</p>' +
      '<div class="domain-bars">' + bars + '</div>' +
      '<p class="disclaimer">This quiz is a self-screening tool and is <b>not</b> a medical diagnosis. Always consult a licensed professional.</p>';

    $('quizForm').style.display = 'none';
    $('quizResult').style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function renderHotlines() {
    try {
      const res = await api('/crisis-resources');
      const el = document.getElementById('hotlines');
      if (!el) return;
      el.innerHTML = res.hotlines.map(h =>
        '<div class="hotline-item"><div class="name"><b>' + esc(h.name) + '</b><span> &middot; ' + esc(h.hours) + '</span></div><div class="phone">' + esc(h.phone) + '</div></div>'
      ).join('') + '<div class="hotline-item"><div class="name"><b>Emergency</b><span> &middot; 24/7</span></div><div class="phone">' + esc(res.emergency) + '</div></div>';
    } catch { const el = document.getElementById('hotlines'); if (el) el.innerHTML = '<p class="empty">Could not load hotlines.</p>'; }
  }

  const PHASES = [
    { name: 'Inhale', dur: 4000, scale: 1.4 },
    { name: 'Hold', dur: 4000, scale: 1.4 },
    { name: 'Exhale', dur: 6000, scale: 1 }
  ];
  let breathTimer = null;
  let breathOn = false;
  let breathCount = 0;
  function breathStop() {
    breathOn = false;
    clearTimeout(breathTimer);
    $('breathBtn').textContent = t('res_breath_start');
    const c = $('breathCircle');
    c.textContent = 'Breathe';
    c.style.transform = 'scale(1)';
    $('breathPhase').textContent = t('res_breath_ready');
  }
  function breathStep(i) {
    if (!breathOn) return;
    const p = PHASES[i % 3];
    const c = $('breathCircle');
    if (i % 3 === 0) breathCount++;
    c.style.setProperty('--breath-dur', (p.dur / 1000) + 's');
    c.textContent = p.name;
    c.style.transform = 'scale(' + p.scale + ')';
    $('breathPhase').textContent = p.name + '...';
    $('breathRounds').textContent = breathCount + (breathCount === 1 ? ' round' : ' rounds');
    breathTimer = setTimeout(() => breathStep(i + 1), p.dur);
  }
  $('breathBtn').addEventListener('click', () => {
    if (breathOn) { breathStop(); return; }
    breathOn = true;
    breathCount = 0;
    $('breathBtn').textContent = 'Stop';
    breathStep(0);
  });

  $('resTherapistBtn').addEventListener('click', () => showSection('therapist'));

  applyLang();
  renderOverview();
  renderMoodList();
  renderJournalList();
  renderTherapist();
  renderNotifications();
  renderProfile();
  renderQuestion(0);
  renderQuiz(0);
  renderHotlines();
});
