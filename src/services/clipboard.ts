/** 複製文字，回傳是否成功。失敗時由畫面提供手動複製。 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // 非 HTTPS、瀏覽器不支援或使用者拒絕
    return false
  }
}
