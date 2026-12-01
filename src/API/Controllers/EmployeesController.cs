
using Application.DTOs;
using Application.Results;
using Application.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class EmployeesController : BaseApiController
{
    private readonly EmployeeService _employeeService;

    public EmployeesController(EmployeeService employeeService)
    {
        _employeeService = employeeService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? search = null,
        [FromQuery] string? department = null,
        [FromQuery] bool? isActive = null)
    {
        var employees = await _employeeService.GetAllAsync(
            pageNumber,
            pageSize,
            search,
            department,
            isActive);

        return SuccessResponse(
            employees,
            "Employees retrieved successfully.");
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var employee = await _employeeService.GetByIdAsync(id);

        if (employee == null)
            return ErrorResponse(404, "Employee not found.");

        return SuccessResponse(
            employee,
            "Employee retrieved successfully.");
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateEmployeeDto dto)
    {
        var result = await _employeeService.CreateAsync(dto);

        return result switch
        {
            EmployeeOperationResult.Success =>
                SuccessResponse<object>(
                    null, "Employee created successfully."),

            EmployeeOperationResult.DuplicateEmail =>
                ErrorResponse(
                    409, "An employee with this email already exists."),

            _ => ErrorResponse(400, "Unable to create employee.")
        };
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(
        Guid id,
        UpdateEmployeeDto dto)
    {
        var result = await _employeeService.UpdateAsync(id, dto);

        return result switch
        {
            EmployeeOperationResult.Success =>
                SuccessResponse<object>(
                    null, "Employee updated successfully."),

            EmployeeOperationResult.EmployeeNotFound =>
                ErrorResponse(404, "Employee not found."),

            EmployeeOperationResult.DuplicateEmail =>
                ErrorResponse(
                    409, "Another employee with this email already exists."),

            _ => ErrorResponse(400, "Unable to update employee.")
        };
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var result = await _employeeService.DeleteAsync(id);

        if (!result)
            return ErrorResponse(404, "Employee not found.");

        return SuccessResponse<object>(
            null, "Employee deleted successfully.");
    }
}
