import { copyFileSync, cpSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';

const bank = JSON.parse(readFileSync('data/questions.json', 'utf8'));
if (new Set(bank.map(question => question.id)).size !== bank.length) {
  throw new Error('В банке есть повторяющиеся номера заданий.');
}
for (const question of bank) {
  if (!question.options[question.correct]) throw new Error('Нет правильного ответа: ' + question.id);
  readFileSync(question.image);
}

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/vendor/inter', { recursive: true });
for (const file of readdirSync('.').filter(name => name.endsWith('.html'))) {
  copyFileSync(file, 'dist/' + file);
}
for (const directory of ['css', 'data', 'img', 'js']) cpSync(directory, 'dist/' + directory, { recursive: true });

const bootstrap = 'node_modules/bootstrap';
copyFileSync(bootstrap + '/dist/css/bootstrap.min.css', 'dist/vendor/bootstrap.min.css');
copyFileSync(bootstrap + '/dist/js/bootstrap.bundle.min.js', 'dist/vendor/bootstrap.bundle.min.js');
copyFileSync(bootstrap + '/LICENSE', 'dist/vendor/Bootstrap-LICENSE.txt');
const inter = 'node_modules/@fontsource-variable/inter';
copyFileSync(inter + '/index.css', 'dist/vendor/inter/index.css');
copyFileSync(inter + '/LICENSE', 'dist/vendor/inter/LICENSE');
cpSync(inter + '/files', 'dist/vendor/inter/files', {
  recursive: true, filter: path => path.endsWith('/files') || /-wght-normal\.woff2$/.test(path),
});
console.log(`Статическая сборка: ${bank.length} вопросов.`);
