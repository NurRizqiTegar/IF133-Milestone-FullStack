using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using UTS_IF133_1003240021.Models;

namespace UTS_IF133_1003240021.Data;

public static class DbSeeder
{
    private static string Required(IConfiguration config, string key)
    {
        var value = config[key];
        if (string.IsNullOrWhiteSpace(value) || value.Length < 8)
            throw new InvalidOperationException(
                $"{key} belum diatur (minimal 8 karakter). Jalankan: dotnet user-secrets set \"{key}\" \"<password>\"");
        return value;
    }

    public static async Task SeedAsync(
        AppDbContext db, IPasswordHasher<AppUser> hasher, IConfiguration config)
    {
        if (!await db.Users.AnyAsync())
        {
            // Password akun demo wajib diatur lewat konfigurasi (user-secrets), tidak disimpan di repository
            var admin = new AppUser { Username = "admin", Role = "Admin" };
            admin.PasswordHash = hasher.HashPassword(admin, Required(config, "Seed:AdminPassword"));

            var user = new AppUser { Username = "user", Role = "User" };
            user.PasswordHash = hasher.HashPassword(user, Required(config, "Seed:UserPassword"));

            db.Users.AddRange(admin, user);
        }

        if (!await db.Products.AnyAsync())
        {
            db.Products.AddRange(
                new Product { Code = "PRD-001", Name = "Keyboard Mechanical", Price = 750000, Stock = 12, IsActive = true },
                new Product { Code = "PRD-002", Name = "Mouse Wireless", Price = 185000, Stock = 30, IsActive = true },
                new Product { Code = "PRD-003", Name = "Monitor 24 Inch", Price = 1650000, Stock = 8, IsActive = true },
                new Product { Code = "PRD-004", Name = "Headset Gaming", Price = 420000, Stock = 15, IsActive = true },
                new Product { Code = "PRD-005", Name = "Webcam HD", Price = 310000, Stock = 0, IsActive = false });
        }

        await db.SaveChangesAsync();
    }
}
