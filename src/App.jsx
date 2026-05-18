import { useState } from 'react'
import { AppProvider, useAppContext } from './context/AppContext'
import Login from './components/Login'

// We will import dashboards later, using placeholders for now
import AdminDashboard from './components/AdminDashboard'
import SellerDashboard from './components/SellerDashboard'

function MainApp() {
  const { user, logout } = useAppContext()

  if (!user) {
    return (
      <div className="app-container" style={{ justifyContent: 'center' }}>
        <Login />
      </div>
    )
  }

  return (
    <div className="app-container">
      <header className="header">
        <h1>Panadería</h1>
        <div className="header-buttons">
          <span style={{ marginRight: '1rem', fontSize: '0.9rem' }}>Hola, {user.username}</span>
          <button onClick={logout}>Cerrar Sesión</button>
        </div>
      </header>
      
      <main className="main-content">
        {user.role === 'admin' ? <AdminDashboard /> : <SellerDashboard />}
      </main>
    </div>
  )
}

function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  )
}

export default App
