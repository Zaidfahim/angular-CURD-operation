using AccessoriesApi.Dtos;
using AccessoriesApi.Models;
using AccessoriesApi.Repositories;
using FastEndpoints;

namespace AccessoriesApi.Endpoints;

public class GetAccessories : Endpoint<PagedQuery, PagedResult<Accessory>>
{
    private readonly InMemoryAccessoryRepository _repo;
    public GetAccessories(InMemoryAccessoryRepository repo) { _repo = repo; }

    public override void Configure()
    {
        Get("/api/accessories");
        AllowAnonymous();
    }

    public override async Task<PagedResult<Accessory>> ExecuteAsync(PagedQuery req, CancellationToken ct)
    {
        var q = _repo.Queryable;

        if (!string.IsNullOrWhiteSpace(req.Search))
        {
            var term = req.Search.Trim().ToLowerInvariant();
            q = q.Where(x =>
                x.Name.ToLower().Contains(term) ||
                (x.Description ?? "").ToLower().Contains(term));
        }

        var sortDir = (req.SortDir ?? "asc").ToLower() == "desc" ? "desc" : "asc";
        var sortBy = (req.SortBy ?? "").ToLower();
        q = (sortBy) switch
        {
            "name" => sortDir == "asc" ? q.OrderBy(x => x.Name) : q.OrderByDescending(x => x.Name),
            "totalquantity" => sortDir == "asc" ? q.OrderBy(x => x.TotalQuantity) : q.OrderByDescending(x => x.TotalQuantity),
            "availablequantity" => sortDir == "asc" ? q.OrderBy(x => x.AvailableQuantity) : q.OrderByDescending(x => x.AvailableQuantity),
            "cost" => sortDir == "asc" ? q.OrderBy(x => x.Cost) : q.OrderByDescending(x => x.Cost),
            "isactive" => sortDir == "asc" ? q.OrderBy(x => x.IsActive) : q.OrderByDescending(x => x.IsActive),
            _ => q.OrderBy(x => x.CreatedAt)
        };

        var total = q.Count();
        var page = Math.Max(0, req.Page);
        var pageSize = Math.Clamp(req.PageSize, 1, 100);
        var items = q.Skip(page * pageSize).Take(pageSize).ToList();

        return new(items, total, page, pageSize);
    }
}