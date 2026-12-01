using Application.DTOs;
using Application.Interfaces;
using Application.Results;
using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

public class AssetService
{
    private readonly IAssetRepository _assetRepository;
    private readonly IAssetCategoryRepository _categoryRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AssetService(
        IAssetRepository assetRepository,
        IAssetCategoryRepository categoryRepository,
        IUnitOfWork unitOfWork)
    {
        _assetRepository = assetRepository;
        _categoryRepository = categoryRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<PagedResultDto<AssetDto>> GetAllAsync(
        int pageNumber,
        int pageSize,
        string? search,
        Guid? categoryId,
        AssetStatus? status)
    {
        // Validate pagination values
        pageNumber = Math.Max(pageNumber, 1);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var (assets, totalCount) = await _assetRepository.GetPagedAsync(
            pageNumber,
            pageSize,
            search,
            categoryId,
            status);

        var assetDtos = assets.Select(asset => new AssetDto
        {
            Id = asset.Id,
            Name = asset.Name,
            AssetTag = asset.AssetTag,
            SerialNumber = asset.SerialNumber,
            CategoryId = asset.CategoryId,
            CategoryName = asset.Category?.Name,
            PurchaseDate = asset.PurchaseDate,
            PurchasePrice = asset.PurchasePrice,
            WarrantyExpiryDate = asset.WarrantyExpiryDate,
            Status = asset.Status
        }).ToList();

        return new PagedResultDto<AssetDto>
        {
            Items = assetDtos,
            PageNumber = pageNumber,
            PageSize = pageSize,
            TotalCount = totalCount,
            TotalPages = (int)Math.Ceiling(
                totalCount / (double)pageSize)
        };
    }

    public async Task<AssetDto?> GetByIdAsync(Guid id)
    {
        var asset = await _assetRepository.GetByIdAsync(id);

        if (asset == null)
            return null;

        return new AssetDto
        {
            Id = asset.Id,
            Name = asset.Name,
            AssetTag = asset.AssetTag,
            SerialNumber = asset.SerialNumber,
            CategoryId = asset.CategoryId,
            CategoryName = asset.Category?.Name,
            PurchaseDate = asset.PurchaseDate,
            PurchasePrice = asset.PurchasePrice,
            WarrantyExpiryDate = asset.WarrantyExpiryDate,
            Status = asset.Status
        };
    }

    public async Task<AssetOperationResult> CreateAsync(CreateAssetDto dto)
    {
        if (await _assetRepository.ExistsByAssetTagAsync(dto.AssetTag))
            return AssetOperationResult.DuplicateAssetTag;

        var category = await _categoryRepository.GetByIdAsync(dto.CategoryId);

        if (category == null)
            return AssetOperationResult.CategoryNotFound;

        var asset = new Asset
        {
            Name = dto.Name,
            AssetTag = dto.AssetTag,
            SerialNumber = dto.SerialNumber,
            CategoryId = dto.CategoryId,
            PurchaseDate = dto.PurchaseDate,
            PurchasePrice = dto.PurchasePrice,
            WarrantyExpiryDate = dto.WarrantyExpiryDate
        };

        await _assetRepository.AddAsync(asset);
        await _unitOfWork.SaveChangesAsync();

        return AssetOperationResult.Success;
    }

    public async Task<AssetOperationResult> UpdateAsync(
        Guid id,
        UpdateAssetDto dto)
    {
        var asset = await _assetRepository.GetByIdAsync(id);

        if (asset == null)
            return AssetOperationResult.AssetNotFound;

        var category = await _categoryRepository.GetByIdAsync(dto.CategoryId);

        if (category == null)
            return AssetOperationResult.CategoryNotFound;

        asset.Name = dto.Name;
        asset.SerialNumber = dto.SerialNumber;
        asset.CategoryId = dto.CategoryId;
        asset.PurchaseDate = dto.PurchaseDate;
        asset.PurchasePrice = dto.PurchasePrice;
        asset.WarrantyExpiryDate = dto.WarrantyExpiryDate;

        _assetRepository.Update(asset);

        await _unitOfWork.SaveChangesAsync();

        return AssetOperationResult.Success;
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var asset = await _assetRepository.GetByIdAsync(id);

        if (asset == null)
            return false;

        _assetRepository.Delete(asset);

        await _unitOfWork.SaveChangesAsync();

        return true;
    }
}