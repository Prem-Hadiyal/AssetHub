using Domain.Entities;
using Domain.Enums;

namespace Application.Interfaces;

public interface IAssetRepository
{
    Task<(IEnumerable<Asset> Items, int TotalCount)> GetPagedAsync(
        int pageNumber,
        int pageSize,
        string? search,
        Guid? categoryId,
        AssetStatus? status);

    Task<Asset?> GetByIdAsync(Guid id);
    Task AddAsync(Asset asset);
    void Update(Asset asset);
    void Delete(Asset asset);
    Task<bool> ExistsByAssetTagAsync(string assetTag);
}