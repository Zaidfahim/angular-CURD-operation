namespace AccessoriesApi.Dtos;

public record AccessoryCreateDto(
    string Name,
    string? Description,
    int TotalQuantity,
    int AvailableQuantity,
    decimal Cost,
    bool IsActive
);

public record AccessoryUpdateDto(
    string Name,
    string? Description,
    int TotalQuantity,
    int AvailableQuantity,
    decimal Cost,
    bool IsActive
);

public record AccessoryActiveDto(bool IsActive);

public record PagedQuery(
    int Page = 0,
    int PageSize = 10,
    string? Search = null,
    string? SortBy = null,
    string? SortDir = "asc"
);

public record PagedResult<T>(IEnumerable<T> Items, int Total, int Page, int PageSize);