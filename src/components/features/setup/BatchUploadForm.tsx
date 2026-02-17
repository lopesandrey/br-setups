"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import {
  useBatchUploadViewModel,
  type BatchFormData,
} from "@/viewmodels/setup/useBatchUploadViewModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Archive, FileText, CheckCircle2 } from "lucide-react";
import { SIMULATORS } from "@/constants/app.constants";
import { formatFileSize } from "@/lib/validators/file.validator";

/**
 * Validation schema for batch upload
 */
const batchUploadSchema = z.object({
  simulator: z.string().min(1, "Selecione o simulador"),
  car: z.string().min(1, "Informe o carro"),
  track: z.string().min(1, "Informe a pista"),
  description: z.string().max(2000, "Descrição muito longa").optional(),
});

/**
 * Batch upload form component
 * Allows uploading ZIP files and creating multiple setups
 */
export const BatchUploadForm = () => {
  const {
    zipFile,
    extractedFiles,
    progress,
    currentFileIndex,
    totalFiles,
    error,
    completedSetups,
    selectedCount,
    isLoading,
    isSuccess,
    isValidating,
    hasExtractedFiles,
    handleZipSelect,
    toggleFileSelection,
    selectAllFiles,
    deselectAllFiles,
    handleSubmit: submitBatch,
    resetForm,
    goToSetups,
  } = useBatchUploadViewModel();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BatchFormData>({
    resolver: zodResolver(batchUploadSchema),
    defaultValues: {
      simulator: "",
      car: "",
      track: "",
      description: "",
    },
  });

  const selectedSimulator = watch("simulator");

  const onSubmit = (data: BatchFormData) => {
    submitBatch(data);
  };

  /**
   * Handle file input change
   */
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    await handleZipSelect(file);
  };

  // Success state
  if (isSuccess && completedSetups.length > 0) {
    return (
      <Card className="w-full max-w-2xl">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center text-green-600">
            <CheckCircle2 className="h-12 w-12 mx-auto mb-2" />
            {completedSetups.length} setup
            {completedSetups.length > 1 ? "s" : ""} enviado
            {completedSetups.length > 1 ? "s" : ""} com sucesso!
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded-md">
            <p className="font-medium mb-2">Setups criados:</p>
            <ul className="list-disc list-inside space-y-1">
              {completedSetups.map((setup) => (
                <li key={setup.id}>
                  <Link
                    href={`/setups/${setup.id}`}
                    className="text-primary hover:underline"
                  >
                    {setup.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {error && (
            <div className="p-3 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-md">
              {error}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex gap-4">
          <Button onClick={goToSetups} className="flex-1">
            Ver Setups
          </Button>
          <Button variant="outline" onClick={resetForm} className="flex-1">
            Enviar Mais
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold text-center flex items-center justify-center gap-2">
          <Archive className="h-6 w-6" />
          Upload em Lote
        </CardTitle>
        <CardDescription className="text-center">
          Envie um arquivo ZIP com múltiplos setups de uma vez
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-6">
          {/* Global Error */}
          {error && !isSuccess && (
            <div className="p-3 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md">
              {error}
            </div>
          )}

          {/* ZIP File Upload */}
          <div className="space-y-2">
            <Label>Arquivo ZIP *</Label>
            <div className="border-2 border-dashed rounded-lg p-6 text-center transition-colors hover:border-primary/50">
              <input
                type="file"
                accept=".zip,application/zip,application/x-zip-compressed"
                onChange={handleFileChange}
                disabled={isLoading}
                className="hidden"
                id="zip-upload"
              />
              <label
                htmlFor="zip-upload"
                className="cursor-pointer flex flex-col items-center"
              >
                <Archive className="h-12 w-12 text-muted-foreground mb-2" />
                {zipFile ? (
                  <div>
                    <p className="font-medium">{zipFile.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatFileSize(zipFile.size)}
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="font-medium">
                      Clique para selecionar um arquivo ZIP
                    </p>
                    <p className="text-sm text-muted-foreground">
                      ou arraste e solte aqui
                    </p>
                  </div>
                )}
              </label>
            </div>
          </div>

          {/* Extracted Files List */}
          {hasExtractedFiles && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>
                  Arquivos encontrados ({selectedCount}/{extractedFiles.length}{" "}
                  selecionados)
                </Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={selectAllFiles}
                    disabled={isLoading}
                  >
                    Selecionar todos
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={deselectAllFiles}
                    disabled={isLoading}
                  >
                    Desmarcar todos
                  </Button>
                </div>
              </div>
              <div className="max-h-48 overflow-y-auto border rounded-lg divide-y">
                {extractedFiles.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 hover:bg-muted/50"
                  >
                    <Checkbox
                      checked={file.selected}
                      onCheckedChange={() => toggleFileSelection(index)}
                      disabled={isLoading}
                    />
                    <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Metadata Fields (shared for all files) */}
          {hasExtractedFiles && (
            <>
              <div className="border-t pt-4">
                <p className="text-sm font-medium text-muted-foreground mb-4">
                  Informações compartilhadas (aplicadas a todos os setups):
                </p>
              </div>

              {/* Simulator */}
              <div className="space-y-2">
                <Label htmlFor="simulator">Simulador *</Label>
                <Select
                  value={selectedSimulator}
                  onValueChange={(value) => setValue("simulator", value)}
                  disabled={isLoading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o simulador" />
                  </SelectTrigger>
                  <SelectContent>
                    {SIMULATORS.map((sim) => (
                      <SelectItem key={sim} value={sim}>
                        {sim}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.simulator && (
                  <p className="text-sm text-destructive">
                    {errors.simulator.message}
                  </p>
                )}
              </div>

              {/* Car */}
              <div className="space-y-2">
                <Label htmlFor="car">Carro *</Label>
                <Input
                  id="car"
                  type="text"
                  placeholder="Ex: Porsche 911 GT3 R"
                  disabled={isLoading}
                  {...register("car")}
                />
                {errors.car && (
                  <p className="text-sm text-destructive">
                    {errors.car.message}
                  </p>
                )}
              </div>

              {/* Track */}
              <div className="space-y-2">
                <Label htmlFor="track">Pista *</Label>
                <Input
                  id="track"
                  type="text"
                  placeholder="Ex: Spa-Francorchamps"
                  disabled={isLoading}
                  {...register("track")}
                />
                {errors.track && (
                  <p className="text-sm text-destructive">
                    {errors.track.message}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Descrição (opcional)</Label>
                <Textarea
                  id="description"
                  placeholder="Descrição opcional aplicada a todos os setups"
                  disabled={isLoading}
                  rows={2}
                  {...register("description")}
                />
              </div>
            </>
          )}

          {/* Upload Progress */}
          {isLoading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>
                  {isValidating
                    ? "Extraindo arquivos..."
                    : `Enviando ${currentFileIndex}/${totalFiles}...`}
                </span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex flex-col space-y-4 pt-6">
          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || selectedCount === 0}
          >
            {isLoading
              ? `Enviando ${currentFileIndex}/${totalFiles}...`
              : `Enviar ${selectedCount} Setup${selectedCount !== 1 ? "s" : ""}`}
          </Button>

          <p className="text-sm text-center text-muted-foreground">
            <Link href="/upload" className="text-primary hover:underline">
              Enviar arquivo único
            </Link>
            {" • "}
            <Link href="/setups" className="text-primary hover:underline">
              Ver setups
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
};

export default BatchUploadForm;
