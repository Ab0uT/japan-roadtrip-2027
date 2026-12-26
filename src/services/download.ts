/** 將文字存成檔案，內容只在這台裝置產生，不經過網路。 */
export function downloadText(name: string, text: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  link.download = name
  link.click()
  // 等瀏覽器開始儲存後再釋放
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
