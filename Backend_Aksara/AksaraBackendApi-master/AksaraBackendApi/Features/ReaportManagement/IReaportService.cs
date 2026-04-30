namespace AksaraBackendApi.Features.ReaportManagement
{
    public interface IReaportService
    {
         Task<LaporanRead> CreateLaporanAsync(LaporanAddDto laporanAddDto);
         Task<List<LaporanRead>> GetAllLaporanAsync();
         Task<LaporanRead?> GetLaporanByIdAsync(int id);
         Task<bool> UpdateAsync(int id, LaporanAddDto request);
         Task<bool> DeleteLaporanAsync(int id);
    }
}
