const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const page = fs.readFileSync(path.resolve(__dirname, '../_pages/about.md'), 'utf8');
const root = path.resolve(__dirname, '..');
const news = page.split('<div class="news-timeline">')[1].split('</div>\n\n<h1 id="-publications"')[0];
const evoNews = news.split('<div class="news-item news-item--featured">').find((item) => item.includes('>EvoMemBench</a>'));
const publications = page.split('<div class="paper-list">')[1];
const evoPaper = publications.split('<article class="paper-item">').find((item) => item.includes('id="bibtex-evomembench26"'));

test('EvoMemBench acceptance is featured in News', () => {
  assert.ok(evoNews, 'the EvoMemBench News item is missing');
  assert.match(evoNews, /<div class="news-date">2026\.09<\/div>/);
  assert.match(
    evoNews,
    /<a href="https:\/\/arxiv\.org\/abs\/2605\.18421">EvoMemBench<\/a>/,
  );
  assert.match(evoNews, /NeurIPS 2026 Evaluations &amp; Datasets Track/);
  assert.equal((news.match(/news-item--featured/g) || []).length, 3);
});

test('EvoMemBench lists one owner asterisk', () => {
  assert.ok(evoPaper, 'the EvoMemBench publication is missing');
  assert.match(
    evoPaper,
    /EvoMemBench: Benchmarking Agent Memory from a Self-Evolving Perspective/,
  );
  assert.match(
    evoPaper,
    /Yuyao Wang, <strong>Zhongjian Zhang\*<\/strong>, Mo Chi, Kaichi Yu, Yuhan Li, Miao Peng, Bing Tong, Chen Zhang, Yan Zhou, Jia Li/,
  );
  assert.doesNotMatch(evoPaper, /Yuyao Wang\*/);
  assert.equal((evoPaper.match(/Zhongjian Zhang\*/g) || []).length, 1);
  assert.match(evoPaper, /<div class="paper-meta">NeurIPS'26 · Evaluations &amp; Datasets Track<\/div>/);
  assert.match(evoPaper, /href="https:\/\/arxiv\.org\/abs\/2605\.18421">Paper<\/a>/);
  assert.match(evoPaper, /href="https:\/\/github\.com\/DSAIL-Memory\/EvoMemBench">Code<\/a>/);
  assert.match(evoPaper, /data-bibtex="bibtex-evomembench26"/);
  assert.match(evoPaper, /@article\{wang2026evomembench,/);
});

test('Publications heading explains the owner asterisk', () => {
  assert.match(
    page,
    /<span class="section-heading__text">Publications<\/span><span class="section-heading__note">\* Equal contribution<\/span>/,
  );

  for (const relativePath of ['assets/css/main.scss', '_includes/head/custom.html']) {
    const css = fs.readFileSync(path.join(root, relativePath), 'utf8');
    assert.match(
      css,
      /\.section-heading__note\s*\{[^}]*margin-left:\s*auto;[^}]*font-size:\s*0\.68rem;[^}]*font-weight:\s*400;[^}]*color:/,
      `${relativePath} is missing the compact heading note`,
    );
    assert.match(
      css,
      /\[data-theme="dark"\] \.section-heading__note\s*\{[^}]*color:/,
      `${relativePath} is missing the dark heading note color`,
    );
    assert.match(
      css,
      /@media \(max-width:\s*480px\)[\s\S]*?\.section-heading__note\s*\{[^}]*font-size:\s*0\.62rem;/,
      `${relativePath} is missing the mobile heading note size`,
    );
  }
});
