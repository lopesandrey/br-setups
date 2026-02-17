import { RegisterForm } from "@/components/features/auth/RegisterForm";

export const metadata = {
  title: "Cadastro - BR Setups",
  description: "Crie sua conta para compartilhar seus setups",
};

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 pt-8 bg-gradient-to-b from-background to-muted">
      <RegisterForm />
    </div>
  );
}
