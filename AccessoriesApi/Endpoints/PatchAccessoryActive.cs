using AccessoriesApi.Dtos;
using AccessoriesApi.Repositories;
using FastEndpoints;
using Microsoft.AspNetCore.Http;

namespace AccessoriesApi.Endpoints;

public class ToggleAccessoryActive : Endpoint<AccessoryActiveDto>
{
    private readonly InMemoryAccessoryRepository _repo;
    public ToggleAccessoryActive(InMemoryAccessoryRepository repo) { _repo = repo; }

    public override void Configure()
    {
        Patch("/api/accessories/{id}/active");
        AllowAnonymous();
    }

    public override async Task HandleAsync(AccessoryActiveDto req, CancellationToken ct)
    {
        var id = Route<string>("id")!;
        var ok = _repo.Update(id, it => it.IsActive = req.IsActive);

        if (!ok)
        {
            HttpContext.Response.StatusCode = StatusCodes.Status404NotFound;
            return;
        }

        HttpContext.Response.StatusCode = StatusCodes.Status200OK;
        await HttpContext.Response.CompleteAsync();
    }
}
