using AksaraBackendApi.Data;
using Microsoft.EntityFrameworkCore;

namespace AksaraBackendApi.Features.AuthManagement
{
    public class AuthService :  IAuthService
    {
        private readonly AppDbContext _context;
        public AuthService(AppDbContext context)
        {
            _context = context;
        }


        public async Task<DataWargaModel> RegisterAsync(RegisterDto registerDto)
        {
            var existingUser = await _context.DataWargaModels
                .FirstOrDefaultAsync(u => u.Email == registerDto.Email);
            if (existingUser != null)
            {
                throw new Exception("Email sudah terdaftar.");
            }
            var confirmPassword = registerDto.PasswordConfirmation;
            if (registerDto.Password != confirmPassword)
            {
                throw new Exception("Password dan konfirmasi password tidak cocok.");
            }

            var passwordHash = BCrypt.Net.BCrypt.HashPassword(registerDto.Password);
            var newUser = new DataWargaModel
            {
                Email = registerDto.Email,
                PasswordHash = passwordHash
            };
            _context.DataWargaModels.Add(newUser);
            await _context.SaveChangesAsync();
            return newUser;
        }

        public async Task<DataWargaModel> LoginAsync(LoginDto loginDto)
        {
            var user = await _context.DataWargaModels
                .FirstOrDefaultAsync(u => u.Email == loginDto.Email);
            if (user == null)
            {
                throw new Exception("Email tidak ditemukan!");
            }
            if (!BCrypt.Net.BCrypt.Verify(loginDto.Password, user.PasswordHash))
            {
                throw new Exception("Password salah!");
            }
            return user;
        }

        public async Task<DataWargaModel> DataWargaAsync(DataDto dataDto)
        {
            var user = await _context.DataWargaModels.FirstOrDefaultAsync(u => u.Email == dataDto.Email);
            if (user == null) throw new Exception("Data warga tidak ditemukan.");

            // Update propertinya
            user.NamaLengkap = dataDto.NamaLengkap;
            user.Nik = dataDto.Nik;
            user.NoTelepon = dataDto.NoTelepon;
            user.Wilayah = dataDto.Wilayah;
            user.TanggalLahir = dataDto.TanggalLahir;

            _context.DataWargaModels.Update(user);
            await _context.SaveChangesAsync();
            return user;
        }

        public async Task<string> ResetPasswordAsync(ResetPasswordDto request)
        {
            if (request.PasswordBaru != request.KonfirmasiPassword)
            {
                throw new Exception("Konfirmasi kata sandi tidak sesuai.");
            }

            var user = await _context.DataWargaModels.FirstOrDefaultAsync(u => u.Nik == request.Nik);
            if (user == null)
            {
                throw new KeyNotFoundException("NIK tidak ditemukan.");
            }

            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.PasswordBaru);

            _context.DataWargaModels.Update(user);
            await _context.SaveChangesAsync();

            return "Kata sandi berhasil diperbarui.";
        }

        public async Task<string> DeleteAccountAsync(DeleteAccountDto request)
        {
            if (!string.Equals(request.ConfirmationText?.Trim(), "hapus akun", StringComparison.OrdinalIgnoreCase))
            {
                throw new Exception("Ketik 'hapus akun' untuk mengonfirmasi penghapusan akun.");
            }

            var user = await _context.DataWargaModels.FirstOrDefaultAsync(u => u.Email == request.Email);
            if (user == null)
            {
                throw new KeyNotFoundException("Akun tidak ditemukan.");
            }

            _context.DataWargaModels.Remove(user);
            await _context.SaveChangesAsync();

            return "Akun berhasil dihapus.";
        }
    }
}
