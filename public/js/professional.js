document.addEventListener('DOMContentLoaded', async () => {
  let user = getUser();
  if (!user.id || user.role !== 'professional') { window.location.href = '/index.html'; return; }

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
    document.title = lang === 'fr' ? 'Tableau de bord Professionnel -- Ruhuka' : 'Professional Dashboard -- Ruhuka';
  }

  function showSection(id) {
    sections.forEach(s => s.classList.toggle('active', s.id === id));
    navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('data-section') === id));
    window.scrollTo({ top: 0 });
  }
  navLinks.forEach(l => l.addEventListener('click', (e) => { e.preventDefault(); showSection(l.getAttribute('data-section')); }));
  $('logoutBtn').addEventListener('click', (e) => { e.preventDefault(); logout(); });

  function renderSidebar() {
    renderAvatar($('sideAvatar'), user);
    $('sideName').textContent = user.name || 'Professional';
    $('sideRole').textContent = t('auth_professional');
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

  async function renderWaitingList() {
    try {
      const waiting = await api('/waiting-list');
      if (!waiting.length) {
        $('waitingList').innerHTML = '<div class="card"><h3>' + t('waiting_empty') + '</h3><p class="muted" style="margin:0;">' + t('waiting_empty_sub') + '</p></div>';
        return;
      }
      $('waitingList').innerHTML = waiting.map(p => {
        const risk = p.risk_level ? '<span class="risk ' + p.risk_level + '">' + esc(p.risk_level) + '</span>' : '<span class="risk low">low</span>';
        return '<div class="waiting-item" data-id="' + p.id + '">' +
          '<div class="avatar" data-avatar="' + (p.name || '') + '" data-img="' + (p.avatar || '') + '"></div>' +
          '<div class="info"><b>' + esc(p.name) + '</b>' +
          '<p>' + (p.phone ? esc(p.phone) : 'No phone on file') + ' &middot; Assessed ' + esc(p.assessment_date ? fmtDate(p.assessment_date) : 'recently') + '</p></div>' +
          '<div class="actions">' + risk + '<button class="btn btn-primary btn-sm accept-btn">' + t('waiting_accept') + '</button></div>' +
          '</div>';
      }).join('');
      document.querySelectorAll('#waitingList .avatar[data-avatar]').forEach(el => renderAvatar(el, { name: el.getAttribute('data-avatar'), avatar: el.getAttribute('data-img') }));
      document.querySelectorAll('#waitingList .accept-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const id = btn.closest('.waiting-item').getAttribute('data-id');
          btn.disabled = true;
          btn.textContent = t('waiting_accepting');
          try {
            await api('/patients/' + id + '/accept', { method: 'POST' });
            toast(t('waiting_accepted'), 'success');
            renderWaitingList();
            renderPatients();
          } catch (err) {
            toast(err.message, 'error');
            btn.disabled = false;
            btn.textContent = t('waiting_accept');
          }
        });
      });
    } catch (err) {
      $('waitingList').innerHTML = '<div class="card"><p class="empty">Failed to load waiting list.</p></div>';
    }
  }

  async function renderPatients() {
    try {
      const patients = await api('/patients');
      if (!patients.length) {
        $('patientsList').innerHTML = '<div class="card"><h3>' + t('patients_none') + '</h3><p class="muted" style="margin:0;">' + t('patients_none_sub') + '</p></div>';
        return;
      }
      $('patientsList').innerHTML = patients.map(p => {
        const mood = p.latest_mood
          ? '<span class="mood-dot" style="background:' + moodColor(p.latest_mood) + '"></span>' + esc(moodLabel(p.latest_mood))
          : 'No mood check-ins yet';
        return '<div class="card patient-card">' +
          '<div style="display:flex;align-items:center;gap:14px;">' +
          '<div class="avatar" data-avatar="' + (p.name || '') + '" data-img="' + (p.avatar || '') + '"></div>' +
          '<div style="flex:1;">' +
          '<h3 style="margin:0;">' + esc(p.name) + '</h3>' +
          '<p class="muted" style="margin-top:2px;font-size:13px;">' + (p.phone ? esc(p.phone) : 'No phone on file') + '</p>' +
          '</div>' +
          '<div class="pill">Assessed ' + esc(p.assessment_date ? fmtDate(p.assessment_date) : 'recently') + '</div>' +
          '</div>' +
          '<div style="display:flex;margin-top:12px;justify-content:space-between;">' +
          '<span class="muted" style="font-size:13px;">Latest mood: <strong>' + mood + '</strong></span>' +
          '<span class="muted" style="font-size:13px;">' + p.journal_count + ' journal entr' + (p.journal_count === 1 ? 'y' : 'ies') + '</span>' +
          '</div>' +
          '</div>';
      }).join('');
      document.querySelectorAll('#patientsList .avatar[data-avatar]').forEach(el => renderAvatar(el, { name: el.getAttribute('data-avatar'), avatar: el.getAttribute('data-img') }));
    } catch (err) {
      $('patientsList').innerHTML = '<div class="card"><p class="empty">Failed to load patients: ' + esc(err.message) + '</p></div>';
    }
  }

  async function renderNotifications() {
    try {
      const notifs = await api('/notifications');
      if (!notifs.length) {
        $('notifList').innerHTML = '<div class="card"><p class="empty" style="margin:0;">' + t('notif_caught_up') + '</p></div>';
        return;
      }
      $('notifList').innerHTML = notifs.map(n =>
        '<div class="notif ' + (n.read ? 'read' : '') + '" data-id="' + n.id + '" style="cursor:pointer;">' +
        '<span class="dot"></span>' +
        '<div><div class="who">' + esc(n.patient_name) + ' <span class="when">' + esc(fmtDate(n.created_at)) + '</span></div>' +
        '<p class="what">' + esc(n.message) + '</p></div>' +
        '</div>'
      ).join('');
      document.querySelectorAll('#notifList .notif:not(.read)').forEach(el => {
        el.addEventListener('click', async () => {
          try { await api('/notifications/' + el.getAttribute('data-id') + '/read', { method: 'POST' }); el.classList.add('read'); }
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
    const body = { name, phone: $('profPhone').value.trim() || null };
    if (avatarData !== null) body.avatar = avatarData;
    try {
      const updated = await api('/me', { method: 'PATCH', body: JSON.stringify(body) });
      setUser(Object.assign({}, user, updated));
      user = getUser();
      renderSidebar();
      renderProfile();
      toast(t('profile_saved'), 'success');
    } catch (err) { toast(err.message, 'error'); }
  });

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

  let selectedPatient = null;

  async function renderConversations() {
    try {
      const convs = await api('/conversations');
      if (!convs.length) {
        $('convList').innerHTML = '<div class="card"><p class="muted" style="margin:12px;">No messages yet. Patients who message you will appear here.</p></div>';
        return;
      }
      $('convList').innerHTML = convs.map(c =>
        '<div class="conv-item' + (selectedPatient === c.patient_id ? ' active' : '') + '" data-pid="' + c.patient_id + '">' +
        '<div class="avatar sm" data-avatar="' + esc(c.patient_name) + '" data-img="' + (c.avatar || '') + '"></div>' +
        '<div class="conv-info"><div class="conv-name">' + esc(c.patient_name) + (c.unread ? ' <span class="unread-badge">' + c.unread + '</span>' : '') + '</div>' +
        '<div class="conv-preview">' + esc(c.last_message || '').substring(0, 60) + '</div></div>' +
        '</div>'
      ).join('');
      document.querySelectorAll('#convList .avatar[data-avatar]').forEach(el => renderAvatar(el, { name: el.getAttribute('data-avatar'), avatar: el.getAttribute('data-img') }));
      document.querySelectorAll('#convList .conv-item').forEach(el => {
        el.addEventListener('click', () => {
          selectedPatient = el.getAttribute('data-pid');
          renderConversations();
          loadThread(selectedPatient);
        });
      });
    } catch (err) {
      $('convList').innerHTML = '<div class="card"><p class="muted">Failed to load conversations.</p></div>';
    }
  }

  async function loadThread(patientId) {
    $('msgCompose').style.display = 'flex';
    try {
      const msgs = await api('/messages/' + patientId);
      await api('/messages/' + patientId + '/read', { method: 'POST' });
      const patientName = (await api('/patients')).find(p => p.id === patientId);
      $('msgHeader').innerHTML = '<strong>' + esc(patientName ? patientName.name : 'Patient') + '</strong>';
      if (!msgs.length) {
        $('msgThread').innerHTML = '<div class="msg-empty">Start the conversation below.</div>';
        return;
      }
      $('msgThread').innerHTML = msgs.map(m =>
        '<div class="msg-bubble ' + (m.sender_role === 'professional' ? 'sent' : 'received') + '">' +
        '<p>' + esc(m.content) + '</p>' +
        '<span class="msg-time">' + esc(fmtDate(m.created_at)) + '</span>' +
        '</div>'
      ).join('');
      $('msgThread').scrollTop = $('msgThread').scrollHeight;
    } catch (err) {
      $('msgThread').innerHTML = '<div class="msg-empty">Failed to load messages.</div>';
    }
  }

  $('msgSendBtn').addEventListener('click', async () => {
    const content = $('msgInput').value.trim();
    if (!content || !selectedPatient) return;
    try {
      await api('/message-reply', { method: 'POST', body: JSON.stringify({ patientId: selectedPatient, content }) });
      $('msgInput').value = '';
      await loadThread(selectedPatient);
      renderConversations();
    } catch (err) { toast(err.message, 'error'); }
  });

  $('msgInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('msgSendBtn').click(); }
  });

  await refreshUser();
  renderSidebar();
  renderWaitingList();
  renderPatients();
  renderConversations();
  renderNotifications();
  renderProfile();
  renderHotlines();
  applyLang();
});
