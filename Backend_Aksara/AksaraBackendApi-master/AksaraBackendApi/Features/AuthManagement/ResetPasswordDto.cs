using System.ComponentModel.DataAnnotations;

namespace AksaraBackendApi.Features.AuthManagement
{
    public class ResetPasswordDto
    {
        [Required]
        public string Nik { get; set; } = string.Empty;

        [Required]
        public string PasswordBaru { get; set; } = string.Empty;

        [Required]
        public string KonfirmasiPassword { get; set; } = string.Empty;
    }
}
