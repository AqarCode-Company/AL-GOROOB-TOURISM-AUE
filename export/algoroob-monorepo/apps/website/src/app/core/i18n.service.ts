import { DOCUMENT } from '@angular/common';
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
