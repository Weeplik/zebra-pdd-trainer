document.addEventListener('DOMContentLoaded', () => {
  const id = new URLSearchParams(location.search).get('id');
  const quiz = Store.getQuiz(id);
  if (!quiz) {
    location.replace('setup.html');
    return;
  }

  const byId = name => document.getElementById(name);
  const action = byId('actionBtn');
  const training = quiz.settings.mode === 'training';
  let chosen = null;
  let ticker;
  let finishedInPage = false;

  function finish() {
    if (finishedInPage) return;
    clearInterval(ticker);
    quiz.finished ??= quiz.expired ? quiz.deadline : Date.now();
    try {
      Store.saveResult(quiz.result());
      finishedInPage = true;
      location.replace('result.html?id=' + encodeURIComponent(id));
    } catch (error) {
      byId('testError').textContent = error.message;
      byId('testError').classList.remove('d-none');
      action.disabled = false;
      action.textContent = 'Сохранить результат';
    }
  }

  function choose(index) {
    if (quiz.finished || quiz.answers[quiz.index] !== null || !quiz.current.options[index]) return;
    chosen = index;
    byId('answers').querySelectorAll('button').forEach((button, position) => {
      button.classList.toggle('is-selected', position === index);
      button.setAttribute('aria-pressed', String(position === index));
    });
    action.disabled = false;
  }

  function showExplanation() {
    const question = quiz.current;
    const choice = quiz.answers[quiz.index];
    const correct = choice === question.correct;
    byId('answers').querySelectorAll('button').forEach((button, index) => {
      button.disabled = true;
      button.classList.remove('is-selected');
      button.classList.toggle('is-correct', index === question.correct);
      button.classList.toggle('is-wrong', index === choice && !correct);
    });
    byId('explain').classList.toggle('explain--wrong', !correct);
    byId('explain').classList.remove('d-none');
    byId('explainTitle').textContent = correct ? 'Верно!' : 'Неверно';
    byId('explainText').textContent = question.explanation;
    byId('explainRule').replaceChildren(ruleLink(question.rule));
    action.textContent = quiz.isLast ? 'Завершить тест' : 'Далее';
    action.disabled = false;
  }

  function render() {
    const question = quiz.current;
    chosen = null;
    byId('quiz').classList.remove('d-none');
    byId('explain').classList.add('d-none');
    byId('counter').textContent = `Вопрос ${quiz.index + 1} из ${quiz.total}`;
    byId('topicTag').textContent = getTopicName(question.topic);
    byId('progressBar').style.width = 100 * quiz.index / quiz.total + '%';
    byId('progress').setAttribute('aria-valuemax', quiz.total);
    byId('progress').setAttribute('aria-valuenow', quiz.index);
    byId('questionImage').src = question.image;
    byId('questionImage').alt = question.alt;
    byId('questionText').textContent = question.text;
    byId('answers').replaceChildren(...question.options.map((option, index) => {
      const item = document.createElement('li');
      const button = createElement('button', 'answer');
      button.type = 'button';
      button.setAttribute('aria-pressed', 'false');
      button.append(createElement('span', 'answer__key', index + 1), createElement('span', '', option));
      button.addEventListener('click', () => choose(index));
      item.append(button);
      return item;
    }));
    action.textContent = 'Ответить';
    action.disabled = true;
    if (training && quiz.answers[quiz.index] !== null) showExplanation();
  }

  function advance() {
    if (quiz.isLast) {
      finish();
      return;
    }
    quiz.index += 1;
    Store.saveQuiz(quiz);
    render();
  }

  function respond() {
    try {
      if (quiz.finished || quiz.expired) return finish();
      if (quiz.answers[quiz.index] !== null) return advance();
      if (chosen === null) return;
      quiz.answer(chosen);
      if (quiz.expired && quiz.answers[quiz.index] === null) return finish();
      if (training) {
        Store.saveQuiz(quiz);
        showExplanation();
      } else {
        advance();
      }
    } catch (error) {
      byId('testError').textContent = error.message;
      byId('testError').classList.remove('d-none');
    }
  }

  function updateTimer() {
    const left = Math.max(0, Math.ceil((quiz.deadline - Date.now()) / 1000));
    byId('timer').textContent = formatTime(left);
    if (left === 0) finish();
  }

  action.addEventListener('click', respond);
  document.addEventListener('keydown', event => {
    if (document.querySelector('.modal.show') || event.repeat) return;
    if (/^[1-4]$/.test(event.key)) choose(Number(event.key) - 1);
    if (event.key === 'Enter' && !['BUTTON', 'A'].includes(document.activeElement.tagName)) {
      event.preventDefault();
      respond();
    }
  });
  // Любой переход со страницы незавершённого теста (кнопка, меню, логотип, подвал) требует подтверждения
  let exitTarget = 'index.html';
  const exitModal = bootstrap.Modal.getOrCreateInstance(byId('exitModal'));
  document.querySelectorAll('header a[href], footer a[href]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (quiz.finished || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      exitTarget = link.getAttribute('href');
      exitModal.show();
    });
  });
  byId('exitModal').addEventListener('hidden.bs.modal', () => { exitTarget = 'index.html'; });
  byId('exitConfirm').addEventListener('click', () => {
    sessionStorage.removeItem('zebra.active');
    location.assign(exitTarget);
  });

  render();
  if (quiz.finished) return finish();
  if (!training) {
    byId('timer').classList.remove('d-none');
    ticker = setInterval(updateTimer, 250);
    updateTimer();
  }
});
