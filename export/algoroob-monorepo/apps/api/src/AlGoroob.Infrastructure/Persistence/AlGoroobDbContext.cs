using AlGoroob.Domain.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace AlGoroob.Infrastructure.Persistence;

public sealed class AlGoroobDbContext : IdentityDbContext
{
    public AlGoroobDbContext(DbContextOptions<AlGoroobDbContext> options) : base(options) { }

    public DbSet<Inquiry> Inquiries => Set<Inquiry>();
    public DbSet<InquiryNote> InquiryNotes => Set<InquiryNote>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<Inquiry>(entity =>
        {
            entity.ToTable("inquiries");
            entity.HasKey(x => x.Id);
            entity.HasIndex(x => x.ReferenceNumber).IsUnique();
            entity.HasIndex(x => new { x.Status, x.CreatedAtUtc });
            entity.Property(x => x.ReferenceNumber).HasMaxLength(32).IsRequired();
            entity.Property(x => x.CustomerName).HasMaxLength(140).IsRequired();
            entity.Property(x => x.Email).HasMaxLength(160).IsRequired();
            entity.Property(x => x.Phone).HasMaxLength(32).IsRequired();
            entity.HasMany(x => x.Notes)
                  .WithOne()
                  .HasForeignKey(n => n.InquiryId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
