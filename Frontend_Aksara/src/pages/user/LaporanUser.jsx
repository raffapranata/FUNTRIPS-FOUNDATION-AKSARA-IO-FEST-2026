import { useState } from "react";
import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";

const categories = [
  "Semua Kategori",
  "Jalan Rusak",
  "Kebersihan",
  "Lampu Jalan",
  "Drainase",
  "Fasilitas Umum",
  "Administrasi",
];

const statuses = ["Semua Status", "Menunggu", "Diproses", "Selesai", "Ditolak"];

const stats = [
  { label: "Menunggu", value: 12, tone: "blue-soft", icon: "clock" },
  { label: "Diproses", value: 8, tone: "blue", icon: "refresh" },
  { label: "Selesai", value: 5, tone: "green", icon: "check" },
  { label: "Ditolak", value: 2, tone: "red", icon: "warning" },
];

const reports = [
  {
    id: 1,
    title: "Jalan Berlubang di Depan Sekolah",
    location: "Jl. Merdeka No. 10, Jakarta Selatan",
    date: "20 Mei 2026",
    time: "10:30",
    status: "Diproses",
    category: "Jalan Rusak",
    image: "/images/laporan/jalan-rusak.jpg",
  },
  {
    id: 2,
    title: "Sampah Menumpuk di TPS",
    location: "Jl. Mawar No. 5, Jakarta Barat",
    date: "19 Mei 2026",
    time: "09:15",
    status: "Menunggu",
    category: "Kebersihan",
    image: "/images/laporan/sampah.jpg",
  },
  {
    id: 3,
    title: "Lampu Jalan Mati",
    location: "Jl. Kenanga Raya, Jakarta Timur",
    date: "18 Mei 2026",
    time: "20:45",
    status: "Selesai",
    category: "Lampu Jalan",
    image: "/images/laporan/lampu-jalan.jpg",
  },
  {
    id: 4,
    title: "Saluran Air Tersumbat",
    location: "Jl. Melati No. 3, Jakarta Utara",
    date: "18 Mei 2026",
    time: "08:20",
    status: "Ditolak",
    category: "Drainase",
    image: "/images/laporan/drainase.jpg",
  },
];

const statIconPaths = {
  clock:
    "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v5l3.2 1.9",
  refresh:
    "M17.5 7.5A6.5 6.5 0 0 0 6 10.5M6 6v4.5h4.5m-4 6A6.5 6.5 0 0 0 18 13.5M18 18v-4.5h-4.5",
  check: "M5 12.5 9.2 16.7 19 6.8",
  warning:
    "M12 4 21 20H3L12 4Zm0 5.5v4.5m0 3h.01",
};

const StatusBadge = ({ status }) => (
  <span className={`laporan-status-badge is-${status.toLowerCase()}`}>
    {status}
  </span>
);

const LaporanUser = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua Kategori");
  const [selectedStatus, setSelectedStatus] = useState("Semua Status");
  const [currentPage, setCurrentPage] = useState(1);

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredReports = reports.filter((report) => {
    const matchesSearch =
      !normalizedSearch ||
      report.title.toLowerCase().includes(normalizedSearch) ||
      report.location.toLowerCase().includes(normalizedSearch) ||
      report.category.toLowerCase().includes(normalizedSearch);
    const matchesCategory =
      selectedCategory === "Semua Kategori" || report.category === selectedCategory;
    const matchesStatus =
      selectedStatus === "Semua Status" || report.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleFilterClick = () => {
    setCurrentPage(1);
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
            {stats.map((stat) => (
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
            {filteredReports.length > 0 ? (
              filteredReports.map((report) => (
                <article
                  className="laporan-item"
                  key={report.id}
                  onClick={() => console.log("Buka laporan", report)}
                  role="button"
                  tabIndex="0"
                >
                  <div
                    className={`laporan-thumbnail laporan-thumbnail-${report.id}`}
                    aria-label={`Thumbnail ${report.category}`}
                    role="img"
                  />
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
                Tidak ada laporan yang cocok dengan pencarian Anda.
              </div>
            )}
          </section>

          <nav className="laporan-pagination" aria-label="Pagination laporan">
            <button
              aria-label="Halaman sebelumnya"
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              type="button"
            >
              ‹
            </button>
            {[1, 2, 3].map((page) => (
              <button
                className={currentPage === page ? "is-active" : ""}
                key={page}
                onClick={() => setCurrentPage(page)}
                type="button"
              >
                {page}
              </button>
            ))}
            <button
              aria-label="Halaman berikutnya"
              onClick={() => setCurrentPage((page) => Math.min(3, page + 1))}
              type="button"
            >
              ›
            </button>
          </nav>
        </main>
      </div>
    </div>
  );
};

export default LaporanUser;
