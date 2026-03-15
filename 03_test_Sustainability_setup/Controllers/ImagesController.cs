using Microsoft.AspNetCore.Mvc;

namespace _03_test_Sustainability_setup.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ImagesController : ControllerBase
{
    private readonly IConfiguration _configuration;
    private readonly IWebHostEnvironment _environment;

    public ImagesController(IConfiguration configuration, IWebHostEnvironment environment)
    {
        _configuration = configuration;
        _environment = environment;
    }

    [HttpGet]
    public ActionResult<ImagesResponse> GetImages([FromQuery] int page = 1, [FromQuery] int pageSize = 48)
    {
        var imagesPath = _configuration["Images:Path"] ?? "Data/Images";
        var allowedExtensions = _configuration.GetSection("Images:AllowedExtensions").Get<string[]>()
            ?? [".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp"];
        var extensionsSet = new HashSet<string>(allowedExtensions, StringComparer.OrdinalIgnoreCase);

        var fullPath = Path.Combine(_environment.ContentRootPath, imagesPath);

        if (!Directory.Exists(fullPath))
        {
            return Ok(new ImagesResponse([], 0, page, pageSize));
        }

        var files = Directory.EnumerateFiles(fullPath)
            .Where(f => extensionsSet.Contains(Path.GetExtension(f)))
            .Select(f => Path.GetFileName(f)!)
            .OrderBy(name => name)
            .ToList();

        var totalCount = files.Count;
        var items = files
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(name => new ImageItem(name, $"/images/{Uri.EscapeDataString(name)}"))
            .ToList();

        return Ok(new ImagesResponse(items, totalCount, page, pageSize));
    }
}

public record ImageItem(string Name, string Url);

public record ImagesResponse(
    IReadOnlyList<ImageItem> Items,
    int TotalCount,
    int Page,
    int PageSize);
