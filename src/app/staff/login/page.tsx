import { AuthLayout } from '@/components/AuthLayout';
import { LoginForm } from '@/components/LoginForm';

export default function StaffLoginPage() {
  return <AuthLayout panelTitle="Good work needs good systems." panelText="The Safe Nest operations workspace keeps referrals, homes, support, and safeguarding connected." quote="A safe place to land. The support to move on." title="Sign in" intro="Use your organisation account to continue.">
    <LoginForm />
  </AuthLayout>;
}
