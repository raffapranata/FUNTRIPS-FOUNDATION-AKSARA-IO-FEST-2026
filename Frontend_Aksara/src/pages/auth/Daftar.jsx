import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registerAccount, saveWargaData } from '../../services/authService'

const REGION_API_BASE = 'https://www.emsifa.com/api-wilayah-indonesia/api'

async function fetchRegion(path) {
  const response = await fetch(`${REGION_API_BASE}/${path}`)

  if (!response.ok) {
    throw new Error('Gagal memuat data wilayah')
  }

  return response.json()
}

const normalizeRegionName = (name) =>
  name
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .replace(/\bDki\b/g, 'DKI')
    .replace(/\bDi\b/g, 'DI')

const normalizeRegionOptions = (items) => items.map((item) => ({ ...item, name: normalizeRegionName(item.name) }))

const fetchProvinces = async () => normalizeRegionOptions(await fetchRegion('provinces.json'))
const fetchRegencies = async (provinceId) => normalizeRegionOptions(await fetchRegion(`regencies/${provinceId}.json`))
const fetchDistricts = async (regencyId) => normalizeRegionOptions(await fetchRegion(`districts/${regencyId}.json`))

// Backend hanya menyimpan wilayah sebagai string.
// Nilai string yang dipakai adalah nama kecamatan.
// Data ini dipakai untuk membatasi visibility laporan berdasarkan kecamatan.
const canViewReport = (report, user) => {
  return report.wilayah === user.wilayah
}

const getApiErrorMessage = (error, fallback) => {
  const data = error?.response?.data

  if (typeof data === 'string') return data
  if (data?.message) return data.message
  if (data?.title) return data.title

  return fallback
}

const getAgeFromBirthDate = (birthDate) => {
  const today = new Date()
  const dateOfBirth = new Date(birthDate)

  let age = today.getFullYear() - dateOfBirth.getFullYear()
  const monthDifference = today.getMonth() - dateOfBirth.getMonth()

  if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < dateOfBirth.getDate())) {
    age -= 1
  }

  return age
}

const RegionCombobox = ({
  disabled = false,
  label,
  loading = false,
  onSelect,
  options,
  placeholder,
  value,
}) => {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)

  const filteredOptions = useMemo(() => {
    const normalizedQuery = (open ? query : value).trim().toLowerCase()

    if (!normalizedQuery) {
      return options.slice(0, 25)
    }

    return options
      .filter((option) => option.name.toLowerCase().includes(normalizedQuery))
      .slice(0, 25)
  }, [open, options, query, value])

  return (
    <div className="auth-region-field">
      <label className="auth-region-label">{label}</label>
      <div className="auth-region-combobox">
        <input
          className="auth-region-control"
          disabled={disabled || loading}
          onBlur={() => {
            window.setTimeout(() => {
              setOpen(false)
              setQuery(value)
            }, 120)
          }}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
          }}
          onFocus={() => {
            setQuery(value)
            setOpen(true)
          }}
          placeholder={loading ? 'Memuat data...' : placeholder}
          type="text"
          value={open ? query : value}
        />

        {open && !disabled && !loading ? (
          <div className="auth-region-dropdown">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <button
                  className={`auth-region-option${value === option.name ? ' is-selected' : ''}`}
                  key={option.id}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    onSelect(option)
                    setQuery(option.name)
                    setOpen(false)
                  }}
                  type="button"
                >
                  {option.name}
                </button>
              ))
            ) : (
              <span className="auth-region-empty">Data tidak ditemukan</span>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}

const WilayahSelector = ({ onChange, value }) => {
  const [provinces, setProvinces] = useState([])
  const [regencies, setRegencies] = useState([])
  const [districts, setDistricts] = useState([])
  const [selectedProvince, setSelectedProvince] = useState(null)
  const [selectedRegency, setSelectedRegency] = useState(null)
  const [selectedDistrict, setSelectedDistrict] = useState(null)
  const [loading, setLoading] = useState({
    provinces: true,
    regencies: false,
    districts: false,
  })
  const [regionError, setRegionError] = useState('')

  useEffect(() => {
    let active = true

    fetchProvinces()
      .then((data) => {
        if (active) {
          setProvinces(data)
        }
      })
      .catch(() => {
        if (active) {
          setRegionError('Gagal memuat data provinsi. Periksa koneksi internet Anda.')
        }
      })
      .finally(() => {
        if (active) {
          setLoading((current) => ({ ...current, provinces: false }))
        }
      })

    return () => {
      active = false
    }
  }, [])

  const updateWilayah = (nextWilayah) => {
    setRegionError('')
    onChange(nextWilayah)
  }

  const handleProvinceSelect = async (province) => {
    setSelectedProvince(province)
    setSelectedRegency(null)
    setSelectedDistrict(null)
    updateWilayah('')
    setRegencies([])
    setDistricts([])
    setLoading((current) => ({ ...current, regencies: true }))

    try {
      const data = await fetchRegencies(province.id)
      setRegencies(data)
    } catch {
      setRegionError('Gagal memuat data kabupaten/kota.')
    } finally {
      setLoading((current) => ({ ...current, regencies: false }))
    }
  }

  const handleRegencySelect = async (regency) => {
    setSelectedRegency(regency)
    setSelectedDistrict(null)
    updateWilayah('')
    setDistricts([])
    setLoading((current) => ({ ...current, districts: true }))

    try {
      const data = await fetchDistricts(regency.id)
      setDistricts(data)
    } catch {
      setRegionError('Gagal memuat data kecamatan.')
    } finally {
      setLoading((current) => ({ ...current, districts: false }))
    }
  }

  const handleDistrictSelect = (district) => {
    setSelectedDistrict(district)
    updateWilayah(district.name)
  }

  return (
    <div className="auth-region-section">
      <div className="auth-region-grid">
        <RegionCombobox
          label="Provinsi"
          loading={loading.provinces}
          onSelect={handleProvinceSelect}
          options={provinces}
          placeholder="Pilih provinsi"
          value={selectedProvince?.name || ''}
        />
        <RegionCombobox
          disabled={!selectedProvince}
          label="Kabupaten / Kota"
          loading={loading.regencies}
          onSelect={handleRegencySelect}
          options={regencies}
          placeholder="Pilih kabupaten/kota"
          value={selectedRegency?.name || ''}
        />
        <RegionCombobox
          disabled={!selectedRegency}
          label="Kecamatan"
          loading={loading.districts}
          onSelect={handleDistrictSelect}
          options={districts}
          placeholder="Pilih kecamatan"
          value={selectedDistrict?.name || ''}
        />
      </div>

      {value ? (
        <p className="auth-region-helper">Wilayah akun Anda: Kecamatan {value}</p>
      ) : null}

      {regionError ? <p className="auth-region-error">{regionError}</p> : null}
    </div>
  )
}

const Daftar = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    nama_lengkap: '',
    NIK: '',
    email: '',
    no_telepon: '',
    tanggal_lahir: '',
    wilayah: '',
    password: '',
    confirmPassword: '',
    agree: false,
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

  const handleWilayahChange = (wilayah) => {
    setFormData((current) => ({
      ...current,
      wilayah,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    if (!formData.wilayah) {
      setErrorMessage('Kecamatan wajib dipilih karena digunakan untuk wilayah akses laporan.')
      return
    }

    if (getAgeFromBirthDate(formData.tanggal_lahir) < 17) {
      const ageError = 'Umur harus lebih dari atau sama dengan 17 tahun untuk membuat akun.'
      setErrorMessage(ageError)
      window.alert(ageError)
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Konfirmasi kata sandi harus sama dengan kata sandi.')
      return
    }

    if (!formData.agree) {
      setErrorMessage('Anda perlu menyetujui syarat dan kebijakan privasi Aksara.')
      return
    }

    const registerPayload = {
      nama_lengkap: formData.nama_lengkap,
      NIK: formData.NIK,
      email: formData.email,
      no_telepon: formData.no_telepon,
      tanggal_lahir: formData.tanggal_lahir,
      wilayah: formData.wilayah,
      password: formData.password,
    }

    console.log('Daftar:', registerPayload)
    console.log('Contoh proteksi laporan:', canViewReport({ wilayah: formData.wilayah }, registerPayload))

    setIsSubmitting(true)

    try {
      await registerAccount({
        email: formData.email,
        password: formData.password,
        passwordConfirmation: formData.confirmPassword,
      })

      await saveWargaData({
        email: formData.email,
        namaLengkap: formData.nama_lengkap,
        nik: formData.NIK,
        noTelepon: formData.no_telepon,
        wilayah: formData.wilayah,
        tanggalLahir: formData.tanggal_lahir,
      })

      setSuccessMessage('Pendaftaran berhasil. Silakan masuk ke akun Anda.')
      window.setTimeout(() => {
        navigate('/masuk')
      }, 1200)
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, 'Pendaftaran gagal. Coba lagi.'))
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
        <section className="auth-card auth-card-wide" aria-labelledby="daftar-title">
          <div className="auth-card-head">
            <h1 id="daftar-title">Buat akun Aksara</h1>
            <p>Lengkapi data diri Anda untuk mulai mengakses layanan publik digital secara aman.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-form-grid auth-form-grid-two">
              <div className="auth-field">
                <label htmlFor="daftar-nama-lengkap">Nama lengkap</label>
                <input
                  id="daftar-nama-lengkap"
                  className="auth-input"
                  type="text"
                  name="nama_lengkap"
                  value={formData.nama_lengkap}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="daftar-nik">NIK</label>
                <input
                  id="daftar-nik"
                  className="auth-input"
                  type="text"
                  name="NIK"
                  inputMode="numeric"
                  maxLength={16}
                  value={formData.NIK}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="daftar-email">Email</label>
                <input
                  id="daftar-email"
                  className="auth-input"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="daftar-telepon">Nomor telepon</label>
                <input
                  id="daftar-telepon"
                  className="auth-input"
                  type="tel"
                  name="no_telepon"
                  value={formData.no_telepon}
                  onChange={handleChange}
                  autoComplete="tel"
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="daftar-tanggal-lahir">Tanggal lahir</label>
                <input
                  id="daftar-tanggal-lahir"
                  className="auth-input"
                  type="date"
                  name="tanggal_lahir"
                  value={formData.tanggal_lahir}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="auth-field auth-region-field-wrapper">
                <span className="auth-field-title">Wilayah</span>
                <WilayahSelector value={formData.wilayah} onChange={handleWilayahChange} />
              </div>

              <div className="auth-field">
                <label htmlFor="daftar-password">Kata sandi</label>
                <input
                  id="daftar-password"
                  className="auth-input"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="daftar-confirm-password">Konfirmasi kata sandi</label>
                <input
                  id="daftar-confirm-password"
                  className="auth-input"
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            <label className="auth-checkbox-row auth-checkbox-row-wide" htmlFor="daftar-agree">
              <input
                id="daftar-agree"
                type="checkbox"
                name="agree"
                checked={formData.agree}
                onChange={handleChange}
                required
              />
              <span>Saya menyetujui syarat dan kebijakan privasi Aksara</span>
            </label>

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

            <button type="submit" className="auth-submit-button" disabled={isSubmitting}>
              {isSubmitting ? 'Memproses...' : 'Daftar'}
            </button>
          </form>

          <div className="auth-card-footer">
            <span>Sudah punya akun?</span>
            <Link to="/masuk">Masuk</Link>
          </div>
        </section>
      </main>
    </div>
  )
}

export default Daftar
