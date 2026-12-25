export interface TravelApp {
  /** 名稱與必要性 */
  name: string
  purpose: string
  android: string
  ios: string
}

export const TRAVEL_APPS: readonly TravelApp[] = [
  {
    name: 'Google Maps｜建議',
    purpose: '離線地圖、收藏住宿',
    android: 'https://play.google.com/store/apps/details?id=com.google.android.apps.maps',
    ios: 'https://apps.apple.com/tw/app/id585027354',
  },
  {
    name: 'Google 翻譯｜建議',
    purpose: '下載日文及中文語言包',
    android: 'https://play.google.com/store/apps/details?id=com.google.android.apps.translate',
    ios: 'https://apps.apple.com/tw/app/id414706506',
  },
  {
    name: 'Safety tips｜建議',
    purpose: '開啟災害通知',
    android: 'https://play.google.com/store/apps/details?id=jp.co.rcsc.safetyTips.android',
    ios: 'https://apps.apple.com/jp/app/id858357174',
  },
  {
    name: 'NAVITIME｜選用',
    purpose: '交通備援',
    android: 'https://play.google.com/store/apps/details?id=com.navitime.inbound.walk',
    ios: 'https://apps.apple.com/jp/app/id686373726',
  },
]
