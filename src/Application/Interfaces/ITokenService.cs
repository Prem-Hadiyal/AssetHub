
namespace Application.Interfaces;

public interface ITokenService
{
    string CreateToken(
        Guid employeeId,
        string email,
        string fullName,
        string role);
}
