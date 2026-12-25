/**
 * 從使用者輸入的文字取出可撥打的號碼，沒有時回傳空字串。
 * 只取第一組號碼：分機、姓名或第二支電話若併入，會撥到錯誤的號碼。
 */
export function phoneNumber(input: string): string {
  // NFKC 把全形數字與符號轉為半形
  const [first = ''] = input.normalize('NFKC').match(/\+?\d[\d\s().\-‐-―−ー]*/) ?? []
  const number = first.replace(/[^+\d]/g, '')
  return /^\+?\d{3,15}$/.test(number) ? number : ''
}
