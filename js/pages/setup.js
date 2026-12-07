// Страница настройки теста: выбор темы, режима, уровня сложности и имени
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('setupForm');
  const topicSelect = document.getElementById('topic');
  const nameInput = document.getElementById('userName');
  const info = document.getElementById('setupInfo');
  const errorBox = document.getElementById('setupError');
  const errorText = document.getElementById('setupErrorText');
  const retryButton = document.getElementById('retryLoad');
  const startButton = document.getElementById('startBtn');
  let bank = [];

  // Список тем: «Все темы» и семь тем из справочника
  [{ id: 'all', name: 'Все темы' }, ...TOPICS].forEach((topic) => {
    topicSelect.append(new Option(topic.name, topic.id));
  });

  // Тема может прийти в адресе страницы: setup.html?topic=signals
  const topicFromUrl = new URLSearchParams(window.location.search).get('topic');
  if (TOPICS.some((topic) => topic.id === topicFromUrl)) {
    topicSelect.value = topicFromUrl;
  }

  // Подставляем прошлые настройки пользователя
  const saved = Store.getSettings();
  if (saved) {
    nameInput.value = saved.name || '';
    if (!topicFromUrl && saved.topic !== 'mistakes') topicSelect.value = saved.topic;
    form.elements.mode.value = saved.mode;
    form.elements.level.value = saved.level;
  }

  const showError = (message, withRetry = false) => {
    errorText.textContent = message;
    errorBox.classList.remove('d-none');
    retryButton.classList.toggle('d-none', !withRetry);
  };

  const readSettings = () => ({
    topic: topicSelect.value,
    mode: form.elements.mode.value,
    level: form.elements.level.value,
    name: nameInput.value.trim().slice(0, 30),
  });

  // Показывает, сколько вопросов будет в тесте при выбранных параметрах
  const updateInfo = () => {
    const settings = readSettings();
    const count = Math.min(filterQuestions(bank, settings).length, QUESTIONS_PER_TEST);
    const minutes = Math.ceil((count * SECONDS_PER_QUESTION) / 60);
    info.textContent = settings.mode === 'exam'
      ? `В тесте ${count} ${plural(count, ['вопрос', 'вопроса', 'вопросов'])}, время — ${minutes} мин`
      : `В тесте ${count} ${plural(count, ['вопрос', 'вопроса', 'вопросов'])}`;
  };

  const load = async () => {
    errorBox.classList.add('d-none');
    startButton.disabled = true;
    try {
      bank = await loadQuestions();
      startButton.disabled = false;
      updateInfo();
    } catch (error) {
      showError('Не удалось загрузить вопросы. Проверьте подключение к интернету.', true);
    }
  };

  form.addEventListener('change', updateInfo);
  retryButton.addEventListener('click', load);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const settings = readSettings();
    if (filterQuestions(bank, settings).length === 0) {
      showError('В этой теме пока нет вопросов выбранного уровня. Выберите «Все темы».');
      return;
    }
    try {
      startButton.disabled = true;
      const id = Store.start(buildTest(bank, settings), settings);
      window.location.href = 'test.html?id=' + encodeURIComponent(id);
    } catch (e) { showError(e.message); startButton.disabled = false; }
  });

  load();
});
