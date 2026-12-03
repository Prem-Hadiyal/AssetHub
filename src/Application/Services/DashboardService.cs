using Application.DTOs.Dashboard;
using Application.Interfaces;

namespace Application.Services;

public class DashboardService
{
    private readonly IDashboardRepository _dashboardRepository;

    public DashboardService(
        IDashboardRepository dashboardRepository)
    {
        _dashboardRepository = dashboardRepository;
    }

    public async Task<DashboardSummaryDto> GetSummaryAsync()
    {
        return await _dashboardRepository.GetSummaryAsync();
    }
}