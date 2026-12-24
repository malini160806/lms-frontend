import { useEffect } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import { AppRouter } from '@/routes/AppRouter'
import { useUiStore } from '@/store/uiStore'
import 'react-toastify/dist/ReactToastify.css'

export default function App() {
  const theme = useUiStore((s) => s.theme)

  // Applies the persisted theme choice on every mount (including a full page
  // load/navigation), not just when it's changed from the Profile screen -
  // otherwise "light"/"dark" silently reverts to the OS preference on reload.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme === 'system' ? '' : theme)
  }, [theme])

  return (
    <BrowserRouter>
      <AppRouter />
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar newestOnTop />
    </BrowserRouter>
  )
}
