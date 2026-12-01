
using System;
using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public class CreateMaintenanceDto
{
    [CustomValidation(typeof(CreateMaintenanceDto), nameof(ValidateAssetId))]
    public Guid AssetId { get; set; }

    [Required(ErrorMessage = "Issue description is required.")]
    [StringLength(500, MinimumLength = 5,
        ErrorMessage = "Issue description must be between 5 and 500 characters.")]
    public required string IssueDescription { get; set; }

    public static ValidationResult? ValidateAssetId(Guid assetId, ValidationContext context)
    {
        return assetId == Guid.Empty
            ? new ValidationResult("Please select a valid asset.")
            : ValidationResult.Success;
    }
}
