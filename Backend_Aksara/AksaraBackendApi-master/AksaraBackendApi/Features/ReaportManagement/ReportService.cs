using AksaraBackendApi.Data;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace AksaraBackendApi.Features.ReaportManagement
{
    public class ReportService : IReaportService
    {
        private readonly AppDbContext _appDbContext;
        private readonly IWebHostEnvironment _environment;

        public ReportService(AppDbContext appDbContext, IWebHostEnvironment environment)
        {
            _appDbContext = appDbContext;
            _environment = environment;
        }

        private static string GenerateKodeLaporan()
        {
            var now = DateTime.Now;
            return $"{now:MMM}-{now:yyyy}-{now:HHmmss}".ToUpperInvariant();
        }

        private static List<string> ParsePhotoPaths(string? fotoLaporan)
        {
            if (string.IsNullOrWhiteSpace(fotoLaporan))
            {
                return new List<string>();
            }

            try
            {
                var parsed = JsonSerializer.Deserialize<List<string>>(fotoLaporan);
                if (parsed != null)
                {
                    return parsed.Where(path => !string.IsNullOrWhiteSpace(path)).ToList();
                }
            }
            catch
            {
                // Keep backward compatibility with single string path values.
            }

            return new List<string> { fotoLaporan };
        }

        private async Task<List<string>> SaveReportPhotosAsync(List<IFormFile>? files)
        {
            var savedPaths = new List<string>();

            if (files == null || files.Count == 0)
            {
                return savedPaths;
            }

            var validFiles = files.Where(file => file != null && file.Length > 0).ToList();

            if (validFiles.Count > 5)
            {
                throw new Exception("Maksimal 5 foto dapat diunggah.");
            }

            var webRootPath = string.IsNullOrWhiteSpace(_environment.WebRootPath)
                ? Path.Combine(_environment.ContentRootPath, "wwwroot")
                : _environment.WebRootPath;
            var uploadRoot = Path.Combine(webRootPath, "uploads", "laporan");

            if (!Directory.Exists(uploadRoot))
            {
                Directory.CreateDirectory(uploadRoot);
            }

            foreach (var file in validFiles)
            {
                if (!file.ContentType.StartsWith("image/", StringComparison.OrdinalIgnoreCase))
                {
                    throw new Exception("File foto tidak valid.");
                }

                if (file.Length > 5 * 1024 * 1024)
                {
                    throw new Exception("Ukuran foto maksimal 5MB per file.");
                }

                var extension = Path.GetExtension(file.FileName);
                var fileName = $"{DateTime.UtcNow:yyyyMMddHHmmss}-{Guid.NewGuid()}{extension}";
                var filePath = Path.Combine(uploadRoot, fileName);

                using var stream = new FileStream(filePath, FileMode.Create);
                await file.CopyToAsync(stream);

                savedPaths.Add($"uploads/laporan/{fileName}");
            }

            return savedPaths;
        }

        private static LaporanRead MapToRead(LaporanModel laporan)
        {
            return new LaporanRead
            {
                IdLapor = laporan.Id,
                KodeLaporan = laporan.KodeLaporan,
                KategoriMasalah = laporan.KategoriMasalah,
                DeskripsiMasalah = laporan.DeskripsiMasalah,
                LokasiMasalah = laporan.LokasiMasalah,
                TanggalLaporan = laporan.TanggalLaporan,
                WilayahWarga = laporan.WilayahWarga,
                Latitude = laporan.Latitude,
                Longitude = laporan.Longitude,
                Anonim = laporan.Anonim,
                Status = laporan.Status,
                FotoLaporan = laporan.FotoLaporan,
                FotoLaporanUrls = ParsePhotoPaths(laporan.FotoLaporan),
                IdWargaId = laporan.IdWargaId,
                IdWarga = laporan.IdWarga,
            };
        }

        public async Task<LaporanRead> CreateLaporanAsync(LaporanAddDto laporanAddDto)
        {
            var savedPhotos = await SaveReportPhotosAsync(laporanAddDto.FotoBukti);
            var laporan = new LaporanModel
            {
                KodeLaporan = string.IsNullOrWhiteSpace(laporanAddDto.KodeLaporan) ? GenerateKodeLaporan() : laporanAddDto.KodeLaporan,
                KategoriMasalah = laporanAddDto.KategoriMasalah,
                DeskripsiMasalah = laporanAddDto.DeskripsiMasalah,
                LokasiMasalah = laporanAddDto.LokasiMasalah,
                TanggalLaporan = laporanAddDto.TanggalLaporan,
                WilayahWarga = laporanAddDto.WilayahWarga ?? string.Empty,
                Latitude = laporanAddDto.Latitude,
                Longitude = laporanAddDto.Longitude,
                Anonim = laporanAddDto.Anonim,
                Status = "Menunggu",
                FotoLaporan = savedPhotos.Count > 0 ? JsonSerializer.Serialize(savedPhotos) : laporanAddDto.FotoLaporan,
                IdWargaId = laporanAddDto.IdWargaId
            };

            await _appDbContext.Laporans.AddAsync(laporan);
            await _appDbContext.SaveChangesAsync();

            await _appDbContext.Entry(laporan).Reference(item => item.IdWarga).LoadAsync();

            return MapToRead(laporan);
        }

        public async Task<List<LaporanRead>> GetAllLaporanAsync()
        {
            var laporans = await _appDbContext.Laporans
                .Include(laporan => laporan.IdWarga)
                .OrderByDescending(laporan => laporan.TanggalLaporan)
                .ToListAsync();

            return laporans.Select(MapToRead).ToList();
        }

        public async Task<LaporanRead?> GetLaporanByIdAsync(int id)
        {
            var laporan = await _appDbContext.Laporans
                .Include(item => item.IdWarga)
                .FirstOrDefaultAsync(item => item.Id == id);

            return laporan == null ? null : MapToRead(laporan);
        }

        public async Task<bool> UpdateAsync(int id, LaporanAddDto request)
        {
            var laporan = await _appDbContext.Laporans.FirstOrDefaultAsync(item => item.Id == id);
            if (laporan == null)
            {
                return false;
            }

            laporan.KategoriMasalah = request.KategoriMasalah;
            laporan.DeskripsiMasalah = request.DeskripsiMasalah;
            laporan.LokasiMasalah = request.LokasiMasalah;
            laporan.TanggalLaporan = request.TanggalLaporan;
            laporan.WilayahWarga = request.WilayahWarga ?? string.Empty;
            laporan.Latitude = request.Latitude;
            laporan.Longitude = request.Longitude;
            laporan.Anonim = request.Anonim;

            if (!string.IsNullOrWhiteSpace(request.FotoLaporan))
            {
                laporan.FotoLaporan = request.FotoLaporan;
            }

            if (!string.IsNullOrWhiteSpace(request.KodeLaporan))
            {
                laporan.KodeLaporan = request.KodeLaporan;
            }

            _appDbContext.Laporans.Update(laporan);
            await _appDbContext.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteLaporanAsync(int id)
        {
            var laporan = await _appDbContext.Laporans.FirstOrDefaultAsync(item => item.Id == id);
            if (laporan == null)
            {
                return false;
            }

            _appDbContext.Laporans.Remove(laporan);
            await _appDbContext.SaveChangesAsync();
            return true;
        }
    }
}
