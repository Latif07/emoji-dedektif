import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox','--disable-gpu'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto((process.env.APP_URL || 'http://127.0.0.1:8080/'), { waitUntil: 'networkidle0' });
await page.waitForSelector('.cat');
// open countries
const cats = await page.$$('.cat');
await cats[1].click(); // Ülkeler
await page.waitForSelector('#clue');
const clueHtml = await page.$eval('#clue', el => el.innerHTML);
const isFlag = clueHtml.includes('<img');
let imgOk = null;
if (isFlag) imgOk = await page.$eval('#clue img', img => img.complete && img.naturalWidth > 0);
// answer 3 rounds, track no repeats
const seen = [];
for (let i = 0; i < 3; i++) {
  seen.push(await page.$eval('#clue', el => el.innerHTML));
  await page.click('.opt');
  await page.waitForSelector('#next-btn:not([hidden])');
  const fb = await page.$eval('#feedback', el => el.textContent);
  console.log('feedback', i, fb.slice(0, 60));
  await page.click('#next-btn');
}
const score = await page.$eval('#score-line', el => el.textContent);
await page.click('#back-btn');
await page.waitForSelector('#menu.active');
const best = await page.$eval('#cat-grid', el => el.textContent);
console.log({ isFlag, imgOk, score, best: best.slice(0, 80), errors });
await browser.close();
