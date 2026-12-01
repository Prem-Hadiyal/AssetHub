
using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public class CreateAssetCategoryDto
{
    [Required(ErrorMessage = "Category name is required.")]
    [StringLength(50, MinimumLength = 2,
        ErrorMessage = "Category name must be between 2 and 50 characters.")]
    public required string Name { get; set; }

    [StringLength(250,
        ErrorMessage = "Description cannot exceed 250 characters.")]
    public string? Description { get; set; }
}
