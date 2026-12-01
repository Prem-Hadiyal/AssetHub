using System;
using Domain.Entities;

namespace Application.Interfaces;

public interface IAssetAssignmentRepository
{
    Task<IEnumerable<AssetAssignment>> GetAllAsync();
    Task<AssetAssignment?> GetByIdAsync(Guid id);
    Task<AssetAssignment?> GetActiveAssignmentByAssetIdAsync(Guid assetId);
    Task AddAsync(AssetAssignment assignment);
    void Update(AssetAssignment assignment);
}