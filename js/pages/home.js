// Главная страница: карточки тем и количество вопросов в банке
document.addEventListener('DOMContentLoaded', async () => {
  const list = document.getElementById('topicList');
  let bank = [];
  try {
    bank = await loadQuestions();
    document.getElementById('factQuestions').textContent = bank.length;
  } catch (error) {
    // без банка вопросов карточки тем показываются без счётчика
  }

  TOPICS.forEach((topic) => {
    const count = bank.filter((question) => question.topic === topic.id).length;
    const column = createElement('div', 'col-sm-6 col-lg-3');
    const card = createElement('a', 'card-z card-z--link h-100');
    card.href = `setup.html?topic=${topic.id}`;

    const icon = createElement('img', 'topic-icon');
    icon.src = `img/topics/${topic.id}.svg`;
    icon.alt = '';
    icon.width = 56;
    icon.height = 56;

    card.append(icon, createElement('h3', 'h5', topic.name));
    if (count) {
      card.append(createElement('p', 'caption mb-0', `${count} ${plural(count, ['вопрос', 'вопроса', 'вопросов'])}`));
    }
    column.append(card);
    list.append(column);
  });
});
