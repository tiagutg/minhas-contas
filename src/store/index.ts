import { useStore } from 'zustand'
import { createAppStore, type AppState } from './create-store'
import type { KeyValueStorage } from './storage'

/** Só acessa o localStorage na hora do uso: em alguns modos privados o acesso dá erro. */
const browserStorage: KeyValueStorage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
}

export const appStore = createAppStore(browserStorage)

export const useAppStore = <T>(selector: (state: AppState) => T) => useStore(appStore, selector)
