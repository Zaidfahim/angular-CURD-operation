using AccessoriesApi.Dtos;
using AccessoriesApi.Repositories;
using FastEndpoints;
using Microsoft.AspNetCore.Http;

namespace AccessoriesApi.Endpoints;

public class UpdateAccessory : Endpoint<AccessoryUpdateDto>
{
    private readonly InMemoryAccessoryRepository _repo;
    public UpdateAccessory(InMemoryAccessoryRepository repo) { _repo = repo; }

    public override void Configure()
    {
        Put("/api/accessories/{id}");
        AllowAnonymous();
    }

    public override async Task HandleAsync(AccessoryUpdateDto req, CancellationToken ct)
    {
        var id = Route<string>("id")!;
        var ok = _repo.Update(id, it =>
        {
            it.Name = req.Name.Trim();
            it.Description = req.Description ?? "";
            it.TotalQuantity = req.TotalQuantity;
            it.AvailableQuantity = req.AvailableQuantity;
            it.Cost = req.Cost;
            it.IsActive = req.IsActive;
        });

        if (!ok)
        {
            HttpContext.Response.StatusCode = StatusCodes.Status404NotFound;
            return;
        }

        HttpContext.Response.StatusCode = StatusCodes.Status200OK;
        await HttpContext.Response.CompleteAsync();
    }
}
