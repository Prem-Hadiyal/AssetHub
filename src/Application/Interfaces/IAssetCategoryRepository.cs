
using Domain.Entities;

namespace Application.Interfaces;

public interface IAssetCategoryRepository
{
    Task<(IEnumerable<AssetCategory> Items, int TotalCount)> GetPagedAsync(
        int pageNumber,
        int pageSize,
        string? search);

    Task<AssetCategory?> GetByIdAsync(Guid id);

    Task AddAsync(AssetCategory category);

    void Update(AssetCategory category);

    void Delete(AssetCategory category);

    Task<bool> ExistsByNameAsync(string name);

    Task<bool> HasAssetsAsync(Guid categoryId);
}
