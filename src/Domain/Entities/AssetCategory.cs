using System;

namespace Domain.Entities;

public class AssetCategory
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public required string Name { get; set; }
    public string? Description { get; set; }
    public ICollection<Asset> Assets { get; set; } = new List<Asset>();
}