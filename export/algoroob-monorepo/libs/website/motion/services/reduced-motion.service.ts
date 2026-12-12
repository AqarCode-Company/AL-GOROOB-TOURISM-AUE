import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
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
