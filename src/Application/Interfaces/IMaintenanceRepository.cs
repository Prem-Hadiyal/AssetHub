using System;
using Domain.Entities;

namespace Application.Interfaces;

public interface IMaintenanceRepository
{
    Task<IEnumerable<MaintenanceRecord>> GetAllAsync();
    Task<MaintenanceRecord?> GetByIdAsync(Guid id);
    Task AddAsync(MaintenanceRecord record);
    void Update(MaintenanceRecord record);
}