import { AuthLayout } from '@/components/AuthLayout';
import { ResetPasswordForm } from '@/components/ResetPasswordForm';

export default async function ResetPasswordPage(props: { searchParams: Promise<{ token?: string }> }) {
  const searchParams = await props.searchParams;
  return <AuthLayout panelTitle="A fresh start, securely." panelText="Reset links are short-lived and can only be used once." title="Choose a new password" intro="Open this page from your secure reset email.">
    {searchParams.token ? <ResetPasswordForm token={searchParams.token} /> : <div className="form-error" role="alert">This reset link is missing its token.</div>}
  </AuthLayout>;
}
