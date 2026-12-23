import { BrowserRouter } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AppRouter } from '@/routes/AppRouter'

function App() {
  return (
    <TooltipProvider delayDuration={200}>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
      <ToastContainer />
    </TooltipProvider>
  )
}

export default App
