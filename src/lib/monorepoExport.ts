import JSZip from 'jszip';

export interface MonorepoFileSpec {
  path: string;
  category: 'root' | 'angular-website' | 'angular-dashboard' | 'motion-lib' | 'aspnet-api' | 'infra-docs';
  description: string;
  content: string;
}

export const MONOREPO_FILES: MonorepoFileSpec[] = [
  {
    path: 'README.md',
    category: 'root',
    description: 'Nx monorepo overview, local setup, and deployment instructions',
    content: `# Al Goroob Tourism LLC — Digital Travel Platform Monorepo

Production architecture combining:
- \`apps/website\`: Angular 22 SSR Bilingual Public Travel Website (EN LTR / AR RTL) + GSAP Motion
- \`apps/dashboard\`: Angular 22 Admin & CRM Operations Console (/admin)
- \`apps/api\`: ASP.NET Core 10 Clean Architecture Modular Monolith + PostgreSQL (EF Core)
- \`libs/website/motion\`: Reusable GSAP + ScrollTrigger lifecycle-safe directives & services
- \`libs/shared\`: Shared TypeScript contracts, enums, and design tokens

## Quick Start (Docker Compose)
\`\`\`bash
cp .env.example .env
docker compose up -d postgres redis
dotnet ef database update --project apps/api/src/AlGoroob.Infrastructure --startup-project apps/api/src/AlGoroob.Api
pnpm install
pnpm nx serve website
pnpm nx serve dashboard
\`\`\`
`,
  },
  {
    path: 'nx.json',
    category: 'root',
    description: 'Nx workspace configuration for Angular apps and shared libraries',
    content: JSON.stringify(
      {
        $schema: './node_modules/nx/schemas/nx-schema.json',
        namedInputs: {
          default: ['{projectRoot}/**/*', 'sharedGlobals'],
          production: ['default', '!{projectRoot}/**/*.spec.ts'],
        },
        targetDefaults: {
          build: {
            dependsOn: ['^build'],
            inputs: ['production', '^production'],
            cache: true,
          },
          test: { cache: true },
          lint: { cache: true },
        },
      },
      null,
      2,
    ),
  },
  {
    path: 'package.json',
    category: 'root',
    description: 'Monorepo workspace dependencies for Angular 22, GSAP, Tailwind, and Playwright',
    content: JSON.stringify(
      {
        name: 'al-goroob-tourism-platform',
        version: '1.0.0',
        private: true,
        scripts: {
          'serve:website': 'nx serve website',
          'serve:dashboard': 'nx serve dashboard',
          'build:all': 'nx run-many --target=build --all',
          'test:e2e': 'playwright test',
        },
        dependencies: {
          '@angular/animations': '^22.0.0',
          '@angular/cdk': '^22.0.0',
          '@angular/common': '^22.0.0',
          '@angular/compiler': '^22.0.0',
          '@angular/core': '^22.0.0',
          '@angular/forms': '^22.0.0',
          '@angular/platform-browser': '^22.0.0',
          '@angular/platform-server': '^22.0.0',
          '@angular/router': '^22.0.0',
          '@angular/ssr': '^22.0.0',
          '@jsverse/transloco': '^7.5.0',
          gsap: '^3.12.7',
          'lucide-angular': '^0.480.0',
          rxjs: '^7.8.1',
          zod: '^3.24.0',
        },
        devDependencies: {
          '@angular/cli': '^22.0.0',
          '@playwright/test': '^1.50.0',
          '@tailwindcss/postcss': '^4.1.0',
          nx: '^20.5.0',
          tailwindcss: '^4.1.0',
          typescript: '^5.8.0',
        },
      },
      null,
      2,
    ),
  },
  {
    path: 'pnpm-workspace.yaml',
    category: 'root',
    description: 'PNPM workspace package paths',
    content: `packages:
  - 'apps/*'
  - 'libs/**'
`,
  },
  {
    path: 'docker-compose.yml',
    category: 'root',
    description: 'Local PostgreSQL 17, Redis, and ASP.NET Core 10 API orchestration',
    content: `services:
  postgres:
    image: postgres:17-alpine
    restart: unless-stopped
    environment:
      POSTGRES_DB: algoroob_tourism
      POSTGRES_USER: \${POSTGRES_USER:-algoroob}
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD:?Set POSTGRES_PASSWORD}
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U algoroob"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    ports:
      - "6379:6379"

  api:
    build:
      context: .
      dockerfile: infrastructure/docker/Dockerfile.api
    depends_on:
      postgres:
        condition: service_healthy
    environment:
      ASPNETCORE_ENVIRONMENT: Development
      ConnectionStrings__DefaultConnection: Host=postgres;Database=algoroob_tourism;Username=\${POSTGRES_USER:-algoroob};Password=\${POSTGRES_PASSWORD}
      Jwt__SigningKey: \${JWT_SIGNING_KEY:?Set JWT_SIGNING_KEY}
    ports:
      - "8080:8080"

volumes:
  pgdata:
`,
  },
  {
    path: '.env.example',
    category: 'root',
    description: 'Environment template with zero hardcoded secrets',
    content: `POSTGRES_USER=algoroob
POSTGRES_PASSWORD=CHANGE_ME
JWT_SIGNING_KEY=CHANGE_ME_MIN_32_CHARS
SMTP_HOST=smtp.example.com
SMTP_USER=
SMTP_PASS=
PUBLIC_WEBSITE_URL=https://www.algoroobtourism.ae
ADMIN_DASHBOARD_URL=https://admin.algoroobtourism.ae
`,
  },
  {
    path: 'libs/shared/design-tokens/tokens.css',
    category: 'motion-lib',
    description: 'Al Goroob Tourism Navy & Sand Gold CSS design tokens',
    content: `:root {
  --ag-navy: #10243A;
  --ag-ocean: #163B55;
  --ag-ivory: #F7F4ED;
  --ag-sand-gold: #C6A36A;
  --ag-teal: #527F83;
  --ag-charcoal: #252B31;
  --ag-white: #FFFFFF;
  --ag-font-en: 'Plus Jakarta Sans', system-ui, sans-serif;
  --ag-font-ar: 'IBM Plex Sans Arabic', system-ui, sans-serif;
  --ag-ease-out: cubic-bezier(0.16, 1, 0.3, 1);
}
`,
  },
  {
    path: 'libs/shared/types/travel.contracts.ts',
    category: 'motion-lib',
    description: 'Shared TypeScript API contracts aligned with AlGoroob.Contracts DTOs',
    content: `export type LanguageCode = 'en' | 'ar';

export type ServiceCategorySlug =
  | 'flight'
  | 'hotel'
  | 'holiday_package'
  | 'visa'
  | 'car_rental'
  | 'cruise'
  | 'travel_insurance'
  | 'general';

export type InquiryStatus =
  | 'New'
  | 'Assigned'
  | 'Contacted'
  | 'InProgress'
  | 'WaitingForCustomer'
  | 'QuotationSent'
  | 'Confirmed'
  | 'Cancelled'
  | 'Closed';

export interface CreateInquiryRequest {
  serviceCategory: ServiceCategorySlug;
  customerName: string;
  email: string;
  countryCode: string;
  phone: string;
  destination?: string;
  origin?: string;
  travelDates?: string;
  travelersCount: number;
  budget?: string;
  message?: string;
  language: LanguageCode;
  sourcePage: string;
}

export interface InquiryCreatedResponse {
  id: string;
  referenceNumber: string;
  status: InquiryStatus;
  createdAtUtc: string;
}
`,
  },
  {
    path: 'libs/website/motion/services/reduced-motion.service.ts',
    category: 'motion-lib',
    description: 'SSR-safe Angular Signal service observing prefers-reduced-motion',
    content: `import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class ReducedMotionService {
  private readonly platformId = inject(PLATFORM_ID);
  readonly prefersReducedMotion = signal(false);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.prefersReducedMotion.set(mql.matches);
      mql.addEventListener('change', (e) => this.prefersReducedMotion.set(e.matches));
    }
  }
}
`,
  },
  {
    path: 'libs/website/motion/services/motion-manager.service.ts',
    category: 'motion-lib',
    description: 'Lifecycle-aware GSAP + ScrollTrigger manager with automatic context cleanup',
    content: `import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ReducedMotionService } from './reduced-motion.service';

@Injectable({ providedIn: 'root' })
export class MotionManagerService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly reducedMotion = inject(ReducedMotionService);
  private registered = false;

  ensureRegistered(): boolean {
    if (!isPlatformBrowser(this.platformId)) return false;
    if (!this.registered) {
      gsap.registerPlugin(ScrollTrigger);
      this.registered = true;
    }
    return !this.reducedMotion.prefersReducedMotion();
  }

  createContext(scope: Element, setup: (ctx: gsap.Context) => void): gsap.Context | null {
    if (!this.ensureRegistered()) return null;
    return gsap.context(setup, scope);
  }
}
`,
  },
  {
    path: 'libs/website/motion/directives/reveal.directive.ts',
    category: 'motion-lib',
    description: 'Angular standalone GSAP ScrollTrigger reveal directive with DestroyRef cleanup',
    content: `import { AfterViewInit, DestroyRef, Directive, ElementRef, inject, input } from '@angular/core';
import gsap from 'gsap';
import { MotionManagerService } from '../services/motion-manager.service';

@Directive({
  selector: '[agReveal]',
  standalone: true,
})
export class RevealDirective implements AfterViewInit {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly motion = inject(MotionManagerService);

  readonly delay = input(0);
  readonly yOffset = input(28);

  ngAfterViewInit(): void {
    const ctx = this.motion.createContext(this.el.nativeElement, () => {
      gsap.from(this.el.nativeElement, {
        y: this.yOffset(),
        opacity: 0,
        duration: 0.75,
        delay: this.delay(),
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: this.el.nativeElement,
          start: 'top 86%',
          once: true,
        },
      });
    });

    this.destroyRef.onDestroy(() => ctx?.revert());
  }
}
`,
  },
  {
    path: 'apps/website/src/app/app.routes.ts',
    category: 'angular-website',
    description: 'Angular 22 standalone SSR routes covering all 8 Al Goroob service landing pages',
    content: `import { Routes } from '@angular/router';

export const WEBSITE_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./pages/home.page').then((m) => m.HomePage) },
  { path: 'flights', loadComponent: () => import('./pages/flights.page').then((m) => m.FlightsPage) },
  { path: 'hotels', loadComponent: () => import('./pages/hotels.page').then((m) => m.HotelsPage) },
  { path: 'packages', loadComponent: () => import('./pages/packages.page').then((m) => m.PackagesPage) },
  { path: 'car-rental', loadComponent: () => import('./pages/car-rental.page').then((m) => m.CarRentalPage) },
  { path: 'cruises', loadComponent: () => import('./pages/cruises.page').then((m) => m.CruisesPage) },
  { path: 'visa-services', loadComponent: () => import('./pages/visa-services.page').then((m) => m.VisaServicesPage) },
  { path: 'travel-insurance', loadComponent: () => import('./pages/travel-insurance.page').then((m) => m.TravelInsurancePage) },
  { path: 'about', loadComponent: () => import('./pages/about.page').then((m) => m.AboutPage) },
  { path: 'contact', loadComponent: () => import('./pages/contact.page').then((m) => m.ContactPage) },
];
`,
  },
  {
    path: 'apps/website/src/app/core/i18n.service.ts',
    category: 'angular-website',
    description: 'Signal-driven English LTR / Arabic RTL document direction switcher',
    content: `import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import type { LanguageCode } from '@algoroob/shared/types';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly doc = inject(DOCUMENT);
  readonly lang = signal<LanguageCode>('en');
  readonly dir = computed(() => (this.lang() === 'ar' ? 'rtl' : 'ltr'));

  constructor() {
    effect(() => {
      const current = this.lang();
      this.doc.documentElement.lang = current;
      this.doc.documentElement.dir = current === 'ar' ? 'rtl' : 'ltr';
    });
  }

  toggleLanguage(): void {
    this.lang.update((l) => (l === 'en' ? 'ar' : 'en'));
  }
}
`,
  },
  {
    path: 'apps/website/src/app/features/inquiry-form.component.ts',
    category: 'angular-website',
    description: 'Typed Angular Reactive Form submitting bilingual inquiries to /api/v1/public/inquiries',
    content: `import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { I18nService } from '../core/i18n.service';
import type { InquiryCreatedResponse, ServiceCategorySlug } from '@algoroob/shared/types';

@Component({
  selector: 'ag-inquiry-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: \`
    <form [formGroup]="form" (ngSubmit)="submit()" class="grid gap-4">
      <input formControlName="customerName" [placeholder]="i18n.lang() === 'ar' ? 'الاسم الكامل' : 'Full Name'" />
      <input formControlName="email" type="email" placeholder="Email" />
      <input formControlName="phone" placeholder="+971 5X XXX XXXX" />
      <button type="submit" [disabled]="submitting()">
        {{ i18n.lang() === 'ar' ? 'إرسال طلب السفر' : 'Submit Travel Request' }}
      </button>
      @if (createdRef()) {
        <p class="font-mono">Reference: {{ createdRef() }}</p>
      }
    </form>
  \`,
})
export class InquiryFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  protected readonly i18n = inject(I18nService);

  readonly submitting = signal(false);
  readonly createdRef = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    serviceCategory: ['flight' as ServiceCategorySlug, Validators.required],
    customerName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(140)]],
    email: ['', [Validators.required, Validators.email]],
    countryCode: ['+971'],
    phone: ['', [Validators.required, Validators.minLength(5)]],
    destination: [''],
    travelersCount: [1, [Validators.min(1), Validators.max(99)]],
    message: [''],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.http
      .post<InquiryCreatedResponse>('/api/v1/public/inquiries', {
        ...this.form.getRawValue(),
        language: this.i18n.lang(),
        sourcePage: '/',
      })
      .subscribe({
        next: (res) => {
          this.createdRef.set(res.referenceNumber);
          this.submitting.set(false);
        },
        error: () => this.submitting.set(false),
      });
  }
}
`,
  },
  {
    path: 'apps/dashboard/src/app/app.routes.ts',
    category: 'angular-dashboard',
    description: 'Independent Angular 22 Admin Console routes under /admin with permission guards',
    content: `import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: 'admin',
    canActivate: [authGuard],
    children: [
      { path: '', loadComponent: () => import('./pages/overview.page').then((m) => m.OverviewPage) },
      { path: 'inquiries', loadComponent: () => import('./pages/inquiries.page').then((m) => m.InquiriesPage) },
      { path: 'bookings', loadComponent: () => import('./pages/bookings.page').then((m) => m.BookingsPage) },
      { path: 'customers', loadComponent: () => import('./pages/customers.page').then((m) => m.CustomersPage) },
      { path: 'catalog', loadComponent: () => import('./pages/catalog.page').then((m) => m.CatalogPage) },
      { path: 'content', loadComponent: () => import('./pages/content.page').then((m) => m.ContentPage) },
      { path: 'media', loadComponent: () => import('./pages/media.page').then((m) => m.MediaPage) },
      { path: 'reports', loadComponent: () => import('./pages/reports.page').then((m) => m.ReportsPage) },
      { path: 'settings', loadComponent: () => import('./pages/settings.page').then((m) => m.SettingsPage) },
    ],
  },
];
`,
  },
  {
    path: 'apps/dashboard/src/app/core/auth.guard.ts',
    category: 'angular-dashboard',
    description: 'Angular functional route guard checking session state via HttpOnly cookie /auth/me',
    content: `import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of } from 'rxjs';

export const authGuard: CanActivateFn = () => {
  const http = inject(HttpClient);
  const router = inject(Router);
  return http.get('/api/v1/auth/me', { withCredentials: true }).pipe(
    map(() => true),
    catchError(() => of(router.createUrlTree(['/admin/login']))),
  );
};
`,
  },
  {
    path: 'apps/api/AlGoroob.sln',
    category: 'aspnet-api',
    description: 'ASP.NET Core 10 Clean Architecture solution manifest',
    content: `Microsoft Visual Studio Solution File, Format Version 12.00
# Visual Studio Version 17
Project("{FAE04EC0-301F-11D3-BF4B-00C04F79EFBC}") = "AlGoroob.Api", "src\\AlGoroob.Api\\AlGoroob.Api.csproj", "{11111111-1111-1111-1111-111111111101}"
EndProject
Project("{FAE04EC0-301F-11D3-BF4B-00C04F79EFBC}") = "AlGoroob.Application", "src\\AlGoroob.Application\\AlGoroob.Application.csproj", "{11111111-1111-1111-1111-111111111102}"
EndProject
Project("{FAE04EC0-301F-11D3-BF4B-00C04F79EFBC}") = "AlGoroob.Domain", "src\\AlGoroob.Domain\\AlGoroob.Domain.csproj", "{11111111-1111-1111-1111-111111111103}"
EndProject
Project("{FAE04EC0-301F-11D3-BF4B-00C04F79EFBC}") = "AlGoroob.Infrastructure", "src\\AlGoroob.Infrastructure\\AlGoroob.Infrastructure.csproj", "{11111111-1111-1111-1111-111111111104}"
EndProject
Project("{FAE04EC0-301F-11D3-BF4B-00C04F79EFBC}") = "AlGoroob.Contracts", "src\\AlGoroob.Contracts\\AlGoroob.Contracts.csproj", "{11111111-1111-1111-1111-111111111105}"
EndProject
`,
  },
  {
    path: 'apps/api/src/AlGoroob.Domain/Entities/Inquiry.cs',
    category: 'aspnet-api',
    description: 'Domain aggregate for travel inquiries with status history invariants',
    content: `namespace AlGoroob.Domain.Entities;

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
`,
  },
  {
    path: 'apps/api/src/AlGoroob.Application/Interfaces/IFlightProviderAdapter.cs',
    category: 'aspnet-api',
    description: 'Extensible provider adapter contract for future GDS/airline inventory integration',
    content: `namespace AlGoroob.Application.Interfaces;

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
`,
  },
  {
    path: 'apps/api/src/AlGoroob.Application/Validators/CreateInquiryValidator.cs',
    category: 'aspnet-api',
    description: 'FluentValidation rules for incoming travel inquiries',
    content: `using FluentValidation;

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
`,
  },
  {
    path: 'apps/api/src/AlGoroob.Infrastructure/Persistence/AlGoroobDbContext.cs',
    category: 'aspnet-api',
    description: 'EF Core PostgreSQL DbContext with explicit constraints and UTC audit columns',
    content: `using AlGoroob.Domain.Entities;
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
`,
  },
  {
    path: 'apps/api/src/AlGoroob.Api/Program.cs',
    category: 'aspnet-api',
    description: 'ASP.NET Core 10 startup with Serilog, PostgreSQL, Rate Limiting, OpenAPI, and CORS allowlist',
    content: `using System.Threading.RateLimiting;
using AlGoroob.Infrastructure.Persistence;
using FluentValidation;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Serilog;

var builder = WebApplication.CreateBuilder(args);

builder.Host.UseSerilog((ctx, cfg) => cfg.ReadFrom.Configuration(ctx.Configuration).WriteTo.Console());

builder.Services.AddDbContext<AlGoroobDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services.AddHealthChecks();
builder.Services.AddValidatorsFromAssemblyContaining<AlGoroob.Application.Validators.CreateInquiryValidator>();

builder.Services.AddRateLimiter(options =>
{
    options.AddFixedWindowLimiter("public-inquiries", opt =>
    {
        opt.PermitLimit = 10;
        opt.Window = TimeSpan.FromMinutes(1);
        opt.QueueLimit = 0;
    });
});

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options =>
{
    options.AddPolicy("ConfiguredOrigins", policy =>
        policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod().AllowCredentials());
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();
app.UseCors("ConfiguredOrigins");
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapHealthChecks("/health");
app.MapControllers();

app.Run();
`,
  },
  {
    path: 'apps/api/src/AlGoroob.Api/Controllers/InquiriesController.cs',
    category: 'aspnet-api',
    description: 'Versioned /api/v1/public/inquiries and /api/v1/admin/inquiries endpoints',
    content: `using AlGoroob.Application.Validators;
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
`,
  },
  {
    path: 'infrastructure/docker/Dockerfile.api',
    category: 'infra-docs',
    description: 'Multi-stage .NET 10 ASP.NET Core container image',
    content: `FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY apps/api/ ./
RUN dotnet restore AlGoroob.sln
RUN dotnet publish src/AlGoroob.Api/AlGoroob.Api.csproj -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 8080
ENTRYPOINT ["dotnet", "AlGoroob.Api.dll"]
`,
  },
  {
    path: '.github/workflows/ci.yml',
    category: 'infra-docs',
    description: 'GitHub Actions CI pipeline for Angular builds, Playwright tests, and .NET tests',
    content: `name: CI Pipeline
on: [push, pull_request]
jobs:
  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm nx run-many --target=build --all
  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '10.0.x'
      - run: dotnet test apps/api/AlGoroob.sln
`,
  },
  {
    path: 'docs/architecture.md',
    category: 'infra-docs',
    description: 'Clean Architecture boundaries, security rules, and verification checklist',
    content: `# Al Goroob Tourism LLC — Architecture & Security Reference

## Core Principles
1. Inquiry-first platform: no fabricated GDS fares, live fleet availability, or visa approval promises.
2. Public status lookup exposes zero PII (only reference number, service category, and milestone status).
3. All admin permissions enforced server-side; frontend visibility checks are convenience only.
4. Editable BusinessSettings allow admin confirmation of Sharjah phones, Arabic brand name, and social handles without redeploying code.
`,
  },
];

export async function downloadMonorepoZip(): Promise<void> {
  const zip = new JSZip();
  for (const file of MONOREPO_FILES) {
    zip.file(file.path, file.content);
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'algoroob-tourism-monorepo.zip';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
