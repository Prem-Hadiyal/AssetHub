using System;
using Domain.Enums;
namespace Domain.Entities;

public class Asset
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public required string Name { get; set; }
    public required string AssetTag { get; set; }
    public string? SerialNumber { get; set; }
    public Guid CategoryId { get; set; }
    public AssetCategory Category { get; set; } = null!;
    public DateOnly PurchaseDate { get; set; }
    public decimal PurchasePrice { get; set; }
    public DateOnly? WarrantyExpiryDate { get; set; }
    public AssetStatus Status { get; set; } = AssetStatus.Available;
    public ICollection<AssetAssignment> Assignments { get; set; } = new List<AssetAssignment>();
    public ICollection<MaintenanceRecord> MaintenanceRecords { get; set; } = new List<MaintenanceRecord>();
}