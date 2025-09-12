using FastEndpoints;
using FastEndpoints.Swagger;
using AccessoriesApi.Repositories; 

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddFastEndpoints();


builder.Services.SwaggerDocument(o =>
{
    o.DocumentSettings = s =>
    {
        s.Title = "Accessories API";
        s.Version = "v1";
        s.Description = "Demo CRUD for accessories with paging/search/sort";
    };
});

builder.Services.AddCors(options =>
{
    options.AddPolicy("dev", p => p
        .WithOrigins("http://localhost:4200")
        .AllowAnyHeader()
        .AllowAnyMethod());
});

// In-memory repository  ✅
builder.Services.AddSingleton<InMemoryAccessoryRepository>();

var app = builder.Build();

app.UseCors("dev");
app.UseDefaultExceptionHandler();
app.UseFastEndpoints();
app.UseSwaggerGen();   // /swagger

app.MapGet("/", () => Results.Redirect("/swagger"));

app.Run();
