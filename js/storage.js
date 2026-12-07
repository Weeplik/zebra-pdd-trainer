const HISTORY_KEY = 'zebra.history';
const HISTORY_LIMIT = 50;
const BANK_KEY = 'zebra.bank';

const Store = {
  read(storage, key, fallback = null) {
    try {
      return JSON.parse(storage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },

  write(storage, key, value) {
    try {
      storage.setItem(key, JSON.stringify(value));
    } catch {
      throw new Error('Хранилище браузера недоступно. Проверьте настройки или освободите место.');
    }
  },

  getSettings() {
    return this.read(sessionStorage, 'zebra.settings');
  },

  start(questions, settings) {
    const quiz = new Quiz(questions, settings);
    this.write(sessionStorage, 'zebra.settings', settings);
    this.saveQuiz(quiz);
    return quiz.id;
  },

  saveQuiz(quiz) {
    this.write(sessionStorage, 'zebra.active', quiz);
  },

  getQuiz(id) {
    const data = this.read(sessionStorage, 'zebra.active');
    return data?.id === id ? Object.assign(new Quiz(data.questions, data.settings), data) : null;
  },

  getHistory() {
    const history = this.read(localStorage, HISTORY_KEY, []);
    return Array.isArray(history) ? history : [];
  },

  saveResult(result) {
    const history = this.getHistory();
    if (history.some(item => item.id === result.id)) return;
    this.write(localStorage, HISTORY_KEY, [result, ...history].slice(0, HISTORY_LIMIT));
  },

  clearHistory() {
    this.write(localStorage, HISTORY_KEY, []);
  },

  getBank() {
    return this.read(localStorage, BANK_KEY);
  },

  saveBank(bank) {
    this.write(localStorage, BANK_KEY, bank);
  },
};
