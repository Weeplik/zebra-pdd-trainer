// Страница результата: итог теста, разбор ошибок и повторное прохождение по ошибкам
document.addEventListener('DOMContentLoaded', () => {
  const id = new URLSearchParams(location.search).get('id');
  const result = Store.getHistory().find(item => item.id === id && Array.isArray(item.details));

  if (!result) {
    document.getElementById('noResult').classList.remove('d-none');
    return;
  }

  const mistakes = result.details.filter((item) => !item.isCorrect);

  document.getElementById('resultTitle').textContent = result.name
    ? `${result.name}, вот ваш результат`
    : 'Результат теста';
  document.getElementById('scoreValue').textContent = `${result.correct} из ${result.total}`;
  document.getElementById('scorePercent').textContent = `${result.percent} %`;
  document.getElementById('score').classList.toggle('score--fail', !result.passed);

  const status = document.getElementById('statusTag');
  status.textContent = result.passed ? 'Тест пройден' : 'Тест не пройден';
  status.classList.add(result.passed ? 'tag--success' : 'tag--danger');

  document.getElementById('resultMeta').textContent = [
    getTopicName(result.topic),
    `режим «${MODES[result.mode]}»`,
    `уровень «${LEVELS[result.level]}»`,
    `время ${formatTime(result.timeSec)}`,
  ].join(' · ');

  const list = document.getElementById('mistakes');
  const retryButton = document.getElementById('retryMistakes');

  if (!mistakes.length) {
    // Ошибок нет: вместо разбора показываем поздравление
    document.getElementById('mistakesTitle').textContent = 'Отличный результат!';
    list.append(createElement('p', 'lead', 'Вы ответили верно на все вопросы. Попробуйте другую тему или режим экзамена.'));
    retryButton.classList.add('d-none');
  }

  mistakes.forEach((item, index) => {
    const card = createElement('article', 'mistake');
    card.append(createElement('h3', 'h5', `${index + 1}. ${item.text}`));

    const userAnswer = createElement('p', 'mistake__answer mistake__answer--user mb-2');
    userAnswer.append(createElement('strong', '', 'Ваш ответ: '), item.userAnswer);
    const rightAnswer = createElement('p', 'mistake__answer mistake__answer--right mb-2');
    rightAnswer.append(createElement('strong', '', 'Правильный ответ: '), item.rightAnswer);

    card.append(userAnswer, rightAnswer);
    if (Array.isArray(item.options)) {
      // Варианты в том порядке, в каком их видел участник в этой попытке
      const options = createElement('ol', 'mistake__options small text-secondary mb-2');
      item.options.forEach((option, position) => {
        const mark = position === item.correctIndex ? ' — верный' : position === item.userIndex ? ' — ваш ответ' : '';
        options.append(createElement('li', '', option + mark));
      });
      card.append(options);
    }
    if (item.explanation) card.append(createElement('p', 'mb-2', item.explanation));
    card.append(ruleLink(item.rule));
    list.append(card);
  });

  // Новый тест только из вопросов с ошибками, всегда в режиме обучения
  retryButton.addEventListener('click', async () => {
    retryButton.disabled=true;
    try {
      const settings = { topic: 'mistakes', mode: 'training', level: result.level, name: result.name,
        ids: mistakes.map(item => item.id) };
      const questions = buildTest(await loadQuestions(), settings);
      if (!questions.length) throw new Error('Этих заданий больше нет в текущем банке.');
      const id = Store.start(questions, settings);
      location.assign('test.html?id=' + encodeURIComponent(id));
    } catch (error) {
      retryButton.disabled = false;
      list.prepend(createElement('p', 'alert alert-danger', error.message));
    }
  });

  document.getElementById('result').classList.remove('d-none');
});
