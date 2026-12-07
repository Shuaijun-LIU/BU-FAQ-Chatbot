const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path'),
  http = require('node:http');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const root = process.argv[2],
  report = process.argv[3];
if (!root || !report)
  throw new Error(
    'Usage: node scripts/verify-demo.cjs PREVIEW_PARENT REPORT_DIRECTORY'
  );
fs.mkdirSync(report, { recursive: true });
const server = http.createServer((req, res) => {
  const name = decodeURIComponent(
    new URL(req.url, 'http://localhost').pathname
  );
  if (name.includes('..')) {
    res.writeHead(400).end();
    return;
  }
  let file = path.join(root, name.endsWith('/') ? name + 'index.html' : name);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader(
    'content-type',
    {
      '.html': 'text/html',
      '.css': 'text/css',
      '.js': 'text/javascript',
      '.json': 'application/json',
      '.gif': 'image/gif',
      '.png': 'image/png'
    }[path.extname(file)] || 'application/octet-stream'
  );
  fs.createReadStream(file).pipe(res);
});
(async () => {
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  let b;
  try {
    b = await chromium.launch({ args: ['--disable-gpu'] });
    const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [],
      network = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const url =
      'http://127.0.0.1:' + server.address().port + '/BU-FAQ-Chatbot/';
    page.on('request', (r) => network.push([r.method(), r.url()]));
    page.setDefaultTimeout(4500);
    const click = async (n) =>
      page.getByRole('button', { name: n, exact: true }).click();
    const follow = async (n) =>
      page.getByRole('link', { name: n, exact: true }).first().click();
    const fill = async (n, v) => page.getByLabel(n, { exact: true }).fill(v);
    const has = async (t) =>
      page.getByText(t, { exact: true }).first().waitFor();
    const go = async (route) => {
      await page.goto(url + 'campus.html#' + route);
      await page.locator('#panel-title').waitFor();
    };
    const ask = async (q) => {
      await page.locator('#question').fill(q);
      await page.locator('#question').press('Enter');
    };
    const say = (t) => console.log('PASS ' + t);
    await page.goto(url);
    await page.screenshot({
      animations: 'disabled',
      path: path.join(report, 'home.png')
    });
    await follow('Open student agent');
    await click('Get Some Advice');
    await page.getByLabel('Topic', { exact: true }).selectOption('all');
    assert.equal(await page.locator('#questions-list button').count(), 42);
    await page
      .getByLabel('Topic', { exact: true })
      .selectOption('Registration');
    assert.equal(await page.locator('#questions-list button').count(), 7);
    await page.keyboard.press('Escape');
    const faq = JSON.parse(
      fs.readFileSync(path.join(root, 'BU-FAQ-Chatbot/data/BU_MET_FAQs.json'))
    );
    for (const f of faq) {
      const before = await page.locator('.message.bot').count();
      await ask(' ' + f.question.toUpperCase() + ' ');
      assert.equal(await page.locator('.message.bot').count(), before + 1);
      const expected = await page.evaluate((html) => {
        const t = document.createElement('template');
        t.innerHTML = html;
        return t.content.textContent;
      }, f.answer);
      const actual = await page
        .locator('.message.bot .text')
        .last()
        .textContent();
      assert.equal(actual, 'Agent: ' + expected);
    }
    assert.equal(
      await page.locator('.message.bot .text a[href^="http"]').count(),
      34
    );
    await ask('tuition');
    await click('What are the program tuition and fees?');
    say(
      '42 exact FAQ replies, 34 source links, candidate question and topic filter'
    );
    await go('account');
    await fill('Preferred name', 'Taylor');
    await click('Save changes');
    await page.reload();
    assert.equal(
      await page.getByLabel('Preferred name').inputValue(),
      'Taylor'
    );
    await go('expenses/new');
    await fill('Title', 'Sample train ticket');
    await fill('Business purpose', 'Student conference');
    await fill('Amount (USD)', '24.80');
    await fill('Demo receipt reference', 'Sample receipt 12');
    await click('Save draft');
    await click('Submit in demo');
    await click('Withdraw to draft');
    await follow('Edit draft');
    await fill('Amount (USD)', '25.80');
    await click('Save draft');
    await click('Submit in demo');
    await click('Simulate review');
    await click('Simulate approval');
    await click('Simulate payment');
    await has('Travel · $25.80 · Reimbursed');
    await page.screenshot({
      animations: 'disabled',
      path: path.join(report, 'expense.png')
    });
    await go('requests/new');
    await fill('Title', 'Independent study');
    await fill('Reason', 'Demo course selection');
    await click('Save draft');
    await click('Submit in demo');
    await click('Simulate review');
    await click('Return for changes');
    await follow('Edit draft');
    await fill('Reason', 'Revised demo study plan');
    await click('Save draft');
    await click('Submit in demo');
    await click('Simulate review');
    await click('Simulate approval');
    say(
      'profile persistence, both workflows, withdrawal, revision, approval and payment'
    );
    await go('mail');
    await has('Sample train ticket · Reimbursed');
    await follow('Read');
    await follow('Open related item');
    await has('Independent study');
    await page.evaluate(() => {
      const key = 'bu-faq.student-demo.v1';
      const account = JSON.parse(localStorage.getItem(key));
      const welcome = account.mail.find((mail) => mail.id === 'welcome');
      welcome.from = 'legacy-sender@campus.example';
      welcome.folder = 'Archive';
      localStorage.setItem(key, JSON.stringify(account));
    });
    await go('mail/Archive');
    await has('Welcome to the semester');
    await follow('Read');
    await has('From student-services@campus.example · To alex@campus.example');
    await click('Move to inbox');
    await go('mail/welcome');
    await follow('Reply');
    assert.equal(
      await page.getByLabel('To', { exact: true }).inputValue(),
      'student-services@campus.example'
    );
    await fill('Message', 'Thanks for the schedule.');
    await click('Save draft');
    await follow('Edit');
    await click('Send in demo');
    await has('Re: Welcome to the semester');
    await go('mail/welcome');
    await click('Archive');
    await follow('Read');
    await click('Move to inbox');
    await go('account');
    await page.getByRole('checkbox').uncheck();
    await click('Save changes');
    const countMail = () =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem('bu-faq.student-demo.v1')).mail.length
      );
    const beforeMail = await countMail();
    await go('clubs');
    await page.getByRole('button', { name: 'Join club' }).first().click();
    await click('RSVP');
    await go('agenda');
    await has('Student project night');
    assert.equal(await countMail(), beforeMail);
    await go('clubs');
    await click('Leave club');
    await go('agenda');
    assert.equal(
      await page.getByText('Student project night', { exact: true }).count(),
      0
    );
    await go('canvas/schema');
    await click('Mark done');
    await go('agenda');
    assert.equal(
      await page.getByText('Database schema draft', { exact: true }).count(),
      0
    );
    await go('canvas/schema');
    await click('Reopen assignment');
    await go('agenda');
    await has('Database schema draft');
    await go('canvas/project');
    await follow('Write a response');
    await fill('Your demo response', 'A sample proposal.');
    await click('Submit response in demo');
    await has('A sample proposal.');
    await follow('Revise response');
    await fill('Your demo response', 'Updated proposal.');
    await click('Submit response in demo');
    await has('Updated proposal.');
    await go('account');
    const downloading = page.waitForEvent('download');
    await click('Download my demo data');
    const downloaded = await downloading;
    assert.equal(downloaded.suggestedFilename(), 'student-demo.json');
    const snapshot = JSON.parse(fs.readFileSync(await downloaded.path()));
    assert.equal(snapshot.profile.preferred, 'Taylor');
    assert.equal(
      snapshot.canvas.find((c) => c.id === 'project').submission.text,
      'Updated proposal.'
    );
    await go('timetable/new');
    await fill('Course', 'Film seminar');
    await fill('Location', 'Demo hall');
    await click('Save class');
    await has('This class overlaps another meeting.');
    await fill('Start', '09:00');
    await fill('End', '10:00');
    await click('Save class');
    await go('agenda');
    await has('Film seminar');
    say(
      'mail compose/reply/draft/send/archive, linked mail, notifications, club RSVP, Canvas, schedule conflict and combined agenda'
    );
    await page.goto(url + 'chat.html');
    await ask('What is coming up this week?');
    await page
      .locator('.message.bot')
      .last()
      .getByText(/Film seminar/)
      .waitFor();
    await ask('What dates are coming up on Canvas?');
    await page
      .locator('.message.bot')
      .last()
      .getByRole('link', { name: 'Project conference' })
      .waitFor();
    await ask('Give me my daily briefing');
    await page
      .locator('.message.bot')
      .last()
      .getByText(/Applications and expenses awaiting review/)
      .waitFor();
    await ask('Show my account');
    await page
      .locator('.message.bot')
      .last()
      .getByText(/Taylor/)
      .waitFor();
    await ask('Show my reimbursements');
    await page
      .locator('.message.bot')
      .last()
      .getByText(/25.80 · Reimbursed/)
      .waitFor();
    await page.screenshot({
      animations: 'disabled',
      path: path.join(report, 'chat.png')
    });
    await page.setViewportSize({ width: 375, height: 667 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url + 'chat.html');
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      )
    );
    await click('Get Some Advice');
    await page
      .getByRole('button', { name: 'What assignments are due?' })
      .click();
    await page.locator('#question').press('Enter');
    await follow('Database schema draft');
    await page.screenshot({
      animations: 'disabled',
      path: path.join(report, 'canvas-mobile.png')
    });
    await go('account');
    page.once('dialog', (d) => d.accept());
    await click('Reset demo data');
    assert.equal(await page.getByLabel('Preferred name').inputValue(), 'Alex');
    await page.route('**/BU_MET_FAQs.json', (r) =>
      r.fulfill({ status: 404, body: 'missing' })
    );
    await page.goto(url + 'chat.html');
    await ask('tuition');
    await page.getByRole('button', { name: 'Retry FAQ' }).waitFor();
    await page.unroute('**/BU_MET_FAQs.json');
    await click('Retry FAQ');
    await click('What are the program tuition and fees?');
    assert.deepEqual(errors, []);
    assert.ok(
      network.every(
        ([method, address]) => method === 'GET' && address.startsWith(url)
      )
    );
    say(
      'chat reads updated records, mobile keyboard path, reduced motion, reset, FAQ failure/retry, no page errors or writes to network'
    );
  } finally {
    if (b) await b.close();
    server.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
