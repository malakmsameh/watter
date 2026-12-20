// Run after npm run build. Requires Playwright and installed Chrome.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const root = path.resolve(__dirname, '../..')
async function check(browser, mobile) {
  const page = await browser.newPage({
    viewport: mobile
      ? { width: 375, height: 812 }
      : { width: 1440, height: 900 },
    hasTouch: mobile,
    isMobile: mobile,
  })
  page.setDefaultTimeout(4000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('requestfailed', (request) => {
    const url = new URL(request.url())
    if (url.hostname === 'wattar.test' && url.pathname !== '/favicon.svg') {
      errors.push(`Request failed: ${request.url()}`)
    }
  })
  page.on('response', (response) => {
    if (new URL(response.url()).hostname === 'wattar.test' && response.status() >= 400) {
      errors.push(`HTTP ${response.status()}: ${response.url()}`)
    }
  })
  let completed = false
  let editing = false
  const lesson = {
    id: 1,
    title: 'خطواتك الأولى',
    description: 'تعرّف إلى النغمات الأساسية.',
    content: 'محتوى موسيقي للكبار',
    group_notes: { kids: 'اعزف نغمة دو', teen: 'كرّر النغمات بإيقاع ثابت' },
    order: 1,
    content_type: 'video',
    practice_piano: true,
    youtube_id: '4__cIAvrWHw',
    piano_octave: 4,
    materials: [],
    status: 'published',
    preview: true,
  }
  await page.route('**/*', (route) => {
    const req = route.request()
    const url = new URL(req.url())
    const p = url.pathname
    if (url.hostname !== 'wattar.test') return route.abort()
    if (p.startsWith('/api/')) {
      if (p.endsWith('/progress')) completed = req.postDataJSON().is_completed
      const items = [
        { ...lesson, completed },
        { id: 2, title: 'Chords', order: 2, locked: true },
      ]
      const data = p.endsWith('/learning')
        ? {
            course: { title: 'أساسيات البيانو' },
            can_manage: editing,
            role: editing ? 'instructor' : 'student',
            has_access: editing,
            lessons: items,
            resume_id: 1,
            enrollment_id: 5,
            total_lessons: 2,
            completed_lessons: +completed,
            completion_percentage: completed ? 50 : 0,
          }
        : p.endsWith('/lessons')
          ? items
          : p.endsWith('/1')
            ? lesson
            : { locale: 'en' }
      return route.fulfill({ json: { data, last_page: 1 } })
    }
    const file = p.startsWith('/wattar/')
      ? p
      : p === '/favicon.svg' || p === '/icons.svg'
        ? 'frontend/dist' + p
        : 'frontend/dist' + (p.startsWith('/assets/') ? p : '/index.html')
    return route.fulfill({ path: path.join(root, file) })
  })
  await page.addInitScript(() => {
    window.voices = []
    const start = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (...args) {
      window.voices.push(this.frequency.value)
      this.addEventListener('ended', () =>
        window.voices.splice(window.voices.indexOf(this.frequency.value), 1),
      )
      return start.apply(this, args)
    }
  })
  async function fits() {
    await page.evaluate(() => document.fonts.ready)
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      page.url(),
    )
  }
  const base = 'http://wattar.test'
  await page.goto(base)
  await page.locator('h1').first().waitFor()
  await fits()
  await page.goto(base + '/courses/1/learn')
  const key = page.locator('[data-note="60"]')
  await page
    .locator('iframe[src*="youtube-nocookie.com/embed/4__cIAvrWHw"]')
    .waitFor()
  assert.equal(await key.count(), 0)
  await page.getByText('الدروس الثلاثة الأولى مجانية').waitFor()
  await page.getByText('محتوى موسيقي للكبار').waitFor()
  await page.getByText('أطفال · 5–12').click()
  await page.getByText('اعزف نغمة دو').waitFor()
  await page.getByText('يافعون · 13–18').click()
  await page.goto(base + '/courses/1/learn')
  await page.getByText('كرّر النغمات بإيقاع ثابت').waitFor()
  await page.getByText('بالغون · 19+').click()
  await page.locator('.practice button').click()
  await key.waitFor()
  await key.scrollIntoViewIfNeeded()
  await fits()
  const pianoKeys = page.locator('.ReactPiano__Key')
  assert.equal(await pianoKeys.count(), 13)
  for (const pianoKey of await pianoKeys.all()) {
    assert.equal(await pianoKey.getAttribute('role'), 'button')
    assert.equal(await pianoKey.getAttribute('tabindex'), '0')
    assert.match(await pianoKey.getAttribute('aria-label'), /مفتاح/)
    assert.ok(await pianoKey.getAttribute('aria-keyshortcuts'))
  }
  assert.equal(await pianoKeys.first().getAttribute('aria-keyshortcuts'), 'a Enter Space')
  async function sound() {
    await page.waitForFunction(() => window.voices.length === 1)
    assert(
      Math.abs((await page.evaluate(() => window.voices[0])) - 261.63) < 0.1,
    )
    assert.equal(await page.locator('.ReactPiano__Key--active').count(), 1)
  }
  async function quiet() {
    await page.waitForFunction(() => window.voices.length === 0)
    assert.equal(await page.locator('.ReactPiano__Key--active').count(), 0)
  }
  await page.keyboard.down('a')
  await sound()
  await page.keyboard.up('a')
  await quiet()
  await pianoKeys.first().focus()
  await page.keyboard.down('Space')
  await sound()
  assert.equal(await pianoKeys.first().getAttribute('aria-pressed'), 'true')
  await page.keyboard.up('Space')
  await quiet()
  await pianoKeys.first().focus()
  await page.keyboard.down('Enter')
  await sound()
  await page.getByLabel('الأوكتاف').focus()
  await quiet()
  await page.keyboard.up('Enter')
  await page.keyboard.down('a')
  await page.keyboard.down('w')
  await page.waitForFunction(() => window.voices.length === 2)
  assert.equal(await page.locator('.ReactPiano__Key--active').count(), 2)
  await page.keyboard.up('a')
  await page.waitForFunction(() => window.voices.length === 1)
  await page.keyboard.up('w')
  await quiet()
  if (mobile) {
    const cdp = await page.context().newCDPSession(page)
    const box = await key.boundingBox()
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: box.x + box.width / 2, y: box.y + 3 }],
    })
    await sound()
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    })
  } else {
    await key.hover()
    await page.mouse.down()
    await sound()
    await page.mouse.up()
  }
  await quiet()
  await page.getByLabel('الأوكتاف').selectOption('5')
  await page.locator('[data-note="72"]').first().waitFor()
  await page.getByText('إكمال الدرس', { exact: false }).click()
  await page.getByText(/1 من أصل 2/).waitFor()
  await page.getByText('Chords').click()
  await page.getByText('درس مدفوع', { exact: true }).waitFor()
  assert.equal(await page.locator('iframe').count(), 0)
  for (const instrument of ['guitar', 'drums']) {
    lesson.practice_instrument = instrument
    await page.goto(base + '/courses/1/learn')
    await page.locator('.practice > .tools button').click()
    await fits()
    assert.equal(await page.locator('.keys').count(), 0)
    const guitar = instrument === 'guitar'
    if (guitar) {
      await page.getByLabel('الوتر الموسيقي').selectOption('D')
      assert.equal(await page.locator('.guitar-fret.is-chord-tone').count(), 4)
      await page.getByLabel('ضبط الأوتار').selectOption('dropD')
      assert.equal(await page.locator('.guitar-fret.is-chord-tone').count(), 5)
      assert.equal(await page.getByLabel('وتر مي الغليظ, الوتر المفتوح, D').count(), 1)
      await page.getByLabel('ضبط الأوتار').selectOption('standard')
      await page.getByLabel('أسلوب العزف').selectOption('Bend')
    }
    const input = guitar ? '1' : 'a'
    const button = page.locator('[data-sound="' + input + '"]').first()
    if (mobile) await button.tap()
    else await button.click()
    await page.waitForFunction(() => window.voices.length > 0)
    await page.waitForFunction(() => window.voices.length === 0)
    await page.keyboard.press(input)
    await page.waitForFunction(() => window.voices.length > 0)
    await page.locator('.practice > .tools button').click()
    assert.equal(await button.count(), 0)
  }
  editing = true
  await page.goto(base + '/courses/1/lessons/edit?lesson=1')
  await page.getByText('حفظ الدرس').waitFor()
  await fits()
  console.log(mobile ? 'Mobile' : 'Desktop', 'React passed', errors)
  assert.deepEqual(errors, [])
  await page.goto(base + '/wattar/explore.html')
  await fits()
  const search = page.locator('input[aria-label="Search courses"]').first()
  await search.fill('Guitar')
  await page.locator('[data-filter="Guitar"]').click()
  assert.deepEqual(
    await page.locator('.course:visible strong').allTextContents(),
    ['Acoustic Guitar Essentials'],
  )
  await page.goto(base + '/wattar/explore.html')
  await page.locator('a.course.Piano:visible').click()
  await page.getByText('Student reviews', { exact: true }).waitFor()
  await fits()
  console.log('Discovery and reviews', errors)
  await page.close()
}
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    for (const mobile of [false, true]) await check(browser, mobile)
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
