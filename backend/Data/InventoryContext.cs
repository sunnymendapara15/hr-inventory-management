using InventoryManagementBackend.Models;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagementBackend.Data;

public class InventoryContext : DbContext
{
    public InventoryContext(DbContextOptions<InventoryContext> options) : base(options)
    {
    }

    public DbSet<InventoryItem> InventoryItems => Set<InventoryItem>();
}
