import { useState } from 'react';
import type { ReactNode } from 'react';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { KeyboardTypeOptions, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '../../components/Shared';
import { AnimatedRecipeLogo } from '../../components/AnimatedRecipeLogo';
import { Page } from '../../components/Page';
import { AuthRequestError, loginWithCredentials, registerDemoAccount } from './authService';
import { saveAccessToken } from './sessionStorage';
import { sessionStarted } from './sessionSlice';
import { RegistrationErrors, RegistrationValues, validateRegistration } from './registrationValidation';
import { useAppDispatch } from '../../store/hooks';
import { type Palette, radii, spacing, type } from '../../theme/tokens';
import { useThemeStyles } from '../../theme/ThemeProvider';

type AuthFieldProps = {
  label: string;
  value: string;
  placeholder: string;
  error?: string;
  onChangeText: (value: string) => void;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  secureTextEntry?: boolean;
  trailing?: ReactNode;
};

function AuthField({ label, value, placeholder, error, onChangeText, keyboardType, autoCapitalize = 'none', secureTextEntry, trailing }: AuthFieldProps) {
  const { colors, styles } = useThemeStyles(createStyles);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputShell, error && styles.inputError]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          secureTextEntry={secureTextEntry}
          style={styles.input}
        />
        {trailing}
      </View>
      {error ? <Text accessibilityRole="alert" style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

export function SignInScreen() {
  const { colors, styles } = useThemeStyles(createStyles);
  const dispatch = useAppDispatch();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});
  const [requestError, setRequestError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    const nextErrors: typeof errors = {};
    if (!username.trim()) nextErrors.username = 'Enter your username.';
    if (!password) nextErrors.password = 'Enter your password.';
    setErrors(nextErrors);
    setRequestError('');
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      const result = await loginWithCredentials(username.trim(), password);
      try {
        await saveAccessToken(result.accessToken);
      } catch {
        setRequestError('Your sign-in worked, but this device could not save the secure session. Please try again.');
        return;
      }
      dispatch(sessionStarted(result.user));
      setPassword('');
      router.replace('/(tabs)/(home)');
    } catch (error) {
      if (error instanceof AuthRequestError && (error.status === 400 || error.status === 401)) {
        setRequestError('That username and password do not match.');
      } else if (error instanceof AuthRequestError && error.status !== null) {
        setRequestError('The sign-in service returned an error. Please try again in a moment.');
      } else {
        setRequestError('We could not reach the sign-in service. Check your connection and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Page>
      <AnimatedRecipeLogo />
      <View style={styles.heading}>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to pick up your cooking trail.</Text>
      </View>
      <AuthField
        label="Username"
        value={username}
        placeholder="Enter your username"
        error={errors.username}
        onChangeText={(value) => { setUsername(value); setErrors((current) => ({ ...current, username: undefined })); }}
      />
      <AuthField
        label="Password"
        value={password}
        placeholder="Enter your password"
        error={errors.password}
        secureTextEntry={!showPassword}
        onChangeText={(value) => { setPassword(value); setErrors((current) => ({ ...current, password: undefined })); }}
        trailing={(
          <Pressable accessibilityRole="button" accessibilityLabel={showPassword ? 'Hide password' : 'Show password'} onPress={() => setShowPassword((value) => !value)} style={styles.visibilityButton}>
            <Feather name={showPassword ? 'eye-off' : 'eye'} size={19} color={colors.muted} />
          </Pressable>
        )}
      />
      {requestError ? <Text accessibilityRole="alert" style={styles.requestError}>{requestError}</Text> : null}
      <Button title={submitting ? 'Signing in…' : 'Sign in'} icon="arrow-right" disabled={submitting} loading={submitting} onPress={() => { void handleSubmit(); }} />
      <View style={styles.accountLink}>
        <Text style={styles.accountText}>New to Recipe Trail?</Text>
        <Pressable accessibilityRole="link" onPress={() => router.push('/(auth)/register')} style={styles.textLinkButton}>
          <Text style={styles.textLink}>Create account</Text>
          <Feather name="arrow-right" size={16} color={colors.primary} />
        </Pressable>
      </View>
    </Page>
  );
}

const blankRegister: RegistrationValues = { fullName: '', username: '', email: '', password: '', confirmPassword: '' };

export function RegisterScreen() {
  const { colors, styles } = useThemeStyles(createStyles);
  const [values, setValues] = useState(blankRegister);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function update(field: keyof RegistrationValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined, ...(field === 'password' ? { confirmPassword: undefined } : {}) }));
    setRequestError('');
  }

  async function handleSubmit() {
    const nextErrors = validateRegistration(values);
    setErrors(nextErrors);
    setRequestError('');
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      await registerDemoAccount(values);
      setValues(blankRegister);
      router.replace('/(auth)');
    } catch {
      setRequestError('We could not reach the registration service. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const passwordToggle = (visible: boolean, toggle: () => void, label: string) => (
    <Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Hide ' + label : 'Show ' + label} onPress={toggle} style={styles.visibilityButton}>
      <Feather name={visible ? 'eye-off' : 'eye'} size={19} color={colors.muted} />
    </Pressable>
  );

  return (
    <Page>
      <AnimatedRecipeLogo />
      <View style={styles.heading}>
        <Text style={styles.title}>Create your account</Text>
        <Text style={styles.subtitle}>Start building a collection of meals you love.</Text>
      </View>
      <AuthField label="Full name" value={values.fullName} placeholder="Adshaya" error={errors.fullName} autoCapitalize="words" onChangeText={(value) => update('fullName', value)} />
      <AuthField label="Username" value={values.username} placeholder="Choose a username" error={errors.username} onChangeText={(value) => update('username', value)} />
      <AuthField label="Email" value={values.email} placeholder="you@example.com" keyboardType="email-address" error={errors.email} onChangeText={(value) => update('email', value)} />
      <AuthField label="Password" value={values.password} placeholder="Create a password" error={errors.password} secureTextEntry={!showPassword} onChangeText={(value) => update('password', value)} trailing={passwordToggle(showPassword, () => setShowPassword((visible) => !visible), 'password')} />
      <AuthField label="Confirm password" value={values.confirmPassword} placeholder="Enter your password again" error={errors.confirmPassword} secureTextEntry={!showConfirmPassword} onChangeText={(value) => update('confirmPassword', value)} trailing={passwordToggle(showConfirmPassword, () => setShowConfirmPassword((visible) => !visible), 'password')} />
      {requestError ? <Text accessibilityRole="alert" style={styles.requestError}>{requestError}</Text> : null}
      <Button title={submitting ? 'Creating account…' : 'Create account'} icon="arrow-right" disabled={submitting} loading={submitting} onPress={() => { void handleSubmit(); }} />
      <View style={styles.accountLink}>
        <Text style={styles.accountText}>Already have an account?</Text>
        <Pressable accessibilityRole="link" onPress={() => router.replace('/(auth)')} style={styles.textLinkButton}>
          <Text style={styles.textLink}>Sign in</Text>
        </Pressable>
      </View>
    </Page>
  );
}

const createStyles = (colors: Palette) => StyleSheet.create({
  heading: { gap: spacing.xs, marginTop: spacing.xs, marginBottom: spacing.xs },
  title: { color: colors.text, fontFamily: 'serif', fontSize: type.display, fontWeight: '700', lineHeight: 42 },
  subtitle: { color: colors.muted, fontSize: type.body, lineHeight: 23 },
  field: { gap: spacing.xs },
  label: { color: colors.text, fontSize: type.small, fontWeight: '700' },
  inputShell: { minHeight: 54, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, paddingLeft: spacing.md },
  inputError: { borderColor: colors.primary },
  input: { flex: 1, minHeight: 52, paddingVertical: spacing.sm, paddingRight: spacing.sm, color: colors.text, fontSize: type.body },
  visibilityButton: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  fieldError: { color: colors.primary, fontSize: type.caption, lineHeight: 18 },
  requestError: { color: colors.primary, backgroundColor: colors.warning, borderRadius: radii.sm, padding: spacing.md, lineHeight: 21, fontSize: type.small },
  accountLink: { minHeight: 52, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: spacing.xs, flexWrap: 'wrap' },
  accountText: { color: colors.muted, fontSize: type.small },
  textLinkButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: spacing.xs },
  textLink: { color: colors.primary, fontWeight: '800', fontSize: type.small },
});
