export type RegistrationValues = {
  fullName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type RegistrationErrors = Partial<Record<keyof RegistrationValues, string>>;

export function validateRegistration(values: RegistrationValues): RegistrationErrors {
  const errors: RegistrationErrors = {};
  if (!values.fullName.trim()) errors.fullName = 'Enter your full name.';
  if (!values.username.trim()) errors.username = 'Choose a username.';
  if (!values.email.trim()) errors.email = 'Enter your email address.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Enter a valid email address.';
  if (!values.password) errors.password = 'Create a password.';
  if (!values.confirmPassword) errors.confirmPassword = 'Confirm your password.';
  else if (values.password !== values.confirmPassword) errors.confirmPassword = 'The passwords do not match.';
  return errors;
}
