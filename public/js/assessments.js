document.addEventListener('DOMContentLoaded', () => {
  initReveal();

  const TESTS = {
    anxiety: {
      title: 'Anxiety Screening (GAD-7 Based)',
      sub: 'Over the past 2 weeks, how often have you been bothered by the following?',
      questions: [
        'Feeling nervous, anxious or on edge',
        'Not being able to stop or control worrying',
        'Worrying too much about different things',
        'Trouble relaxing',
        'Being so restless that it is hard to sit still',
        'Becoming easily annoyed or irritable',
        'Feeling afraid as if something awful might happen'
      ],
      options: [
        { v: 0, t: 'Not at all' },
        { v: 1, t: 'Several days' },
        { v: 2, t: 'More than half the days' },
        { v: 3, t: 'Nearly every day' }
      ],
      maxScore: 21,
      ranges: [
        { max: 4, level: 'mild', label: 'Minimal Anxiety', msg: 'Your responses suggest minimal anxiety symptoms. Maintain your healthy coping strategies and reach out if things change.' },
        { max: 9, level: 'moderate', label: 'Mild Anxiety', msg: 'Your responses suggest mild anxiety. Consider practicing relaxation techniques and monitoring your symptoms. Talking to a professional may help.' },
        { max: 14, level: 'moderate', label: 'Moderate Anxiety', msg: 'Your responses suggest moderate anxiety. This level of anxiety can significantly impact daily life. We recommend speaking with a mental health professional.' },
        { max: 21, level: 'high', label: 'Severe Anxiety', msg: 'Your responses suggest severe anxiety. Please consider reaching out to a licensed mental health professional as soon as possible. If you are in crisis, call 112.' }
      ]
    },
    depression: {
      title: 'Depression Screening (PHQ-9 Based)',
      sub: 'Over the past 2 weeks, how often have you been bothered by the following?',
      questions: [
        'Little interest or pleasure in doing things',
        'Feeling down, depressed or hopeless',
        'Trouble falling or staying asleep, or sleeping too much',
        'Feeling tired or having little energy',
        'Poor appetite or overeating',
        'Feeling bad about yourself or that you are a failure',
        'Trouble concentrating on things, such as reading or watching television',
        'Moving or speaking so slowly that other people could have noticed, or being fidgety and restless',
        'Thoughts that you would be better off dead, or of hurting yourself'
      ],
      options: [
        { v: 0, t: 'Not at all' },
        { v: 1, t: 'Several days' },
        { v: 2, t: 'More than half the days' },
        { v: 3, t: 'Nearly every day' }
      ],
      maxScore: 27,
      ranges: [
        { max: 4, level: 'mild', label: 'Minimal Depression', msg: 'Your responses suggest minimal depressive symptoms. Keep up your self-care routines and stay connected with people you trust.' },
        { max: 9, level: 'moderate', label: 'Mild Depression', msg: 'Your responses suggest mild depression. Consider lifestyle changes and talking to someone you trust. Professional support can help prevent worsening.' },
        { max: 14, level: 'moderate', label: 'Moderate Depression', msg: 'Your responses suggest moderate depression. This can significantly affect your daily life. We strongly recommend speaking with a licensed professional.' },
        { max: 20, level: 'high', label: 'Moderately Severe Depression', msg: 'Your responses suggest moderately severe depression. Professional treatment is strongly recommended. Please reach out to a mental health provider.' },
        { max: 27, level: 'high', label: 'Severe Depression', msg: 'Your responses suggest severe depression. Please seek professional help as soon as possible. If you are having thoughts of self-harm, call 112 or a crisis helpline immediately.' }
      ]
    },
    ptsd: {
      title: 'PTSD Screening',
      sub: 'In the past month, how often have you been bothered by the following?',
      questions: [
        'Repeated, disturbing, and unwanted memories of a stressful experience',
        'Repeated, disturbing dreams of a stressful experience',
        'Suddenly feeling or acting as if a stressful experience were actually happening again',
        'Feeling very upset when something reminded you of a stressful experience',
        'Avoiding memories, thoughts, or feelings related to a stressful experience',
        'Having strong negative beliefs about yourself, others, or the world',
        'Loss of interest in activities that you used to enjoy',
        'Feeling irritable and having angry outbursts'
      ],
      options: [
        { v: 0, t: 'Not at all' },
        { v: 1, t: 'A little bit' },
        { v: 2, t: 'Moderately' },
        { v: 3, t: 'Quite a bit' },
        { v: 4, t: 'Extremely' }
      ],
      maxScore: 32,
      ranges: [
        { max: 10, level: 'mild', label: 'Low Likelihood', msg: 'Your responses suggest a low likelihood of PTSD. If you have experienced trauma and continue to feel affected, consider speaking with a professional.' },
        { max: 19, level: 'moderate', label: 'Moderate Likelihood', msg: 'Your responses suggest a moderate likelihood of PTSD symptoms. A mental health professional can provide proper evaluation and support.' },
        { max: 32, level: 'high', label: 'High Likelihood', msg: 'Your responses suggest a high likelihood of PTSD. Please reach out to a licensed mental health professional for proper evaluation and treatment.' }
      ]
    },
    stress: {
      title: 'Stress Assessment (PSS-10 Based)',
      sub: 'In the last month, how often have you felt or thought as follows?',
      questions: [
        'Been upset because of something that happened unexpectedly',
        'Felt that you were unable to control the important things in your life',
        'Felt nervous and stressed',
        'Felt confident about your ability to handle your personal problems (reverse scored)',
        'Found that things were not going your way',
        'Felt that you were on top of things (reverse scored)',
        'Not been able to control the way you spend your time',
        'Felt that you could not cope with all the things you had to do',
        'Been able to control irritations in your life (reverse scored)',
        'Felt that you were on top of things (reverse scored)'
      ],
      options: [
        { v: 0, t: 'Never' },
        { v: 1, t: 'Almost Never' },
        { v: 2, t: 'Sometimes' },
        { v: 3, t: 'Fairly Often' },
        { v: 4, t: 'Very Often' }
      ],
      maxScore: 40,
      ranges: [
        { max: 13, level: 'mild', label: 'Low Stress', msg: 'Your stress levels appear manageable. Continue using your effective coping strategies and maintain your current self-care routines.' },
        { max: 26, level: 'moderate', label: 'Moderate Stress', msg: 'You are experiencing moderate stress. Consider adding more relaxation activities to your routine and talking to someone about what is causing your stress.' },
        { max: 40, level: 'high', label: 'High Stress', msg: 'You are experiencing high levels of stress that may be affecting your health and wellbeing. Please consider reaching out to a mental health professional for support.' }
      ]
    },
    sleep: {
      title: 'Sleep Quality Assessment',
      sub: 'Over the past 2 weeks, how often have you experienced the following?',
      questions: [
        'Difficulty falling asleep at night',
        'Waking up during the night',
        'Waking up earlier than you wanted to',
        'Feeling unrefreshed after sleep',
        'Feeling tired during the day',
        'Difficulty staying awake during the day',
        'Difficulty concentrating because of poor sleep'
      ],
      options: [
        { v: 0, t: 'Not at all' },
        { v: 1, t: 'A few nights' },
        { v: 2, t: 'More than half the nights' },
        { v: 3, t: 'Almost every night' }
      ],
      maxScore: 21,
      ranges: [
        { max: 6, level: 'mild', label: 'Good Sleep Quality', msg: 'Your sleep patterns appear generally healthy. Maintain good sleep hygiene and monitor any changes.' },
        { max: 13, level: 'moderate', label: 'Moderate Sleep Difficulties', msg: 'You are experiencing some sleep difficulties that may affect your daily functioning. Consider improving your sleep routine and environment.' },
        { max: 21, level: 'high', label: 'Poor Sleep Quality', msg: 'Your responses suggest significant sleep problems. Poor sleep can greatly impact mental health. Please consider speaking with a healthcare provider.' }
      ]
    },
    wellbeing: {
      title: 'General Wellbeing Check-In',
      sub: 'Over the past 2 weeks, how often have you experienced the following?',
      questions: [
        'I have felt cheerful and in good spirits',
        'I have felt calm and relaxed',
        'I have felt active and vigorous',
        'I woke up feeling fresh and rested',
        'I have been able to deal with daily hassles',
        'I have felt close to other people',
        'I have been able to make my own decisions',
        'I have felt useful and productive',
        'I have been interested in new things',
        'I have felt confident in myself',
        'I have been able to laugh and see the funny side of things',
        'I have generally enjoyed the things I do'
      ],
      options: [
        { v: 3, t: 'All of the time' },
        { v: 2, t: 'Most of the time' },
        { v: 1, t: 'Some of the time' },
        { v: 0, t: 'None of the time' }
      ],
      maxScore: 36,
      ranges: [
        { max: 12, level: 'high', label: 'Low Wellbeing', msg: 'Your wellbeing score suggests you may be struggling in several areas. This is a sign that reaching out for support could make a real difference.' },
        { max: 24, level: 'moderate', label: 'Moderate Wellbeing', msg: 'Your wellbeing is moderate. There is room for improvement in some areas. Consider focusing on self-care and talking to someone you trust.' },
        { max: 36, level: 'mild', label: 'Good Wellbeing', msg: 'Your responses suggest good overall wellbeing. Keep nurturing the positive habits and relationships that support your mental health.' }
      ]
    }
  };

  const grid = document.getElementById('assessmentGrid');
  const quizSection = document.getElementById('quizSection');
  const quizForm = document.getElementById('quizForm');
  const quizResult = document.getElementById('quizResult');
  const quizProgress = document.getElementById('quizProgress');
  const quizQuestion = document.getElementById('quizQuestion');
  const quizOptions = document.getElementById('quizOptions');
  const quizPrev = document.getElementById('quizPrev');
  const quizNext = document.getElementById('quizNext');
  const quizRetake = document.getElementById('quizRetake');
  const quizTitle = document.getElementById('quizTitle');
  const quizSub = document.getElementById('quizSub');
  const quizResultContent = document.getElementById('quizResultContent');

  let currentTest = null;
  let currentIdx = 0;
  let answers = {};

  document.querySelectorAll('.assessment-start-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const testKey = btn.getAttribute('data-test');
      startTest(testKey);
    });
  });

  function startTest(key) {
    currentTest = TESTS[key];
    currentIdx = 0;
    answers = {};
    if (!currentTest) return;
    quizTitle.textContent = currentTest.title;
    quizSub.textContent = currentTest.sub;
    grid.style.display = 'none';
    quizSection.style.display = 'block';
    quizForm.style.display = 'block';
    quizResult.style.display = 'none';
    renderQuestion();
    window.scrollTo({ top: quizSection.offsetTop - 80, behavior: 'smooth' });
  }

  function renderQuestion() {
    const q = currentTest;
    quizProgress.innerHTML = q.questions.map((_, n) => '<div class="quiz-dot' + (n < currentIdx ? ' done' : n === currentIdx ? ' current' : '') + '"></div>').join('');
    quizQuestion.innerHTML = '<h3 style="font-size:17px;">' + (currentIdx + 1) + '. ' + esc(q.questions[currentIdx]) + '</h3>';
    quizOptions.innerHTML = q.options.map(o =>
      '<label class="option-card"><input type="radio" name="sq" value="' + o.v + '"' + (answers[currentIdx] === o.v ? ' checked' : '') + ' /><span class="box">' + esc(o.t) + '</span></label>'
    ).join('');
    quizPrev.style.display = currentIdx > 0 ? 'inline-flex' : 'none';
    quizNext.textContent = currentIdx < q.questions.length - 1 ? 'Continue' : 'See my results';
    document.querySelectorAll('#quizOptions input').forEach(inp => {
      inp.addEventListener('change', () => { answers[currentIdx] = parseInt(inp.value, 10); });
    });
    if (answers[currentIdx] !== undefined) {
      const el = document.querySelector('#quizOptions input[value="' + answers[currentIdx] + '"]');
      if (el) el.checked = true;
    }
  }

  quizPrev.addEventListener('click', () => { if (currentIdx > 0) { currentIdx--; renderQuestion(); } });

  quizNext.addEventListener('click', async () => {
    if (answers[currentIdx] === undefined) { toast(getLang() === 'fr' ? 'Veuillez selectionner une reponse.' : 'Please select an answer before continuing.', 'error'); return; }
    if (currentIdx < currentTest.questions.length - 1) { currentIdx++; renderQuestion(); return; }
    showResults();
  });

  async function showResults() {
    let score = 0;
    for (const k in answers) score += answers[k];
    const ranges = currentTest.ranges;
    let result = ranges[ranges.length - 1];
    for (const r of ranges) {
      if (score <= r.max) { result = r; break; }
    }

    const pct = Math.round((score / currentTest.maxScore) * 100);
    let bannerCls = result.level === 'mild' ? 'result-low' : result.level === 'moderate' ? 'result-moderate' : 'result-high';

    const user = getUser();
    const loggedIn = user && user.id;

    quizResultContent.innerHTML =
      '<div class="result-banner ' + bannerCls + '"><span>' + esc(result.label) + '</span></div>' +
      '<p style="font-size:15px;color:var(--text-dim);max-width:520px;margin:0 auto 12px;line-height:1.7;">' + esc(result.msg) + '</p>' +
      '<p style="font-size:14px;color:var(--text-dim);margin-bottom:8px;">Score: ' + score + ' / ' + currentTest.maxScore + ' (' + pct + '%)</p>' +
      '<p class="disclaimer">This screening is based on commonly used clinical scales and is <b>not</b> a medical diagnosis. Always consult a licensed professional for a proper evaluation.</p>';

    quizForm.style.display = 'none';
    quizResult.style.display = 'block';
    window.scrollTo({ top: quizSection.offsetTop - 80, behavior: 'smooth' });

    if (loggedIn && user.role === 'patient') {
      try {
        await api('/screening', { method: 'POST', body: JSON.stringify({ testType: currentTest.title, answers, score, severity: result.level }) });
      } catch { }
    }
  }

  quizRetake.addEventListener('click', () => {
    answers = {};
    currentIdx = 0;
    quizForm.style.display = 'block';
    quizResult.style.display = 'none';
    renderQuestion();
    window.scrollTo({ top: quizSection.offsetTop - 80, behavior: 'smooth' });
  });

  const quizGetStarted = document.getElementById('quizGetStarted');
  if (quizGetStarted) {
    quizGetStarted.addEventListener('click', (e) => {
      const user = getUser();
      if (user && user.id) {
        e.preventDefault();
        window.location.href = user.role === 'professional' ? '/professional.html' : '/patient.html';
      }
    });
  }
});
