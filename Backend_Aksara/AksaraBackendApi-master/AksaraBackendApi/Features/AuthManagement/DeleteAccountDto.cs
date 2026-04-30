using System.ComponentModel.DataAnnotations;

namespace AksaraBackendApi.Features.AuthManagement
{
    public class DeleteAccountDto
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string ConfirmationText { get; set; } = string.Empty;
    }
}
