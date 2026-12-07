// Банк вопросов: загрузка, справочники тем и формирование набора вопросов
const QUESTIONS_PER_TEST = 10;
const PASS_PERCENT = 80; // порог прохождения теста, %
const SECONDS_PER_QUESTION = 60; // время на один вопрос в режиме экзамена

const TOPICS = [
  { id: 'crossing', name: 'Переход проезжей части' },
  { id: 'signals', name: 'Сигналы светофора и регулировщика' },
  { id: 'signs', name: 'Знаки и разметка для пешеходов' },
  { id: 'sidewalk', name: 'Тротуары и обочины' },
  { id: 'living', name: 'Жилые зоны и дворы' },
  { id: 'transport', name: 'Остановки и посадка в транспорт' },
  { id: 'night', name: 'Тёмное время суток' },
];

const MODES = { training: 'Обучение', exam: 'Экзамен' };
const LEVELS = { child: 'Детский', adult: 'Взрослый' };

const getTopicName = (id) => {
  if (id === 'all') return 'Все темы';
  if (id === 'mistakes') return 'Работа над ошибками';
  const topic = TOPICS.find((item) => item.id === id);
  return topic ? topic.name : id;
};


async function loadInitialBank() {
  const response = await fetch('data/questions.json');
  if (!response.ok) throw new Error('Не удалось прочитать банк вопросов.');
  return response.json();
}

async function loadQuestions() {
  const editedBank = Store.getBank();
  return Array.isArray(editedBank) ? editedBank : loadInitialBank();
}

function filterQuestions(bank, { topic, level }) {
  return bank.filter(question => (topic === 'all' || question.topic === topic)
    && (level === 'adult' || question.level === 'child'));
}

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const position = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[position]] = [shuffled[position], shuffled[index]];
  }
  return shuffled;
}

function buildTest(bank, settings) {
  const pool = settings.ids ? bank.filter(question => settings.ids.includes(question.id)) : filterQuestions(bank, settings);
  return shuffle(pool).slice(0, QUESTIONS_PER_TEST).map(question => {
    const options = shuffle(question.options);
    return { ...question, options, correct: options.indexOf(question.options[question.correct]) };
  });
}
