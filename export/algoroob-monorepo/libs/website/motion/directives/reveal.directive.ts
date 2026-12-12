import { AfterViewInit, DestroyRef, Directive, ElementRef, inject, input } from '@angular/core';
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
