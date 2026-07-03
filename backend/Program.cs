using InventoryManagementBackend.Data;
using InventoryManagementBackend.Dtos;
using InventoryManagementBackend.Models;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.WebHost.UseUrls("http://localhost:5000");

var connectionString = builder.Configuration.GetConnectionString("InventoryDb") ?? "Data Source=inventory.db";

builder.Services.AddDbContext<InventoryContext>(options =>
    options.UseSqlite(connectionString));

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy => policy
        .AllowAnyOrigin()
        .AllowAnyHeader()
        .AllowAnyMethod());
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<InventoryContext>();
    context.Database.EnsureCreated();

    if (!context.InventoryItems.Any())
    {
        context.InventoryItems.AddRange(new[]
        {
            new InventoryItem
            {
                Name = "MacBook Pro 14\" (2023)",
                Category = "Laptop",
                Quantity = 10,
                Location = "HQ - IT Bay",
                Notes = "Assigned to new hires"
            },
            new InventoryItem
            {
                Name = "Logitech MX Keys",
                Category = "Peripherals",
                Quantity = 15,
                Location = "HQ - Stockroom",
                Notes = "Backup supply"
            }
        });
        context.SaveChanges();
    }
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowAll");

app.MapGet("/api/inventory", async (InventoryContext context) =>
{
    var items = await context.InventoryItems
        .OrderByDescending(i => i.CreatedAt)
        .ToListAsync();

    return Results.Ok(items);
})
.WithName("GetInventory")
.WithOpenApi();

app.MapPost("/api/inventory", async (CreateInventoryItemRequest request, InventoryContext context) =>
{
    if (string.IsNullOrWhiteSpace(request.Name))
    {
        return Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["name"] = new[] { "Name is required." }
        });
    }

    if (request.Quantity <= 0)
    {
        return Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["quantity"] = new[] { "Quantity must be at least 1." }
        });
    }

    var item = new InventoryItem
    {
        Name = request.Name.Trim(),
        Category = string.IsNullOrWhiteSpace(request.Category) ? "General" : request.Category.Trim(),
        Location = string.IsNullOrWhiteSpace(request.Location) ? "Unassigned" : request.Location.Trim(),
        Notes = request.Notes?.Trim() ?? string.Empty,
        Quantity = request.Quantity,
        CreatedAt = DateTime.UtcNow
    };

    context.InventoryItems.Add(item);
    await context.SaveChangesAsync();

    return Results.Created($"/api/inventory/{item.Id}", item);
})
.WithName("AddInventoryItem")
.WithOpenApi();

app.MapGet("/api/health", () => Results.Ok(new { status = "ok", timestamp = DateTime.UtcNow }));

app.Run();
