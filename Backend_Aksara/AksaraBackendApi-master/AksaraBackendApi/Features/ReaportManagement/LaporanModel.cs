using AksaraBackendApi.Features.AuthManagement;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace AksaraBackendApi.Features.ReaportManagement
{
    public class LaporanModel
    {
        [Key]
        public int Id { get; set; }
        [NotMapped]
        public int IdLapor
        {
            get => Id;
            set => Id = value;
        }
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
        public string Status { get; set; } = "Menunggu";
        public string? FotoLaporan { get; set; }

        public int IdWargaId { get; set; }
        public DataWargaModel? IdWarga { get; set; }
    }
}
