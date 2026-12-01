namespace Application.DTOs;

public class EmployeeDto
{
    public Guid Id { get; set; }
    public required string FirstName { get; set; }
    public required string LastName { get; set; }
    public required string Email { get; set; }
    public required string Department { get; set; }
    public bool IsActive { get; set; }
}
