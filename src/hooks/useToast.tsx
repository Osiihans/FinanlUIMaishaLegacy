import { type ReactNode } from 'react'
import { toast } from 'sonner'

type ToastType = 'success' | 'error' | 'info' | 'warning'

// Keep ToastProvider as a passthrough so existing imports don't break
export function ToastProvider({ children }: { children: ReactNode }) {
  return <>{children}</>
}

export function useToast() {
  const showToast = (message: string, type: ToastType = 'info') => {
    toast[type](message)
  }
  return { showToast, toasts: [], removeToast: (_id: string) => {} }
}
