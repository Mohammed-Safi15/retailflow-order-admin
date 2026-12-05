import { FormGroup } from '@angular/forms';

const MESSAGES: Record<string, string> = {
  required: 'This field is required.',
  email: 'Enter a valid email address.',
  pattern: 'Wrong format.',
  minlength: 'Too short.',
  maxlength: 'Too long.',
  min: 'Value is too small.',
  max: 'Value is too large.',
};

export function showFieldError(form: FormGroup, name: string, submitAttempted: boolean): boolean {
  const control = form.get(name);
  return !!control && control.invalid && (control.touched || submitAttempted);
}

export function fieldErrorText(form: FormGroup, name: string): string {
  const errors = form.get(name)?.errors;
  if (!errors) return '';
  return MESSAGES[Object.keys(errors)[0]] ?? 'Invalid value.';
}
