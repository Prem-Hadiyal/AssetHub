namespace Application.DTOs.Dashboard;

public class CategoryAssetCountDto
{
    public required string CategoryName { get; set; }
    public int AssetCount { get; set; }
}