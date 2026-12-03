using Application.DTOs;

namespace Application.DTOs.Dashboard;

public class DashboardSummaryDto
{
    public int TotalAssets { get; set; }
    public int AvailableAssets { get; set; }
    public int AssignedAssets { get; set; }
    public int UnderMaintenanceAssets { get; set; }
    public int RetiredAssets { get; set; }

    public int TotalEmployees { get; set; }

    public List<CategoryAssetCountDto> CategoryDistribution { get; set; }
        = new();

    public List<AssignmentDto> RecentAssignments { get; set; }
        = new();
}