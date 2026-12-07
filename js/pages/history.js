// Страница «Мои результаты»: сводка, таблица попыток, фильтр по теме и очистка истории
document.addEventListener('DOMContentLoaded', () => {
  const content = document.getElementById('historyContent');
  const empty = document.getElementById('historyEmpty');
  const rows = document.getElementById('historyRows');
  const filter = document.getElementById('historyFilter');

  let history = Store.getHistory();
  const warning=document.getElementById('storageWarning');
  const renderRows = (attempts) => {
    rows.replaceChildren();
    attempts.forEach((attempt) => {
      const row = document.createElement('tr');
      const status = createElement('span', `tag ${attempt.passed ? 'tag--success' : 'tag--danger'}`, attempt.passed ? 'пройден' : 'не пройден');
      const statusCell = document.createElement('td');
      statusCell.append(status);
      const cell=createElement('td','');
      if (attempt.id && Array.isArray(attempt.details)) {
        const link = createElement('a', '', formatDate(attempt.date));
        link.href = 'result.html?id=' + encodeURIComponent(attempt.id);
        cell.append(link);
      } else {
        cell.textContent = formatDate(attempt.date);
      }
      row.append(
        cell,
        createElement('td', '', attempt.name || '—'),
        createElement('td', '', getTopicName(attempt.topic)),
        createElement('td', '', MODES[attempt.mode]),
        createElement('td', '', LEVELS[attempt.level]),
        createElement('td', '', `${attempt.correct} из ${attempt.total} (${attempt.percent} %)`),
        statusCell,
      );
      rows.append(row);
    });
  };

  const render = () => {
    empty.classList.toggle('d-none', history.length > 0);
    content.classList.toggle('d-none', history.length === 0);
    if (!history.length) return;

    // Сводка по всем попыткам
    const percents = history.map((attempt) => attempt.percent);
    const average = Math.round(percents.reduce((sum, value) => sum + value, 0) / percents.length);
    document.getElementById('statCount').textContent = history.length;
    document.getElementById('statAvg').textContent = `${average} %`;
    document.getElementById('statBest').textContent = `${Math.max(...percents)} %`;

    // В фильтре только те темы, по которым есть попытки
    const current = filter.value || 'any';
    const topics = [...new Set(history.map((attempt) => attempt.topic))];
    filter.replaceChildren(new Option('Все попытки', 'any'));
    topics.forEach((id) => filter.append(new Option(getTopicName(id), id)));
    filter.value = topics.includes(current) ? current : 'any';

    renderRows(filter.value === 'any' ? history : history.filter((attempt) => attempt.topic === filter.value));
  };

  filter.addEventListener('change', render);

  document.getElementById('clearConfirm').addEventListener('click', () => {
    try {Store.clearHistory(); history = [];} catch(e){warning.textContent=e.message;warning.classList.remove('d-none');return;}
    bootstrap.Modal.getInstance(document.getElementById('clearModal')).hide();
    render();
  });

  render();
});
