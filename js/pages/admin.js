document.addEventListener('DOMContentLoaded', async () => {
  const field = id => document.getElementById(id);
  const selector = field('pick');
  const form = field('questionForm');
  const fields = ['text', 'topic', 'level', 'image', 'alt', 'explanation', 'rule'];
  let bank;
  let images;
  let current;

  function notice(message, error = false) {
    field('notice').className = error ? 'alert alert-danger' : 'alert alert-success';
    field('notice').textContent = message;
  }

  function selectQuestion(question) {
    current = question?.id;
    const defaults = { topic: 'crossing', level: 'child', image: images[0]?.image, alt: images[0]?.alt };
    for (const key of fields) field(key).value = question?.[key] ?? defaults[key] ?? '';
    for (let index = 0; index < 4; index += 1) {
      field('opt' + index).value = question?.options[index] ?? '';
      field('right' + index).checked = index === (question?.correct ?? 0);
    }
    selector.value = current ?? '';
    field('remove').disabled = current === undefined;
  }

  function refresh(id) {
    selector.replaceChildren(new Option('Новый вопрос', ''), ...bank.map(question => new Option(question.text, question.id)));
    selectQuestion(bank.find(question => question.id === id) ?? bank[0]);
  }

  for (const topic of TOPICS) field('topic').add(new Option(topic.name, topic.id));
  for (let index = 0; index < 4; index += 1) {
    const row = createElement('div', 'input-group mb-2');
    const label = createElement('label', 'input-group-text');
    const radio = createElement('input', 'form-check-input mt-0');
    radio.id = 'right' + index;
    radio.type = 'radio';
    radio.name = 'correct';
    radio.value = index;
    radio.setAttribute('aria-label', 'Вариант ' + (index + 1) + ' правильный');
    label.append(radio);
    const input = createElement('input', 'form-control');
    input.id = 'opt' + index;
    input.maxLength = 280;
    input.required = index < 2;
    input.setAttribute('aria-label', 'Вариант ' + (index + 1));
    row.append(label, input);
    field('options').append(row);
  }

  try {
    const initial = await loadInitialBank();
    bank = Store.getBank() ?? initial;
    images = [...new Map(initial.map(question => [question.image, question])).values()];
    field('image').replaceChildren(...images.map(question => new Option(question.alt, question.image)));
    refresh();
    field('editor').classList.remove('d-none');
  } catch (error) {
    notice(error.message, true);
    return;
  }

  selector.addEventListener('change', () => selectQuestion(bank.find(question => String(question.id) === selector.value)));
  field('add').addEventListener('click', () => {
    selectQuestion();
    field('text').focus();
  });
  field('image').addEventListener('change', () => {
    field('alt').value = images.find(question => question.image === field('image').value)?.alt ?? '';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const inputs = [0, 1, 2, 3].map(index => field('opt' + index).value.trim());
    const choice = Number(form.elements.correct.value);
    const options = inputs.filter(Boolean);
    if (!inputs[choice] || options.length < 2 || new Set(options).size !== options.length) {
      notice('Заполните минимум два разных варианта и отметьте верный.', true);
      return;
    }
    const question = Object.fromEntries(fields.map(key => [key, field(key).value.trim()]));
    if (fields.some(key => !question[key])) {
      notice('Заполните все поля вопроса.', true);
      return;
    }
    question.id = current ?? crypto.randomUUID();
    question.options = options;
    question.correct = inputs.slice(0, choice).filter(Boolean).length;
    try {
      const next = [ ...bank.filter(item => item.id !== question.id), question ];
      Store.saveBank(next);
      bank = next;
      refresh(question.id);
      notice('Вопрос сохранён в этом браузере.');
    } catch (error) {
      notice(error.message, true);
    }
  });
  field('remove').addEventListener('click', () => {
    if (current === undefined || !confirm('Удалить выбранный вопрос из банка этого браузера?')) return;
    try {
      const next = bank.filter(question => question.id !== current);
      Store.saveBank(next);
      bank = next;
      refresh();
      notice('Вопрос удалён из банка этого браузера.');
    } catch (error) {
      notice(error.message, true);
    }
  });
});
