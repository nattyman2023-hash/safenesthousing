import { AuthLayout } from '@/components/AuthLayout';
import { ForgotPasswordForm } from '@/components/ForgotPasswordForm';

export default function ForgotPasswordPage() {
  return <AuthLayout panelTitle="We can help you get back in." panelText="Enter your work email and, if it is recognised, we will send a short-lived reset link." title="Reset your password" intro="The reset email never includes sensitive case information.">
    <ForgotPasswordForm />
  </AuthLayout>;
}
