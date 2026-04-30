import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginAccount } from '../../services/authService'

const getApiErrorMessage = (error, fallback) => {
  const data = error?.response?.data

  if (typeof data === 'string') return data
  if (data?.message) return data.message
  if (data?.title) return data.title

  return fallback
}

const Masuk = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setFormData((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    setIsSubmitting(true)

    try {
      const response = await loginAccount({
        email: formData.email,
        password: formData.password,
      })

      localStorage.setItem('aksara_user', JSON.stringify(response.data))

      if (formData.rememberMe) {
        localStorage.setItem('aksara_remember', 'true')
      } else {
        localStorage.removeItem('aksara_remember')
      }

      setSuccessMessage('Login berhasil. Mengarahkan ke dashboard...')
      navigate('/dashboard-user')
    } catch (error) {
      console.log('Masuk:', formData)
      getApiErrorMessage(error, 'Email atau kata sandi tidak sesuai.')
      setErrorMessage('Email atau kata sandi tidak sesuai.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <header className="auth-header">
        <Link to="/" className="auth-brand" aria-label="Kembali ke beranda Aksara">
          <img src="/images/Logo Aksara APK V2.jpeg" alt="Aksara" className="auth-brand-logo" />
        </Link>
      </header>

      <div className="auth-ribbon" aria-hidden="true"></div>

      <main className="auth-main">
        <section className="auth-card" aria-labelledby="masuk-title">
          <div className="auth-card-head">
            <h1 id="masuk-title">Masuk ke akun Anda</h1>
            <p>Pantau laporan, cek progres layanan, dan lanjutkan aktivitas Anda di Aksara.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="masuk-email">Email</label>
              <input
                id="masuk-email"
                className="auth-input"
                type="email"
                name="email"
                placeholder="nama@email.com"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="masuk-password">Kata sandi</label>

              <input
                id="masuk-password"
                className="auth-input"
                type="password"
                name="password"
                placeholder="Masukkan kata sandi"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
                required
              />

              <div className="auth-inline-link-row">
                <Link to="/lupa-kata-sandi" className="auth-inline-link">
                  Lupa kata sandi?
                </Link>
              </div>
            </div>

            <label className="auth-checkbox-row" htmlFor="masuk-remember">
              <input
                id="masuk-remember"
                type="checkbox"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleChange}
              />
              <span>Ingat saya di perangkat ini</span>
            </label>

            <button type="submit" className="auth-submit-button" disabled={isSubmitting}>
              {isSubmitting ? 'Masuk...' : 'Masuk'}
            </button>
          </form>

          {errorMessage ? (
            <p className="auth-feedback auth-feedback-error" role="alert">
              {errorMessage}
            </p>
          ) : null}

          {successMessage ? (
            <p className="auth-feedback" role="status">
              {successMessage}
            </p>
          ) : null}

          <div className="auth-card-footer">
            <span>Belum punya akun?</span>
            <Link to="/daftar">Daftar</Link>
          </div>
        </section>
      </main>
    </div>
  )
}

export default Masuk
