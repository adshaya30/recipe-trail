import { describe, expect, it } from '@jest/globals';
import { validateRegistration } from './registrationValidation';

const validValues = {
  fullName: 'Recipe Tester',
  username: 'recipe_tester',
  email: 'tester@example.com',
  password: 'trail-pass',
  confirmPassword: 'trail-pass',
};

describe('validateRegistration', () => {
  it('requires every field', () => {
    expect(validateRegistration({ fullName: ' ', username: '', email: '', password: '', confirmPassword: '' })).toEqual({
      fullName: 'Enter your full name.',
      username: 'Choose a username.',
      email: 'Enter your email address.',
      password: 'Create a password.',
      confirmPassword: 'Confirm your password.',
    });
  });

  it('rejects malformed email and mismatched passwords', () => {
    expect(validateRegistration({ ...validValues, email: 'not-an-email', confirmPassword: 'different' })).toEqual({
      email: 'Enter a valid email address.',
      confirmPassword: 'The passwords do not match.',
    });
  });

  it('accepts complete valid values, trimming email whitespace', () => {
    expect(validateRegistration({ ...validValues, email: ' tester@example.com ' })).toEqual({});
  });
});
