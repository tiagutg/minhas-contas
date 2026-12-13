import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/** A parte da URL depois de `#`, atualizada quando muda. */
export const useHash = () => useSyncExternalStore(subscribe, () => location.hash)
