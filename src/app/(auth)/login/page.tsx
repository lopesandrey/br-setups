import { LoginForm } from "@/components/features/auth/LoginForm";

export const metadata = {
  title: "Login - BR Setups",
  description: "Entre na sua conta para acessar seus setups",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 pt-8 bg-gradient-to-b from-background to-muted">
      <LoginForm />
    </div>
  );
}
