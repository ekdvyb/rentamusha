import React from 'react'
import ReactDOM from 'react-dom/client'
import { Capacitor } from '@capacitor/core'
import { App as CapApp } from '@capacitor/app'
import { SplashScreen } from '@capacitor/splash-screen'
import { StatusBar, Style } from '@capacitor/status-bar'
import App from './App'
import './index.css'

if (Capacitor.isNativePlatform()) {
  document.body.classList.add('native-shell')

  void StatusBar.setOverlaysWebView({ overlay: false })
  void StatusBar.setBackgroundColor({ color: '#0B6E4F' })
  void StatusBar.setStyle({ style: Style.Light })

  void CapApp.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) {
      window.history.back()
    } else {
      void CapApp.exitApp()
    }
  })

  const hideSplash = () => {
    window.setTimeout(() => {
      void SplashScreen.hide()
    }, 300)
  }

  if (document.readyState === 'complete') hideSplash()
  else window.addEventListener('load', hideSplash, { once: true })
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
