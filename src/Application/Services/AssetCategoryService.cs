
using Application.DTOs;
using Application.Interfaces;
using Application.Results;
using Domain.Entities;

namespace Application.Services;

public class AssetCategoryService
{
    private readonly IAssetCategoryRepository _categoryRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AssetCategoryService(
        IAssetCategoryRepository categoryRepository,
        IUnitOfWork unitOfWork)
    {
        _categoryRepository = categoryRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<PagedResultDto<AssetCategoryDto>> GetAllAsync(
        int pageNumber,
        int pageSize,
        string? search)
    {
        pageNumber = Math.Max(pageNumber, 1);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var (categories, totalCount) =
            await _categoryRepository.GetPagedAsync(
                pageNumber,
                pageSize,
                search);

        var categoryDtos = categories.Select(category => new AssetCategoryDto
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description
        });

        return new PagedResultDto<AssetCategoryDto>
        {
            Items = categoryDtos,
            PageNumber = pageNumber,
            PageSize = pageSize,
            TotalCount = totalCount,
            TotalPages = (int)Math.Ceiling(
                totalCount / (double)pageSize)
        };
    }

    public async Task<AssetCategoryDto?> GetByIdAsync(Guid id)
    {
        var category = await _categoryRepository.GetByIdAsync(id);

        if (category == null)
            return null;

        return new AssetCategoryDto
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description
        };
    }

    public async Task<AssetCategoryOperationResult> CreateAsync(
        CreateAssetCategoryDto dto)
    {
        if (await _categoryRepository.ExistsByNameAsync(dto.Name))
            return AssetCategoryOperationResult.DuplicateName;

        var category = new AssetCategory
        {
            Name = dto.Name,
            Description = dto.Description
        };

        await _categoryRepository.AddAsync(category);
        await _unitOfWork.SaveChangesAsync();

        return AssetCategoryOperationResult.Success;
    }

    public async Task<AssetCategoryOperationResult> DeleteAsync(Guid id)
    {
        var category = await _categoryRepository.GetByIdAsync(id);

        if (category == null)
            return AssetCategoryOperationResult.CategoryNotFound;

        if (await _categoryRepository.HasAssetsAsync(id))
            return AssetCategoryOperationResult.CategoryInUse;

        _categoryRepository.Delete(category);
        await _unitOfWork.SaveChangesAsync();

        return AssetCategoryOperationResult.Success;
    }
}
