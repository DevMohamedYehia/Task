using ECommerce.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Infrastructure.Data;

public static class ECommerceDbSeeder
{
    public static async Task SeedAsync(ECommerceDbContext context, CancellationToken cancellationToken = default)
    {
        await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            var hasCategories = await context.Categories.AnyAsync(cancellationToken);
            var hasProducts = await context.Products.AnyAsync(cancellationToken);

            if (hasCategories || hasProducts)
                return;

            var now = DateTime.UtcNow;

            var categories = new[]
            {
                new Category { Name = "Electronics", Description = "Electronic devices and gadgets", CreatedAt = now },
                new Category { Name = "Clothing", Description = "Apparel and fashion", CreatedAt = now },
                new Category { Name = "Home & Garden", Description = "Home and garden supplies", CreatedAt = now },
                new Category { Name = "Sports & Outdoors", Description = "Sports equipment and outdoor gear", CreatedAt = now },
                new Category { Name = "Books & Media", Description = "Books, movies, and media", CreatedAt = now }
            };

            context.Categories.AddRange(categories);
            await context.SaveChangesAsync(cancellationToken);

            var electronicsId = categories[0].Id;
            var clothingId = categories[1].Id;
            var homeId = categories[2].Id;
            var sportsId = categories[3].Id;
            var booksId = categories[4].Id;

            var products = new[]
            {
                new Product { Name = "Wireless Headphones", Description = "Noise-cancelling wireless headphones", Price = 129.99m, Stock = 50, CategoryId = electronicsId, CreatedAt = now },
                new Product { Name = "Smart Watch", Description = "Fitness and health tracking smartwatch", Price = 199.99m, Stock = 30, CategoryId = electronicsId, CreatedAt = now },
                new Product { Name = "USB-C Hub", Description = "7-in-1 USB-C adapter", Price = 49.99m, Stock = 100, CategoryId = electronicsId, CreatedAt = now },
                new Product { Name = "Cotton T-Shirt", Description = "Premium cotton crew neck t-shirt", Price = 24.99m, Stock = 200, CategoryId = clothingId, CreatedAt = now },
                new Product { Name = "Denim Jeans", Description = "Classic fit denim jeans", Price = 59.99m, Stock = 80, CategoryId = clothingId, CreatedAt = now },
                new Product { Name = "Winter Jacket", Description = "Water-resistant winter jacket", Price = 149.99m, Stock = 45, CategoryId = clothingId, CreatedAt = now },
                new Product { Name = "Garden Hose", Description = "50ft expandable garden hose", Price = 34.99m, Stock = 60, CategoryId = homeId, CreatedAt = now },
                new Product { Name = "LED Desk Lamp", Description = "Adjustable LED desk lamp", Price = 39.99m, Stock = 75, CategoryId = homeId, CreatedAt = now },
                new Product { Name = "Yoga Mat", Description = "Non-slip exercise yoga mat", Price = 29.99m, Stock = 90, CategoryId = sportsId, CreatedAt = now },
                new Product { Name = "Running Shoes", Description = "Lightweight running shoes", Price = 89.99m, Stock = 55, CategoryId = sportsId, CreatedAt = now },
                new Product { Name = "Programming Guide", Description = "C# and .NET programming guide", Price = 44.99m, Stock = 40, CategoryId = booksId, CreatedAt = now },
                new Product { Name = "Wireless Earbuds", Description = "Compact true wireless earbuds", Price = 79.99m, Stock = 120, CategoryId = electronicsId, CreatedAt = now }
            };

            context.Products.AddRange(products);
            await context.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);
        }
        catch
        {
            await transaction.RollbackAsync(cancellationToken);
            throw;
        }
    }
}
