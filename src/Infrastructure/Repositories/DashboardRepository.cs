using Application.DTOs;
using Application.DTOs.Dashboard;
using Application.Interfaces;
using Domain.Enums;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class DashboardRepository : IDashboardRepository
{
    private readonly AssetHubDbContext _context;

    public DashboardRepository(AssetHubDbContext context)
    {
        _context = context;
    }

    public async Task<DashboardSummaryDto> GetSummaryAsync()
    {
        // Asset counts
        var totalAssets = await _context.Assets.CountAsync();

        var availableAssets = await _context.Assets.CountAsync(
            a => a.Status == AssetStatus.Available);

        var assignedAssets = await _context.Assets.CountAsync(
            a => a.Status == AssetStatus.Assigned);

        var underMaintenanceAssets = await _context.Assets.CountAsync(
            a => a.Status == AssetStatus.UnderMaintenance);

        var retiredAssets = await _context.Assets.CountAsync(
            a => a.Status == AssetStatus.Retired);

        // Employee count
        var totalEmployees = await _context.Employees.CountAsync();

        // Asset distribution by category
        var categoryDistribution = await _context.AssetCategories
            .AsNoTracking()
            .OrderBy(c => c.Name)
            .Select(c => new CategoryAssetCountDto
            {
                CategoryName = c.Name,
                AssetCount = c.Assets.Count()
            })
            .ToListAsync();

        // Latest 5 assignments
        var recentAssignments = await _context.AssetAssignments
            .AsNoTracking()
            .OrderByDescending(a => a.AssignedAt)
            .ThenByDescending(a => a.Id)
            .Take(5)
            .Select(a => new AssignmentDto
            {
                Id = a.Id,
                AssetId = a.AssetId,
                AssetName = a.Asset.Name,
                EmployeeId = a.EmployeeId,
                EmployeeName =
                    a.Employee.FirstName + " " + a.Employee.LastName,
                AssignedAt = a.AssignedAt,
                ReturnedAt = a.ReturnedAt
            })
            .ToListAsync();

        return new DashboardSummaryDto
        {
            TotalAssets = totalAssets,
            AvailableAssets = availableAssets,
            AssignedAssets = assignedAssets,
            UnderMaintenanceAssets = underMaintenanceAssets,
            RetiredAssets = retiredAssets,
            TotalEmployees = totalEmployees,
            CategoryDistribution = categoryDistribution,
            RecentAssignments = recentAssignments
        };
    }
}