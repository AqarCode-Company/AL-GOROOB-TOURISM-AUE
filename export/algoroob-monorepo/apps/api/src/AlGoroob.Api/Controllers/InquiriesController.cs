using AlGoroob.Application.Validators;
using AlGoroob.Domain.Entities;
using AlGoroob.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace AlGoroob.Api.Controllers;

[ApiController]
[Route("api/v1")]
public sealed class InquiriesController : ControllerBase
{
    private readonly AlGoroobDbContext _db;

    public InquiriesController(AlGoroobDbContext db) => _db = db;

    [HttpPost("public/inquiries")]
    [EnableRateLimiting("public-inquiries")]
    public async Task<IActionResult> CreatePublicInquiry(
        [FromBody] CreateInquiryCommand cmd,
        CancellationToken ct)
    {
        if (!Enum.TryParse<ServiceCategoryType>(cmd.ServiceCategory.Replace("_", ""), true, out var cat))
            cat = ServiceCategoryType.General;

        var reference = $"AGT-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString("N")[..4].ToUpperInvariant()}";
        var entity = Inquiry.Create(reference, cat, cmd.CustomerName, cmd.Email, cmd.CountryCode, cmd.Phone, cmd.Destination, null, cmd.TravelersCount, cmd.Message);
        _db.Inquiries.Add(entity);
        await _db.SaveChangesAsync(ct);

        return CreatedAtAction(nameof(GetPublicStatus), new { reference }, new
        {
            entity.Id,
            entity.ReferenceNumber,
            Status = entity.Status.ToString(),
            entity.CreatedAtUtc
        });
    }

    [HttpGet("public/inquiries/{reference}/status")]
    public async Task<IActionResult> GetPublicStatus(string reference, CancellationToken ct)
    {
        var item = await _db.Inquiries
            .AsNoTracking()
            .Where(x => x.ReferenceNumber == reference)
            .Select(x => new { x.ReferenceNumber, ServiceCategory = x.ServiceCategory.ToString(), Status = x.Status.ToString(), x.UpdatedAtUtc })
            .FirstOrDefaultAsync(ct);

        return item is null ? NotFound() : Ok(item);
    }

    [HttpGet("admin/inquiries")]
    [Authorize(Policy = "inquiries.read")]
    public async Task<IActionResult> ListAdminInquiries([FromQuery] int page = 1, [FromQuery] int pageSize = 25, CancellationToken ct = default)
    {
        var items = await _db.Inquiries
            .AsNoTracking()
            .OrderByDescending(x => x.CreatedAtUtc)
            .Skip((page - 1) * pageSize)
            .Take(Math.Clamp(pageSize, 1, 100))
            .ToListAsync(ct);

        return Ok(items);
    }
}
