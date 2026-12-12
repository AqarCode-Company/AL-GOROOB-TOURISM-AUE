namespace AlGoroob.Domain.Entities;

public enum InquiryStatus
{
    New = 0,
    Assigned = 1,
    Contacted = 2,
    InProgress = 3,
    WaitingForCustomer = 4,
    QuotationSent = 5,
    Confirmed = 6,
    Cancelled = 7,
    Closed = 8
}

public enum ServiceCategoryType
{
    Flight = 1,
    Hotel = 2,
    HolidayPackage = 3,
    Visa = 4,
    CarRental = 5,
    Cruise = 6,
    TravelInsurance = 7,
    General = 8
}

public sealed class Inquiry
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public string ReferenceNumber { get; private set; } = string.Empty;
    public ServiceCategoryType ServiceCategory { get; private set; }
    public string CustomerName { get; private set; } = string.Empty;
    public string Email { get; private set; } = string.Empty;
    public string Phone { get; private set; } = string.Empty;
    public string CountryCode { get; private set; } = "+971";
    public string? Destination { get; private set; }
    public string? TravelDates { get; private set; }
    public int TravelersCount { get; private set; } = 1;
    public string? Message { get; private set; }
    public InquiryStatus Status { get; private set; } = InquiryStatus.New;
    public Guid? AssignedStaffId { get; private set; }
    public DateTimeOffset? NextFollowUpUtc { get; private set; }
    public DateTimeOffset CreatedAtUtc { get; init; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedAtUtc { get; private set; } = DateTimeOffset.UtcNow;

    private readonly List<InquiryNote> _notes = new();
    public IReadOnlyCollection<InquiryNote> Notes => _notes.AsReadOnly();

    private Inquiry() { }

    public static Inquiry Create(
        string referenceNumber,
        ServiceCategoryType category,
        string customerName,
        string email,
        string countryCode,
        string phone,
        string? destination,
        string? travelDates,
        int travelersCount,
        string? message)
    {
        return new Inquiry
        {
            ReferenceNumber = referenceNumber,
            ServiceCategory = category,
            CustomerName = customerName.Trim(),
            Email = email.Trim(),
            CountryCode = countryCode.Trim(),
            Phone = phone.Trim(),
            Destination = destination?.Trim(),
            TravelDates = travelDates?.Trim(),
            TravelersCount = Math.Max(1, travelersCount),
            Message = message?.Trim(),
            Status = InquiryStatus.New
        };
    }

    public void UpdateStatus(InquiryStatus nextStatus)
    {
        Status = nextStatus;
        UpdatedAtUtc = DateTimeOffset.UtcNow;
    }

    public void AssignTo(Guid staffId)
    {
        AssignedStaffId = staffId;
        if (Status == InquiryStatus.New)
            Status = InquiryStatus.Assigned;
        UpdatedAtUtc = DateTimeOffset.UtcNow;
    }
}

public sealed class InquiryNote
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public Guid InquiryId { get; init; }
    public Guid AuthorUserId { get; init; }
    public string Channel { get; init; } = "internal";
    public string Content { get; init; } = string.Empty;
    public DateTimeOffset CreatedAtUtc { get; init; } = DateTimeOffset.UtcNow;
}
