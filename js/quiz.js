class Quiz {
  constructor(questions, settings) {
    this.id = crypto.randomUUID();
    this.questions = questions;
    this.settings = settings;
    this.index = 0;
    this.answers = new Array(questions.length).fill(null);
    this.started = Date.now();
    this.deadline = settings.mode === 'exam' ? this.started + questions.length * SECONDS_PER_QUESTION * 1000 : null;
    this.finished = null;
  }

  get current() { return this.questions[this.index]; }
  get total() { return this.questions.length; }
  get isLast() { return this.index === this.total - 1; }
  get expired() { return this.deadline !== null && Date.now() >= this.deadline; }

  answer(choice) {
    if (this.finished || this.expired || this.answers[this.index] !== null) return;
    if (Number.isInteger(choice) && this.current.options[choice] !== undefined) {
      this.answers[this.index] = choice;
    }
  }

  result() {
    const details = this.questions.map((question, index) => {
      const answer = this.answers[index];
      return { id: question.id, text: question.text, options: [...question.options],
        userIndex: answer, correctIndex: question.correct,
        userAnswer: question.options[answer] ?? 'Нет ответа',
        rightAnswer: question.options[question.correct], isCorrect: answer === question.correct,
        explanation: question.explanation, rule: question.rule };
    });
    const correct = details.filter(item => item.isCorrect).length;
    const percent = Math.round(correct / this.total * 100);
    return { ...this.settings, id: this.id, date: new Date(this.finished).toISOString(), total: this.total,
      correct, percent, passed: correct / this.total >= PASS_PERCENT / 100,
      timeSec: Math.round((this.finished - this.started) / 1000), details };
  }
}
