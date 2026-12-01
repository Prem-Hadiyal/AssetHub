using Application.DTOs;
using Application.Interfaces;
using Application.Results;
using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

public class AssetAssignmentService
{
    private readonly IAssetAssignmentRepository _assignmentRepository;
    private readonly IAssetRepository _assetRepository;
    private readonly IEmployeeRepository _employeeRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AssetAssignmentService(
        IAssetAssignmentRepository assignmentRepository,
        IAssetRepository assetRepository,
        IEmployeeRepository employeeRepository,
        IUnitOfWork unitOfWork)
    {
        _assignmentRepository = assignmentRepository;
        _assetRepository = assetRepository;
        _employeeRepository = employeeRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<IEnumerable<AssignmentDto>> GetAllAsync()
    {
        var assignments = await _assignmentRepository.GetAllAsync();

        return assignments.Select(assignment => new AssignmentDto
        {
            Id = assignment.Id,
            AssetId = assignment.AssetId,
            AssetName = assignment.Asset?.Name ?? string.Empty,
            EmployeeId = assignment.EmployeeId,
            EmployeeName = assignment.Employee == null
                ? string.Empty
                : $"{assignment.Employee.FirstName} {assignment.Employee.LastName}",
            AssignedAt = assignment.AssignedAt,
            ReturnedAt = assignment.ReturnedAt
        });
    }

    public async Task<AssetAssignmentOperationResult> AssignAsync(
        CreateAssignmentDto dto)
    {
        var asset = await _assetRepository.GetByIdAsync(dto.AssetId);

        if (asset == null)
            return AssetAssignmentOperationResult.AssetNotFound;

        if (asset.Status != AssetStatus.Available)
            return AssetAssignmentOperationResult.AssetUnavailable;

        var employee = await _employeeRepository.GetByIdAsync(dto.EmployeeId);

        if (employee == null)
            return AssetAssignmentOperationResult.EmployeeNotFound;

        if (!employee.IsActive)
            return AssetAssignmentOperationResult.EmployeeInactive;

        var assignment = new AssetAssignment
        {
            AssetId = asset.Id,
            EmployeeId = employee.Id
        };

        asset.Status = AssetStatus.Assigned;

        await _assignmentRepository.AddAsync(assignment);

        _assetRepository.Update(asset);

        await _unitOfWork.SaveChangesAsync();

        return AssetAssignmentOperationResult.Success;
    }

    public async Task<AssetAssignmentOperationResult> ReturnAssetAsync(
        Guid assetId)
    {
        var assignment = await _assignmentRepository
            .GetActiveAssignmentByAssetIdAsync(assetId);

        if (assignment == null)
            return AssetAssignmentOperationResult.ActiveAssignmentNotFound;

        var asset = await _assetRepository.GetByIdAsync(assetId);

        if (asset == null)
            return AssetAssignmentOperationResult.AssetNotFound;

        assignment.ReturnedAt = DateTime.UtcNow;
        asset.Status = AssetStatus.Available;

        _assignmentRepository.Update(assignment);
        _assetRepository.Update(asset);

        await _unitOfWork.SaveChangesAsync();

        return AssetAssignmentOperationResult.Success;
    }
}