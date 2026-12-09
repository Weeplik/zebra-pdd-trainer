// Общие вспомогательные функции для всех страниц

// Секунды -> «мм:сс»
function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

// Дата в привычном формате «16.11.2026, 14:05»
function formatDate(isoString) {
  return new Date(isoString).toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

// Создаёт элемент с классом и текстом (текст вставляется безопасно, через textContent)
function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

// Склонение слова после числа: plural(3, ['вопрос', 'вопроса', 'вопросов'])
function plural(number, forms) {
  const n = Math.abs(number) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return forms[2];
  if (n1 > 1 && n1 < 5) return forms[1];
  if (n1 === 1) return forms[0];
  return forms[2];
}

// Мобильное меню закрывается после перехода по ссылке
document.addEventListener('DOMContentLoaded', () => {
  const menu = document.getElementById('mainMenu');
  if (!menu) return;
  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      if (menu.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(menu).hide();
      }
    });
  });
});
const sourceSections = {
  '1':'5894b193fda5648afe1c1a5e70c028f25cd29099','4':'1736bcf22f8e05f9d3db535f6d084651bad887a4',
  '5':'ebac29ce89bbf83c3390095a126a259f746a0cb8','6':'4b7a10a56ed37080fc96999db5f3db6f3aa58cc6',
  '8':'2fdfa8559de67744dab415a31c1f987bc016016b','10':'803907f6876a655f77995888208488d4bfccf247',
  '17':'4a197256b71d80d3468ba394e252f791d3066874','24':'b11240808fefa9a32c03b5b7c81829af379a790e',
  sign1:'b284ec5e9ad7be3925387bbb60d7916447e5f3fe',sign3:'bf1f4781b8aa1172e9993c89c36db0dcdc88c495',
  sign4:'cfcce287ebd89cee09dc5b780337286c556b0978',sign5:'abf54a3a53893a59aab95ff7cfb06d2ce2b47435',
  sign6:'8e2220e5b0d5072a22fdce5e3294847b0c673773',line:'8b4d779e30a40c4f48df8edd7c7d2e1a12e91d77'
};
// Ссылка на источник: у КонсультантПлюс отдельные адреса есть только у разделов,
// поэтому подпись называет и пункт, и раздел, который откроется.
// Составная ссылка («п. 6.2, 4.5 ПДД») делится на переходы по разделам.
const SIGN_GROUPS = { '1': 'прил. 1, предупреждающие знаки', '3': 'прил. 1, запрещающие знаки',
  '4': 'прил. 1, предписывающие знаки', '5': 'прил. 1, знаки особых предписаний',
  '6': 'прил. 1, информационные знаки' };
function sourceUrl(key) {
  return 'https://www.consultant.ru/document/cons_doc_LAW_2709/' + (sourceSections[key] ? sourceSections[key] + '/' : '');
}
function ruleParts(rule) {
  const kind = rule.startsWith('знак') ? 'sign' : rule.startsWith('разметка') ? 'line' : 'point';
  const numbers = rule.match(/\d+(?:\.\d+)*(?:[–-]\d+(?:\.\d+)*)?/g) || [];
  const groups = new Map();
  numbers.forEach((number) => {
    const head = number.split('.')[0];
    const key = kind === 'sign' ? 'sign' + head : kind === 'line' ? 'line' : head;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(number);
  });
  return [...groups].map(([key, list]) => {
    const many = list.length > 1;
    const head = list[0].split('.')[0];
    const label = kind === 'sign' ? `${many ? 'знаки' : 'знак'} ${list.join(', ')}`
      : kind === 'line' ? `разметка ${list.join(', ')}` : `${many ? 'пп.' : 'п.'} ${list.join(', ')} ПДД`;
    const place = kind === 'sign' ? (SIGN_GROUPS[head] || 'прил. 1') : kind === 'line' ? 'прил. 2' : `раздел ${head}`;
    return { label, place, href: sourceUrl(key) };
  });
}
function ruleLink(rule) {
  const box = createElement('span', 'rule-links');
  ruleParts(rule).forEach(({ label, place, href }) => {
    const link = createElement('a', 'tag', `${label} (${place}) ↗`);
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener';
    link.title = `Откроется ${place} в КонсультантПлюс, найдите ${label}`;
    box.append(link);
  });
  return box;
}
document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('.accordion .tag').forEach(tag=>tag.replaceWith(ruleLink(tag.textContent)));
});
