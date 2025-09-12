using AccessoriesApi.Repositories;
using FastEndpoints;
using Microsoft.AspNetCore.Http;

namespace AccessoriesApi.Endpoints;

public class DeleteAccessory : EndpointWithoutRequest
{
    private readonly InMemoryAccessoryRepository _repo;
    public DeleteAccessory(InMemoryAccessoryRepository repo) { _repo = repo; }

    public override void Configure()
    {
        Delete("/api/accessories/{id}");
        AllowAnonymous();
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        var id = Route<string>("id")!;
        if (!_repo.Delete(id))
        {
            HttpContext.Response.StatusCode = StatusCodes.Status404NotFound;
            return;
        }

        HttpContext.Response.StatusCode = StatusCodes.Status200OK;
        await HttpContext.Response.CompleteAsync();
    }
}
