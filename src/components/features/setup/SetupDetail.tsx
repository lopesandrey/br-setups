"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Download,
  User,
  MapPin,
  Clock,
  Car,
  Flag,
  FileText,
  HardDrive,
  ArrowLeft,
  Pencil,
  Trash2,
  Loader2,
} from "lucide-react";
import type { SetupWithAuthor } from "@/types";
import { getConditionLabel } from "@/constants/simulators.constants";
import { SetupRating } from "./SetupRating";
import { RatingDisplay } from "@/components/features/rating/RatingDisplay";

interface SetupDetailProps {
  setup: SetupWithAuthor;
  isOwner: boolean;
  isDownloading: boolean;
  isDeleting: boolean;
  onDownload: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onBack: () => void;
}

/**
 * Format date to localized string
 */
const formatDate = (date: Date | string): string => {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/**
 * Format file size
 */
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

/**
 * Format number with K/M suffixes
 */
const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
};

/**
 * SetupDetail component
 * Displays full details of a setup
 */
export const SetupDetail = ({
  setup,
  isOwner,
  isDownloading,
  isDeleting,
  onDownload,
  onEdit,
  onDelete,
  onBack,
}: SetupDetailProps) => {
  return (
    <div className="space-y-6">
      {/* Back button */}
      <Button variant="ghost" onClick={onBack} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Voltar para lista
      </Button>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-sm">
              {setup.simulator}
            </Badge>
            <RatingDisplay
              average={setup.ratingAverage}
              count={setup.ratingCount}
              size="md"
            />
          </div>
          <h1 className="text-3xl font-bold">{setup.title}</h1>
          <div className="flex items-center gap-4 text-muted-foreground">
            <div className="flex items-center gap-1">
              <User className="h-4 w-4" />
              <span>{setup.authorName || "Anônimo"}</span>
            </div>
            {setup.authorCountry && (
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                <span>{setup.authorCountry}</span>
              </div>
            )}
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{formatDate(setup.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button onClick={onDownload} disabled={isDownloading} size="lg">
            {isDownloading ? (
              <Loader2 className="h-5 w-5 mr-2 animate-spin" />
            ) : (
              <Download className="h-5 w-5 mr-2" />
            )}
            Download
          </Button>
          {isOwner && (
            <>
              <Button variant="outline" onClick={onEdit}>
                <Pencil className="h-4 w-4 mr-2" />
                Editar
              </Button>
              <Button
                variant="destructive"
                onClick={onDelete}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4 mr-2" />
                )}
                Excluir
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>Descrição</CardTitle>
            </CardHeader>
            <CardContent>
              {setup.description ? (
                <p className="whitespace-pre-wrap">{setup.description}</p>
              ) : (
                <p className="text-muted-foreground italic">
                  Nenhuma descrição fornecida
                </p>
              )}
            </CardContent>
          </Card>

          {/* Conditions */}
          {setup.conditions && setup.conditions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Condições</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {setup.conditions.map((condition) => (
                    <Badge key={condition} variant="outline">
                      {getConditionLabel(condition)}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right column - Info cards */}
        <div className="space-y-6">
          {/* Setup info */}
          <Card>
            <CardHeader>
              <CardTitle>Informações do Setup</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Car className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Carro</p>
                  <p className="font-medium">{setup.car}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Flag className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Pista</p>
                  <p className="font-medium">{setup.track}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* File info */}
          <Card>
            <CardHeader>
              <CardTitle>Arquivo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Nome</p>
                  <p className="font-medium truncate">{setup.fileName}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <HardDrive className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Tamanho</p>
                  <p className="font-medium">
                    {formatFileSize(setup.fileSize)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Download className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Downloads</p>
                  <p className="font-medium">{formatNumber(setup.downloads)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Rating Section */}
          <SetupRating setupId={setup.id} />

          {/* Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Estatísticas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Downloads</span>
                <span className="font-semibold">
                  {formatNumber(setup.downloads)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SetupDetail;
