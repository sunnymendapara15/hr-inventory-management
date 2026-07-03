namespace InventoryManagementBackend.Models;

public class InventoryItem
{
    public int Id { get; set; }
    public string Name { get; set; } = null!;
    public string Category { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
