import { RegisterForm } from "@/components/features/auth/RegisterForm";

export const metadata = {
  title: "Cadastro - Racing Setups",
  description: "Crie sua conta para compartilhar seus setups",
};

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-gradient-to-b from-background to-muted">
      <RegisterForm />
    </div>
  );
}
