const API = '/api';
const LS_USER = 'ruhuka_user';
const LS_TOKEN = 'ruhuka_token';
const LS_LANG = 'ruhuka_lang';

const I18N = {
  en: {
    nav_home: 'Home', nav_how: 'How it works', nav_coming: 'Coming Soon', nav_partner: 'Partner', nav_signin: 'Sign in', nav_dashboard: 'Dashboard', nav_logout: 'Log out',
    hero_label: 'Your mental health matters', hero_title_1: 'Care that speaks your', hero_title_2: 'language', hero_sub: 'Access licensed therapists, track your mood, journal your thoughts, and get matched with the right support -- built for East Africa.', hero_cta_1: 'Get Started Free', hero_cta_2: 'Join as Professional', stat_lives: 'Lives touched', stat_therapists: 'Licensed therapists', stat_langs: 'Languages',
    auth_welcome: 'Welcome back', auth_signin_sub: 'Sign in to access your dashboard.', auth_create: 'Create your account', auth_register_sub: 'Join Ruhuka and start your journey.', auth_tab_signin: 'Sign in', auth_tab_register: 'Create account', auth_fullname: 'Full name', auth_email: 'Email', auth_email_ph: 'you@example.com', auth_password: 'Password', auth_pw_ph: 'At least 8 characters', auth_phone: 'Phone number', auth_phone_opt: '(optional)', auth_phone_ph: '+250 7XX XXX XXX', auth_lang: 'Preferred language', auth_role: 'I am a', auth_patient: 'Patient', auth_professional: 'Professional', auth_signin_btn: 'Sign in', auth_register_btn: 'Create account', auth_welcome_back: 'Welcome back, ', auth_signed_in: "You're signed in. Continue where you left off.", auth_go_dashboard: 'Go to dashboard', auth_btn_patient: 'Get Started Free', auth_btn_professional: 'Join as Professional',
    how_label: 'How it works', how_title: 'Three steps to feeling better', how_sub: 'Simple, private, and built around you.', how_step1: 'Create your account', how_step1_d: 'Sign up in seconds. Your data stays private and encrypted.', how_step2: 'Take your assessment', how_step2_d: 'Answer a few questions so we can understand your needs.', how_step3: 'Get matched', how_step3_d: 'We connect you with a licensed professional who fits your needs.',
    features_label: 'What you get', features_title: 'Everything you need, in one place', features_sub: 'Tools that make support feel close, safe and personal.',
    f1_title: 'Matched support', f1_d: 'Licensed professionals review your assessment and reach out personally, so you are never navigating alone.', f2_title: 'Daily mood tracking', f2_d: 'One tap a day to record how you feel and watch your patterns over time -- insight you can share with your therapist.', f3_title: 'Private journal', f3_d: 'A safe space to write your thoughts, feelings and wins -- completely private to you.', f4_title: 'Direct contact', f4_d: 'Message your assigned therapist and get notified the moment they accept or respond.', f5_title: 'Private by design', f5_d: 'Your conversations and records are encrypted and never shared without your consent.', f6_title: 'Available in your language', f6_d: 'English, French, Kiswahili and Kinyarwanda -- because care should meet you where you are.',
    testimonials_label: 'Testimonials', testimonials_title: 'Real people, real progress', testimonials_sub: 'Stories from people who found their way with Ruhuka.',
    partner_label: 'Partner With Us', partner_title: 'Invest in a healthier East Africa', partner_sub: 'Mental health is a human right, not a privilege. Join us to help close the treatment gap.',
    coming_label: 'Coming Soon', coming_title: "What's on the horizon", coming_sub: "We're building powerful new ways for you to access mental health support.",
    faq_label: 'Questions', faq_title: 'Frequently asked questions', faq_sub: 'Everything you might want to know before getting started.',
    cta_title: 'Your journey starts today', cta_sub: 'Join thousands across East Africa who are taking a step toward feeling better.', cta_cta_1: 'Get Started Free', cta_cta_2: "See what's next",
    footer: '\u00a9 2026 Ruhuka Platform. All rights reserved.',
    assessments_title: 'Mental Health Assessments', assessments_sub: 'Choose a screening test to better understand how you are feeling. These are self-screening tools, not a diagnosis.',
    assessment_start: 'Start Test', assessment_questions: 'questions', assessment_min: 'min',
    error_missing_fields: 'Please fill in all required fields.', error_name: 'Please enter your name.', error_pw_length: 'Password must be at least 8 characters.', error_select_mood: 'Please select a mood first.', error_select_answer: 'Please select an answer before continuing.', error_title_content: 'Please add both a title and content.', error_write_message: 'Please write a message first.', error_pw_image: 'Image must be under 4MB.', error_pw_save: 'Hit Save changes to apply.',
    overview_title: 'Welcome back.', overview_sub: "Here's your mental health overview.", ov_mood: 'Mood', ov_therapist: 'Therapist', ov_journal: 'Journal', ov_notif: 'Notifications', ov_no_checkins: 'No check-ins yet.', ov_not_assigned: 'Not assigned yet', ov_take_assessment: 'Take the assessment', ov_open_notifs: 'Open notifications', ov_no_entries: 'No entries yet.',
    assessment_welcome: 'Mental Health Assessment', assessment_welcome_sub: 'Answer a few questions so we can match you with the right support.', assessment_received: 'Assessment received', assessment_msg_high: 'Based on your answers, you may need urgent support. Your details are on the professional waiting list and someone will reach out very soon. If you feel unsafe right now, call the emergency line at', assessment_msg_moderate: "Thanks for sharing how you're feeling. You've been added to the waiting list and a professional will reach out soon.", assessment_msg_low: "Thanks for completing your check-in. You've been added to the waiting list so you have ongoing support whenever you need it.", assessment_my_therapist: 'My Therapist', assessment_back_overview: 'Back to Overview',
    screening_title: 'Screening Quiz', screening_sub: 'A quick self-check to get a rough sense of how you might be feeling. This is not a diagnosis.', screening_retake: 'Take quiz again', screening_talk: 'Talk to a therapist',
    mood_title: 'Mood Tracker', mood_sub: 'How are you feeling today?', mood_note: 'Note (optional)', mood_note_ph: 'Anything you want to remember about today...', mood_save: 'Save mood', mood_recent: 'Recent check-ins', mood_no_checkins: 'No mood check-ins yet.', mood_saved: 'Mood saved! Keep it up.',
    journal_title: 'Journal', journal_sub: 'Write down your thoughts and feelings.', journal_entry_title: 'Title', journal_entry_title_ph: 'Entry title', journal_content: 'Content', journal_content_ph: 'Write your thoughts...', journal_save: 'Save entry', journal_entries: 'Your entries', journal_no_entries: 'No entries yet.', journal_saved: 'Entry saved!',
    therapist_title: 'My Therapist', therapist_sub: 'Your assigned professional, their details and a way to reach out.', therapist_none: 'No therapist assigned yet', therapist_none_sub: 'Complete the assessment and a licensed professional will review it and reach out to you.', therapist_start: 'Start assessment', therapist_your: 'Your assigned therapist', therapist_send_msg: 'Send a message', therapist_msg_sub: 'A request is delivered to your therapist. They will see it in their notifications.', therapist_msg_ph: 'Write a short message...', therapist_send_btn: 'Send message',
    notif_title: 'Notifications', notif_sub: 'Updates from your therapist and the Ruhuka team.', notif_caught_up: "You're all caught up.",
    resources_title: 'Resources', resources_sub: 'Tools, hotlines and tips to support you between sessions.', res_urgent: 'Need urgent help?', res_urgent_sub: 'If you or someone you know is in immediate danger, call the emergency number or a helpline below. You matter.', res_breathing: 'Breathing exercise', res_breathing_sub: 'Slow breathing calms your nervous system. Follow the circle: inhale as it grows, exhale as it shrinks.', res_breath_start: 'Start', res_breath_ready: "Press start when you're ready", res_selfcare: 'Self-care tips', res_talk: 'Talk to someone', res_talk_sub: 'Speaking with a professional can make a real difference. Complete the assessment or message your assigned therapist.', res_therapist_btn: 'My therapist',
    profile_title: 'Profile', profile_sub: 'Manage your personal information.', profile_upload: 'Upload picture', profile_upload_hint: 'PNG or JPG', profile_save: 'Save changes', profile_saved: 'Profile updated!',
    waiting_title: 'Waiting List', waiting_sub: 'Patients who completed an assessment and are waiting for a professional.', waiting_empty: 'Waiting list is empty', waiting_empty_sub: 'Patients who complete the assessment without an assigned professional appear here. When you accept one, they become your patient.', waiting_accepting: 'Accepting...', waiting_accepted: 'Patient accepted. They have been notified.', waiting_accept: 'Accept',
    patients_title: 'My Patients', patients_sub: 'Patients who have been matched with you.', patients_none: 'No patients yet', patients_none_sub: 'Patients appear here after you accept them from the waiting list.',
    prof_notif_title: 'Notifications', prof_notif_sub: 'Alerts and updates.', prof_resources_title: 'Clinical Resources', prof_resources_sub: 'Guidance and tools to support your practice on Ruhuka.', prof_profile_title: 'Profile', prof_profile_sub: 'Manage your professional information.',
    breathe_inhale: 'Inhale', breathe_hold: 'Hold', breathe_exhale: 'Exhale',
    lang_en: 'EN', lang_fr: 'FR',
    verify_title: 'Verify your email', verify_sub: 'Enter the 6-digit code we sent to your email.', verify_code_label: 'Verification code', verify_btn: 'Verify', verify_no_code: "Didn't receive the code?", verify_resend: 'Resend code', verify_back: 'Back to sign in',
    auth_forgot_pw: 'Forgot password?',
    forgot_title: 'Forgot password?', forgot_sub: "Enter your email and we'll send you a reset code.", forgot_btn: 'Send reset code', forgot_back: 'Back to sign in',
    reset_title: 'Reset your password', reset_sub: 'Enter the code from your email and your new password.', reset_code_label: 'Reset code', reset_new_pw: 'New password', reset_btn: 'Reset password',
  },
  fr: {
    nav_home: 'Accueil', nav_how: 'Comment ca marche', nav_coming: 'Bientot', nav_partner: 'Partenariat', nav_signin: 'Se connecter', nav_dashboard: 'Tableau de bord', nav_logout: 'Deconnexion',
    hero_label: 'Votre sante mentale compte', hero_title_1: 'Des soins qui parlent', hero_title_2: 'votre langue', hero_sub: 'Accessez a des therapistes资格s, suivez votre humeur, tenez un journal et soez apparie avec le bon soutien -- concu pour l\'Afrique de l\'Est.', hero_cta_1: 'Commencer gratuitement', hero_cta_2: 'Rejoindre en tant que professionnel', stat_lives: 'Vies touchees', stat_therapists: 'Therapeutes资格s', stat_langs: 'Langues',
    auth_welcome: 'Bon retour', auth_signin_sub: 'Connectez-vous pour acceder a votre tableau de bord.', auth_create: 'Creez votre compte', auth_register_sub: 'Rejoignez Ruhuka et commencez votre parcours.', auth_tab_signin: 'Se connecter', auth_tab_register: 'Creer un compte', auth_fullname: 'Nom complet', auth_email: 'Email', auth_email_ph: 'vous@exemple.com', auth_password: 'Mot de passe', auth_pw_ph: 'Au moins 8 caracteres', auth_phone: 'Numero de telephone', auth_phone_opt: '(optionnel)', auth_phone_ph: '+250 7XX XXX XXX', auth_lang: 'Langue preferee', auth_role: 'Je suis un', auth_patient: 'Patient', auth_professional: 'Professionnel', auth_signin_btn: 'Se connecter', auth_register_btn: 'Creer un compte', auth_welcome_back: 'Bon retour, ', auth_signed_in: 'Vous etes connecte. Continuez ou vous en etiez.', auth_go_dashboard: 'Aller au tableau de bord', auth_btn_patient: 'Commencer gratuitement', auth_btn_professional: 'Rejoindre en tant que professionnel',
    how_label: 'Comment ca marche', how_title: 'Trois etapes pour se sentir mieux', how_sub: 'Simple, prive et concu pour vous.', how_step1: 'Creez votre compte', how_step1_d: 'Inscription en quelques secondes. Vos donnees restent privees et chiffrees.', how_step2: 'Passez votre evaluation', how_step2_d: 'Repondez a quelques questions pour que nous comprenions vos besoins.', how_step3: 'Estes apparie', how_step3_d: 'Nous vous connectons avec un professionnel资格 qui correspond a vos besoins.',
    features_label: 'Ce que vous obtenez', features_title: 'Tout ce dont vous avez besoin, au meme endroit', features_sub: 'Des outils qui rendent le soutien proche, sur et personnel.',
    f1_title: 'Soutien apparie', f1_d: 'Des professionnels资格s examinent votre evaluation et vous contactent personnellement, pour que vous ne soyez jamais seul(e).', f2_title: 'Suivi quotidien de l\'humeur', f2_d: 'Un appui par jour pour enregistrer comment vous vous sentez et observer vos tendances -- des informations a partager avec votre therapeute.', f3_title: 'Journal prive', f3_d: 'Un espace sur pour ecrire vos pensees, vos sentiments et vos victoires -- completement prive.', f4_title: 'Contact direct', f4_d: 'Envoyez un message a votre therapeute assigne et soyez alerte des qu\'il accepte ou repond.', f5_title: 'Prive par conception', f5_d: 'Vos conversations et enregistrements sont chiffres et jamais partages sans votre consentement.', f6_title: 'Disponible dans votre langue', f6_d: 'Anglais, francais, swahili et kinyarwanda -- parce que les soins doivent vous rencontrer la ou vous etes.',
    testimonials_label: 'Temoignages', testimonials_title: 'Des vraies personnes, des vrais progres', testimonials_sub: 'Des histoires de personnes qui ont trouve leur chemin avec Ruhuka.',
    partner_label: 'Partenariat', partner_title: 'Investissez dans une Afrique de l\'Est plus saine', partner_sub: 'La sante mentale est un droit humain, pas un privilege. Aidez-nous a combler le foss\u00e9 du traitement.',
    coming_label: 'Bientot disponible', coming_title: 'A l\'horizon', coming_sub: 'Nous construisons de nouvelles facons d\'acc\u00e9der au soutien en sant\u00e9 mentale.',
    faq_label: 'Questions', faq_title: 'Foire aux questions', faq_sub: 'Tout ce que vous pourriez vouloir savoir avant de commencer.',
    cta_title: 'Votre parcours commence aujourd\'hui', cta_sub: 'Rejoignez des milliers de personnes a travers l\'Afrique de l\'Est qui font un pas vers le mieux-etre.', cta_cta_1: 'Commencer gratuitement', cta_cta_2: 'Voir les nouveautes',
    footer: '\u00a9 2026 Plateforme Ruhuka. Tous droits reserves.',
    assessments_title: 'Evaluations de Sante Mentale', assessments_sub: 'Choisissez un test de depistage pour mieux comprendre comment vous vous sentez. Ce sont des outils de depistage, pas un diagnostic.',
    assessment_start: 'Commencer le test', assessment_questions: 'questions', assessment_min: 'min',
    error_missing_fields: 'Veuillez remplir tous les champs requis.', error_name: 'Veuillez entrer votre nom.', error_pw_length: 'Le mot de passe doit contenir au moins 8 caracteres.', error_select_mood: 'Veuillez d\'abord selectionner une humeur.', error_select_answer: 'Veuillez selectionner une reponse avant de continuer.', error_title_content: 'Veuillez ajouter un titre et un contenu.', error_write_message: 'Veuillez d\'abord ecrire un message.', error_pw_image: 'L\'image doit faire moins de 4 Mo.', error_pw_save: 'Appuyez sur Enregistrer pour appliquer.',
    overview_title: 'Bon retour.', overview_sub: 'Voici votre apercu de sante mentale.', ov_mood: 'Humeur', ov_therapist: 'Therapeute', ov_journal: 'Journal', ov_notif: 'Notifications', ov_no_checkins: 'Pas encore de pointages.', ov_not_assigned: 'Pas encore assigne', ov_take_assessment: 'Passer l\'evaluation', ov_open_notifs: 'Ouvrir les notifications', ov_no_entries: 'Pas encore d\'entrees.',
    assessment_welcome: 'Evaluation de Sante Mentale', assessment_welcome_sub: 'Repondez a quelques questions pour que nous puissions vous apparier au bon soutien.', assessment_received: 'Evaluation recue', assessment_msg_high: 'Selon vos reponses, vous pourriez avoir besoin d\'un soutien urgent. Vos details sont sur la liste d\'attente et quelqu\'un vous contactera tres bientot. Si vous vous sentez en danger maintenant, appelez le numero d\'urgence', assessment_msg_moderate: 'Merci d\'avoir partage comment vous vous sentez. Vous avez ete ajoute a la liste d\'attente et un professionnel vous contactera bientot.', assessment_msg_low: 'Merci d\'avoir complete votre pointage. Vous avez ete ajoute a la liste d\'attente pour un soutien continu.', assessment_my_therapist: 'Mon therapeute', assessment_back_overview: 'Retour a l\'apercu',
    screening_title: 'Quiz de depistage', screening_sub: 'Un auto-check rapide pour avoir une idee de comment vous vous sentez. Ceci n\'est pas un diagnostic.', screening_retake: 'Refaire le quiz', screening_talk: 'Parler a un therapeute',
    mood_title: 'Suivi d\'humeur', mood_sub: 'Comment vous sentez-vous aujourd\'hui?', mood_note: 'Note (optionnelle)', mood_note_ph: 'Ce que vous voulez retenir d\'aujourd\'hui...', mood_save: 'Enregistrer l\'humeur', mood_recent: 'Pointages recents', mood_no_checkins: 'Pas encore de pointages.', mood_saved: 'Humeur enregistree! Continuez.',
    journal_title: 'Journal', journal_sub: 'Ecrivez vos pensees et sentiments.', journal_entry_title: 'Titre', journal_entry_title_ph: 'Titre de l\'entree', journal_content: 'Contenu', journal_content_ph: 'Ecrivez vos pensees...', journal_save: 'Enregistrer', journal_entries: 'Vos entrees', journal_no_entries: 'Pas encore d\'entrees.', journal_saved: 'Entree enregistree!',
    therapist_title: 'Mon therapeute', therapist_sub: 'Votre professionnel assigne, ses coordonnees et un moyen de le contacter.', therapist_none: 'Aucun therapeute assigne', therapist_none_sub: 'Completez l\'evaluation et un professionnel资格 l\'examinera et vous contactera.', therapist_start: 'Commencer l\'evaluation', therapist_your: 'Votre therapeute assigne', therapist_send_msg: 'Envoyer un message', therapist_msg_sub: 'Une demande est transmise a votre therapeute. Il la verra dans ses notifications.', therapist_msg_ph: 'Ecrivez un court message...', therapist_send_btn: 'Envoyer le message',
    notif_title: 'Notifications', notif_sub: 'Mises a jour de votre therapeute et de l\'equipe Ruhuka.', notif_caught_up: 'Vous etes a jour.',
    resources_title: 'Ressources', resources_sub: 'Outils, lignes d\'aide et conseils pour vous soutenir entre les seances.', res_urgent: 'Besoin d\'aide urgente?', res_urgent_sub: 'Si vous ou quelqu\'un que vous connaissez etes en danger immediat, appelez le numero d\'urgence ou la ligne d\'aide ci-dessous. Vous comptez.', res_breathing: 'Exercice de respiration', res_breathing_sub: 'Une respiration lente calme votre systeme nerveux. Suivez le cercle: inspirez en grandissant, expirez en retrecissant.', res_breath_start: 'Demarrer', res_breath_ready: 'Appuyez sur demarrer quand vous etes pret(e)', res_selfcare: 'Conseils d\'auto-soin', res_talk: 'Parlez a quelqu\'un', res_talk_sub: 'Parler a un professionnel peut faire une vraie difference. Completez l\'evaluation ou envoyez un message a votre therapeute.', res_therapist_btn: 'Mon therapeute',
    profile_title: 'Profil', profile_sub: 'Gerez vos informations personnelles.', profile_upload: 'Telecharger une photo', profile_upload_hint: 'PNG ou JPG', profile_save: 'Enregistrer les modifications', profile_saved: 'Profil mis a jour!',
    waiting_title: 'Liste d\'attente', waiting_sub: 'Patients qui ont complete une evaluation et attendent un professionnel.', waiting_empty: 'La liste d\'attente est vide', waiting_empty_sub: 'Les patients qui complete l\'evaluation sans professionnel assign apparaissent ici. Quand vous en acceptez un, il devient votre patient.', waiting_accepting: 'Acceptation...', waiting_accepted: 'Patient accepte. Il a ete notifie.', waiting_accept: 'Accepter',
    patients_title: 'Mes patients', patients_sub: 'Patients qui vous ont ete assignes.', patients_none: 'Pas encore de patients', patients_none_sub: 'Les patients apparaissent ici apres que vous les ayez acceptes de la liste d\'attente.',
    prof_notif_title: 'Notifications', prof_notif_sub: 'Alertes et mises a jour.', prof_resources_title: 'Ressources cliniques', prof_resources_sub: 'Guide et outils pour soutenir votre pratique sur Ruhuka.', prof_profile_title: 'Profil', prof_profile_sub: 'Gerez vos informations professionnelles.',
    breathe_inhale: 'Inspirez', breathe_hold: 'Retenez', breathe_exhale: 'Expirez',
    lang_en: 'EN', lang_fr: 'FR',
    verify_title: 'Verifiez votre email', verify_sub: 'Entrez le code a 6 chiffres que nous avons envoye a votre email.', verify_code_label: 'Code de verification', verify_btn: 'Verifier', verify_no_code: 'Vous n\'avez pas recu le code?', verify_resend: 'Renvoyer le code', verify_back: 'Retour a la connexion',
    auth_forgot_pw: 'Mot de passe oublie?',
    forgot_title: 'Mot de passe oublie?', forgot_sub: 'Entrez votre email et nous vous enverrons un code de reinitialisation.', forgot_btn: 'Envoyer le code', forgot_back: 'Retour a la connexion',
    reset_title: 'Reinitialisez votre mot de passe', reset_sub: 'Entrez le code de votre email et votre nouveau mot de passe.', reset_code_label: 'Code de reinitialisation', reset_new_pw: 'Nouveau mot de passe', reset_btn: 'Reinitialiser le mot de passe',
  }
};

let currentLang = localStorage.getItem(LS_LANG) || 'en';
if (!I18N[currentLang]) currentLang = 'en';

function t(key) { return (I18N[currentLang] && I18N[currentLang][key]) || (I18N.en[key]) || key; }
function setLang(lang) { currentLang = lang; localStorage.setItem(LS_LANG, lang); document.documentElement.lang = lang; }
function getLang() { return currentLang; }

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function initials(name) {
  if (!name) return '?';
  const parts = String(name).trim().split(/\s+/);
  return (parts[0][0] || '').toUpperCase() + (parts[1] ? parts[1][0].toUpperCase() : '');
}

function firstName(name) {
  return String(name || 'there').split(/\s+/)[0];
}

function getToken() { return localStorage.getItem(LS_TOKEN) || ''; }
function getUser() {
  try { return JSON.parse(localStorage.getItem(LS_USER) || 'null') || {}; } catch { return {}; }
}
function setUser(u) { localStorage.setItem(LS_USER, JSON.stringify(u)); }
function clearAuth() { localStorage.removeItem(LS_TOKEN); localStorage.removeItem(LS_USER); }

async function api(path, opts = {}) {
  const headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
  const token = getToken();
  if (token) headers['Authorization'] = 'Bearer ' + token;
  const res = await fetch(API + path, Object.assign({}, opts, { headers }));
  if (!res.ok) {
    let msg = 'Request failed';
    try { const j = await res.json(); msg = j.error || msg; } catch { }
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

function renderAvatar(el, user) {
  if (!el) return;
  el.classList.add('avatar');
  if (user.avatar) {
    el.innerHTML = '<img src="' + esc(user.avatar) + '" alt="" />';
  } else {
    el.textContent = initials(user.name);
  }
}

function logout() {
  clearAuth();
  window.location.href = '/index.html';
}

function toast(msg, type) {
  type = type || 'info';
  let host = document.getElementById('toasts');
  if (!host) { host = document.createElement('div'); host.id = 'toasts'; document.body.appendChild(host); }
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = msg;
  host.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 3400);
}

function initReveal() {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));
}

function greetingFor(name) {
  const h = new Date().getHours();
  const part = currentLang === 'fr'
    ? (h < 5 ? 'Bonne nuit' : h < 12 ? 'Bonjour' : h < 18 ? 'Bon apres-midi' : 'Bonsoir')
    : (h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening');
  return part + ', ' + firstName(name) + '.';
}

function fmtDate(d) {
  const date = d ? new Date(d) : new Date();
  if (isNaN(date.getTime())) return String(d || '');
  const locale = currentLang === 'fr' ? 'fr-FR' : undefined;
  return date.toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' }) + ' ' + date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
}

function imgFallback(el) {
  const name = el.getAttribute('alt') || '';
  const d = document.createElement('div');
  d.className = 'avatar';
  d.style.width = '40px';
  d.style.height = '40px';
  d.style.fontSize = '14px';
  d.style.flexShrink = '0';
  d.textContent = initials(name);
  if (el.parentNode) el.parentNode.replaceChild(d, el);
}

const MOODS = [
  { key: 'very_sad', label: 'Very Sad', color: '#7f1d1d' },
  { key: 'sad', label: 'Sad', color: '#b45309' },
  { key: 'neutral', label: 'Neutral', color: '#64748b' },
  { key: 'happy', label: 'Happy', color: '#10b981' },
  { key: 'very_happy', label: 'Very Happy', color: '#34d399' }
];
const MOODS_FR = {
  very_sad: 'Tres triste', sad: 'Triste', neutral: 'Neutre', happy: 'Heureux', very_happy: 'Tres heureux'
};
const MOOD_MAP = MOODS.reduce((m, o) => { m[o.key] = o; return m; }, {});

function moodLabel(key) {
  if (currentLang === 'fr' && MOODS_FR[key]) return MOODS_FR[key];
  return MOOD_MAP[key] ? MOOD_MAP[key].label : key;
}
function moodColor(key) {
  return MOOD_MAP[key] ? MOOD_MAP[key].color : '#64748b';
}

document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.lang = currentLang;
  renderNavAuth();
});

function renderNavAuth() {
  const navAuth = document.getElementById('navAuth');
  if (!navAuth) return;
  const u = getUser();
  if (u && u.id && u.role) {
    const dash = u.role === 'professional' ? '/professional.html' : '/patient.html';
    navAuth.innerHTML =
      '<a href="' + dash + '" class="btn btn-primary btn-sm">' + t('nav_dashboard') + '</a>' +
      '<button class="nav-btn" id="navLogout">' + t('nav_logout') + '</button>';
    const lo = document.getElementById('navLogout');
    if (lo) lo.addEventListener('click', () => logout());
  }
}

function animateCounters() {
  document.querySelectorAll('.stat .num').forEach(el => {
    const text = el.textContent.trim();
    const match = text.match(/^([\d.]+)([K+%]*)$/);
    if (!match) return;
    const target = parseFloat(match[1]);
    const suffix = match[2];
    const duration = 1800;
    const start = performance.now();
    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target < 10 ? Math.round(eased * target) : Math.round(eased * target);
      el.textContent = current + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) { animateCounters(); statObserver.disconnect(); }
    });
  }, { threshold: 0.3 });
  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) statObserver.observe(heroStats);
});
