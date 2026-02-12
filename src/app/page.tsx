"use client";

import Link from "next/link";
import Image from "next/image";
import { Download, Upload, Star, Users, Zap, Flag, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import logoImg from "@/assets/logo.png";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";

/**
 * Landing Page
 * Main entry point for the BR Setups platform
 */
export default function LandingPage() {
  const { user, isLoading } = useAuth();
  const isLoggedIn = !isLoading && !!user;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <header className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-background" />

        {/* Navigation */}
        <nav className="relative z-10 container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoImg.src}
                alt="BR Setups"
                className="h-14 w-auto object-contain"
              />
            </div>
            <div className="flex items-center gap-4">
              {isLoggedIn ? (
                <>
                  <Link href="/setups">
                    <Button variant="ghost">Buscar Setups</Button>
                  </Link>
                  <Link href="/upload">
                    <Button>Enviar Setup</Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/login">
                    <Button variant="ghost">Entrar</Button>
                  </Link>
                  <Link href="/register">
                    <Button>Cadastrar</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </nav>

        {/* Hero content */}
        <div className="relative z-10 container mx-auto px-4 py-20 md:py-32">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
              Compartilhe seus{" "}
              <span className="text-primary">setups de corrida</span> com a
              comunidade
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              A plataforma onde pilotos de simuladores de corrida compartilham e
              descobrem as melhores configurações de carros para cada pista e
              condição.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              {isLoggedIn ? (
                <>
                  <Link href="/upload">
                    <Button size="lg" className="w-full sm:w-auto">
                      <Upload className="h-5 w-5 mr-2" />
                      Enviar Setup
                    </Button>
                  </Link>
                  <Link href="/setups">
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full sm:w-auto"
                    >
                      <Search className="h-5 w-5 mr-2" />
                      Buscar Setups
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/register">
                    <Button size="lg" className="w-full sm:w-auto">
                      <Upload className="h-5 w-5 mr-2" />
                      Comece a compartilhar
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full sm:w-auto"
                    >
                      <Download className="h-5 w-5 mr-2" />
                      Baixar setups
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Tudo que você precisa para evoluir
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Encontre setups validados pela comunidade para os principais
              simuladores de corrida
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={Download}
              title="Download Rápido"
              description="Baixe setups prontos para usar no seu simulador favorito em segundos."
            />
            <FeatureCard
              icon={Upload}
              title="Compartilhe Conhecimento"
              description="Publique seus setups e ajude outros pilotos a melhorarem seus tempos."
            />
            <FeatureCard
              icon={Star}
              title="Avaliações da Comunidade"
              description="Confie nos setups mais bem avaliados pela comunidade de pilotos."
            />
            <FeatureCard
              icon={Users}
              title="Comunidade Ativa"
              description="Conecte-se com pilotos do mundo todo e troque experiências."
            />
            <FeatureCard
              icon={Zap}
              title="Filtros Inteligentes"
              description="Encontre exatamente o setup que você precisa por simulador, carro e pista."
            />
            <FeatureCard
              icon={Flag}
              title="Multi-Simulador"
              description="Suporte para ACC, iRacing, rFactor 2, Gran Turismo e muito mais."
            />
          </div>
        </div>
      </section>

      {/* Simulators Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Simuladores Suportados
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Encontre setups para os simuladores mais populares do mercado
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            {[
              "Assetto Corsa Competizione",
              "Assetto Corsa",
              "iRacing",
              "rFactor 2",
              "Automobilista 2",
              "Le Mans Ultimate",
              "F1 Series (EA Sports)",
              "Gran Turismo 7",
            ].map((sim) => (
              <div
                key={sim}
                className="px-6 py-3 rounded-full bg-muted/50 border border-border text-sm font-medium"
              >
                {sim}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary/10">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            {isLoggedIn ? "Explore a comunidade!" : "Pronto para começar?"}
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            {isLoggedIn
              ? "Busque setups da comunidade ou compartilhe seus próprios setups com outros pilotos."
              : "Cadastre-se gratuitamente e tenha acesso a milhares de setups compartilhados pela comunidade de pilotos de simuladores."}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            {isLoggedIn ? (
              <>
                <Link href="/setups">
                  <Button size="lg">Buscar Setups</Button>
                </Link>
                <Link href="/upload">
                  <Button size="lg" variant="outline">
                    Enviar Setup
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/register">
                  <Button size="lg">Criar conta grátis</Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline">
                    Já tenho conta
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoImg.src}
                alt="BR Setups"
                className="h-10 w-auto object-contain"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} BR Setups. Feito para a comunidade de
              sim racing.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Feature card component
interface FeatureCardProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}

const FeatureCard = ({ icon: Icon, title, description }: FeatureCardProps) => (
  <Card className="bg-card/50 border-border/50 hover:border-primary/50 transition-colors">
    <CardHeader>
      <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <CardTitle className="text-xl">{title}</CardTitle>
    </CardHeader>
    <CardContent>
      <CardDescription className="text-base">{description}</CardDescription>
    </CardContent>
  </Card>
);
