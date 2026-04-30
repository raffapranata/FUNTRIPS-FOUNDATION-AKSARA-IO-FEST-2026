using Microsoft.AspNetCore.Mvc;
using AksaraBackendApi.Features.ReaportManagement;

namespace AksaraBackendApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LaporanController : ControllerBase
    {
        private readonly IReaportService _reaportService;
        public LaporanController(IReaportService reaportService)
        {
            _reaportService = reaportService;
        }

        [HttpPost("laporanAdd")]
        public async Task<IActionResult> GenerateLaporan([FromForm] LaporanAddDto laporanDto)
        {
            try
            {
                var result = await _reaportService.CreateLaporanAsync(laporanDto);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
        [HttpGet]
        public async Task<IActionResult> GetAllLaporan()
        {
            try
            {
                var result = await _reaportService.GetAllLaporanAsync();
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
        [HttpGet("{id}")]
        public async Task<IActionResult> GetLaporanById(int id)
        {
            try
            {
                var result = await _reaportService.GetLaporanByIdAsync(id);
                if (result == null)
                {
                    return NotFound(new { message = "Laporan tidak ditemukan." });
                }
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateLaporan(int id, [FromBody] LaporanAddDto request)
        {
            try
            {
                var result = await _reaportService.UpdateAsync(id, request);
                if (!result)
                {
                    return NotFound(new { message = "Laporan tidak ditemukan." });
                }

                return Ok(new { message = "Laporan berhasil diperbarui." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteLaporan(int id)
        {
            try
            {
                var result = await _reaportService.DeleteLaporanAsync(id);
                if (result)
                {
                    return Ok(new { message = "Laporan berhasil dihapus." });
                }
                else
                {
                    return NotFound(new { message = "Laporan tidak ditemukan." });
                }
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
