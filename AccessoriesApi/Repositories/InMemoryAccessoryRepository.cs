using AccessoriesApi.Models;

namespace AccessoriesApi.Repositories;

public class InMemoryAccessoryRepository
{
    private readonly List<Accessory> _items = new();

    public InMemoryAccessoryRepository()
    {
        _items.AddRange(new[] {
            new Accessory{ Name="Mouse",      Description="Wireless",   TotalQuantity=10,  AvailableQuantity=8,  Cost=3000m, IsActive=true },
            new Accessory{ Name="Keyboard",   Description="Mechanical", TotalQuantity=5,   AvailableQuantity=5,  Cost=4500m, IsActive=true },
            new Accessory{ Name="HDMI Cable", Description="2m",         TotalQuantity=25,  AvailableQuantity=20, Cost=1200m, IsActive=true },
        });
    }


    public IQueryable<Accessory> Queryable => _items.AsQueryable();

    public Accessory? Get(string id) => _items.FirstOrDefault(x => x.Id == id);

    public Accessory Add(Accessory item)
    {
        item.Id = Guid.NewGuid().ToString("N");
        item.CreatedAt = DateTime.UtcNow;
        item.UpdatedAt = DateTime.UtcNow;
        _items.Add(item);
        return item;
    }

    public bool Update(string id, Action<Accessory> updater)
    {
        var it = Get(id);
        if (it is null) return false;
        updater(it);
        it.UpdatedAt = DateTime.UtcNow;
        return true;
    }

    public bool Delete(string id)
    {
        var it = Get(id);
        if (it is null) return false;
        _items.Remove(it);
        return true;
    }
}