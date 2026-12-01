
using Application.DTOs;
using Application.Results;
using Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AssetCategoriesController : BaseApiController
{
    private readonly AssetCategoryService _categoryService;

    public AssetCategoriesController(AssetCategoryService categoryService)
    {
        _categoryService = categoryService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? search = null)
    {
        var categories = await _categoryService.GetAllAsync(
            pageNumber,
            pageSize,
            search);

        return SuccessResponse(
            categories,
            "Categories retrieved successfully.");
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var category = await _categoryService.GetByIdAsync(id);

        if (category == null)
            return ErrorResponse(404, "Category not found.");

        return SuccessResponse(
            category,
            "Category retrieved successfully.");
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create(CreateAssetCategoryDto dto)
    {
        var result = await _categoryService.CreateAsync(dto);

        return result switch
        {
            AssetCategoryOperationResult.Success =>
                SuccessResponse<object>(
                    null, "Category created successfully."),

            AssetCategoryOperationResult.DuplicateName =>
                ErrorResponse(
                    409, "A category with this name already exists."),

            _ => ErrorResponse(400, "Unable to create category.")
        };
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var result = await _categoryService.DeleteAsync(id);

        return result switch
        {
            AssetCategoryOperationResult.Success =>
                SuccessResponse<object>(
                    null, "Category deleted successfully."),

            AssetCategoryOperationResult.CategoryNotFound =>
                ErrorResponse(404, "Category not found."),

            AssetCategoryOperationResult.CategoryInUse =>
                ErrorResponse(
                    409, "Cannot delete this category because assets are assigned to it."),

            _ => ErrorResponse(400, "Unable to delete category.")
        };
    }
}
