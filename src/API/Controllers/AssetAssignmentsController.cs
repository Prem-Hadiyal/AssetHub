
using Application.DTOs;
using Application.Results;
using Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AssetAssignmentsController : BaseApiController
{
    private readonly AssetAssignmentService _assignmentService;

    public AssetAssignmentsController(AssetAssignmentService assignmentService)
    {
        _assignmentService = assignmentService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var assignments = await _assignmentService.GetAllAsync();
        return SuccessResponse(assignments, "Assignments retrieved successfully.");
    }

    [HttpPost]
    public async Task<IActionResult> Assign(CreateAssignmentDto dto)
    {
        var result = await _assignmentService.AssignAsync(dto);

        return result switch
        {
            AssetAssignmentOperationResult.Success =>
                SuccessResponse<object>(null, "Asset assigned successfully."),

            AssetAssignmentOperationResult.AssetNotFound =>
                ErrorResponse(404, "Asset not found."),

            AssetAssignmentOperationResult.AssetUnavailable =>
                ErrorResponse(409, "Asset is not available for assignment."),

            AssetAssignmentOperationResult.EmployeeNotFound =>
                ErrorResponse(404, "Employee not found."),

            AssetAssignmentOperationResult.EmployeeInactive =>
                ErrorResponse(400, "Cannot assign an asset to an inactive employee."),

            _ => ErrorResponse(400, "Unable to assign asset.")
        };
    }

    [HttpPost("{assetId:guid}/return")]
    public async Task<IActionResult> ReturnAsset(Guid assetId)
    {
        var result = await _assignmentService.ReturnAssetAsync(assetId);

        return result switch
        {
            AssetAssignmentOperationResult.Success =>
                SuccessResponse<object>(null, "Asset returned successfully."),

            AssetAssignmentOperationResult.AssetNotFound =>
                ErrorResponse(404, "Asset not found."),

            AssetAssignmentOperationResult.ActiveAssignmentNotFound =>
                ErrorResponse(404, "Active assignment not found for this asset."),

            _ => ErrorResponse(400, "Unable to return asset.")
        };
    }
}
