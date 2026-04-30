import { useState } from "react";
import { useLocation } from "react-router-dom";

const menuItems = [
  { label: "Beranda", icon: "home", href: "/dashboard-user" },
  { label: "Laporan Saya", icon: "file", href: "/user/laporan" },
  { label: "Buat Laporan", icon: "plus", href: "/user/buat-laporan" },
  { label: "Layanan Administrasi", icon: "folder", comingSoon: true },
  { label: "Aspirasi Warga", icon: "chat", comingSoon: true },
  { label: "Forum Diskusi", icon: "messages", comingSoon: true },
  { label: "Aksari AI", icon: "robot", comingSoon: true },
  { label: "Simpanan", icon: "bookmark", href: "#" },
];

const mobileItems = [
  { label: "Beranda", href: "/dashboard-user" },
  { label: "Laporan", href: "/user/laporan" },
  { label: "Buat", href: "/user/buat-laporan" },
  { label: "Aspirasi", comingSoon: true },
  { label: "Simpanan", href: "#" },
];

const iconPaths = {
  home: "M3.5 10.5 12 3l8.5 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-4.5v-5.5h-5V21H5a1.5 1.5 0 0 1-1.5-1.5v-9Z",
  file: "M7 3.5h7l3.5 3.5v13.5H7V3.5Zm7 .5v4h4",
  plus: "M12 5v14M5 12h14",
  folder: "M3.5 6.5h6l1.8 2h9.2v10.8a1.7 1.7 0 0 1-1.7 1.7H5.2a1.7 1.7 0 0 1-1.7-1.7V6.5Zm0 4h17",
  chat: "M5 5.5h14v10H8l-3 3v-13Z",
  messages: "M4 5.5h12v8H7l-3 3v-11Zm7 10h4l3.5 3v-3H20v-7h-2",
  robot: "M8 9h8a3 3 0 0 1 3 3v5.5A2.5 2.5 0 0 1 16.5 20h-9A2.5 2.5 0 0 1 5 17.5V12a3 3 0 0 1 3-3Zm4 0V5m-3 9h.01M15 14h.01M9.5 17h5M7 5l1.2 1.2M17 5l-1.2 1.2",
  bookmark: "M6.5 4h11v17L12 17.5 6.5 21V4Z",
};

const SidebarIcon = ({ name }) => (
  <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
    <path
      d={iconPaths[name]}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    />
  </svg>
);

const Sidebar = () => {
  const location = useLocation();
  const [comingSoonOpen, setComingSoonOpen] = useState(false);
  const [comingSoonFeature, setComingSoonFeature] = useState("");

  const openComingSoon = (feature) => {
    setComingSoonFeature(feature);
    setComingSoonOpen(true);
  };

  const handleLogoError = (event) => {
    event.currentTarget.src = "/images/Logo Aksara APK V2.jpeg";
  };

  return (
    <>
      <aside className="aksara-user-sidebar" aria-label="Menu dashboard user">
        <a className="aksara-sidebar-logo" href="/dashboard-user" aria-label="Aksara">
          <img
            alt="Aksara"
            onError={handleLogoError}
            src="/images/logo-aksara.png"
          />
        </a>

        <nav className="aksara-sidebar-menu" aria-label="Navigasi utama">
          {menuItems.map((item) => (
            <button
              className={`aksara-sidebar-link${
                location.pathname === item.href ? " is-active" : ""
              }`}
              key={item.label}
              onClick={() => {
                if (item.comingSoon) {
                  openComingSoon(item.label);
                  return;
                }

                window.location.href = item.href;
              }}
              type="button"
            >
              <span className="aksara-sidebar-icon">
                <SidebarIcon name={item.icon} />
              </span>
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <nav className="aksara-mobile-bottom-nav" aria-label="Navigasi mobile">
        {mobileItems.map((item) => (
          <button
            className={`aksara-mobile-nav-link${
              location.pathname === item.href ? " is-active" : ""
            }`}
            key={item.label}
            onClick={() => {
              if (item.comingSoon) {
                openComingSoon("Aspirasi Warga");
                return;
              }

              window.location.href = item.href;
            }}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </nav>

      {comingSoonOpen && (
        <div className="comingsoon-overlay" role="presentation">
          <section
            aria-labelledby="comingsoon-title"
            aria-modal="true"
            className="comingsoon-modal"
            role="dialog"
          >
            <button
              aria-label="Tutup popup coming soon"
              className="comingsoon-close"
              onClick={() => setComingSoonOpen(false)}
              type="button"
            >
              X
            </button>
            <div className="comingsoon-icon" aria-hidden="true">
              {comingSoonFeature === "Aksari AI" ? (
                <img alt="" src="/images/Logo Aksari AI.png" />
              ) : (
                <SidebarIcon name="robot" />
              )}
            </div>
            <h2 className="comingsoon-title" id="comingsoon-title">
              {comingSoonFeature} Segera Hadir
            </h2>
            <p className="comingsoon-text">
              Website masih dalam tahap pengembangan. Fitur ini akan segera
              tersedia.
            </p>
            <div className="comingsoon-actions">
              <button
                className="comingsoon-button"
                onClick={() => setComingSoonOpen(false)}
                type="button"
              >
                Mengerti
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
};

export default Sidebar;
