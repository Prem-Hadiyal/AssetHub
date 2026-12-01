
using Application.DTOs;
using Application.Results;
using Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class MaintenanceController : BaseApiController
{
    private readonly MaintenanceService _maintenanceService;

    public MaintenanceController(MaintenanceService maintenanceService)
    {
        _maintenanceService = maintenanceService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var records = await _maintenanceService.GetAllAsync();
        return SuccessResponse(records, "Maintenance records retrieved successfully.");
    }

    [HttpPost]
    public async Task<IActionResult> StartMaintenance(CreateMaintenanceDto dto)
    {
        var result = await _maintenanceService.StartMaintenanceAsync(dto);

        return result switch
        {
            MaintenanceOperationResult.Success =>
                SuccessResponse<object>(null, "Maintenance started successfully."),

            MaintenanceOperationResult.AssetNotFound =>
                ErrorResponse(404, "Asset not found."),

            MaintenanceOperationResult.AssetUnavailable =>
                ErrorResponse(409, "Asset is not available for maintenance."),

            _ => ErrorResponse(400, "Unable to start maintenance.")
        };
    }

    [HttpPost("{maintenanceId:guid}/complete")]
    public async Task<IActionResult> CompleteMaintenance(
        Guid maintenanceId,
        [FromQuery] decimal? maintenanceCost)
    {
        var result = await _maintenanceService.CompleteMaintenanceAsync(
            maintenanceId,
            maintenanceCost);

        return result switch
        {
            MaintenanceOperationResult.Success =>
                SuccessResponse<object>(null, "Maintenance completed successfully."),

            MaintenanceOperationResult.MaintenanceNotFound =>
                ErrorResponse(404, "Maintenance record not found."),

            MaintenanceOperationResult.AlreadyCompleted =>
                ErrorResponse(409, "This maintenance record is already completed."),

            MaintenanceOperationResult.AssetNotFound =>
                ErrorResponse(404, "Asset not found."),

            MaintenanceOperationResult.AssetNotUnderMaintenance =>
                ErrorResponse(409, "Asset is not currently under maintenance."),

            _ => ErrorResponse(400, "Unable to complete maintenance.")
        };
    }
}
