import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { deleteAccount } from "../services/authService";

const defaultPhotoSettings = {
  zoom: 100,
  positionX: 0,
  positionY: 0,
};

const getStoredUser = () => {
  try {
    const storedUser = localStorage.getItem("aksara_user");

    return storedUser ? JSON.parse(storedUser) : null;
  } catch {
    return null;
  }
};

const getUserField = (user, ...keys) => {
  const value = keys.find((key) => user?.[key]);

  return value ? user[value] : "";
};

const normalizeNik = (value) => String(value || "").replace(/\D/g, "");

const getApiErrorMessage = (error, fallback) => {
  const data = error?.response?.data;
  const status = error?.response?.status;

  if (!error?.response) {
    return "Backend hapus akun belum merespons. Pastikan API .NET sedang berjalan dan endpoint delete-account sudah aktif.";
  }

  if (status === 404) {
    return "Endpoint hapus akun belum tersedia di backend. Restart API .NET lalu coba lagi.";
  }

  if (typeof data === "string") return data;
  if (data?.message) return data.message;
  if (data?.title) return data.title;

  return fallback;
};

const formatDateDisplay = (dateValue) => {
  if (!dateValue) {
    return "";
  }

  return String(dateValue).slice(0, 10);
};

const createProfileForm = (user) => ({
  nama_lengkap: getUserField(user, "nama_lengkap", "namaLengkap", "namaLengkap"),
  NIK: "",
  email: getUserField(user, "email", "Email"),
  no_telepon: getUserField(user, "no_telepon", "noTelepon", "NoTelepon"),
  password: "",
  tanggal_lahir: formatDateDisplay(getUserField(user, "tanggal_lahir", "tanggalLahir", "TanggalLahir")),
  wilayah: getUserField(user, "wilayah", "Wilayah") || "Masukkan wilayah domisili",
});

const getInitials = (name) => {
  if (!name) {
    return "AW";
  }

  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
};

const Navbar = () => {
  const navigate = useNavigate();
  const storedUser = getStoredUser();
  const registeredNik = normalizeNik(getUserField(storedUser, "NIK", "nik", "Nik"));
  const currentEmail = getUserField(storedUser, "email", "Email");
  const [searchTerm, setSearchTerm] = useState("");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [savedProfilePhoto, setSavedProfilePhoto] = useState("");
  const [draftProfilePhoto, setDraftProfilePhoto] = useState("");
  const [savedPhotoSettings, setSavedPhotoSettings] = useState(defaultPhotoSettings);
  const [draftPhotoSettings, setDraftPhotoSettings] = useState(defaultPhotoSettings);
  const [profileForm, setProfileForm] = useState(createProfileForm(storedUser));
  const [profileErrorMessage, setProfileErrorMessage] = useState("");
  const [deleteConfirmationText, setDeleteConfirmationText] = useState("");
  const [deleteErrorMessage, setDeleteErrorMessage] = useState("");
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const profileMenuRef = useRef(null);
  const savedPhotoRef = useRef("");
  const draftPhotoRef = useRef("");
  const normalizedInputNik = normalizeNik(profileForm.NIK);
  const isNikComplete = /^\d{16}$/.test(normalizedInputNik);
  const isNikVerified = isNikComplete && normalizedInputNik === registeredNik;
  const isDeleteConfirmationValid = deleteConfirmationText.trim().toLowerCase() === "hapus akun";

  useEffect(() => {
    const syncProfile = () => {
      const nextUser = getStoredUser();
      setProfileForm(createProfileForm(nextUser));
    };

    syncProfile();
    window.addEventListener("storage", syncProfile);

    return () => {
      window.removeEventListener("storage", syncProfile);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (savedPhotoRef.current) {
        URL.revokeObjectURL(savedPhotoRef.current);
      }

      if (
        draftPhotoRef.current &&
        draftPhotoRef.current !== savedPhotoRef.current
      ) {
        URL.revokeObjectURL(draftPhotoRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const getPhotoTransform = (settings) =>
    `translate(${settings.positionX}%, ${settings.positionY}%) scale(${settings.zoom / 100})`;

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfileErrorMessage("");

    setProfileForm((currentForm) => ({
      ...currentForm,
      [name]: name === "NIK" ? normalizeNik(value).slice(0, 16) : value,
    }));
  };

  const handleProfilePhotoChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const photoUrl = URL.createObjectURL(file);

    if (draftPhotoRef.current && draftPhotoRef.current !== savedPhotoRef.current) {
      URL.revokeObjectURL(draftPhotoRef.current);
    }

    draftPhotoRef.current = photoUrl;
    setDraftProfilePhoto(photoUrl);
    setDraftPhotoSettings(defaultPhotoSettings);
    event.target.value = "";
  };

  const handlePhotoSettingChange = (event) => {
    const { name, value } = event.target;

    setDraftPhotoSettings((currentSettings) => ({
      ...currentSettings,
      [name]: Number(value),
    }));
  };

  const closeEditModal = () => {
    if (draftPhotoRef.current && draftPhotoRef.current !== savedPhotoRef.current) {
      URL.revokeObjectURL(draftPhotoRef.current);
    }

    draftPhotoRef.current = savedPhotoRef.current;
    setDraftProfilePhoto(savedPhotoRef.current);
    setDraftPhotoSettings(savedPhotoSettings);
    setProfileErrorMessage("");
    setEditModalOpen(false);
  };

  const handleEditAccount = () => {
    if (draftPhotoRef.current && draftPhotoRef.current !== savedPhotoRef.current) {
      URL.revokeObjectURL(draftPhotoRef.current);
    }

    draftPhotoRef.current = savedPhotoRef.current;
    setDraftProfilePhoto(savedProfilePhoto);
    setDraftPhotoSettings(savedPhotoSettings);
    setProfileForm((currentForm) => ({
      ...currentForm,
      NIK: "",
      password: "",
    }));
    setProfileErrorMessage("");
    setProfileMenuOpen(false);
    setEditModalOpen(true);
  };

  const handleLogout = () => {
    setProfileMenuOpen(false);
    localStorage.removeItem("aksara_user");
    localStorage.removeItem("aksara_remember");
    navigate("/masuk");
  };

  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setDeleteConfirmationText("");
    setDeleteErrorMessage("");
  };

  const handleDeleteAccountClick = () => {
    setProfileMenuOpen(false);
    setDeleteConfirmationText("");
    setDeleteErrorMessage("");
    setDeleteModalOpen(true);
  };

  const handleDeleteAccount = async (event) => {
    event.preventDefault();
    setDeleteErrorMessage("");

    if (!isDeleteConfirmationValid) {
      setDeleteErrorMessage("Ketik 'hapus akun' untuk mengonfirmasi penghapusan akun.");
      return;
    }

    if (!currentEmail) {
      setDeleteErrorMessage("Email akun tidak ditemukan. Silakan login ulang.");
      return;
    }

    setIsDeletingAccount(true);

    try {
      console.log("Hapus akun payload:", {
        email: currentEmail,
        confirmationText: deleteConfirmationText,
      });

      await deleteAccount({
        email: currentEmail,
        confirmationText: deleteConfirmationText,
      });

      localStorage.removeItem("aksara_user");
      localStorage.removeItem("aksara_remember");
      closeDeleteModal();
      window.alert("Akun berhasil dihapus.");
      navigate("/masuk");
    } catch (error) {
      const message = getApiErrorMessage(error, "Gagal menghapus akun. Coba lagi.");
      console.error("Gagal hapus akun:", error);
      setDeleteErrorMessage(message);
      window.alert(message);
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const handleProfileSubmit = (event) => {
    event.preventDefault();

    const currentUser = getStoredUser() || {};

    if (!isNikComplete) {
      const nikLengthError = "NIK harus terdiri dari 16 digit sebelum akun dapat diubah.";
      setProfileErrorMessage(nikLengthError);
      window.alert(nikLengthError);
      return;
    }

    if (!registeredNik || !isNikVerified) {
      const nikError = "NIK tidak cocok. Silakan sesuaikan NIK dengan akun yang terdaftar.";
      setProfileErrorMessage(nikError);
      window.alert(nikError);
      return;
    }

    if (draftPhotoRef.current !== savedPhotoRef.current) {
      if (savedPhotoRef.current) {
        URL.revokeObjectURL(savedPhotoRef.current);
      }

      savedPhotoRef.current = draftPhotoRef.current;
      setSavedProfilePhoto(draftProfilePhoto);
    }

    setSavedPhotoSettings(draftPhotoSettings);
    const updatedUser = {
      ...currentUser,
      nama_lengkap: profileForm.nama_lengkap,
      namaLengkap: profileForm.nama_lengkap,
      NIK: registeredNik,
      nik: registeredNik,
      email: profileForm.email,
      no_telepon: profileForm.no_telepon,
      noTelepon: profileForm.no_telepon,
    };

    localStorage.setItem("aksara_user", JSON.stringify(updatedUser));
    setProfileErrorMessage("");
    console.log("Simpan perubahan akun", {
      ...profileForm,
      foto_profil: draftProfilePhoto ? "Foto profil dipilih" : "Belum ada foto",
      pengaturan_foto: draftPhotoSettings,
    });
    setEditModalOpen(false);
  };

  return (
    <>
      <header className="aksara-user-navbar">
        <div className="aksara-navbar-search">
          <span aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="m20 20-4.35-4.35m2.35-5.15a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              />
            </svg>
          </span>
          <label className="sr-only" htmlFor="user-officer-search">
            Cari akun petugas atau instansi
          </label>
          <input
            id="user-officer-search"
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Cari akun petugas atau instansi..."
            type="search"
            value={searchTerm}
          />
        </div>

        <div className="navbar-profile-wrap" ref={profileMenuRef}>
          <button
            aria-expanded={profileMenuOpen}
            aria-haspopup="menu"
            className="aksara-navbar-profile"
            onClick={() => setProfileMenuOpen((isOpen) => !isOpen)}
            type="button"
          >
            <span className="aksara-navbar-avatar" aria-hidden="true">
              {savedProfilePhoto ? (
                <img
                  alt=""
                  src={savedProfilePhoto}
                  style={{ transform: getPhotoTransform(savedPhotoSettings) }}
                />
              ) : (
                getInitials(profileForm.nama_lengkap)
              )}
            </span>
            <span className="aksara-navbar-profile-copy">
              <strong>{profileForm.nama_lengkap || "Akun Warga"}</strong>
              <span>Warga</span>
            </span>
          </button>

          {profileMenuOpen && (
            <div className="profile-dropdown" role="menu">
              <button onClick={handleEditAccount} role="menuitem" type="button">
                Edit Akun
              </button>
              <button className="profile-danger-button" onClick={handleDeleteAccountClick} role="menuitem" type="button">
                Hapus Akun
              </button>
              <button onClick={handleLogout} role="menuitem" type="button">
                Keluar
              </button>
            </div>
          )}
        </div>
      </header>

      {editModalOpen && (
        <div className="profile-modal-overlay" role="presentation">
          <section
            aria-labelledby="profile-modal-title"
            aria-modal="true"
            className="profile-modal-card"
            role="dialog"
          >
            <header className="profile-modal-header">
              <div>
                <h2 id="profile-modal-title">Edit Akun</h2>
                <p>Perbarui informasi akun warga Anda.</p>
              </div>
              <button
                aria-label="Tutup modal edit akun"
                className="profile-modal-close"
                onClick={closeEditModal}
                type="button"
              >
                X
              </button>
            </header>

            <form className="profile-edit-form" onSubmit={handleProfileSubmit}>
              <div className="profile-photo-field">
                <div className="profile-photo-preview is-grid" aria-hidden="true">
                  {draftProfilePhoto ? (
                    <img
                      alt=""
                      src={draftProfilePhoto}
                      style={{ transform: getPhotoTransform(draftPhotoSettings) }}
                    />
                  ) : (
                    getInitials(profileForm.nama_lengkap)
                  )}
                </div>
                <div className="profile-photo-editor">
                  <strong>Foto profil</strong>
                  <p>
                    Unggah foto, lalu atur ukuran dan posisinya. Foto baru
                    tersimpan setelah Anda menekan Simpan Perubahan.
                  </p>
                  <label className="profile-photo-upload">
                    Pilih Foto
                    <input
                      accept="image/*"
                      onChange={handleProfilePhotoChange}
                      type="file"
                    />
                  </label>

                  <div className="profile-photo-controls">
                    <label>
                      Zoom
                      <input
                        disabled={!draftProfilePhoto}
                        max="180"
                        min="100"
                        name="zoom"
                        onChange={handlePhotoSettingChange}
                        type="range"
                        value={draftPhotoSettings.zoom}
                      />
                    </label>
                    <label>
                      Geser horizontal
                      <input
                        disabled={!draftProfilePhoto}
                        max="35"
                        min="-35"
                        name="positionX"
                        onChange={handlePhotoSettingChange}
                        type="range"
                        value={draftPhotoSettings.positionX}
                      />
                    </label>
                    <label>
                      Geser vertikal
                      <input
                        disabled={!draftProfilePhoto}
                        max="35"
                        min="-35"
                        name="positionY"
                        onChange={handlePhotoSettingChange}
                        type="range"
                        value={draftPhotoSettings.positionY}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <label>
                NIK
                <input
                  name="NIK"
                  inputMode="numeric"
                  maxLength={16}
                  onChange={handleProfileChange}
                  placeholder="Masukkan 16 digit NIK untuk verifikasi"
                  type="text"
                  value={profileForm.NIK}
                />
              </label>
              <label>
                Nama lengkap
                <input
                  disabled={!isNikVerified}
                  name="nama_lengkap"
                  onChange={handleProfileChange}
                  type="text"
                  value={profileForm.nama_lengkap}
                />
              </label>
              <label>
                Email
                <input
                  disabled={!isNikVerified}
                  name="email"
                  onChange={handleProfileChange}
                  type="email"
                  value={profileForm.email}
                />
              </label>
              <label>
                Nomor telepon
                <input
                  disabled={!isNikVerified}
                  name="no_telepon"
                  onChange={handleProfileChange}
                  type="tel"
                  value={profileForm.no_telepon}
                />
              </label>
              <label>
                Kata sandi
                <input
                  disabled={!isNikVerified}
                  name="password"
                  onChange={handleProfileChange}
                  placeholder="Masukkan kata sandi baru"
                  type="password"
                  value={profileForm.password}
                />
              </label>
              {!isNikVerified ? (
                <p className="profile-edit-note">
                  {isNikComplete
                    ? "NIK belum cocok. Sesuaikan dengan NIK yang didaftarkan di awal agar akun bisa diubah."
                    : "Masukkan NIK 16 digit yang terdaftar untuk membuka akses edit akun."}
                </p>
              ) : null}
              <label>
                Tanggal lahir
                <input
                  disabled
                  name="tanggal_lahir"
                  placeholder="mm/dd/yyyy"
                  type="text"
                  value={profileForm.tanggal_lahir}
                />
              </label>
              <label>
                Wilayah
               <input
                  disabled
                  name="wilayah"
                  type="text"
                  value={profileForm.wilayah}
                />
              </label>
              {profileErrorMessage ? (
                <p className="auth-feedback auth-feedback-error" role="alert">
                  {profileErrorMessage}
                </p>
              ) : null}
              <p className="profile-edit-note">
                Tanggal lahir dan wilayah tidak dapat diubah melalui halaman ini. Pastikan NIK sesuai dengan akun terdaftar sebelum menyimpan perubahan.
              </p>

              <div className="profile-modal-actions">
                <button
                  className="profile-cancel-button"
                  onClick={closeEditModal}
                  type="button"
                >
                  Batal
                </button>
                <button className="profile-save-button" disabled={!isNikVerified} type="submit">
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {deleteModalOpen && (
        <div className="profile-modal-overlay" role="presentation">
          <section
            aria-labelledby="delete-account-modal-title"
            aria-modal="true"
            className="profile-modal-card"
            role="dialog"
          >
            <header className="profile-modal-header">
              <div>
                <h2 id="delete-account-modal-title">Hapus Akun</h2>
                <p>Ketik <strong>hapus akun</strong> untuk mengonfirmasi penghapusan akun secara permanen.</p>
              </div>
              <button
                aria-label="Tutup modal hapus akun"
                className="profile-modal-close"
                onClick={closeDeleteModal}
                type="button"
              >
                X
              </button>
            </header>

            <form className="profile-edit-form" onSubmit={handleDeleteAccount}>
              <label>
                Konfirmasi penghapusan
                <input
                  name="deleteConfirmationText"
                  onChange={(event) => {
                    setDeleteConfirmationText(event.target.value);
                    setDeleteErrorMessage("");
                  }}
                  placeholder="Ketik: hapus akun"
                  type="text"
                  value={deleteConfirmationText}
                />
              </label>

              {deleteErrorMessage ? (
                <p className="auth-feedback auth-feedback-error" role="alert">
                  {deleteErrorMessage}
                </p>
              ) : null}

              <p className="profile-edit-note">
                Setelah dihapus, akun dan data warga Anda akan terhapus dari sistem dan tidak dapat dikembalikan.
              </p>

              <div className="profile-modal-actions">
                <button
                  className="profile-cancel-button"
                  onClick={closeDeleteModal}
                  type="button"
                >
                  Batal
                </button>
                <button className="profile-save-button profile-save-button-danger" disabled={!isDeleteConfirmationValid || isDeletingAccount} type="submit">
                  {isDeletingAccount ? "Menghapus..." : "Hapus Akun"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
};

export default Navbar;
