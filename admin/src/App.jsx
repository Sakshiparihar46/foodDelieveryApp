import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ToastContainer, toast } from 'react-toastify'
import Navbar from './components/navbar/navbar.jsx'
import SideBar from './components/sideBar/sideBar.jsx'
import Add from './pages/add/add.jsx'
import List from './pages/list/list.jsx'
import Orders from './pages/orders/orders.jsx'
import Partners from './pages/partners/partners.jsx'
import AdminLogin from './pages/login/AdminLogin.jsx'

function App() {
  const url = import.meta.env.VITE_API_URL || (
    import.meta.env.DEV ? 'http://127.0.0.1:3000' : 'https://fooddelieveryapp-s1jk.onrender.com'
  )

  const [adminToken, setAdminToken] = useState(() => localStorage.getItem('adminToken') || '')
  const [admin, setAdmin] = useState(null)
  const [ready, setReady] = useState(() => !localStorage.getItem('adminToken'))

  const handleLogout = useCallback(() => {
    localStorage.removeItem('adminToken')
    delete axios.defaults.headers.common['admintoken']
    setAdminToken('')
    setAdmin(null)
    setReady(true)
  }, [])

  function handleLogin(token, adminInfo) {
    localStorage.setItem('adminToken', token)
    axios.defaults.headers.common['admintoken'] = token
    setAdminToken(token)
    setAdmin(adminInfo)
    setReady(true)
  }

  useEffect(() => {
    if (!adminToken) {
      delete axios.defaults.headers.common['admintoken']
      return
    }
    axios.defaults.headers.common['admintoken'] = adminToken
    let active = true
    axios.get(`${url}/api/admin/me`, { headers: { admintoken: adminToken } })
      .then(({ data }) => {
        if (!active) return
        if (data.success) {
          setAdmin(data.admin)
        } else {
          handleLogout()
        }
      })
      .catch(() => {
        if (active) handleLogout()
      })
      .finally(() => {
        if (active) setReady(true)
      })
    return () => { active = false }
  }, [adminToken, url, handleLogout])

  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      response => response,
      error => {
        if (error.response?.status === 401 && adminToken && !error.config?.url?.includes('/api/admin/login')) {
          toast.error('Session expired. Please sign in again.')
          handleLogout()
        }
        return Promise.reject(error)
      }
    )
    return () => axios.interceptors.response.eject(interceptor)
  }, [adminToken, handleLogout])

  if (!ready) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: '#716966', fontSize: 14 }}>
        Checking admin session…
      </div>
    )
  }

  return (
    <>
      <ToastContainer />
      {!admin ? (
        <AdminLogin url={url} onLogin={handleLogin} />
      ) : (
        <div>
          <Navbar admin={admin} onLogout={handleLogout} />
          <hr />
          <div className="app-content">
            <SideBar />
            <Routes>
              <Route path="/add" element={<Add url={url} />} />
              <Route path="/list" element={<List url={url} />} />
              <Route path="/orders" element={<Orders url={url} />} />
              <Route path="/partners" element={<Partners url={url} />} />
              <Route path="*" element={<Navigate to="/list" replace />} />
            </Routes>
          </div>
        </div>
      )}
    </>
  )
}

export default App
