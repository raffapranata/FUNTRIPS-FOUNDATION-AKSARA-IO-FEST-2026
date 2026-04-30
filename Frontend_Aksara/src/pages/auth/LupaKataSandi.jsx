import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { resetPassword } from '../../services/authService'

const getApiErrorMessage = (error, fallback) => {
  const data = error?.response?.data

  if (typeof data === 'string') return data
  if (data?.message) return data.message
  if (data?.title) return data.title

  return fallback
}

const LupaKataSandi = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    nik: '',
    passwordBaru: '',
    konfirmasiPassword: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    if (!/^\d{16}$/.test(formData.nik)) {
      setErrorMessage('NIK harus terdiri dari 16 digit angka.')
      return
    }

    if (formData.passwordBaru !== formData.konfirmasiPassword) {
      setErrorMessage('Konfirmasi kata sandi harus sama dengan kata sandi baru.')
      return
    }

    setIsSubmitting(true)

    try {
      await resetPassword({
        nik: formData.nik,
        passwordBaru: formData.passwordBaru,
        konfirmasiPassword: formData.konfirmasiPassword,
      })

      console.log('Reset kata sandi:', formData)
      setSuccessMessage('Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru.')
      window.setTimeout(() => {
        navigate('/masuk')
      }, 1200)
    } catch (error) {
      const message = getApiErrorMessage(error, 'Gagal memperbarui kata sandi. Coba lagi.')

      if (message.toLowerCase().includes('nik tidak ditemukan')) {
        setErrorMessage('NIK tidak ditemukan. Pastikan NIK sesuai dengan akun yang terdaftar.')
      } else {
        setErrorMessage(message)
      }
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
        <div className="auth-forgot-stage">
          <section className="auth-card auth-forgot-dialog" aria-labelledby="lupa-kata-sandi-title">
            <div className="auth-card-head">
              <h1 id="lupa-kata-sandi-title">Lupa kata sandi</h1>
              <p>Masukkan NIK dan kata sandi baru Anda untuk memperbarui akses akun Aksara secara aman.</p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-form-grid">
                <div className="auth-field">
                  <label htmlFor="lupa-nik">NIK</label>
                  <input
                    id="lupa-nik"
                    className="auth-input"
                    type="text"
                    name="nik"
                    inputMode="numeric"
                    maxLength={16}
                    placeholder="Masukkan 16 digit NIK"
                    value={formData.nik}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="lupa-password-baru">Kata sandi baru</label>
                  <input
                    id="lupa-password-baru"
                    className="auth-input"
                    type="password"
                    name="passwordBaru"
                    placeholder="Masukkan kata sandi baru"
                    value={formData.passwordBaru}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="lupa-konfirmasi-password">Konfirmasi kata sandi</label>
                  <input
                    id="lupa-konfirmasi-password"
                    className="auth-input"
                    type="password"
                    name="konfirmasiPassword"
                    placeholder="Ulangi kata sandi baru"
                    value={formData.konfirmasiPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />
                </div>
              </div>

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

              <div className="auth-action-row">
                <Link to="/masuk" className="auth-secondary-link">
                  Kembali ke Masuk
                </Link>

                 <button type="submit" className="auth-submit-button auth-submit-button-compact" disabled={isSubmitting}>
                   {isSubmitting ? 'Menyimpan...' : 'Simpan kata sandi baru'}
                 </button>
               </div>
             </form>
          </section>
        </div>
      </main>
    </div>
  )
}

export default LupaKataSandi
