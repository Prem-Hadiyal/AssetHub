
using System;
using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public class CreateAssignmentDto
{
    [Required(ErrorMessage = "Please select an asset.")]
    [CustomValidation(typeof(CreateAssignmentDto), nameof(ValidateId))]
    public Guid AssetId { get; set; }

    [Required(ErrorMessage = "Please select an employee.")]
    [CustomValidation(typeof(CreateAssignmentDto), nameof(ValidateId))]
    public Guid EmployeeId { get; set; }

    public static ValidationResult? ValidateId(Guid id, ValidationContext context)
    {
        return id == Guid.Empty
            ? new ValidationResult("Please select a valid ID.")
            : ValidationResult.Success;
    }
}
