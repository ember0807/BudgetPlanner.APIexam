using System.ComponentModel.DataAnnotations;
namespace BudgetPlanner.API.DTOs
{
    public class RegisterDto
    {
        [Required] public string Username { get; set; }
        [Required]
        [EmailAddress]
        public string Email { get; set; }

        [Required]
        [StringLength(100, MinimumLength = 8)]
        public string Password { get; set; }
    }


}
