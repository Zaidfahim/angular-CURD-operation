using AccessoriesApi.Models;
using AccessoriesApi.Repositories;
using FastEndpoints;

namespace AccessoriesApi.Endpoints;

public class GetAccessoryById : EndpointWithoutRequest<Accessory>
{
    private readonly InMemoryAccessoryRepository _repo;
    public GetAccessoryById(InMemoryAccessoryRepository repo) { _repo = repo; }

    public override void Configure()
    {
        Get("/api/accessories/{id}");
        AllowAnonymous();
    }

    public override async Task<Accessory> ExecuteAsync(CancellationToken ct)
    {
        var id = Route<string>("id")!;
        var it = _repo.Get(id);
        if (it is null) ThrowError("Not found", 404);
        return it!;
    }
}