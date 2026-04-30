import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import { createLaporan } from "../../services/laporanService";

const DEFAULT_CENTER = {
  lat: -6.2,
  lng: 106.816666,
};

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("aksara_user") || "{}");
  } catch {
    return {};
  }
};

const getCurrentUser = () => {
  const storedUser = getStoredUser();

  return {
    idWarga: storedUser.idWarga || storedUser.id || 1,
    nama_lengkap: storedUser.nama_lengkap || storedUser.namaLengkap || "Andi Pratama",
    kategori: "Warga",
    wilayah: storedUser.wilayah || "",
  };
};

const getApiErrorMessage = (error, fallback) => {
  const data = error?.response?.data;

  if (typeof data === "string") {
    if (data.includes("Invalid column name")) return fallback;
    if (data.includes("System.InvalidOperationException")) return fallback;
    if (data.includes("<!DOCTYPE html")) return fallback;
    return data;
  }

  if (data?.message) return data.message;
  if (data?.title) return data.title;

  return fallback;
};

const categories = [
  "Jalan Rusak",
  "Kebersihan",
  "Lampu Jalan",
  "Drainase",
  "Fasilitas Umum",
  "Keamanan",
  "Administrasi",
  "Lainnya",
];

const monthMap = ["JAN", "FEB", "MAR", "APR", "MEI", "JUN", "JUL", "AGU", "SEP", "OKT", "NOV", "DES"];

const markerIcon = L.divIcon({
  className: "aksara-map-marker",
  html: "<span></span>",
  iconSize: [34, 34],
  iconAnchor: [17, 34],
});

function generateReportCode(date = new Date(), sequence = 1) {
  const month = monthMap[date.getMonth()];
  const year = date.getFullYear();
  const id = String(sequence).padStart(3, "0");

  return `${month}-${year}-${id}`;
}

const getCurrentDateTimeLocal = () => {
  const now = new Date();
  const timezoneOffset = now.getTimezoneOffset() * 60000;

  return new Date(now.getTime() - timezoneOffset).toISOString().slice(0, 16);
};

// Laporan hanya bisa dilihat user yang wilayahnya sama.
const canViewReport = (report, user) => report.get_wilayah_warga === user.wilayah;

const getMarkerPosition = (coordinates) => {
  const lat = Number(coordinates.lat);
  const lng = Number(coordinates.lng);

  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    return [lat, lng];
  }

  return [DEFAULT_CENTER.lat, DEFAULT_CENTER.lng];
};

const reverseGeocodeLocation = async ({ lat, lng }) => {
  const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
  const response = await fetch(url, {
    headers: {
      "Accept-Language": "id,en;q=0.8",
    },
  });

  if (!response.ok) {
    throw new Error("Reverse geocode gagal");
  }

  const result = await response.json();
  return result.display_name || "";
};

const MapClickHandler = ({ onSelectLocation }) => {
  useMapEvents({
    click(event) {
      onSelectLocation(event.latlng);
    },
  });

  return null;
};

const MapCenterSync = ({ position }) => {
  const map = useMap();

  useEffect(() => {
    map.flyTo(position, 16, { duration: 0.5 });
  }, [map, position]);

  return null;
};

const LocationPicker = ({ coordinates, onChangeCoordinates, onChangeLocation, value }) => {
  const [searchResults, setSearchResults] = useState([]);
  const [locationMessage, setLocationMessage] = useState("");
  const [locationError, setLocationError] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const markerPosition = getMarkerPosition(coordinates);

  const updateLocationPoint = async ({ lat, lng }, fallbackLocation = "") => {
    const nextCoordinates = {
      lat: Number(lat).toFixed(6),
      lng: Number(lng).toFixed(6),
    };

    onChangeCoordinates(nextCoordinates);
    setLocationMessage("Lokasi berhasil dipilih.");
    setLocationError("");

    try {
      const displayName = await reverseGeocodeLocation(nextCoordinates);
      onChangeLocation(displayName || fallbackLocation || value);
    } catch {
      if (fallbackLocation) {
        onChangeLocation(fallbackLocation);
      }
    }
  };

  const handleSearch = async () => {
    const query = value.trim();

    if (!query) {
      setSearchResults([]);
      setLocationError("Masukkan alamat atau nama jalan terlebih dahulu.");
      return;
    }

    setIsSearching(true);
    setLocationError("");
    setLocationMessage("");

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        query
      )}&limit=5&countrycodes=id`;
      const response = await fetch(url, {
        headers: {
          "Accept-Language": "id,en;q=0.8",
        },
      });

      if (!response.ok) {
        throw new Error("Pencarian lokasi gagal");
      }

      const results = await response.json();
      setSearchResults(results);

      if (results.length === 0) {
        setLocationError("Alamat tidak ditemukan. Coba kata kunci lain.");
      }
    } catch {
      setLocationError("Pencarian lokasi gagal. Coba beberapa saat lagi.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectResult = (result) => {
    onChangeLocation(result.display_name);
    onChangeCoordinates({
      lat: Number(result.lat).toFixed(6),
      lng: Number(result.lon).toFixed(6),
    });
    setSearchResults([]);
    setLocationMessage("Lokasi berhasil dipilih.");
    setLocationError("");
  };

  const handleUseCurrentLocation = () => {
    setLocationMessage("");
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError("Tidak dapat mengambil lokasi. Pastikan izin lokasi aktif.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        updateLocationPoint(
          {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
          "Lokasi saat ini"
        );
      },
      () => {
        setLocationError("Tidak dapat mengambil lokasi. Pastikan izin lokasi aktif.");
      }
    );
  };

  const handleMapClick = (latlng) => {
    updateLocationPoint({ lat: latlng.lat, lng: latlng.lng });
  };

  const handleMarkerDragEnd = (event) => {
    const latlng = event.target.getLatLng();
    updateLocationPoint({ lat: latlng.lat, lng: latlng.lng });
  };

  return (
    <div className="leaflet-location-picker">
      <div className="leaflet-search-row">
        <input
          className="leaflet-search-input"
          onChange={(event) => onChangeLocation(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              handleSearch();
            }
          }}
          placeholder="Cari alamat atau nama jalan..."
          type="text"
          value={value}
        />
        <button
          className="leaflet-search-button"
          disabled={isSearching}
          onClick={handleSearch}
          type="button"
        >
          {isSearching ? "Mencari..." : "Cari"}
        </button>
        <button
          className="leaflet-current-button"
          onClick={handleUseCurrentLocation}
          type="button"
        >
          Gunakan Lokasi Saya
        </button>
      </div>

      {searchResults.length > 0 && (
        <div className="leaflet-results">
          {searchResults.map((result) => (
            <button
              className="leaflet-result-item"
              key={result.place_id}
              onClick={() => handleSelectResult(result)}
              type="button"
            >
              {result.display_name}
            </button>
          ))}
        </div>
      )}

      <div className="leaflet-map-wrapper">
        <MapContainer
          center={markerPosition}
          className="leaflet-map"
          scrollWheelZoom
          zoom={13}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onSelectLocation={handleMapClick} />
          <MapCenterSync position={markerPosition} />
          <Marker
            draggable
            eventHandlers={{ dragend: handleMarkerDragEnd }}
            icon={markerIcon}
            position={markerPosition}
          />
        </MapContainer>
      </div>

      <div className="coordinate-grid">
        <div className="coordinate-card">
          <span>Latitude</span>
          <strong>{coordinates.lat || "Belum ditentukan"}</strong>
        </div>
        <div className="coordinate-card">
          <span>Longitude</span>
          <strong>{coordinates.lng || "Belum ditentukan"}</strong>
        </div>
      </div>

      {locationMessage && <small className="location-helper-message">{locationMessage}</small>}
      {locationError && <small className="location-error-message">{locationError}</small>}
      {!coordinates.lat && !coordinates.lng && (
        <small className="location-helper-message">
          Marker berada di Jakarta. Klik peta untuk menentukan titik laporan.
        </small>
      )}
    </div>
  );
};

const BuatLaporanUser = () => {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const initialDateTime = getCurrentDateTimeLocal();
  const [formData, setFormData] = useState({
    idLapor: generateReportCode(new Date(initialDateTime)),
    kategori_masalah: "",
    lokasi: "",
    deskripsi: "",
    hari_tanggal: initialDateTime,
    get_wilayah_warga: currentUser.wilayah,
    koordinat_laporan: {
      lat: "",
      lng: "",
    },
    anonim: false,
    foto_bukti_laporan: [],
  });
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const photoUrlsRef = useRef([]);

  useEffect(() => {
    return () => {
      photoUrlsRef.current.forEach((previewUrl) => URL.revokeObjectURL(previewUrl));
    };
  }, []);

  const handleInputChange = (event) => {
    const { name, type, checked, value } = event.target;

    setErrorMessage("");
    setSuccessMessage("");

    setFormData((currentData) => ({
      ...currentData,
      [name]: type === "checkbox" ? checked : value,
      idLapor:
        name === "hari_tanggal" && value
          ? generateReportCode(new Date(value))
          : currentData.idLapor,
    }));
  };

  const handleLocationChange = (lokasi) => {
    setFormData((currentData) => ({
      ...currentData,
      lokasi,
    }));
  };

  const handleReportCoordinateChange = ({ lat, lng }) => {
    setFormData((currentData) => ({
      ...currentData,
      koordinat_laporan: {
        lat,
        lng,
      },
    }));
  };

  const handlePhotoChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    if (selectedFiles.length === 0) {
      return;
    }

    const mappedFiles = selectedFiles.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      photoUrlsRef.current.push(previewUrl);

      return {
        id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
        file,
        name: file.name,
        size: file.size,
        previewUrl,
      };
    });

    setFormData((currentData) => ({
      ...currentData,
      foto_bukti_laporan: [
        ...currentData.foto_bukti_laporan,
        ...mappedFiles,
      ],
    }));
    event.target.value = "";
  };

  const handleRemovePhoto = (photoId) => {
    setFormData((currentData) => {
      const photoToRemove = currentData.foto_bukti_laporan.find(
        (photo) => photo.id === photoId
      );

      if (photoToRemove) {
        URL.revokeObjectURL(photoToRemove.previewUrl);
        photoUrlsRef.current = photoUrlsRef.current.filter(
          (previewUrl) => previewUrl !== photoToRemove.previewUrl
        );
      }

      return {
        ...currentData,
        foto_bukti_laporan: currentData.foto_bukti_laporan.filter(
          (photo) => photo.id !== photoId
        ),
      };
    });
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!formData.kategori_masalah) {
      nextErrors.kategori_masalah = "Kategori masalah wajib dipilih.";
    }

    if (!formData.lokasi.trim()) {
      nextErrors.lokasi = "Lokasi kejadian wajib diisi.";
    }

    if (!formData.deskripsi.trim()) {
      nextErrors.deskripsi = "Deskripsi laporan wajib diisi.";
    }

    if (!formData.hari_tanggal) {
      nextErrors.hari_tanggal = "Hari dan tanggal wajib diisi.";
    }

    if (!formData.koordinat_laporan.lat || !formData.koordinat_laporan.lng) {
      nextErrors.koordinat_laporan = "Tentukan titik lokasi laporan di peta.";
    }

    if (!formData.get_wilayah_warga.trim()) {
      nextErrors.get_wilayah_warga = "Wilayah akun belum tersedia. Silakan lengkapi profil terlebih dahulu.";
    }

    if (formData.foto_bukti_laporan.length === 0) {
      nextErrors.foto_bukti_laporan = "Minimal 1 foto bukti laporan wajib diunggah.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSuccessMessage("");
    setErrorMessage("");

    if (!validateForm()) {
      return;
    }

    const reportPayload = {
      ...formData,
      get_wilayah_warga: currentUser.wilayah,
      foto_bukti_laporan: formData.foto_bukti_laporan.map((photo) => ({
        name: photo.name,
        size: photo.size,
        type: photo.file.type,
      })),
    };

    console.log("Data Buat_Laporan", reportPayload);
    console.log("Akses laporan user saat ini", canViewReport(reportPayload, currentUser));

    setIsSubmitting(true);

    try {
      const payload = new FormData();

      payload.append("kodeLaporan", formData.idLapor);
      payload.append("kategoriMasalah", formData.kategori_masalah);
      payload.append("deskripsiMasalah", formData.deskripsi);
      payload.append("lokasiMasalah", formData.lokasi);
      payload.append("tanggalLaporan", formData.hari_tanggal);
      payload.append("idWargaId", String(currentUser.idWarga || 1));
      payload.append("wilayahWarga", currentUser.wilayah);
      payload.append("latitude", String(formData.koordinat_laporan.lat));
      payload.append("longitude", String(formData.koordinat_laporan.lng));
      payload.append("anonim", String(formData.anonim));

      formData.foto_bukti_laporan.forEach((photo) => {
        payload.append("fotoBukti", photo.file);
      });

      await createLaporan(payload);

      setSuccessMessage("Laporan berhasil dikirim. Anda akan diarahkan ke daftar laporan.");
      window.setTimeout(() => {
        navigate("/user/laporan");
      }, 1200);
    } catch (error) {
      console.error(error);
      setErrorMessage(getApiErrorMessage(error, "Gagal mengirim laporan. Coba lagi."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/user/laporan");
  };

  const coordinatePreview =
    formData.koordinat_laporan.lat && formData.koordinat_laporan.lng
      ? `${formData.koordinat_laporan.lat}, ${formData.koordinat_laporan.lng}`
      : "Belum ditentukan";

  return (
    <div className="user-dashboard-shell">
      <Sidebar />
      <div className="user-dashboard-main">
        <Navbar />
        <main className="buat-laporan-page">
          <header className="buat-laporan-header">
            <div>
              <nav className="buat-laporan-breadcrumb" aria-label="Breadcrumb">
                <a href="/dashboard-user">Beranda</a>
                <span aria-hidden="true">&gt;</span>
                <span>Buat Laporan</span>
              </nav>
              <h1>Buat Laporan</h1>
              <p>
                Sampaikan masalah di lingkungan Anda dengan informasi yang jelas
                agar petugas dapat menindaklanjuti lebih cepat.
              </p>
            </div>
            <span className="buat-laporan-code">Kode: {formData.idLapor}</span>
          </header>

          <div className="buat-laporan-grid">
            <form className="buat-laporan-form-card" onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="kategori_masalah">
                  Kategori Masalah
                </label>
                <select
                  className="form-select"
                  id="kategori_masalah"
                  name="kategori_masalah"
                  onChange={handleInputChange}
                  required
                  value={formData.kategori_masalah}
                >
                  <option value="">Pilih kategori masalah</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                {errors.kategori_masalah && (
                  <small className="form-error-text">{errors.kategori_masalah}</small>
                )}
              </div>

              <div className="form-group">
                <span className="form-label">Lokasi Kejadian</span>
                <LocationPicker
                  coordinates={formData.koordinat_laporan}
                  onChangeCoordinates={handleReportCoordinateChange}
                  onChangeLocation={handleLocationChange}
                  value={formData.lokasi}
                />
                {errors.lokasi && <small className="form-error-text">{errors.lokasi}</small>}
                {errors.koordinat_laporan && (
                  <small className="form-error-text">{errors.koordinat_laporan}</small>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="deskripsi">
                  Deskripsi
                </label>
                <textarea
                  className="form-textarea"
                  id="deskripsi"
                  name="deskripsi"
                  onChange={handleInputChange}
                  placeholder="Jelaskan masalah yang ingin dilaporkan..."
                  required
                  value={formData.deskripsi}
                />
                {errors.deskripsi && (
                  <small className="form-error-text">{errors.deskripsi}</small>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="hari_tanggal">
                  Hari / Tanggal
                </label>
                <input
                  className="form-input"
                  id="hari_tanggal"
                  name="hari_tanggal"
                  onChange={handleInputChange}
                  required
                  type="datetime-local"
                  value={formData.hari_tanggal}
                />
                {errors.hari_tanggal && (
                  <small className="form-error-text">{errors.hari_tanggal}</small>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="get_wilayah_warga">
                  Wilayah Warga
                </label>
                <input
                  className="form-input wilayah-readonly-input"
                  disabled
                  id="get_wilayah_warga"
                  type="text"
                  value={formData.get_wilayah_warga}
                />
                <small className="form-helper-text">
                  Wilayah ini diambil dari data profil Anda dan digunakan untuk
                  membatasi akses laporan berdasarkan wilayah.
                </small>
                {errors.get_wilayah_warga && (
                  <small className="form-error-text">{errors.get_wilayah_warga}</small>
                )}
              </div>

              <label className="anonim-toggle">
                <input
                  checked={formData.anonim}
                  name="anonim"
                  onChange={handleInputChange}
                  type="checkbox"
                />
                <span />
                <div>
                  <strong>Kirim sebagai laporan anonim</strong>
                  <p>
                    Nama Anda tidak akan ditampilkan kepada publik, tetapi tetap
                    dapat diverifikasi oleh sistem.
                  </p>
                </div>
              </label>

              <div className="form-group">
                <span className="form-label">Foto Bukti Laporan</span>
                <label className="upload-box">
                  <input
                    accept="image/*"
                    multiple
                    onChange={handlePhotoChange}
                    required={formData.foto_bukti_laporan.length === 0}
                    type="file"
                  />
                  <span className="upload-icon" aria-hidden="true">
                    ↑
                  </span>
                  <strong>Upload foto bukti laporan</strong>
                  <p>Format JPG/PNG, maksimal 5MB per file</p>
                </label>

                {formData.foto_bukti_laporan.length > 0 && (
                  <div className="upload-preview-grid">
                    {formData.foto_bukti_laporan.map((photo) => (
                      <div className="upload-preview-item" key={photo.id}>
                        <img alt={photo.name} src={photo.previewUrl} />
                        <div>
                          <span>{photo.name}</span>
                          <button
                            onClick={() => handleRemovePhoto(photo.id)}
                            type="button"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {errors.foto_bukti_laporan && (
                  <small className="form-error-text">{errors.foto_bukti_laporan}</small>
                )}
              </div>

              {errorMessage && (
                <p className="laporan-error-alert" role="alert">
                  {errorMessage}
                </p>
              )}

              {!formData.get_wilayah_warga && (
                <p className="laporan-error-alert" role="alert">
                  Wilayah akun belum tersedia. Silakan lengkapi profil terlebih dahulu.
                </p>
              )}

              {successMessage && (
                <p className="laporan-success-alert" role="status">
                  {successMessage}
                </p>
              )}

              <div className="form-actions">
                <button className="form-submit-button" disabled={isSubmitting} type="submit">
                  {isSubmitting ? "Mengirim..." : "Kirim Laporan"}
                </button>
                <button
                  className="form-cancel-button"
                  onClick={handleCancel}
                  type="button"
                >
                  Batal
                </button>
              </div>
            </form>

            <aside className="buat-laporan-side-panel">
              <section className="report-preview-card">
                <h2>Preview Laporan</h2>
                <dl>
                  <div>
                    <dt>Kode laporan</dt>
                    <dd>{formData.idLapor}</dd>
                  </div>
                  <div>
                    <dt>Kategori</dt>
                    <dd>{formData.kategori_masalah || "Belum dipilih"}</dd>
                  </div>
                  <div>
                    <dt>Lokasi kejadian</dt>
                    <dd>{formData.lokasi || "Belum diisi"}</dd>
                  </div>
                  <div>
                    <dt>Wilayah warga</dt>
                    <dd>{formData.get_wilayah_warga}</dd>
                  </div>
                  <div>
                    <dt>Koordinat laporan</dt>
                    <dd>{coordinatePreview}</dd>
                  </div>
                  <div>
                    <dt>Waktu laporan</dt>
                    <dd>{formData.hari_tanggal || "Belum diisi"}</dd>
                  </div>
                  <div>
                    <dt>Status awal</dt>
                    <dd>
                      <span className="preview-status-pill">Menunggu</span>
                    </dd>
                  </div>
                  <div>
                    <dt>Mode</dt>
                    <dd>{formData.anonim ? "Anonim" : "Publik"}</dd>
                  </div>
                  <div>
                    <dt>Foto bukti</dt>
                    <dd>{formData.foto_bukti_laporan.length} foto</dd>
                  </div>
                </dl>
              </section>

              <section className="report-tips-card">
                <h2>Tips laporan yang baik</h2>
                <ul>
                  <li>Gunakan foto yang jelas</li>
                  <li>Tulis lokasi lengkap</li>
                  <li>Jelaskan masalah secara singkat</li>
                  <li>Gunakan mode anonim jika laporan bersifat sensitif</li>
                </ul>
              </section>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
};

export default BuatLaporanUser;
