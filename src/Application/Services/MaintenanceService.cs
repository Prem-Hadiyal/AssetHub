using Application.DTOs;
using Application.Interfaces;
using Application.Results;
using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

public class MaintenanceService
{
    private readonly IMaintenanceRepository _maintenanceRepository;
    private readonly IAssetRepository _assetRepository;
    private readonly IUnitOfWork _unitOfWork;

    public MaintenanceService(
        IMaintenanceRepository maintenanceRepository,
        IAssetRepository assetRepository,
        IUnitOfWork unitOfWork)
    {
        _maintenanceRepository = maintenanceRepository;
        _assetRepository = assetRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<IEnumerable<MaintenanceDto>> GetAllAsync()
    {
        var records = await _maintenanceRepository.GetAllAsync();

        return records.Select(record => new MaintenanceDto
        {
            Id = record.Id,
            AssetId = record.AssetId,
            AssetName = record.Asset?.Name ?? string.Empty,
            IssueDescription = record.IssueDescription,
            StartedAt = record.StartedAt,
            CompletedAt = record.CompletedAt,
            MaintenanceCost = record.MaintenanceCost,
            IsCompleted = record.IsCompleted
        });
    }

    public async Task<MaintenanceOperationResult> StartMaintenanceAsync(
        CreateMaintenanceDto dto)
    {
        var asset = await _assetRepository.GetByIdAsync(dto.AssetId);

        if (asset == null)
            return MaintenanceOperationResult.AssetNotFound;

        if (asset.Status != AssetStatus.Available)
            return MaintenanceOperationResult.AssetUnavailable;

        var record = new MaintenanceRecord
        {
            AssetId = asset.Id,
            IssueDescription = dto.IssueDescription
        };

        asset.Status = AssetStatus.UnderMaintenance;

        await _maintenanceRepository.AddAsync(record);

        _assetRepository.Update(asset);

        await _unitOfWork.SaveChangesAsync();

        return MaintenanceOperationResult.Success;
    }

    public async Task<MaintenanceOperationResult> CompleteMaintenanceAsync(
        Guid maintenanceId,
        decimal? maintenanceCost)
    {
        var record = await _maintenanceRepository.GetByIdAsync(maintenanceId);

        if (record == null)
            return MaintenanceOperationResult.MaintenanceNotFound;

        if (record.IsCompleted)
            return MaintenanceOperationResult.AlreadyCompleted;

        var asset = await _assetRepository.GetByIdAsync(record.AssetId);

        if (asset == null)
            return MaintenanceOperationResult.AssetNotFound;

        if (asset.Status != AssetStatus.UnderMaintenance)
            return MaintenanceOperationResult.AssetNotUnderMaintenance;

        record.IsCompleted = true;
        record.CompletedAt = DateTime.UtcNow;
        record.MaintenanceCost = maintenanceCost;

        asset.Status = AssetStatus.Available;

        _maintenanceRepository.Update(record);
        _assetRepository.Update(asset);

        await _unitOfWork.SaveChangesAsync();

        return MaintenanceOperationResult.Success;
    }
}