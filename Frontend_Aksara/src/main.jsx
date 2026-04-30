import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import DashboardUtama from './pages/DashboardUtama.jsx'
import Daftar from './pages/auth/Daftar.jsx'
import Masuk from './pages/auth/Masuk.jsx'
import LupaKataSandi from './pages/auth/LupaKataSandi.jsx'
import DashboardUser from './pages/user/DashboardUser.jsx'
import LaporanUser from './pages/user/LaporanUser.jsx'
import BuatLaporanUser from './pages/user/BuatLaporanUser.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardUtama />} />

        <Route path="/daftar" element={<Daftar />} />
        <Route path="/masuk" element={<Masuk />} />
        <Route path="/lupa-kata-sandi" element={<LupaKataSandi />} />

        <Route path="/dashboard-user" element={<DashboardUser />} />
        <Route path="/user/laporan" element={<LaporanUser />} />
        <Route path="/user/buat-laporan" element={<BuatLaporanUser />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
