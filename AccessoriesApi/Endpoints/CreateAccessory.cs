using AccessoriesApi.Dtos;
using AccessoriesApi.Models;
using AccessoriesApi.Repositories;
using FastEndpoints;

namespace AccessoriesApi.Endpoints;

public class CreateAccessory : Endpoint<AccessoryCreateDto, Accessory>
{
    private readonly InMemoryAccessoryRepository _repo;
    public CreateAccessory(InMemoryAccessoryRepository repo) { _repo = repo; }

    public override void Configure()
    {
        Post("/api/accessories");
        AllowAnonymous();
    }

    public override async Task<Accessory> ExecuteAsync(AccessoryCreateDto req, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(req.Name)) ThrowError("Name is required");
        if (req.TotalQuantity < 0) ThrowError("Total must be >= 0");
        if (req.AvailableQuantity < 0 || req.AvailableQuantity > req.TotalQuantity) ThrowError("Available invalid");
        if (req.Cost < 0) ThrowError("Cost must be positive");

        var entity = new AccessoriesApi.Models.Accessory
        {
            Name = req.Name.Trim(),
            Description = req.Description ?? "",
            TotalQuantity = req.TotalQuantity,
            AvailableQuantity = req.AvailableQuantity,
            Cost = req.Cost,
            IsActive = req.IsActive
        };

        return _repo.Add(entity);
    }
}