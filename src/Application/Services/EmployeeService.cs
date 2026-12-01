
using Application.DTOs;
using Application.Interfaces;
using Application.Results;
using Domain.Entities;

namespace Application.Services;

public class EmployeeService
{
    private readonly IEmployeeRepository _employeeRepository;
    private readonly IUnitOfWork _unitOfWork;

    public EmployeeService(
        IEmployeeRepository employeeRepository,
        IUnitOfWork unitOfWork)
    {
        _employeeRepository = employeeRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<PagedResultDto<EmployeeDto>> GetAllAsync(
        int pageNumber,
        int pageSize,
        string? search,
        string? department,
        bool? isActive)
    {
        pageNumber = Math.Max(pageNumber, 1);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var (employees, totalCount) =
            await _employeeRepository.GetPagedAsync(
                pageNumber,
                pageSize,
                search,
                department,
                isActive);

        var employeeDtos = employees.Select(employee => new EmployeeDto
        {
            Id = employee.Id,
            FirstName = employee.FirstName,
            LastName = employee.LastName,
            Email = employee.Email,
            Department = employee.Department,
            IsActive = employee.IsActive
        });

        return new PagedResultDto<EmployeeDto>
        {
            Items = employeeDtos,
            PageNumber = pageNumber,
            PageSize = pageSize,
            TotalCount = totalCount,
            TotalPages = (int)Math.Ceiling(
                totalCount / (double)pageSize)
        };
    }

    public async Task<EmployeeDto?> GetByIdAsync(Guid id)
    {
        var employee = await _employeeRepository.GetByIdAsync(id);

        if (employee == null)
            return null;

        return new EmployeeDto
        {
            Id = employee.Id,
            FirstName = employee.FirstName,
            LastName = employee.LastName,
            Email = employee.Email,
            Department = employee.Department,
            IsActive = employee.IsActive
        };
    }

    public async Task<EmployeeOperationResult> CreateAsync(
        CreateEmployeeDto dto)
    {
        if (await _employeeRepository.ExistsByEmailAsync(dto.Email))
            return EmployeeOperationResult.DuplicateEmail;

        var employee = new Employee
        {
            FirstName = dto.FirstName,
            LastName = dto.LastName,
            Email = dto.Email,
            Department = dto.Department
        };

        await _employeeRepository.AddAsync(employee);
        await _unitOfWork.SaveChangesAsync();

        return EmployeeOperationResult.Success;
    }

    public async Task<EmployeeOperationResult> UpdateAsync(
        Guid id,
        UpdateEmployeeDto dto)
    {
        var employee = await _employeeRepository.GetByIdAsync(id);

        if (employee == null)
            return EmployeeOperationResult.EmployeeNotFound;

        if (await _employeeRepository.ExistsByEmailAsync(dto.Email, id))
            return EmployeeOperationResult.DuplicateEmail;

        employee.FirstName = dto.FirstName;
        employee.LastName = dto.LastName;
        employee.Email = dto.Email;
        employee.Department = dto.Department;
        employee.IsActive = dto.IsActive;

        _employeeRepository.Update(employee);
        await _unitOfWork.SaveChangesAsync();

        return EmployeeOperationResult.Success;
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var employee = await _employeeRepository.GetByIdAsync(id);

        if (employee == null)
            return false;

        _employeeRepository.Delete(employee);
        await _unitOfWork.SaveChangesAsync();

        return true;
    }
}
