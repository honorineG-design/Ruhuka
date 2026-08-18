document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('partnerForm');
  const type = document.getElementById('inType');
  const errorBox = document.getElementById('partnerError');
  const btn = document.getElementById('partnerBtn');

  initReveal();

  const langToggle = document.getElementById('langToggle');
  if (langToggle) langToggle.addEventListener('click', () => { setLang(getLang() === 'en' ? 'fr' : 'en'); location.reload(); });

  function pickIntent(t) {
    const label = { career: 'Career Opportunities', investor: 'Investor Partnership', sponsorship: 'Sponsorship' }[t];
    if (label) { type.value = t; }
    document.querySelectorAll('.partner-option-card').forEach(c => c.classList.toggle('active', c.getAttribute('data-intent') === t));
  }

  document.querySelectorAll('.btn-pick').forEach(b => {
    b.addEventListener('click', () => {
      pickIntent(b.getAttribute('data-type'));
      document.getElementById('form').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => document.getElementById('inName').focus(), 500);
    });
  });

  const m = window.location.search.match(/[?&]type=(career|investor|sponsorship)/);
  if (m) pickIntent(m[1]);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.classList.remove('show');
    const name = document.getElementById('inName').value.trim();
    const email = document.getElementById('inEmail').value.trim();
    if (!name || !email) { errorBox.textContent = 'Please fill in your name and email.'; errorBox.classList.add('show'); return; }
    btn.disabled = true;
    btn.textContent = 'Sending...';
    try {
      await api('/partnership', {
        method: 'POST',
        body: JSON.stringify({
          type: type.value,
          name,
          email,
          phone: document.getElementById('inPhone').value.trim() || null,
          organization: document.getElementById('inOrg').value.trim() || null,
          message: document.getElementById('inMsg').value.trim() || null
        })
      });
      form.reset();
      toast('Thanks! Our partnerships team will reach out within 2 business days.', 'success');
    } catch (err) {
      errorBox.textContent = err.message;
      errorBox.classList.add('show');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Send inquiry';
    }
  });
});
