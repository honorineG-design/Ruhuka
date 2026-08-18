document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('authForm');
  const errorBox = document.getElementById('authError');
  const tabLogin = document.getElementById('tabLogin');
  const tabRegister = document.getElementById('tabRegister');
  const title = document.getElementById('authTitle');
  const sub = document.getElementById('authSub');
  const btn = document.getElementById('authBtn');
  const groupName = document.getElementById('groupName');
  const groupPhone = document.getElementById('groupPhone');
  const groupLang = document.getElementById('groupLang');
  const groupRole = document.getElementById('groupRole');
  const togglePw = document.getElementById('togglePw');
  const pw = document.getElementById('password');
  const role = document.getElementById('role');
  const forgotPwWrap = document.getElementById('forgotPwWrap');
  const hasForm = form && errorBox && tabLogin && tabRegister && title && sub && btn && togglePw && pw;
  let mode = 'login';

  initReveal();

  const langToggle = document.getElementById('langToggle');
  if (langToggle) {
    langToggle.addEventListener('click', () => {
      const next = getLang() === 'en' ? 'fr' : 'en';
      setLang(next);
      applyLang();
    });
  }

  function applyLang() {
    const lang = getLang();
    if (langToggle) langToggle.textContent = lang === 'en' ? 'EN / FR' : 'FR / EN';
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (val && val !== key) el.textContent = val;
    });
    if (hasForm) {
      if (mode === 'login') {
        title.textContent = t('auth_welcome');
        sub.textContent = t('auth_signin_sub');
        btn.textContent = t('auth_signin_btn');
      } else {
        title.textContent = t('auth_create');
        sub.textContent = t('auth_register_sub');
        btn.textContent = t('auth_register_btn');
      }
    }
    document.title = lang === 'fr' ? 'Ruhuka — Sante Mentale pour l\'Afrique de l\'Est' : 'Ruhuka — Mental Health for East Africa';
  }

  function dashPath(u) {
    return u && u.role === 'professional' ? '/professional.html' : '/patient.html';
  }

  function scrollToId(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.querySelectorAll('[data-scroll]').forEach(a => {
    a.addEventListener('click', (e) => { e.preventDefault(); scrollToId(a.getAttribute('data-scroll')); });
  });

  document.querySelectorAll('.faq-item .faq-q').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.closest('.faq-item');
      const open = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(x => {
        x.classList.remove('open');
        x.querySelector('.faq-a').style.maxHeight = null;
      });
      if (!open) {
        item.classList.add('open');
        const ans = item.querySelector('.faq-a');
        ans.style.maxHeight = ans.scrollHeight + 'px';
      }
    });
  });

  if (hasForm) {
    togglePw.addEventListener('click', () => {
      const show = pw.type === 'password';
      pw.type = show ? 'text' : 'password';
      togglePw.textContent = show ? 'HIDE' : 'SHOW';
    });

    function showError(msg) {
      errorBox.textContent = msg;
      errorBox.classList.add('show');
    }
    function clearError() { errorBox.classList.remove('show'); }

    function setMode(m) {
      mode = m;
      clearError();
      tabLogin.classList.toggle('active', m === 'login');
      tabRegister.classList.toggle('active', m === 'register');
      [groupName, groupPhone, groupLang, groupRole].forEach(g => { g.style.display = m === 'register' ? 'block' : 'none'; });
      if (forgotPwWrap) forgotPwWrap.style.display = m === 'login' ? 'block' : 'none';
      pw.autocomplete = m === 'login' ? 'current-password' : 'new-password';
      if (m === 'login') {
        title.textContent = t('auth_welcome');
        sub.textContent = t('auth_signin_sub');
        btn.textContent = t('auth_signin_btn');
      } else {
        title.textContent = t('auth_create');
        sub.textContent = t('auth_register_sub');
        btn.textContent = t('auth_register_btn');
      }
    }

    tabLogin.addEventListener('click', () => setMode('login'));
    tabRegister.addEventListener('click', () => setMode('register'));
  }

  function renderLoggedIn(u) {
    const navAuth = document.getElementById('navAuth');
    if (navAuth) {
      navAuth.innerHTML = '<a href="' + dashPath(u) + '" class="btn btn-primary btn-sm">' + t('nav_dashboard') + '</a><button class="nav-btn" id="navLogout">' + t('nav_logout') + '</button>';
      const lo = document.getElementById('navLogout');
      if (lo) lo.addEventListener('click', () => logout());
    }
    const card = document.getElementById('authCard');
    if (card) {
      card.innerHTML = '<div style="text-align:center;padding:20px 8px;">' +
        '<div class="avatar lg" style="margin:0 auto 16px;" data-hi></div>' +
        '<h2 style="font-size:20px;margin-bottom:6px;">' + t('auth_welcome_back') + esc(firstName(u.name)) + '</h2>' +
        '<p class="muted" style="margin-bottom:22px;">' + t('auth_signed_in') + '</p>' +
        '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">' +
        '<a href="' + dashPath(u) + '" class="btn btn-primary">' + t('auth_go_dashboard') + '</a>' +
        '<button class="btn btn-outline" id="loggedOut">' + t('nav_logout') + '</button></div></div>';
      const hi = card.querySelector('[data-hi]');
      if (hi) renderAvatar(hi, u);
      const lo = document.getElementById('loggedOut');
      if (lo) lo.addEventListener('click', () => logout());
    }
    document.querySelectorAll('[data-auth]').forEach(a => {
      const want = a.getAttribute('data-auth');
      a.removeAttribute('data-auth');
      a.href = want === 'professional' ? '/professional.html' : '/patient.html';
    });
  }

  const savedUser = getUser();
  if (savedUser && savedUser.id && savedUser.role) {
    renderLoggedIn(savedUser);
  } else if (hasForm) {
    document.querySelectorAll('[data-auth]').forEach(a => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const want = a.getAttribute('data-auth');
        setMode('register');
        if (want && role) role.value = want;
        scrollToId('auth');
      });
    });
  } else {
    document.querySelectorAll('[data-auth]').forEach(a => {
      a.addEventListener('click', (e) => { e.preventDefault(); window.location.href = '/index.html'; });
    });
  }

  if (hasForm) form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    if (!email || !password) { showError(t('error_missing_fields')); return; }

    btn.disabled = true;
    btn.textContent = mode === 'login' ? 'Signing in...' : 'Creating account...';
    try {
      let data;
      if (mode === 'login') {
        data = await api('/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      } else {
        const name = document.getElementById('name').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const lang = document.getElementById('lang').value;
        const roleVal = role.value;
        if (!name) { showError(t('error_name')); btn.disabled = false; btn.textContent = t('auth_register_btn'); return; }
        if (!phone) { showError(getLang() === 'fr' ? 'Veuillez entrer votre numero de telephone' : 'Please enter your phone number'); btn.disabled = false; btn.textContent = t('auth_register_btn'); return; }
        if (!lang) { showError(getLang() === 'fr' ? 'Veuillez selectionner une langue' : 'Please select a language'); btn.disabled = false; btn.textContent = t('auth_register_btn'); return; }
        if (!roleVal) { showError(getLang() === 'fr' ? 'Veuillez selectionner votre role' : 'Please select your role'); btn.disabled = false; btn.textContent = t('auth_register_btn'); return; }
        if (password.length < 8) { showError(t('error_pw_length')); btn.disabled = false; btn.textContent = t('auth_register_btn'); return; }
        data = await api('/register', {
          method: 'POST',
          body: JSON.stringify({
            name,
            email,
            password,
            phone,
            language: lang,
            role: roleVal
          })
        });
      }
      if (data.needsVerification || data.verificationRequired) {
        toast(getLang() === 'fr' ? 'Verifiez votre email' : 'Check your email for the verification code', 'info');
        setTimeout(() => { window.location.href = '/verify.html?email=' + encodeURIComponent(email); }, 800);
        return;
      }
      localStorage.setItem('ruhuka_token', data.token);
      localStorage.setItem('ruhuka_user', JSON.stringify(data.user));
      toast((getLang() === 'fr' ? 'Bienvenue sur Ruhuka, ' : 'Welcome to Ruhuka, ') + (data.user.name || '').split(' ')[0] + '!', 'success');
      setTimeout(() => { window.location.href = dashPath(data.user); }, 600);
    } catch (err) {
      if (err.message && err.message.includes('not verified')) {
        toast(getLang() === 'fr' ? 'Email non verifie' : 'Email not verified', 'info');
        setTimeout(() => { window.location.href = '/verify.html?email=' + encodeURIComponent(email); }, 800);
        return;
      }
      showError(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = mode === 'login' ? t('auth_signin_btn') : t('auth_register_btn');
    }
  });

  applyLang();
});
