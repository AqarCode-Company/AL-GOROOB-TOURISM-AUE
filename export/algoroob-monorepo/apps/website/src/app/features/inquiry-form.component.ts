import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { I18nService } from '../core/i18n.service';
import type { InquiryCreatedResponse, ServiceCategorySlug } from '@algoroob/shared/types';

@Component({
  selector: 'ag-inquiry-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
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
  `,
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
