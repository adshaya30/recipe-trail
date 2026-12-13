import { useState } from 'react';
import type { ReactNode } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { KeyboardTypeOptions, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Brand, Button, Notice } from '../../components/Shared';
import { Page } from '../../components/Page';
import { AuthRequestError, loginWithCredentials, registerDemoAccount } from './authService';
import { saveAccessToken } from './sessionStorage';
import { sessionStarted } from './sessionSlice';
import { useAppDispatch } from '../../store/hooks';
import { colors, radii, spacing, type } from '../../theme/tokens';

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
  const dispatch = useAppDispatch();
  const { registered } = useLocalSearchParams<{ registered?: string }>();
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
        setRequestError('That username and password do not match. Try an existing DummyJSON demo account.');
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
      <View style={styles.brand}><Brand /></View>
      <View style={styles.hero}>
        <View style={styles.heroArt}>
          <View style={styles.heroSun} />
          <View style={styles.heroDish}><Feather name="coffee" size={38} color={colors.primary} /></View>
          <View style={styles.heroLeaf}><Feather name="feather" size={22} color={colors.selectedText} /></View>
        </View>
        <Text style={styles.heroCaption}>A LITTLE INSPIRATION FOR EVERYDAY COOKING</Text>
      </View>
      <View style={styles.heading}>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to pick up your cooking trail.</Text>
      </View>
      {registered === '1' ? (
        <View style={styles.registrationNotice}>
          <Feather name="check-circle" size={19} color={colors.selectedText} />
          <Text style={styles.registrationText}>Demo registration complete. To sign in, use an existing DummyJSON demo account; the new details do not create working sign-in credentials.</Text>
        </View>
      ) : null}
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
      <Notice>Use an existing DummyJSON demo account. Registration is a simulation.</Notice>
    </Page>
  );
}

type RegisterValues = { fullName: string; username: string; email: string; password: string; confirmPassword: string };
type RegisterErrors = Partial<Record<keyof RegisterValues, string>>;
const blankRegister: RegisterValues = { fullName: '', username: '', email: '', password: '', confirmPassword: '' };

export function RegisterScreen() {
  const [values, setValues] = useState(blankRegister);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function update(field: keyof RegisterValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined, ...(field === 'password' ? { confirmPassword: undefined } : {}) }));
    setRequestError('');
  }

  async function handleSubmit() {
    const nextErrors: RegisterErrors = {};
    if (!values.fullName.trim()) nextErrors.fullName = 'Enter your full name.';
    if (!values.username.trim()) nextErrors.username = 'Choose a username.';
    if (!values.email.trim()) nextErrors.email = 'Enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (!values.password) nextErrors.password = 'Create a password.';
    if (!values.confirmPassword) nextErrors.confirmPassword = 'Confirm your password.';
    else if (values.password !== values.confirmPassword) nextErrors.confirmPassword = 'The passwords do not match.';
    setErrors(nextErrors);
    setRequestError('');
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      await registerDemoAccount(values);
      setValues(blankRegister);
      router.replace({ pathname: '/(auth)', params: { registered: '1' } });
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
      <View style={styles.registerTop}>
        <Brand />
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.backLink}>
          <Feather name="arrow-left" size={18} color={colors.primary} /><Text style={styles.textLink}>Sign in</Text>
        </Pressable>
      </View>
      <View style={styles.heading}>
        <Text style={styles.title}>Create your account</Text>
        <Text style={styles.subtitle}>Start building a collection of meals you love.</Text>
      </View>
      <AuthField label="Full name" value={values.fullName} placeholder="Enter your full name" error={errors.fullName} autoCapitalize="words" onChangeText={(value) => update('fullName', value)} />
      <AuthField label="Username" value={values.username} placeholder="Choose a username" error={errors.username} onChangeText={(value) => update('username', value)} />
      <AuthField label="Email" value={values.email} placeholder="you@example.com" keyboardType="email-address" error={errors.email} onChangeText={(value) => update('email', value)} />
      <AuthField label="Password" value={values.password} placeholder="Create a password" error={errors.password} secureTextEntry={!showPassword} onChangeText={(value) => update('password', value)} trailing={passwordToggle(showPassword, () => setShowPassword((visible) => !visible), 'password')} />
      <AuthField label="Confirm password" value={values.confirmPassword} placeholder="Enter your password again" error={errors.confirmPassword} secureTextEntry={!showConfirmPassword} onChangeText={(value) => update('confirmPassword', value)} trailing={passwordToggle(showConfirmPassword, () => setShowConfirmPassword((visible) => !visible), 'password')} />
      {requestError ? <Text accessibilityRole="alert" style={styles.requestError}>{requestError}</Text> : null}
      <Button title={submitting ? 'Creating account…' : 'Create account'} icon="arrow-right" disabled={submitting} loading={submitting} onPress={() => { void handleSubmit(); }} />
      <Text style={styles.disclaimer}>This demo submits a simulated registration. Sign in with an existing DummyJSON demo account afterward.</Text>
    </Page>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'flex-start', marginBottom: spacing.xs },
  hero: { minHeight: 178, borderRadius: radii.lg, backgroundColor: colors.selected, padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.md, overflow: 'hidden' },
  heroArt: { width: 118, height: 132, alignItems: 'center', justifyContent: 'center' },
  heroSun: { position: 'absolute', top: 8, right: 5, width: 94, height: 94, borderRadius: radii.pill, backgroundColor: colors.accent },
  heroDish: { width: 72, height: 72, borderRadius: radii.pill, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  heroLeaf: { position: 'absolute', bottom: 10, left: 8, width: 40, height: 40, borderRadius: radii.pill, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  heroCaption: { flex: 1, color: colors.selectedText, fontSize: type.small, lineHeight: 20, letterSpacing: 1.1, fontWeight: '800' },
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
  requestError: { color: colors.primary, backgroundColor: '#F7E8E1', borderRadius: radii.sm, padding: spacing.md, lineHeight: 21, fontSize: type.small },
  registrationNotice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, backgroundColor: colors.selected, borderRadius: radii.md, padding: spacing.md },
  registrationText: { flex: 1, color: colors.selectedText, fontSize: type.small, lineHeight: 20 },
  accountLink: { minHeight: 52, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: spacing.xs, flexWrap: 'wrap' },
  accountText: { color: colors.muted, fontSize: type.small },
  textLinkButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: spacing.xs },
  textLink: { color: colors.primary, fontWeight: '800', fontSize: type.small },
  registerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backLink: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: spacing.xs },
  disclaimer: { color: colors.muted, textAlign: 'center', fontSize: type.caption, lineHeight: 18, paddingHorizontal: spacing.sm },
});
