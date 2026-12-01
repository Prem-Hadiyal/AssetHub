
using Application.DTOs;
using Application.Interfaces;
using Domain.Entities;
using Microsoft.AspNetCore.Identity;

namespace Application.Services;

public class AuthService
{
    private readonly IEmployeeRepository _employeeRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ITokenService _tokenService;
    private readonly IPasswordHasher<Employee> _passwordHasher;

    public AuthService(
        IEmployeeRepository employeeRepository,
        IUnitOfWork unitOfWork,
        ITokenService tokenService,
        IPasswordHasher<Employee> passwordHasher)
    {
        _employeeRepository = employeeRepository;
        _unitOfWork = unitOfWork;
        _tokenService = tokenService;
        _passwordHasher = passwordHasher;
    }

    public async Task<AuthResponseDto?> RegisterAsync(RegisterDto dto)
    {
        if (await _employeeRepository.ExistsByEmailAsync(dto.Email))
            return null;

        var employee = new Employee
        {
            FirstName = dto.FirstName,
            LastName = dto.LastName,
            Email = dto.Email,
            Department = dto.Department,
            PasswordHash = string.Empty,
            Role = "Employee"
        };

        employee.PasswordHash = _passwordHasher.HashPassword(
            employee, dto.Password);

        await _employeeRepository.AddAsync(employee);
        await _unitOfWork.SaveChangesAsync();

        return CreateAuthResponse(employee);
    }

    public async Task<AuthResponseDto?> LoginAsync(LoginDto dto)
    {
        var employee = await _employeeRepository.GetByEmailAsync(dto.Email);

        if (employee == null || !employee.IsActive)
            return null;

        var result = _passwordHasher.VerifyHashedPassword(
            employee, employee.PasswordHash, dto.Password);

        if (result == PasswordVerificationResult.Failed)
            return null;

        return CreateAuthResponse(employee);
    }

    private AuthResponseDto CreateAuthResponse(Employee employee)
    {
        var fullName = $"{employee.FirstName} {employee.LastName}";

        var token = _tokenService.CreateToken(
            employee.Id,
            employee.Email,
            fullName,
            employee.Role);

        return new AuthResponseDto
        {
            Id = employee.Id,
            FirstName = employee.FirstName,
            LastName = employee.LastName,
            Email = employee.Email,
            Department = employee.Department,
            Role = employee.Role,
            Token = token
        };
    }
}
