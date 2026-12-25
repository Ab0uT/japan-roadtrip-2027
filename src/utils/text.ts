/** 搜尋比對用：不分全形半形與大小寫，連續空白視為一個。 */
export function normalizeText(text: string): string {
  return text.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim()
}
