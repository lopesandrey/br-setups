"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useSetupDetailViewModel } from "@/viewmodels/setup/useSetupDetailViewModel";
import { SetupDetail } from "@/components/features/setup/SetupDetail";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

/**
 * Setup detail page
 */
export default function SetupDetailPage() {
  const params = useParams();
  const setupId = params.id as string;
  const { user } = useAuth();
  const viewModel = useSetupDetailViewModel(setupId);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Check if current user is the owner
  const isOwner = user?.id === viewModel.setup?.userId;

  // Handle delete confirmation
  const handleDeleteConfirm = async () => {
    await viewModel.deleteSetup();
    setShowDeleteDialog(false);
  };

  // Loading state
  if (viewModel.isLoading && !viewModel.setup) {
    return (
      <div className="container mx-auto py-8 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Error state
  if (viewModel.error) {
    return (
      <div className="container mx-auto py-8 flex flex-col items-center justify-center min-h-[400px] text-center">
        <p className="text-destructive text-lg font-medium">
          Erro ao carregar setup
        </p>
        <p className="text-muted-foreground mt-1">{viewModel.error}</p>
        <Button variant="outline" onClick={viewModel.goBack} className="mt-4">
          Voltar para lista
        </Button>
      </div>
    );
  }

  // Not found state
  if (!viewModel.isLoading && !viewModel.setup) {
    return (
      <div className="container mx-auto py-8 flex flex-col items-center justify-center min-h-[400px] text-center">
        <p className="text-lg font-medium">Setup não encontrado</p>
        <p className="text-muted-foreground mt-1">
          O setup que você está procurando não existe ou foi removido.
        </p>
        <Button variant="outline" onClick={viewModel.goBack} className="mt-4">
          Voltar para lista
        </Button>
      </div>
    );
  }

  if (!viewModel.setup) {
    return null;
  }

  return (
    <div className="container mx-auto py-8">
      <SetupDetail
        setup={viewModel.setup}
        isOwner={isOwner}
        isDownloading={viewModel.isDownloading}
        isDeleting={viewModel.isDeleting}
        onDownload={viewModel.downloadSetup}
        onEdit={viewModel.goToEdit}
        onDelete={() => setShowDeleteDialog(true)}
        onBack={viewModel.goBack}
      />

      {/* Delete confirmation dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir setup</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este setup? Esta ação não pode ser
              desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
