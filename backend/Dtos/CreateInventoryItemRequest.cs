using System.ComponentModel.DataAnnotations;

namespace InventoryManagementBackend.Dtos;

public sealed class CreateInventoryItemRequest
{
    [Required]
    public string Name { get; set; } = null!;

    [Required]
    [Range(1, int.MaxValue)]
    public int Quantity { get; set; }

    public string? Category { get; set; }
    public string? Location { get; set; }
    public string? Notes { get; set; }
}
