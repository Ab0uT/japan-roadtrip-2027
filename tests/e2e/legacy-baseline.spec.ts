import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { expect, test, type Page } from '@playwright/test'

/**
 * 操作舊版頁面的欄位並讀取畫面結果，作為新版的比對基準。
 * 結果檔不存在時會產生檔案並讓測試失敗，提醒先檢查內容；不會自動覆寫既有檔案。
 */
const LEGACY_URL = pathToFileURL(join(import.meta.dirname, '../fixtures/legacy-v5.2.html')).href
const EXPECTED_FILE = join(import.meta.dirname, '../fixtures/legacy-expected.json')

function captureBudget(page: Page) {
  return page.evaluate(() => {
    const field = (id: string) => document.getElementById(id) as HTMLInputElement | HTMLSelectElement
    const text = (id: string) => document.getElementById(id)!.textContent
    const setRoute = (route: string) => {
      field('routeMode').value = route
      field('routeMode').dispatchEvent(new Event('change'))
    }
    const input = (id: string, value: string) => {
      field(id).value = value
      field(id).dispatchEvent(new Event('input'))
    }
    const reset = () => document.getElementById('resetBudget')!.click()
    const read = () => ({
      fields: Object.fromEntries(
        [...document.querySelectorAll<HTMLInputElement>('#budget .calc .formgrid [id]')].map((el) => [el.id, el.value]),
      ),
      breakdown: Object.fromEntries(
        [...document.querySelectorAll('#breakdown tr')].map((row) => [
          row.children[0].textContent,
          row.children[1].textContent,
        ]),
      ),
      total: text('total'),
      perPerson: text('perperson'),
    })

    const initial = read()
    const combinations = ['short', 'full'].flatMap((route) =>
      ['1', '2', '3', '4', '5', '6'].map((people) => {
        setRoute(route)
        input('people', people)
        return { route, people: Number(people), ...read() }
      }),
    )
    // 舊版在 B 路線恢復估算值時，購物仍為 10,000；新版依 FR-008 改為 11,000
    const resets = ['short', 'full'].map((route) => {
      setRoute(route)
      input('people', '4')
      input('airfare', '1')
      reset()
      return { route, ...read() }
    })
    const invalidInputs = [
      { id: 'airfare', value: '-500' },
      { id: 'airfare', value: '' },
      { id: 'airfare', value: 'abc' },
      { id: 'rooms', value: '' },
      { id: 'carcost', value: '-1' },
      { id: 'meal', value: '800.6' },
    ].map(({ id, value }) => {
      setRoute('short')
      reset()
      input(id, value)
      return { id, value, ...read() }
    })
    return { initial, combinations, resets, invalidInputs }
  })
}

function capturePrep(page: Page) {
  return page.evaluate(() => {
    const select = (id: string) => document.getElementById(id) as HTMLSelectElement
    const change = (el: HTMLSelectElement, value: string) => {
      el.value = value
      if (el.value !== value) throw new Error(`${el.id} 沒有選項 ${value}`)
      el.dispatchEvent(new Event('change'))
    }
    const values = (id: string) => [...select(id).options].map((option) => option.value)
    const items = [...document.querySelectorAll<HTMLElement>('#prep .prepitem')].map((el) => ({
      el,
      status: el.querySelector('select')!,
    }))
    const visible = () => items.filter(({ el }) => !el.hidden).map(({ status }) => status.dataset.save).join(' ')
    const setAll = (pick: (options: string[], index: number) => string) =>
      items.forEach(({ status }, index) =>
        change(status, pick([...status.options].map((option) => option.value), index)),
      )
    const showAll = () => {
      change(select('tripMode'), 'group')
      for (const id of ['exp', 'role', 'level', 'statusFilter']) change(select(id), 'all')
    }

    const list = items.map(({ el, status }) => ({
      id: status.dataset.save,
      stage: el.closest('.stage')!.querySelector('h3')!.textContent,
      level: el.dataset.level,
      role: el.dataset.role,
      multiOnly: el.dataset.multi === '1',
      meta: [...el.querySelector('.itemmeta')!.children].map((child) => child.textContent),
      title: el.querySelector('strong')!.textContent,
      description: el.querySelector('p')!.textContent,
      options: [...status.options].map((option) => option.value),
    }))

    // 逐一設定每個狀態，記錄哪些狀態會被「已處理」篩選出來
    showAll()
    change(select('statusFilter'), 'done')
    const doneStatuses = Object.fromEntries(
      items.map(({ el, status }) => [
        status.dataset.save,
        [...status.options]
          .map((option) => option.value)
          .filter((value) => {
            change(status, value)
            return !el.hidden
          }),
      ]),
    )

    const scenarios: Record<string, (options: string[], index: number) => string> = {
      initial: (options) => options[0],
      mixed: (options, index) => options[index % options.length],
      notApplicable: (options) => (options.includes('不適用') ? '不適用' : options[0]),
    }
    showAll()
    const progress = Object.entries(scenarios).flatMap(([scenario, pick]) => {
      setAll(pick)
      return values('tripMode').flatMap((tripMode) =>
        values('role').map((role) => {
          change(select('tripMode'), tripMode)
          change(select('role'), role)
          return { scenario, tripMode, role, text: document.getElementById('progress')!.textContent }
        }),
      )
    })

    showAll()
    setAll(scenarios.mixed)
    const mixedStatuses = Object.fromEntries(items.map(({ status }) => [status.dataset.save, status.value]))
    const filters: Record<string, string> = {}
    let emptyStagesHidden = true
    for (const tripMode of values('tripMode'))
      for (const exp of values('exp'))
        for (const role of values('role'))
          for (const level of values('level'))
            for (const status of values('statusFilter')) {
              change(select('tripMode'), tripMode)
              change(select('exp'), exp)
              change(select('role'), role)
              change(select('level'), level)
              change(select('statusFilter'), status)
              filters[[tripMode, exp, role, level, status].join('/')] = visible()
              for (const stage of document.querySelectorAll<HTMLElement>('#prep .stage'))
                if (stage.hidden !== !stage.querySelector('.prepitem:not([hidden])')) emptyStagesHidden = false
            }
    const hints = Object.fromEntries(
      values('exp').map((exp) => {
        change(select('exp'), exp)
        return [exp, document.getElementById('prepHint')!.textContent]
      }),
    )
    return {
      items: list,
      doneStatuses,
      progress,
      mixedStatuses,
      filterKey: 'tripMode/exp/role/level/statusFilter',
      filters,
      emptyStagesHidden,
      hints,
    }
  })
}

function captureSearch(page: Page) {
  return page.evaluate(() => {
    const box = document.getElementById('globalSearch') as HTMLInputElement
    const results = document.getElementById('results')!
    const queries = [
      // 規格 FR-004 的五個搜尋詞
      '119', '加油站', '牛肉', 'eSIM', '停車',
      // 全形、大小寫、多詞、同義詞、無結果與空白
      '１１９', 'ESIM', '出雲 停車', 'sos', '網卡', '網路卡', '安卓', '蘋果', '救護車', '查無此內容xyz', '   ',
    ]
    return queries.map((query) => {
      box.value = query
      box.dispatchEvent(new Event('input'))
      const message = results.querySelector('.resultcount')?.textContent ?? ''
      return {
        query,
        hidden: results.hidden,
        message,
        count: Number(/找到 (\d+) 筆/.exec(message)?.[1] ?? 0),
        results: [...results.querySelectorAll('a')].map((link) => ({
          title: link.querySelector('strong')!.textContent,
          text: link.querySelector('small')?.textContent ?? null,
        })),
      }
    })
  })
}

function captureCards(page: Page) {
  return page.evaluate(() => {
    const select = (id: string) => document.getElementById(id) as HTMLSelectElement
    const change = (id: string, value: string) => {
      select(id).value = value
      select(id).dispatchEvent(new Event('change'))
    }
    const options = (id: string) => [...select(id).options]
    const card = (id: string) =>
      [...document.getElementById(id)!.children].map((el) => ({
        lang: (el as HTMLElement).lang || null,
        text: el.textContent,
      }))

    const help = options('helpPhrase').map((phrase) => {
      change('helpPhrase', phrase.value)
      return {
        title: phrase.textContent,
        cards: Object.fromEntries(
          options('helpLang').map((lang) => {
            change('helpLang', lang.value)
            return [lang.value, card('helpCard')]
          }),
        ),
      }
    })

    const boxes = [...document.querySelectorAll<HTMLInputElement>('#dietChoices input')]
    const ingredients = boxes.map((box) => box.parentElement!.textContent)
    const diet = (selected: number[]) => {
      boxes.forEach((box, index) => {
        box.checked = selected.includes(index)
        box.dispatchEvent(new Event('change'))
      })
      return {
        selected: selected.map((index) => ingredients[index]),
        cards: Object.fromEntries(
          options('dietReason').map((reason) => {
            change('dietReason', reason.value)
            return [
              reason.value,
              Object.fromEntries(
                options('dietLang').map((lang) => {
                  change('dietLang', lang.value)
                  return [lang.value, card('dietCard')]
                }),
              ),
            ]
          }),
        ),
      }
    }
    return {
      help,
      diet: {
        ingredients,
        single: ingredients.map((_, index) => diet([index])),
        none: diet([]),
        several: diet([0, 5, 12]),
        all: diet(ingredients.map((_, index) => index)),
      },
    }
  })
}

test('legacy-baseline：舊版實際執行結果與預期結果檔一致', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(LEGACY_URL)

  // 搜尋先擷取，避免其他操作改變頁面狀態
  const search = await captureSearch(page)
  const budget = await captureBudget(page)
  const prep = await capturePrep(page)
  const { help, diet } = await captureCards(page)
  const actual = { source: 'legacy-v5.2.html', budget, prep, search, help, diet }

  expect(errors).toEqual([])
  expect(budget.combinations).toHaveLength(12)
  expect(prep.items).toHaveLength(37)
  expect(prep.emptyStagesHidden).toBe(true)
  expect(help).toHaveLength(11)
  expect(diet.ingredients).toHaveLength(15)

  if (!existsSync(EXPECTED_FILE)) {
    writeFileSync(EXPECTED_FILE, `${JSON.stringify(actual, null, 2)}\n`)
    throw new Error('已產生 legacy-expected.json，請檢查內容後重新執行測試')
  }
  expect(actual).toEqual(JSON.parse(readFileSync(EXPECTED_FILE, 'utf8')))
})
