/** 註冊離線功能。開發模式不註冊，避免快取干擾即時更新。 */
export function registerOffline() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  navigator.serviceWorker
    .register(`${import.meta.env.BASE_URL}sw.js`)
    .catch((error) => console.error('離線功能註冊失敗：', error))
}
