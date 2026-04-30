using AksaraBackendApi.Features.AuthManagement;
using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace AksaraBackendApi.Features.ReaportManagement
{
    public class LaporanAddDto
    {
        public string? KodeLaporan { get; set; }
        [Required]
        public string KategoriMasalah { get; set; } = string.Empty;
        [Required]
        public string DeskripsiMasalah { get; set; } = string.Empty;
        [Required]
        public string LokasiMasalah { get; set; } = string.Empty;
        [Required]
        [DataType(DataType.Date)]
        public DateTime TanggalLaporan { get; set; }
        public string? FotoLaporan { get; set; }
        public int IdWargaId { get; set; }

        public string? WilayahWarga { get; set; }
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public bool Anonim { get; set; }
        public List<IFormFile>? FotoBukti { get; set; }
        public DataWargaModel? IdWarga { get; set; }
    }
}
