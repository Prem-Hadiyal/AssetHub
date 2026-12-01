
using Domain.Entities;

namespace Application.Interfaces;

public interface IEmployeeRepository
{
    Task<(IEnumerable<Employee> Items, int TotalCount)> GetPagedAsync(
        int pageNumber,
        int pageSize,
        string? search,
        string? department,
        bool? isActive);

    Task<Employee?> GetByIdAsync(Guid id);

    Task<Employee?> GetByEmailAsync(string email);

    Task AddAsync(Employee employee);

    void Update(Employee employee);

    void Delete(Employee employee);

    Task<bool> ExistsByEmailAsync(
        string email,
        Guid? excludeEmployeeId = null);
}
