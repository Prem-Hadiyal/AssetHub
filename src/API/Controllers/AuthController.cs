
using API.Models;
using Application.DTOs;
using Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class AuthController : BaseApiController
{
    private readonly AuthService _authService;

    public AuthController(AuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        var result = await _authService.RegisterAsync(dto);

        if (result == null)
        {
            return ErrorResponse(
                StatusCodes.Status409Conflict,
                "An employee with this email already exists.");
        }

        return SuccessResponse(result, "Registration successful.");
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var result = await _authService.LoginAsync(dto);

        if (result == null)
        {
            return ErrorResponse(
                StatusCodes.Status401Unauthorized,
                "Invalid email or password.");
        }

        return SuccessResponse(result, "Login successful.");
    }
}
