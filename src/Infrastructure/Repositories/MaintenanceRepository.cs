
using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class MaintenanceRepository : IMaintenanceRepository
{
    private readonly AssetHubDbContext _context;

    public MaintenanceRepository(AssetHubDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<MaintenanceRecord>> GetAllAsync()
    {
        return await _context.MaintenanceRecords
            .Include(m => m.Asset)
            .ToListAsync();
    }

    public async Task<MaintenanceRecord?> GetByIdAsync(Guid id)
    {
        return await _context.MaintenanceRecords
            .Include(m => m.Asset)
            .FirstOrDefaultAsync(m => m.Id == id);
    }

    public async Task AddAsync(MaintenanceRecord record)
    {
        await _context.MaintenanceRecords.AddAsync(record);
    }

    public void Update(MaintenanceRecord record)
    {
        _context.MaintenanceRecords.Update(record);
    }
}
