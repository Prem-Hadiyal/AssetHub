namespace Application.DTOs;

public class AssignmentDto
{
    public Guid Id { get; set; }
    public Guid AssetId { get; set; }
    public required string AssetName { get; set; }
    public Guid EmployeeId { get; set; }
    public required string EmployeeName { get; set; }
    public DateTime AssignedAt { get; set; }
    public DateTime? ReturnedAt { get; set; }
}
