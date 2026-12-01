
using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public class RegisterDto
{
    [Required]
    [StringLength(50, MinimumLength = 2)]
    public required string FirstName { get; set; }

    [Required]
    [StringLength(50, MinimumLength = 2)]
    public required string LastName { get; set; }

    [Required]
    [EmailAddress]
    [StringLength(100)]
    public required string Email { get; set; }

    [Required]
    [StringLength(100, MinimumLength = 2)]
    public required string Department { get; set; }

    [Required]
    [StringLength(100, MinimumLength = 8)]
    public required string Password { get; set; }
}
