# Al Goroob Tourism LLC — Digital Travel Platform Monorepo

Production architecture combining:
- `apps/website`: Angular 22 SSR Bilingual Public Travel Website (EN LTR / AR RTL) + GSAP Motion
- `apps/dashboard`: Angular 22 Admin & CRM Operations Console (/admin)
- `apps/api`: ASP.NET Core 10 Clean Architecture Modular Monolith + PostgreSQL (EF Core)
- `libs/website/motion`: Reusable GSAP + ScrollTrigger lifecycle-safe directives & services
- `libs/shared`: Shared TypeScript contracts, enums, and design tokens

## Quick Start (Docker Compose)
```bash
cp .env.example .env
docker compose up -d postgres redis
dotnet ef database update --project apps/api/src/AlGoroob.Infrastructure --startup-project apps/api/src/AlGoroob.Api
pnpm install
pnpm nx serve website
pnpm nx serve dashboard
```
