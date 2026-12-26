import { useSyncExternalStore } from 'react'

const listeners = new Set<() => void>()
let mapReady = false

/** 註冊離線功能，完成後在背景下載地圖。開發模式不註冊，避免快取干擾即時更新。 */
export function registerOffline() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const { serviceWorker } = navigator

  serviceWorker.addEventListener('message', ({ data }) => {
    if (data !== 'map-ready') return
    mapReady = true
    listeners.forEach((listener) => listener())
  })
  // addEventListener 不會自動開始接收訊息
  serviceWorker.startMessages()

  // 此時核心已下載完成。換成新版時由新版再檢查一次
  const requestMap = () => serviceWorker.ready.then(({ active }) => active?.postMessage('download-map'))
  serviceWorker.addEventListener('controllerchange', () => void requestMap())
  void requestMap()

  serviceWorker
    .register(`${import.meta.env.BASE_URL}sw.js`)
    .catch((error) => console.error('離線功能註冊失敗：', error))
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** 地圖是否已下載，可離線使用 */
export function useMapReady() {
  return useSyncExternalStore(subscribe, () => mapReady)
}
