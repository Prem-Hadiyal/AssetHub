
using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class AssetCategoryRepository : IAssetCategoryRepository
{
    private readonly AssetHubDbContext _context;

    public AssetCategoryRepository(AssetHubDbContext context)
    {
        _context = context;
    }

    public async Task<(IEnumerable<AssetCategory> Items, int TotalCount)> GetPagedAsync(
        int pageNumber,
        int pageSize,
        string? search)
    {
        var query = _context.AssetCategories.AsQueryable();

        // Search by category name or description
        if (!string.IsNullOrWhiteSpace(search))
        {
            query = query.Where(c =>
                c.Name.Contains(search) ||
                (c.Description != null && c.Description.Contains(search)));
        }

        var totalCount = await query.CountAsync();

        var items = await query
            .OrderBy(c => c.Name)
            .ThenBy(c => c.Id)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, totalCount);
    }

    public async Task<AssetCategory?> GetByIdAsync(Guid id)
    {
        return await _context.AssetCategories
            .FirstOrDefaultAsync(c => c.Id == id);
    }

    public async Task AddAsync(AssetCategory category)
    {
        await _context.AssetCategories.AddAsync(category);
    }

    public void Update(AssetCategory category)
    {
        _context.AssetCategories.Update(category);
    }

    public void Delete(AssetCategory category)
    {
        _context.AssetCategories.Remove(category);
    }

    public Task<bool> ExistsByNameAsync(string name)
    {
        return _context.AssetCategories
            .AnyAsync(c => c.Name == name);
    }

    public Task<bool> HasAssetsAsync(Guid categoryId)
    {
        return _context.Assets
            .AnyAsync(a => a.CategoryId == categoryId);
    }
}
