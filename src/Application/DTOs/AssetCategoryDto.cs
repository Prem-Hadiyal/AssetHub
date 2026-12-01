namespace Application.DTOs;

public class AssetCategoryDto
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
    public string? Description { get; set; }
}
