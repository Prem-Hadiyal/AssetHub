using API.Models;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

public class BaseApiController : ControllerBase
{
    protected IActionResult SuccessResponse<T>(
        T? data,
        string message = "Request completed successfully.")
    {
        return Ok(new ApiResponse<T>
        {
            Success = true,
            Message = message,
            Data = data
        });
    }

    protected IActionResult ErrorResponse(
        int statusCode,
        string message)
    {
        return StatusCode(statusCode, new ApiResponse<object>
        {
            Success = false,
            Message = message,
            Data = null
        });
    }
}