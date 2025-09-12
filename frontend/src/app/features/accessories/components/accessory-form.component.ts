import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Accessory } from '../models/accessory.interface';

/** Form-level validator: availableQuantity ≤ totalQuantity */
function availableLteTotal(group: AbstractControl): ValidationErrors | null {
  const total = Number(group.get('totalQuantity')?.value ?? 0);
  const available = Number(group.get('availableQuantity')?.value ?? 0);
  return available <= total ? null : { lteTotal: true };
}

@Component({
  selector: 'app-accessory-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSlideToggleModule,
    MatButtonModule,
    MatDialogModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ form.value.id ? 'Edit Accessory' : 'New Accessory' }}</h2>

    <form class="grid" [formGroup]="form" (ngSubmit)="onSubmit()" mat-dialog-content>
      <!-- Name -->
      <mat-form-field class="col-12" appearance="outline">
        <mat-label>Name</mat-label>
        <input matInput formControlName="name" maxlength="100" placeholder="e.g. Mouse" />
        <mat-error *ngIf="hasError('name','required')">Name is required</mat-error>
      </mat-form-field>

      <!-- Description -->
      <mat-form-field class="col-12" appearance="outline">
        <mat-label>Description</mat-label>
        <textarea matInput rows="3" formControlName="description" maxlength="500" placeholder="Short details"></textarea>
      </mat-form-field>

      <!-- Total Quantity -->
      <mat-form-field class="col-6" appearance="outline">
        <mat-label>Total Quantity</mat-label>
        <input
          matInput
          type="number"
          inputmode="numeric"
          min="0"
          formControlName="totalQuantity"
          placeholder="0"
        />
        <mat-error *ngIf="hasError('totalQuantity','required') || hasError('totalQuantity','min')">
          Enter a number ≥ 0
        </mat-error>
      </mat-form-field>

      <!-- Available Quantity -->
      <mat-form-field class="col-6" appearance="outline">
        <mat-label>Available Quantity</mat-label>
        <input
          matInput
          type="number"
          inputmode="numeric"
          min="0"
          formControlName="availableQuantity"
          placeholder="0"
        />
        <mat-error *ngIf="form.errors?.lteTotal">Available must be ≤ Total</mat-error>
        <mat-error *ngIf="hasError('availableQuantity','required') || hasError('availableQuantity','min')">
          Enter a number ≥ 0
        </mat-error>
      </mat-form-field>

      <!-- Cost -->
      <mat-form-field class="col-6" appearance="outline">
        <mat-label>Cost</mat-label>
        <input
          matInput
          type="number"
          inputmode="decimal"
          min="0"
          step="0.01"
          formControlName="cost"
          placeholder="0.00"
        />
        <mat-error *ngIf="hasError('cost','required') || hasError('cost','min')">
          Enter an amount ≥ 0
        </mat-error>
      </mat-form-field>

      <!-- Active -->
      <div class="col-6 toggle">
        <mat-slide-toggle formControlName="isActive">Active</mat-slide-toggle>
      </div>
    </form>

    <div mat-dialog-actions align="end">
      <button mat-button (click)="close()">Cancel</button>
      <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid" (click)="onSubmit()">
        Save
      </button>
    </div>
  `,
  styles: [`
    .grid {
      display: grid;
      grid-template-columns: repeat(12, 1fr);
      gap: 12px;
      margin-top: 8px;
      min-width: 280px;
      max-width: 720px;
    }
    .col-12 { grid-column: span 12; }
    .col-6  { grid-column: span 6; }
    .toggle  { display: flex; align-items: center; padding-left: 6px; }
    @media (max-width: 768px) { .col-6 { grid-column: span 12; } }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccessoryFormComponent {
  private ref = inject(MatDialogRef<AccessoryFormComponent, Accessory | null>);
  private data = inject<Accessory | null>(MAT_DIALOG_DATA, { optional: true }) ?? null;
  private fb = inject(FormBuilder);

  // Simpler defaults for beginners
  form = this.fb.group(
    {
      id: [this.data?.id ?? ''],
      name: [this.data?.name ?? '', Validators.required],
      description: [this.data?.description ?? ''],
      totalQuantity: [this.data?.totalQuantity ?? 0, [Validators.required, Validators.min(0)]],
      availableQuantity: [this.data?.availableQuantity ?? 0, [Validators.required, Validators.min(0)]],
      cost: [this.data?.cost ?? 0, [Validators.required, Validators.min(0)]],
      isActive: [this.data?.isActive ?? true],
    },
    { validators: availableLteTotal }
  );

  /** Small helper to keep template clean */
  hasError(ctrl: keyof typeof this.form.controls, error: string): boolean {
    const c = this.form.controls[ctrl];
    return !!(c.touched && c.hasError(error));
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.ref.close(this.form.value as Accessory);
  }

  close(): void {
    this.ref.close(null);
  }
}
