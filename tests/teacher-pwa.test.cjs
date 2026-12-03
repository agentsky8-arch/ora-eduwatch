const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..');
const teacherHtml = fs.readFileSync(path.join(root, 'teacher.html'), 'utf8');
const serviceWorker = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const teacherManifest = JSON.parse(fs.readFileSync(path.join(root, 'teacher.webmanifest'), 'utf8'));
const appManifest = JSON.parse(fs.readFileSync(path.join(root, 'app.webmanifest'), 'utf8'));

test('teacher page links the install manifest and registers offline support', () => {
  assert.match(teacherHtml, /<link\s+rel="manifest"\s+href="\.\/teacher\.webmanifest"/);
  assert.match(teacherHtml, /navigator\.serviceWorker\.register\('\.\/sw\.js'\)/);
});

test('teacher app header does not link to the school dashboard', () => {
  const header = teacherHtml.match(/<header\b[^>]*>([\s\S]*?)<\/header>/);
  assert.ok(header);
  assert.doesNotMatch(header[1], /<a\b|School dashboard/);
});

test('teacher installation opens the teacher dashboard without changing the main app target', () => {
  assert.equal(teacherManifest.start_url, './teacher.html');
  assert.equal(teacherManifest.scope, './');
  assert.equal(appManifest.start_url, './Ora%20EduWatch.html');
});

test('main app launch redirect points to the dashboard file', () => {
  assert.match(indexHtml, /url=Ora%20EduWatch\.html/);
  assert.ok(fs.existsSync(path.join(root, 'Ora EduWatch.html')));
});

test('service worker precaches the teacher dashboard', () => {
  assert.match(serviceWorker, /'\.\/teacher\.html'/);
  assert.match(serviceWorker, /'\.\/teacher\.webmanifest'/);
  assert.match(serviceWorker, /'\.\/Ora%20EduWatch\.html'/);
});

test('service worker leaves API requests network-only', () => {
  assert.match(serviceWorker, /requestUrl\.pathname\.startsWith\('\/api\/'\)/);
});
