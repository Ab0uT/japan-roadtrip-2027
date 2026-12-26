import { expect, test, type Page } from '@playwright/test'
import { HARNESS_URL } from '../harness/url.ts'

const LONGEST = 11
const ENGLISH_ONLY = 13
const JAPANESE_ONLY = 14
const COUNT = 15

async function open(page: Page, card = 0) {
  await page.goto(`${HARNESS_URL}display.html?card=${card}`)
  await expect(page.getByRole('main')).toBeVisible()
}

const showButton = (page: Page) => page.getByRole('button', { name: '全螢幕展示' })

async function show(page: Page) {
  await showButton(page).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  return dialog
}

/** 等展示卡從頁面移除；瀏覽器在對話框隱藏之後才通知網頁 */
const closed = (page: Page) => expect(page.locator('dialog')).toHaveCount(0)

interface Spoken {
  text: string
  lang: string
}

/** 以假的朗讀功能記錄內容，測試時不發出聲音 */
async function mockSpeech(page: Page, { voices = ['ja_JP', 'en-US'], error = '' } = {}) {
  await page.addInitScript(
    ({ voices, error }) => {
      const log: { spoken: { text: string; lang: string }[]; cancelled: number } = { spoken: [], cancelled: 0 }
      let playing: SpeechSynthesisUtterance | null = null
      const fail = (utterance: SpeechSynthesisUtterance, code: string) =>
        utterance.onerror?.({ error: code } as unknown as SpeechSynthesisErrorEvent)
      Object.assign(window, { speechLog: log })
      Object.defineProperty(window, 'speechSynthesis', {
        value: {
          getVoices: () => voices.map((lang) => ({ lang })),
          speak(utterance: SpeechSynthesisUtterance) {
            log.spoken.push({ text: utterance.text, lang: utterance.lang })
            playing = utterance
            if (error) setTimeout(() => fail(utterance, error))
          },
          cancel() {
            log.cancelled++
            // 與瀏覽器相同，停止朗讀時會回報 interrupted
            if (playing) fail(playing, 'interrupted')
            playing = null
          },
        },
      })
    },
    { voices, error },
  )
}

const speechLog = (page: Page) =>
  page.evaluate(() => (window as unknown as { speechLog: { spoken: Spoken[]; cancelled: number } }).speechLog)

const HELP = '需要救護車\n救急車を呼んでください。\nPlease call an ambulance.\nKyuukyuusha o yonde kudasai.'

test.describe('FR-013', () => {
  test('全螢幕展示佔滿畫面，Esc 與關閉鈕都能關閉，焦點回到原按鈕', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await open(page)

    for (const close of [
      () => page.keyboard.press('Escape'),
      () => page.getByRole('button', { name: '關閉' }).click(),
    ]) {
      await showButton(page).focus()
      await page.keyboard.press('Enter')
      const dialog = page.getByRole('dialog', { name: '需要救護車' })
      expect(await dialog.boundingBox()).toEqual({ x: 0, y: 0, width: 390, height: 844 })
      await expect(dialog.locator('[lang=ja]')).toHaveText('救急車を呼んでください。')
      await expect(dialog.locator('[lang=en]')).toHaveText('Please call an ambulance.')
      await expect(dialog.getByText('Kyuukyuusha o yonde kudasai.')).toBeVisible()
      await close()
      await closed(page)
      await expect(showButton(page)).toBeFocused()
    }
  })

  test('複製的內容與卡片相同，並顯示已複製', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await open(page)
    const copied = () => page.evaluate(async () => (await navigator.clipboard.readText()).replaceAll('\r\n', '\n'))

    await page.getByRole('button', { name: '複製文字' }).click()
    await expect(page.getByRole('status')).toHaveText('已複製')
    expect(await copied()).toBe(HELP)

    await page.evaluate(() => navigator.clipboard.writeText(''))
    const dialog = await show(page)
    await dialog.getByRole('button', { name: '複製文字' }).click()
    // 提示須在全螢幕展示卡之內，否則會被蓋住
    await expect(dialog.getByRole('status')).toHaveText('已複製')
    expect(await copied()).toBe(HELP)
  })

  for (const [name, breakClipboard] of [
    ['瀏覽器拒絕', () => (navigator.clipboard.writeText = () => Promise.reject(new Error('denied')))],
    ['瀏覽器不支援', () => Object.defineProperty(navigator, 'clipboard', { value: undefined })],
  ] as const)
    test(`無法自動複製時提供手動複製：${name}`, async ({ page }) => {
      await page.addInitScript(breakClipboard)
      await open(page)
      const dialog = await show(page)
      await dialog.getByRole('button', { name: '複製文字' }).click()

      const field = dialog.getByRole('textbox', { name: /手動複製文字/ })
      await expect(field).toBeFocused()
      await expect(field).toHaveValue(HELP)
      const selected = await field.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))
      expect(selected).toBe(HELP)
      await expect(page.getByText('已複製')).toHaveCount(0)
    })

  test('可朗讀日文與英文，重按與關閉不會誤報錯誤', async ({ page }) => {
    await mockSpeech(page)
    await open(page)
    await page.getByRole('button', { name: '日語朗讀' }).click()
    const dialog = await show(page)
    await dialog.getByRole('button', { name: '日語朗讀' }).click()
    await dialog.getByRole('button', { name: '英文朗讀' }).click()

    const ja = { text: '救急車を呼んでください。', lang: 'ja-JP' }
    const { spoken, cancelled } = await speechLog(page)
    expect(spoken).toEqual([ja, ja, { text: 'Please call an ambulance.', lang: 'en-US' }])
    await expect(dialog.getByRole('status')).toBeEmpty()

    await page.keyboard.press('Escape')
    await closed(page)
    expect((await speechLog(page)).cancelled).toBeGreaterThan(cancelled)
    await expect(page.getByRole('status')).toBeEmpty()
  })

  test('裝置不支援朗讀時，提示改用展示', async ({ page }) => {
    await page.addInitScript(() => {
      Reflect.deleteProperty(Window.prototype, 'speechSynthesis')
      Reflect.deleteProperty(window, 'speechSynthesis')
    })
    await open(page)
    expect(await page.evaluate(() => 'speechSynthesis' in window)).toBe(false)
    const dialog = await show(page)
    await dialog.getByRole('button', { name: '日語朗讀' }).click()
    await expect(dialog.getByRole('status')).toHaveText('此裝置不支援朗讀，請直接展示文字')
    await page.keyboard.press('Escape')
    await closed(page)
  })

  test('清單沒有日語時仍嘗試朗讀並提示；朗讀出錯時，提示改用展示', async ({ page, context }) => {
    await mockSpeech(page, { voices: ['zh-TW', 'en-US'] })
    await open(page)
    await page.getByRole('button', { name: '日語朗讀' }).click()
    await expect(page.getByRole('status')).toHaveText('若沒有聲音，請直接展示文字')
    expect((await speechLog(page)).spoken).toEqual([{ text: '救急車を呼んでください。', lang: 'ja-JP' }])

    // 確定無法朗讀時，改為顯示錯誤
    const failing = await context.newPage()
    await mockSpeech(failing, { voices: ['zh-TW'], error: 'language-unavailable' })
    await open(failing)
    await failing.getByRole('button', { name: '日語朗讀' }).click()
    await expect(failing.getByRole('status')).toHaveText('朗讀不可用，請直接展示文字')
    expect((await speechLog(failing)).spoken).toHaveLength(1)

    const other = await context.newPage()
    // 語音清單尚未載入時仍嘗試朗讀
    await mockSpeech(other, { voices: [], error: 'synthesis-failed' })
    await open(other)
    await other.getByRole('button', { name: '日語朗讀' }).click()
    await expect(other.getByRole('status')).toHaveText('朗讀不可用，請直接展示文字')
    expect((await speechLog(other)).spoken).toHaveLength(1)
  })

  test('只顯示卡片有的語言', async ({ page }) => {
    await open(page, ENGLISH_ONLY)
    await expect(page.locator('main [lang=ja]')).toHaveCount(0)
    await expect(page.getByRole('button', { name: '日語朗讀' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: '英文朗讀' })).toBeVisible()
    await open(page, JAPANESE_ONLY)
    await expect(page.locator('main [lang=en]')).toHaveCount(0)
    await expect(page.getByRole('button', { name: '英文朗讀' })).toHaveCount(0)
  })

  for (const large of [false, true])
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [844, 390],
      [1280, 800],
    ])
      test(`文字不截斷且不從詞的中間換行：${width}×${height}${large ? '、大字' : ''}`, async ({ page }) => {
        await page.setViewportSize({ width, height })
        await page.addInitScript((value) => localStorage.setItem('sanin27-large', value), large ? '1' : '0')

        for (let card = 0; card < COUNT; card++) {
          await open(page, card)
          const dialog = await show(page)
          const problems = await dialog.evaluate((root) => {
            const found: string[] = []
            if (root.scrollWidth > root.clientWidth) found.push('出現水平捲動')
            for (const el of root.querySelectorAll('p, h2, button')) {
              if (el.scrollWidth > el.clientWidth + 1) found.push(`超出寬度：${el.textContent}`)
              if (el.matches('button')) {
                const box = el.getBoundingClientRect()
                if (box.width < 44 || box.height < 44) found.push(`觸控範圍不足：${el.textContent}`)
              }
            }
            const size = (selector: string) => parseFloat(getComputedStyle(root.querySelector(selector) ?? root).fontSize)
            if (root.querySelector('[lang=ja]') && size('[lang=en]') > size('[lang=ja]')) found.push('英文大過日文')
            // 每個分段都應在同一行
            for (const node of root.querySelector('[lang=ja]')?.childNodes ?? []) {
              if (node.nodeType !== Node.TEXT_NODE) continue
              const range = document.createRange()
              range.selectNodeContents(node)
              const lines = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top)))
              if (lines.size > 1) found.push(`分段被拆開：${node.textContent}`)
            }
            // 捲到底時最後一顆按鈕完整可見
            root.scrollTop = root.scrollHeight
            const last = [...root.querySelectorAll('button')].at(-1)!.getBoundingClientRect()
            if (last.bottom > innerHeight || last.top < 0) found.push('捲到底仍看不到按鈕')
            const close = root.querySelector('[aria-label=關閉]')!.getBoundingClientRect()
            if (close.top < 0 || close.bottom > innerHeight) found.push('捲動後看不到關閉鈕')
            return found
          })
          expect(problems, `第 ${card} 張`).toEqual([])
        }
      })

  test('最長的飲食卡只用鍵盤也能看完', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 600 })
    await open(page, LONGEST)
    const dialog = await show(page)
    await dialog.getByRole('button', { name: '複製文字' }).focus()
    await expect(dialog.getByRole('button', { name: '複製文字' })).toBeInViewport()
    await page.keyboard.press('Home')
    await expect.poll(() => dialog.evaluate((el) => el.scrollTop)).toBe(0)
  })
})
