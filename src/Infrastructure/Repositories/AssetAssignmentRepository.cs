
using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class AssetAssignmentRepository : IAssetAssignmentRepository
{
    private readonly AssetHubDbContext _context;

    public AssetAssignmentRepository(AssetHubDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<AssetAssignment>> GetAllAsync()
    {
        return await _context.AssetAssignments
            .Include(a => a.Asset)
            .Include(a => a.Employee)
            .ToListAsync();
    }

    public async Task<AssetAssignment?> GetByIdAsync(Guid id)
    {
        return await _context.AssetAssignments
            .Include(a => a.Asset)
            .Include(a => a.Employee)
            .FirstOrDefaultAsync(a => a.Id == id);
    }

    public async Task<AssetAssignment?> GetActiveAssignmentByAssetIdAsync(Guid assetId)
    {
        return await _context.AssetAssignments
            .FirstOrDefaultAsync(a =>
                a.AssetId == assetId && a.ReturnedAt == null);
    }

    public async Task AddAsync(AssetAssignment assignment)
    {
        await _context.AssetAssignments.AddAsync(assignment);
    }

    public void Update(AssetAssignment assignment)
    {
        _context.AssetAssignments.Update(assignment);
    }
}
