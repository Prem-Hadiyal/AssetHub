
using Application.DTOs;
using Application.Results;
using Application.Services;
using Domain.Enums;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AssetsController : BaseApiController
{
    private readonly AssetService _assetService;

    public AssetsController(AssetService assetService)
    {
        _assetService = assetService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? search = null,
        [FromQuery] Guid? categoryId = null,
        [FromQuery] AssetStatus? status = null)
    {
        var assets = await _assetService.GetAllAsync(
            pageNumber,
            pageSize,
            search,
            categoryId,
            status);

        return SuccessResponse(
            assets,
            "Assets retrieved successfully.");
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var asset = await _assetService.GetByIdAsync(id);

        if (asset == null)
            return ErrorResponse(404, "Asset not found.");

        return SuccessResponse(
            asset,
            "Asset retrieved successfully.");
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create(CreateAssetDto dto)
    {
        var result = await _assetService.CreateAsync(dto);

        return result switch
        {
            AssetOperationResult.Success =>
                SuccessResponse<object>(null, "Asset created successfully."),

            AssetOperationResult.DuplicateAssetTag =>
                ErrorResponse(409, "An asset with this asset tag already exists."),

            AssetOperationResult.CategoryNotFound =>
                ErrorResponse(400, "Selected asset category does not exist."),

            _ => ErrorResponse(400, "Unable to create asset.")
        };
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(Guid id, UpdateAssetDto dto)
    {
        var result = await _assetService.UpdateAsync(id, dto);

        return result switch
        {
            AssetOperationResult.Success =>
                SuccessResponse<object>(null, "Asset updated successfully."),

            AssetOperationResult.AssetNotFound =>
                ErrorResponse(404, "Asset not found."),

            AssetOperationResult.CategoryNotFound =>
                ErrorResponse(400, "Selected asset category does not exist."),

            _ => ErrorResponse(400, "Unable to update asset.")
        };
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var result = await _assetService.DeleteAsync(id);

        if (!result)
            return ErrorResponse(404, "Asset not found.");

        return SuccessResponse<object>(
            null,
            "Asset deleted successfully.");
    }
}
