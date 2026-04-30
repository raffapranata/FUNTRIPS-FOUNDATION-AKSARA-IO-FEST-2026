import { useState } from "react";
import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";

const posts = [
  {
    id: 1,
    officerName: "Dinas Bina Marga",
    agency: "Pemerintah Kota",
    time: "2 jam lalu",
    reportTitle: "Perbaikan Jalan Rusak di Jl. Merdeka",
    category: "Jalan Rusak",
    location: "Jl. Merdeka, Jakarta",
    caption:
      "Perbaikan aspal telah selesai dilakukan. Tim sudah menutup lubang dan meratakan permukaan jalan agar aman dilalui warga.",
    reportNumber: "AKS-2026-001",
    completedAt: "Hari ini, 09:20",
    handler: "Tim Lapangan 02",
    appreciationCount: 128,
    commentCount: 12,
  },
  {
    id: 2,
    officerName: "Dinas Lingkungan Hidup",
    agency: "Pemerintah Kota",
    time: "5 jam lalu",
    reportTitle: "Penanganan Sampah Menumpuk",
    category: "Kebersihan",
    location: "Pasar Induk",
    caption:
      "Petugas telah melakukan pengangkutan dan pembersihan area. Monitoring lanjutan akan dilakukan selama 3 hari.",
    reportNumber: "AKS-2026-014",
    completedAt: "Hari ini, 11:05",
    handler: "Unit Kebersihan Wilayah",
    appreciationCount: 96,
    commentCount: 8,
  },
  {
    id: 3,
    officerName: "Kecamatan Setiabudi",
    agency: "Layanan Wilayah",
    time: "1 hari lalu",
    reportTitle: "Perbaikan Lampu Jalan",
    category: "Fasilitas Umum",
    location: "Jl. Setiabudi Raya",
    caption:
      "Lampu jalan yang padam telah diganti dan kini berfungsi normal kembali.",
    reportNumber: "AKS-2026-028",
    completedAt: "Kemarin, 17:40",
    handler: "Petugas Fasilitas Umum",
    appreciationCount: 74,
    commentCount: 5,
  },
];

const DashboardUser = () => {
  const [savedPosts, setSavedPosts] = useState([]);

  const toggleSavedPost = (postId) => {
    setSavedPosts((currentSavedPosts) =>
      currentSavedPosts.includes(postId)
        ? currentSavedPosts.filter((id) => id !== postId)
        : [...currentSavedPosts, postId]
    );
  };

  return (
    <div className="user-dashboard-shell">
      <Sidebar />
      <div className="user-dashboard-main">
        <Navbar />
        <main className="user-feed-page">
          <div className="feed-wrapper" aria-label="Postingan penyelesaian laporan">
            {posts.map((post) => {
              const isSaved = savedPosts.includes(post.id);

              return (
                <article className="user-post-card" key={post.id}>
                  <header className="user-post-header">
                    <div className="user-post-author">
                      <div className="user-post-avatar" aria-hidden="true">
                        {post.officerName.charAt(0)}
                      </div>
                      <div>
                        <h2>{post.officerName}</h2>
                        <p>
                          {post.agency} <span aria-hidden="true">•</span> {post.time}
                        </p>
                      </div>
                    </div>
                    <span className="user-post-status">Laporan selesai</span>
                  </header>

                  <div className={`user-post-image user-post-image-${post.id}`}>
                    <div className="user-post-image-content">
                      <span>{post.category}</span>
                      <strong>Bukti tindak lanjut</strong>
                    </div>
                  </div>

                  <div className="user-post-body">
                    <div className="user-post-caption">
                      <span className="user-post-category">{post.category}</span>
                      <h3>{post.reportTitle}</h3>
                      <p>{post.caption}</p>
                    </div>

                    <div className="user-post-location">
                      <span aria-hidden="true">⌖</span>
                      {post.location}
                    </div>

                    <dl className="user-post-meta">
                      <div>
                        <dt>Nomor laporan</dt>
                        <dd>{post.reportNumber}</dd>
                      </div>
                      <div>
                        <dt>Tanggal selesai</dt>
                        <dd>{post.completedAt}</dd>
                      </div>
                      <div>
                        <dt>Penanggung jawab</dt>
                        <dd>{post.handler}</dd>
                      </div>
                    </dl>
                  </div>

                  <footer className="user-post-actions">
                    <button type="button">Apresiasi {post.appreciationCount}</button>
                    <button type="button">Komentar {post.commentCount}</button>
                    <button
                      className={isSaved ? "is-saved" : ""}
                      onClick={() => toggleSavedPost(post.id)}
                      type="button"
                    >
                      {isSaved ? "Tersimpan" : "Simpan"}
                    </button>
                    <button className="user-post-detail-button" type="button">
                      Lihat Detail
                    </button>
                  </footer>
                </article>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardUser;
