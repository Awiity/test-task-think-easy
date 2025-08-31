import { createRoot } from 'react-dom/client'
import './index.css'
import { AppRouter } from './App.tsx'
import { AuthProvider } from './Context/auth.context.tsx'
import NavBar from './Components/navbar.component.tsx'

createRoot(document.getElementById('root')!).render(
    <AuthProvider>
        <NavBar></NavBar>
        <AppRouter />
    </AuthProvider>,
)
