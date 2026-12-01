
using System;
using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public class CreateAssetDto : IValidatableObject
{
    [Required(ErrorMessage = "Asset name is required.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Asset name must be between 2 and 100 characters.")]
    public required string Name { get; set; }

    [Required(ErrorMessage = "Asset tag is required.")]
    [StringLength(50, ErrorMessage = "Asset tag cannot exceed 50 characters.")]
    public required string AssetTag { get; set; }

    [StringLength(100, ErrorMessage = "Serial number cannot exceed 100 characters.")]
    public string? SerialNumber { get; set; }

    [CustomValidation(typeof(CreateAssetDto), nameof(ValidateCategoryId))]
    public Guid CategoryId { get; set; }

    [CustomValidation(typeof(CreateAssetDto), nameof(ValidatePurchaseDate))]
    public DateOnly PurchaseDate { get; set; }

    [Range(typeof(decimal), "0.01", "999999999",
        ErrorMessage = "Purchase price must be greater than zero.")]
    public decimal PurchasePrice { get; set; }

    public DateOnly? WarrantyExpiryDate { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (WarrantyExpiryDate.HasValue &&
            WarrantyExpiryDate.Value < PurchaseDate)
        {
            yield return new ValidationResult(
                "Warranty expiry date cannot be earlier than purchase date.",
                [nameof(WarrantyExpiryDate)]);
        }
    }

    public static ValidationResult? ValidateCategoryId(Guid categoryId, ValidationContext context)
    {
        return categoryId == Guid.Empty
            ? new ValidationResult("Please select a valid asset category.")
            : ValidationResult.Success;
    }

    public static ValidationResult? ValidatePurchaseDate(DateOnly purchaseDate, ValidationContext context)
    {
        return purchaseDate == default
            ? new ValidationResult("Purchase date is required.")
            : ValidationResult.Success;
    }
}
