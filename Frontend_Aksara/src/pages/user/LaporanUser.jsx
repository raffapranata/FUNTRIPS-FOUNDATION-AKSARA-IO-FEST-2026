import { useCallback, useEffect, useMemo, useState } from "react";
import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import {
  deleteLaporan,
  getLaporanById,
  getLaporanList,
  updateLaporan,
} from "../../services/laporanService";

const categories = [
  "Semua Kategori",
  "Jalan Rusak",
  "Kebersihan",
  "Lampu Jalan",
  "Drainase",
  "Fasilitas Umum",
  "Administrasi",
  "Keamanan",
  "Lainnya",
];

const statuses = ["Semua Status", "Menunggu", "Diproses", "Selesai", "Ditolak"];

const statIconPaths = {
  clock:
    "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v5l3.2 1.9",
  refresh:
    "M17.5 7.5A6.5 6.5 0 0 0 6 10.5M6 6v4.5h4.5m-4 6A6.5 6.5 0 0 0 18 13.5M18 18v-4.5h-4.5",
  check: "M5 12.5 9.2 16.7 19 6.8",
  warning:
    "M12 4 21 20H3L12 4Zm0 5.5v4.5m0 3h.01",
};

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("aksara_user") || "{}");
  } catch {
    return {};
  }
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

const resolveReportImage = (image) => {
  if (!image) return "";
  if (image.startsWith("blob:")) return image;
  if (image.startsWith("http")) return image;
  if (image.startsWith("/")) return `https://localhost:7144${image}`;
  if (image.startsWith("uploads/")) return `https://localhost:7144/${image}`;
  return `https://localhost:7144/uploads/${image}`;
};

const parseReportPhotos = (item) => {
  if (Array.isArray(item.fotoLaporanUrls)) {
    return item.fotoLaporanUrls.filter(Boolean).map(resolveReportImage);
  }

  const value = item.fotoLaporan || item.foto_bukti_laporan || item.image || "";

  if (!value) return [];

  if (Array.isArray(value)) {
    return value.filter(Boolean).map(resolveReportImage);
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.filter(Boolean).map(resolveReportImage);
      }
    } catch {
      // keep single path fallback
    }

    return [resolveReportImage(value)];
  }

  return [];
};

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
};

const formatTime = (value) => {
  if (!value) return "-";
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const formatDateTimeLocal = (value) => {
  if (!value) return "";
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value).slice(0, 16);
  }

  const timezoneOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
};

const mapBackendReportToFrontend = (item) => {
  const photos = parseReportPhotos(item);

  return {
    id: item.idLapor || item.id || item.laporanId,
    kodeLaporan: item.kodeLaporan || item.kode_laporan || item.idLapor || `LAP-${item.id || item.laporanId || ""}`,
    title: item.judul || item.title || item.kategoriMasalah || item.kategori_masalah || "Laporan",
    category: item.kategoriMasalah || item.kategori_masalah || item.category || "Lainnya",
    location: item.lokasiMasalah || item.lokasi || item.lokasi_kejadian || "-",
    description: item.deskripsiMasalah || item.deskripsi || item.description || "-",
    date: formatDate(item.tanggalLaporan || item.hari_tanggal || item.createdAt || item.tanggal || null),
    time: formatTime(item.tanggalLaporan || item.hari_tanggal || item.createdAt || item.tanggal || null),
    status: item.status || item.statusLaporan || "Menunggu",
    image: photos[0] || "",
    photos,
    wilayah: item.wilayahWarga || item.get_wilayah_warga || item.wilayah || "",
    latitude: item.latitude || item.lat || item.koordinat_laporan?.lat || "",
    longitude: item.longitude || item.lng || item.koordinat_laporan?.lng || "",
    anonim: Boolean(item.anonim),
    reporterName: item.namaPelapor || item.namaLengkapPelapor || item.idWarga?.namaLengkap || item.idWarga?.nama_lengkap || "",
    reporterEmail: item.emailPelapor || item.idWarga?.email || "",
    reporterPhone: item.noTeleponPelapor || item.idWarga?.noTelepon || item.idWarga?.no_telepon || "",
    reporterId: item.idWargaId || item.idWarga?.id || item.idWarga?.idWarga,
    raw: item,
  };
};

const StatusBadge = ({ status }) => (
  <span className={`laporan-status-badge is-${status.toLowerCase()}`}>
    {status}
  </span>
);

const ModalShell = ({ children, titleId }) => (
  <div className="laporan-modal-overlay" role="presentation">
    <section aria-labelledby={titleId} aria-modal="true" className="laporan-modal" role="dialog">
      {children}
    </section>
  </div>
);

const LaporanUser = () => {
  const currentUser = getStoredUser();
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [isEditSubmitting, setIsEditSubmitting] = useState(false);
  const [isDeleteSubmitting, setIsDeleteSubmitting] = useState(false);
  const [editErrorMessage, setEditErrorMessage] = useState("");
  const [deleteErrorMessage, setDeleteErrorMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua Kategori");
  const [selectedStatus, setSelectedStatus] = useState("Semua Status");
  const [currentPage, setCurrentPage] = useState(1);
  const [editForm, setEditForm] = useState({
    kategoriMasalah: "",
    lokasiMasalah: "",
    deskripsiMasalah: "",
    tanggalLaporan: "",
    anonim: false,
    fotoLaporan: "",
    latitude: "",
    longitude: "",
  });
  const [editPhotoPreview, setEditPhotoPreview] = useState("");

  const fetchReports = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await getLaporanList();
      const source = Array.isArray(response.data) ? response.data : [];
      const mappedReports = source.map(mapBackendReportToFrontend);
      setReports(mappedReports);
    } catch (error) {
      console.error(error);
      setReports([]);
      setErrorMessage(
        getApiErrorMessage(
          error,
          "Gagal memuat laporan. Periksa sinkronisasi database backend."
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchReports();
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [fetchReports]);

  useEffect(() => {
    return () => {
      if (editPhotoPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(editPhotoPreview);
      }
    };
  }, [editPhotoPreview]);

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const matchesSearch =
        !normalizedSearch ||
        report.title.toLowerCase().includes(normalizedSearch) ||
        report.location.toLowerCase().includes(normalizedSearch) ||
        report.category.toLowerCase().includes(normalizedSearch) ||
        report.kodeLaporan.toLowerCase().includes(normalizedSearch);
      const matchesCategory =
        selectedCategory === "Semua Kategori" || report.category === selectedCategory;
      const matchesStatus =
        selectedStatus === "Semua Status" || report.status === selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [normalizedSearch, reports, selectedCategory, selectedStatus]);

  const dynamicStats = useMemo(
    () => [
      { label: "Menunggu", value: reports.filter((report) => report.status === "Menunggu").length, tone: "blue-soft", icon: "clock" },
      { label: "Diproses", value: reports.filter((report) => report.status === "Diproses").length, tone: "blue", icon: "refresh" },
      { label: "Selesai", value: reports.filter((report) => report.status === "Selesai").length, tone: "green", icon: "check" },
      { label: "Ditolak", value: reports.filter((report) => report.status === "Ditolak").length, tone: "red", icon: "warning" },
    ],
    [reports]
  );

  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(filteredReports.length / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const paginatedReports = filteredReports.slice((activePage - 1) * pageSize, activePage * pageSize);

  const handleFilterClick = () => {
    setCurrentPage(1);
  };

  const hydrateEditForm = (report) => {
    setEditForm({
      kategoriMasalah: report.category || "",
      lokasiMasalah: report.location || "",
      deskripsiMasalah: report.description || "",
      tanggalLaporan: formatDateTimeLocal(report.raw?.tanggalLaporan || report.raw?.hari_tanggal || report.raw?.tanggal_laporan || ""),
      anonim: Boolean(report.anonim),
      fotoLaporan: report.image || "",
      latitude: report.latitude ?? "",
      longitude: report.longitude ?? "",
    });
    setEditPhotoPreview(report.image || "");
  };

  const openReportDetail = async (report) => {
    setSelectedReport(report);
    setDetailOpen(true);
    setEditOpen(false);
    setDeleteOpen(false);
    setSuccessMessage("");
    setErrorMessage("");
    setIsDetailLoading(true);

    try {
      const response = await getLaporanById(report.id);
      const mappedReport = mapBackendReportToFrontend(response.data);
      setSelectedReport(mappedReport);
    } catch {
      setSelectedReport(report);
    } finally {
      setIsDetailLoading(false);
    }
  };

  const closeAllModals = () => {
    setDetailOpen(false);
    setEditOpen(false);
    setDeleteOpen(false);
    setSelectedReport(null);
    setEditErrorMessage("");
    setDeleteErrorMessage("");
  };

  const handleOpenEdit = () => {
    if (!selectedReport) return;
    hydrateEditForm(selectedReport);
    setEditErrorMessage("");
    setDetailOpen(false);
    setEditOpen(true);
  };

  const handleEditChange = (event) => {
    const { name, type, checked, value, files } = event.target;
    setEditErrorMessage("");

    if (name === "fotoLaporanFile") {
      const file = files?.[0];
      if (!file) return;

      if (editPhotoPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(editPhotoPreview);
      }

      setEditPhotoPreview(URL.createObjectURL(file));
      setEditForm((current) => ({
        ...current,
        fotoLaporan: file.name,
      }));
      return;
    }

    setEditForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleEditSubmit = async (event) => {
    event.preventDefault();

    if (!selectedReport) {
      return;
    }

    setIsEditSubmitting(true);
    setEditErrorMessage("");

    try {
      await updateLaporan(selectedReport.id, {
        kodeLaporan: selectedReport.kodeLaporan,
        kategoriMasalah: editForm.kategoriMasalah,
        deskripsiMasalah: editForm.deskripsiMasalah,
        lokasiMasalah: editForm.lokasiMasalah,
        tanggalLaporan: editForm.tanggalLaporan,
        wilayahWarga: selectedReport.wilayah,
        latitude: editForm.latitude === "" ? null : Number(editForm.latitude),
        longitude: editForm.longitude === "" ? null : Number(editForm.longitude),
        anonim: editForm.anonim,
        fotoLaporan: editForm.fotoLaporan,
        idWargaId: selectedReport.reporterId || currentUser.idWarga || currentUser.id || 1,
      });

      await fetchReports();
      setEditOpen(false);
      setSuccessMessage("Laporan berhasil diperbarui.");
    } catch (error) {
      setEditErrorMessage(getApiErrorMessage(error, "Gagal memperbarui laporan."));
    } finally {
      setIsEditSubmitting(false);
    }
  };

  const handleDeleteSubmit = async () => {
    if (!selectedReport) {
      return;
    }

    setIsDeleteSubmitting(true);
    setDeleteErrorMessage("");

    try {
      await deleteLaporan(selectedReport.id);
      await fetchReports();
      setDeleteOpen(false);
      setDetailOpen(false);
      setSelectedReport(null);
      setSuccessMessage("Laporan berhasil dihapus.");
    } catch (error) {
      setDeleteErrorMessage(getApiErrorMessage(error, "Gagal menghapus laporan."));
    } finally {
      setIsDeleteSubmitting(false);
    }
  };

  return (
    <div className="user-dashboard-shell">
      <Sidebar />
      <div className="user-dashboard-main">
        <Navbar />
        <main className="laporan-page">
          <header className="laporan-header">
            <div className="laporan-title-block">
              <nav className="laporan-breadcrumb" aria-label="Breadcrumb">
                <a href="/dashboard-user">Beranda</a>
                <span aria-hidden="true">&gt;</span>
                <span>Laporan</span>
              </nav>
              <h1>Laporan</h1>
              <p>Berikut adalah laporan masalah di lingkungan Anda.</p>
            </div>

            <a className="laporan-create-button" href="/user/buat-laporan">
              <span aria-hidden="true">+</span>
              Buat Laporan
            </a>
          </header>

          {successMessage ? (
            <p className="laporan-success-alert" role="status">{successMessage}</p>
          ) : null}

          {errorMessage ? (
            <p className="laporan-error-alert" role="alert">{errorMessage}</p>
          ) : null}

          <section className="laporan-tools" aria-label="Pencarian dan filter laporan">
            <div className="laporan-search">
              <span aria-hidden="true">
                <svg fill="none" viewBox="0 0 24 24">
                  <path
                    d="m20 20-4.35-4.35m2.35-5.15a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
              </span>
              <label className="sr-only" htmlFor="laporan-search-input">
                Cari laporan
              </label>
              <input
                id="laporan-search-input"
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Cari laporan..."
                type="search"
                value={searchQuery}
              />
            </div>

            <div className="laporan-filter-row">
              <label>
                <span className="sr-only">Kategori laporan</span>
                <select
                  onChange={(event) => setSelectedCategory(event.target.value)}
                  value={selectedCategory}
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className="sr-only">Status laporan</span>
                <select
                  onChange={(event) => setSelectedStatus(event.target.value)}
                  value={selectedStatus}
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
              <button onClick={handleFilterClick} type="button">
                <span aria-hidden="true">≡</span>
                Filter
              </button>
            </div>
          </section>

          <section className="laporan-stats-grid" aria-label="Ringkasan laporan">
            {dynamicStats.map((stat) => (
              <article className="laporan-stat-card" key={stat.label}>
                <span className={`laporan-stat-icon is-${stat.tone}`}>
                  <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
                    <path
                      d={statIconPaths[stat.icon]}
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.9"
                    />
                  </svg>
                </span>
                <div>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              </article>
            ))}
          </section>

          <section className="laporan-list-card" aria-label="Daftar laporan saya">
            {isLoading ? (
              <div className="laporan-loading-state">Memuat laporan...</div>
            ) : paginatedReports.length > 0 ? (
              paginatedReports.map((report) => (
                <article
                  className="laporan-item"
                  key={report.id}
                  onClick={() => openReportDetail(report)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      openReportDetail(report);
                    }
                  }}
                  role="button"
                  tabIndex="0"
                >
                  <div className="laporan-thumbnail">
                    {report.image ? (
                      <img
                        src={report.image}
                        alt={report.category}
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                          const placeholder = event.currentTarget.parentElement?.querySelector(".laporan-thumbnail-placeholder");
                          if (placeholder) placeholder.classList.remove("is-hidden");
                        }}
                      />
                    ) : null}

                    <div className={`laporan-thumbnail-placeholder ${report.image ? "is-hidden" : ""}`}>
                      Tidak ada foto
                    </div>
                  </div>
                  <div className="laporan-info">
                    <h2>{report.title}</h2>
                    <p>{report.location}</p>
                    <span>
                      {report.date} · {report.time}
                    </span>
                  </div>
                  <StatusBadge status={report.status} />
                </article>
              ))
            ) : (
              <div className="laporan-empty-state">
                {normalizedSearch || selectedCategory !== "Semua Kategori" || selectedStatus !== "Semua Status"
                  ? "Tidak ada laporan yang cocok dengan pencarian Anda."
                  : "Belum ada laporan."}
              </div>
            )}
          </section>

          <nav className="laporan-pagination" aria-label="Pagination laporan">
            <button
              aria-label="Halaman sebelumnya"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              type="button"
            >
              ‹
            </button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
              <button
                className={activePage === page ? "is-active" : ""}
                key={page}
                onClick={() => setCurrentPage(page)}
                type="button"
              >
                {page}
              </button>
            ))}
            <button
              aria-label="Halaman berikutnya"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
              type="button"
            >
              ›
            </button>
          </nav>
        </main>
      </div>

      {detailOpen && selectedReport ? (
        <ModalShell titleId="laporan-detail-title">
          <div className="laporan-modal-header">
            <div>
              <h2 id="laporan-detail-title">Detail Laporan</h2>
              <p>{selectedReport.kodeLaporan}</p>
            </div>
            <button className="profile-modal-close" onClick={closeAllModals} type="button">X</button>
          </div>

          <div className="laporan-modal-body">
            {isDetailLoading ? (
              <div className="laporan-loading-state">Memuat detail laporan...</div>
            ) : (
              <>
                <div className="laporan-detail-grid">
                  <div className="laporan-detail-card">
                    <span>Kategori</span>
                    <strong>{selectedReport.category}</strong>
                  </div>
                  <div className="laporan-detail-card">
                    <span>Status</span>
                    <StatusBadge status={selectedReport.status} />
                  </div>
                  <div className="laporan-detail-card">
                    <span>Lokasi</span>
                    <strong>{selectedReport.location}</strong>
                  </div>
                  <div className="laporan-detail-card">
                    <span>Wilayah Warga</span>
                    <strong>{selectedReport.wilayah || "-"}</strong>
                  </div>
                  <div className="laporan-detail-card">
                    <span>Tanggal Laporan</span>
                    <strong>{selectedReport.date} · {selectedReport.time}</strong>
                  </div>
                  <div className="laporan-detail-card">
                    <span>Mode</span>
                    <strong>{selectedReport.anonim ? "Anonim" : "Publik"}</strong>
                  </div>
                  <div className="laporan-detail-card">
                    <span>Koordinat</span>
                    <strong>
                      {selectedReport.latitude && selectedReport.longitude
                        ? `${selectedReport.latitude}, ${selectedReport.longitude}`
                        : "-"}
                    </strong>
                  </div>
                  <div className="laporan-detail-card">
                    <span>Pelapor</span>
                    <strong>{selectedReport.anonim ? "Disembunyikan" : selectedReport.reporterName || currentUser.nama_lengkap || currentUser.namaLengkap || "Warga"}</strong>
                  </div>
                </div>

                <div className="laporan-detail-card laporan-detail-section is-wide">
                  <h3>Deskripsi</h3>
                  <p>{selectedReport.description}</p>
                </div>

                {selectedReport.photos?.length > 0 ? (
                  <div className="laporan-detail-card is-wide">
                    <h3>Foto Bukti</h3>
                    <div className="laporan-photo-gallery">
                      {selectedReport.photos.map((photoUrl, index) => (
                        <figure className="laporan-photo-item" key={`${photoUrl}-${index}`}>
                          <img src={photoUrl} alt={`Foto bukti ${index + 1}`} />
                        </figure>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="laporan-photo-empty">Tidak ada foto bukti.</div>
                )}
              </>
            )}
          </div>

          <div className="laporan-modal-actions">
            <button className="laporan-secondary-button" onClick={closeAllModals} type="button">Tutup</button>
            <button className="laporan-secondary-button" onClick={handleOpenEdit} type="button">Edit Laporan</button>
            <button className="laporan-danger-button" onClick={() => { setDetailOpen(false); setDeleteOpen(true); }} type="button">Hapus Laporan</button>
          </div>
        </ModalShell>
      ) : null}

      {editOpen && selectedReport ? (
        <ModalShell titleId="laporan-edit-title">
          <div className="laporan-modal-header">
            <div>
              <h2 id="laporan-edit-title">Edit Laporan</h2>
              <p>Perbarui informasi laporan tanpa mengubah status penanganan.</p>
            </div>
            <button className="profile-modal-close" onClick={closeAllModals} type="button">X</button>
          </div>

          <form className="laporan-edit-form" onSubmit={handleEditSubmit}>
            <label>
              Kategori masalah
              <select name="kategoriMasalah" onChange={handleEditChange} value={editForm.kategoriMasalah}>
                {categories.filter((category) => category !== "Semua Kategori").map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>

            <label>
              Lokasi
              <input name="lokasiMasalah" onChange={handleEditChange} type="text" value={editForm.lokasiMasalah} />
            </label>

            <label>
              Deskripsi
              <textarea name="deskripsiMasalah" onChange={handleEditChange} value={editForm.deskripsiMasalah} />
            </label>

            <label>
              Tanggal laporan
              <input name="tanggalLaporan" onChange={handleEditChange} type="datetime-local" value={editForm.tanggalLaporan} />
            </label>

            <label>
              Koordinat laporan
              <input disabled type="text" value={editForm.latitude && editForm.longitude ? `${editForm.latitude}, ${editForm.longitude}` : "Belum tersedia"} />
            </label>

            <label className="anonim-toggle">
              <input checked={editForm.anonim} name="anonim" onChange={handleEditChange} type="checkbox" />
              <span />
              <div>
                <strong>Mode anonim</strong>
                <p>Anda tetap dapat mengubah apakah identitas pelapor ditampilkan atau disembunyikan.</p>
              </div>
            </label>

            <label>
              Foto bukti laporan
              <input accept="image/*" name="fotoLaporanFile" onChange={handleEditChange} type="file" />
            </label>

            {editPhotoPreview ? <img className="laporan-detail-image" alt="Preview laporan" src={resolveReportImage(editPhotoPreview)} /> : <div className="laporan-photo-empty">Tidak ada foto bukti.</div>}

            <p className="profile-edit-note">Perubahan foto bukti belum tersedia. Foto lama tetap dipertahankan.</p>

            {editErrorMessage ? <p className="laporan-error-alert" role="alert">{editErrorMessage}</p> : null}

            <div className="laporan-modal-actions">
              <button className="laporan-secondary-button" onClick={closeAllModals} type="button">Batal</button>
              <button className="profile-save-button" disabled={isEditSubmitting} type="submit">
                {isEditSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        </ModalShell>
      ) : null}

      {deleteOpen && selectedReport ? (
        <ModalShell titleId="laporan-delete-title">
          <div className="laporan-modal-header">
            <div>
              <h2 id="laporan-delete-title">Hapus Laporan?</h2>
              <p>Laporan yang dihapus tidak dapat dikembalikan.</p>
            </div>
            <button className="profile-modal-close" onClick={closeAllModals} type="button">X</button>
          </div>

          <div className="laporan-modal-body">
            <p>Yakin ingin menghapus laporan <strong>{selectedReport.kodeLaporan}</strong>?</p>
            {deleteErrorMessage ? <p className="laporan-error-alert" role="alert">{deleteErrorMessage}</p> : null}
          </div>

          <div className="laporan-modal-actions">
            <button className="laporan-secondary-button" onClick={closeAllModals} type="button">Batal</button>
            <button className="laporan-danger-button" disabled={isDeleteSubmitting} onClick={handleDeleteSubmit} type="button">
              {isDeleteSubmitting ? "Menghapus..." : "Hapus Laporan"}
            </button>
          </div>
        </ModalShell>
      ) : null}
    </div>
  );
};

export default LaporanUser;
