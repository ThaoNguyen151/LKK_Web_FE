import { createContext, useContext } from 'react'

/** @param {string} _message */
function ignoreNotice(_message) {}

export const NotifyContext = createContext(ignoreNotice)

export function useNotify() {
  return useContext(NotifyContext)
}
