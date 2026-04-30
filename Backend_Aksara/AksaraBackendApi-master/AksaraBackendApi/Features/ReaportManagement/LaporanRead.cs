using AksaraBackendApi.Features.AuthManagement;
using System.ComponentModel.DataAnnotations;

namespace AksaraBackendApi.Features.ReaportManagement
{
    public class LaporanRead
    {
        public int IdLapor { get; set; }
        public string KodeLaporan { get; set; } = string.Empty;
        public string KategoriMasalah { get; set; } = string.Empty;
        public string DeskripsiMasalah { get; set; } = string.Empty;
        public string LokasiMasalah { get; set; } = string.Empty;
        [DataType(DataType.Date)]
        public DateTime TanggalLaporan { get; set; }
        public string WilayahWarga { get; set; } = string.Empty;
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public bool Anonim { get; set; }
        public string Status { get; set; } = string.Empty;
        public string? FotoLaporan { get; set; }
        public List<string> FotoLaporanUrls { get; set; } = new();

        public int IdWargaId { get; set; }
        public DataWargaModel? IdWarga { get; set; }
    }
}
