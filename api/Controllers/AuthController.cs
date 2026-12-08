using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UTS_IF133_1003240021.Data;
using UTS_IF133_1003240021.Dtos;
using UTS_IF133_1003240021.Models;
using UTS_IF133_1003240021.Services;

namespace UTS_IF133_1003240021.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IPasswordHasher<AppUser> _hasher;
    private readonly TokenService _tokens;

    public AuthController(AppDbContext db, IPasswordHasher<AppUser> hasher, TokenService tokens)
    {
        _db = db;
        _hasher = hasher;
        _tokens = tokens;
    }

    // POST /api/auth/login
    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest request)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Username == request.Username);

        // Pesan sama untuk username salah dan password salah agar tidak membocorkan akun yang ada
        var invalid = user is null ||
            _hasher.VerifyHashedPassword(user, user.PasswordHash, request.Password)
                == PasswordVerificationResult.Failed;

        if (invalid)
        {
            return Unauthorized(new ProblemDetails
            {
                Status = StatusCodes.Status401Unauthorized,
                Title = "Username atau password salah."
            });
        }

        var (token, expires) = _tokens.Create(user!);
        return Ok(new LoginResponse
        {
            AccessToken = token,
            ExpiresAt = expires,
            Username = user!.Username,
            Role = user.Role
        });
    }
}
