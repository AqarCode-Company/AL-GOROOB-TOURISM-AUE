namespace AlGoroob.Application.Interfaces;

public sealed record FlightSearchCriteria(
    string OriginIata,
    string DestinationIata,
    DateOnly DepartureDate,
    DateOnly? ReturnDate,
    int Adults,
    int Children,
    int Infants,
    string CabinClass);

public sealed record FlightOptionQuote(
    string CarrierCode,
    string RoutingSummary,
    decimal? ConfirmedFare,
    string Currency,
    bool IsLiveInventory);

public interface IFlightProviderAdapter
{
    string ProviderKey { get; }
    Task<IReadOnlyList<FlightOptionQuote>> SearchAsync(
        FlightSearchCriteria criteria,
        CancellationToken cancellationToken);
}
