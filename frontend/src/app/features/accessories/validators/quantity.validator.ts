import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function availableLteTotalValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const total = group.get('totalQuantity')?.value ?? 0;
    const available = group.get('availableQuantity')?.value ?? 0;
    return available <= total ? null : { availableExceedsTotal: true };
  };
}
