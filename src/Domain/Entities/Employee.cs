using System;

namespace Domain.Entities;

public class Employee
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public required string FirstName { get; set; }
    public required string LastName { get; set; }
    public required string Email { get; set; }
    public required string Department { get; set; }
    public bool IsActive { get; set; } = true;
    public ICollection<AssetAssignment> Assignments { get; set; }
    = new List<AssetAssignment>();
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = "Employee";
}