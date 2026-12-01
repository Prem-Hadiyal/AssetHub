using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class AssetRepository : IAssetRepository
{
    private readonly AssetHubDbContext _context;

    public AssetRepository(AssetHubDbContext context)
    {
        _context = context;
    }

    public async Task<(IEnumerable<Asset> Items, int TotalCount)> GetPagedAsync(
        int pageNumber,
        int pageSize,
        string? search,
        Guid? categoryId,
        AssetStatus? status)
    {
        var query = _context.Assets
            .Include(a => a.Category)
            .AsQueryable();

        // Search by Name or AssetTag
        if (!string.IsNullOrWhiteSpace(search))
        {
            query = query.Where(a =>
                a.Name.Contains(search) ||
                a.AssetTag.Contains(search));
        }

        // Filter by Category
        if (categoryId.HasValue)
        {
            query = query.Where(a => a.CategoryId == categoryId.Value);
        }

        // Filter by Status
        if (status.HasValue)
        {
            query = query.Where(a => a.Status == status.Value);
        }

        // Total records after filtering
        var totalCount = await query.CountAsync();

        // Pagination
        var items = await query
            .OrderBy(a => a.Name)
            .ThenBy(a => a.Id)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, totalCount);
    }

    public async Task<Asset?> GetByIdAsync(Guid id)
    {
        return await _context.Assets
            .Include(a => a.Category)
            .FirstOrDefaultAsync(a => a.Id == id);
    }

    public async Task AddAsync(Asset asset)
    {
        await _context.Assets.AddAsync(asset);
    }

    public void Update(Asset asset)
    {
        _context.Assets.Update(asset);
    }

    public void Delete(Asset asset)
    {
        _context.Assets.Remove(asset);
    }

    public Task<bool> ExistsByAssetTagAsync(string assetTag)
    {
        return _context.Assets
            .AnyAsync(a => a.AssetTag == assetTag);
    }
}