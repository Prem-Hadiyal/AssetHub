using System;
using Domain.Enums;

namespace Application.DTOs;

public class AssetDto
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
    public required string AssetTag { get; set; }
    public string? SerialNumber { get; set; }
    public Guid CategoryId { get; set; }
    public string? CategoryName { get; set; }
    public DateOnly PurchaseDate { get; set; }
    public decimal PurchasePrice { get; set; }
    public DateOnly? WarrantyExpiryDate { get; set; }
    public AssetStatus Status { get; set; }
}