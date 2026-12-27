import { describe, expect, it } from 'vitest';
import {
  validateEmail,
  validateIndianMobile,
  validatePincode,
  validateRequired,
} from '../validation';

describe('validation utils', () => {
  it('validates Indian mobile numbers strictly', () => {
    expect(validateIndianMobile('9876543210')).toBe(true);
    expect(validateIndianMobile('6123456789')).toBe(true);
    expect(validateIndianMobile('5876543210')).toBe(false);
    expect(validateIndianMobile('987654321')).toBe(false);
    expect(validateIndianMobile('98765432101')).toBe(false);
  });

  it('validates 6-digit Indian pincodes', () => {
    expect(validatePincode('411057')).toBe(true);
    expect(validatePincode(' 411057 ')).toBe(true);
    expect(validatePincode('41105')).toBe(false);
    expect(validatePincode('41105A')).toBe(false);
  });

  it('validates email and required strings', () => {
    expect(validateEmail('parent@school.edu')).toBe(true);
    expect(validateEmail('not-an-email')).toBe(false);
    expect(validateRequired('hello')).toBe(true);
    expect(validateRequired('   ')).toBe(false);
  });
});
