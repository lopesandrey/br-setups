"use client";

import { Loader2, AlertCircle, Upload, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { UserProfileCard } from "@/components/features/user/UserProfileCard";
import { useUserProfileViewModel } from "@/viewmodels/user/useUserProfileViewModel";

/**
 * User Profile Page
 * Shows user info and quick actions
 */
export default function ProfilePage() {
  const viewModel = useUserProfileViewModel();

  // Loading state
  if (viewModel.isLoading) {
    return (
      <div className="container max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  // Error state
  if (viewModel.hasError) {
    return (
      <div className="container max-w-4xl mx-auto px-4 py-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Erro</AlertTitle>
          <AlertDescription>
            {viewModel.errorMessage || "Erro ao carregar perfil"}
          </AlertDescription>
        </Alert>
        <Button onClick={viewModel.handleRetry} className="mt-4">
          Tentar novamente
        </Button>
      </div>
    );
  }

  // No profile state
  if (!viewModel.profile) {
    return (
      <div className="container max-w-4xl mx-auto px-4 py-8">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Perfil não encontrado</AlertTitle>
          <AlertDescription>
            Não foi possível carregar seu perfil.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto px-4 py-8 space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-bold">Meu Perfil</h1>
        <p className="text-muted-foreground">Gerencie suas informações</p>
      </div>

      {/* Profile card */}
      <UserProfileCard
        profile={viewModel.profile}
        isEditing={viewModel.isEditing}
        isUpdating={viewModel.isUpdating}
        onStartEditing={viewModel.handleStartEditing}
        onCancelEditing={viewModel.handleCancelEditing}
        onUpdateProfile={viewModel.handleUpdateProfile}
        updateError={viewModel.updateError}
      />

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Ações Rápidas</CardTitle>
          <CardDescription>
            Compartilhe seus setups com a comunidade ou encontre novas
            configurações
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button onClick={viewModel.goToUpload} className="flex-1">
              <Upload className="h-4 w-4 mr-2" />
              Enviar Setup
            </Button>
            <Button
              variant="outline"
              onClick={viewModel.goToSetups}
              className="flex-1"
            >
              Buscar Setups
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats Summary */}
      {viewModel.stats && (
        <Card>
          <CardHeader>
            <CardTitle>Estatísticas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-muted rounded-lg">
                <p className="text-3xl font-bold">
                  {viewModel.stats.setupCount}
                </p>
                <p className="text-sm text-muted-foreground">Setups Enviados</p>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <p className="text-3xl font-bold">
                  {viewModel.stats.favoriteCount}
                </p>
                <p className="text-sm text-muted-foreground">Favoritos</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
