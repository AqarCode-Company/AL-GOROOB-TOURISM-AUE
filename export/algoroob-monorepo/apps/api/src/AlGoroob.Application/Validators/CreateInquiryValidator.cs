using FluentValidation;

namespace AlGoroob.Application.Validators;

public sealed record CreateInquiryCommand(
    string ServiceCategory,
    string CustomerName,
    string Email,
    string CountryCode,
    string Phone,
    string? Destination,
    int TravelersCount,
    string? Message);

public sealed class CreateInquiryValidator : AbstractValidator<CreateInquiryCommand>
{
    public CreateInquiryValidator()
    {
        RuleFor(x => x.CustomerName).NotEmpty().MinimumLength(2).MaximumLength(140);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(160);
        RuleFor(x => x.Phone).NotEmpty().MinimumLength(5).MaximumLength(32);
        RuleFor(x => x.TravelersCount).InclusiveBetween(1, 99);
        RuleFor(x => x.Message).MaximumLength(2500);
    }
}
