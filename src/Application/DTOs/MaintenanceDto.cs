namespace Application.DTOs;

public class MaintenanceDto
{
    public Guid Id { get; set; }
    public Guid AssetId { get; set; }
    public required string AssetName { get; set; }
    public required string IssueDescription { get; set; }
    public DateTime StartedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public decimal? MaintenanceCost { get; set; }
    public bool IsCompleted { get; set; }
}
