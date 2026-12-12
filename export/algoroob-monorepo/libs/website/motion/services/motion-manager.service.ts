import { Injectable, PLATFORM_ID, inject } from '@angular/core';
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
