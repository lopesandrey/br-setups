"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import {
  useSetupUploadViewModel,
  type SetupFormData,
} from "@/viewmodels/setup/useSetupUploadViewModel";
import { setupUploadSchema } from "@/lib/validators/file.validator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { FileUpload } from "@/components/shared/FileUpload";
import { SIMULATORS } from "@/constants/app.constants";

/**
 * Common conditions for setups
 */
const CONDITIONS = [
  { value: "dry", label: "Pista Seca" },
  { value: "wet", label: "Pista Molhada" },
  { value: "qualifying", label: "Qualifying" },
  { value: "race", label: "Corrida" },
  { value: "practice", label: "Treino" },
  { value: "hot_track", label: "Pista Quente" },
  { value: "cold_track", label: "Pista Fria" },
] as const;

/**
 * Setup upload form component
 * Uses MVVM pattern - View only, logic in ViewModel
 */
export const SetupUploadForm = () => {
  const {
    file,
    status,
    progress,
    error,
    setup,
    isLoading,
    isSuccess,
    handleFileSelect,
    handleSubmit: submitSetup,
    resetForm,
    goToSetup,
    goToSetups,
  } = useSetupUploadViewModel();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SetupFormData>({
    resolver: zodResolver(setupUploadSchema),
    defaultValues: {
      title: "",
      description: "",
      simulator: "",
      car: "",
      track: "",
      conditions: [],
    },
  });

  const selectedSimulator = watch("simulator");
  const selectedConditions = watch("conditions");

  const onSubmit = (data: SetupFormData) => {
    submitSetup(data);
  };

  /**
   * Toggle condition selection
   */
  const toggleCondition = (conditionValue: string) => {
    const current = selectedConditions || [];
    const updated = current.includes(conditionValue)
      ? current.filter((c: string) => c !== conditionValue)
      : [...current, conditionValue];
    setValue("conditions", updated);
  };

  // Success state
  if (isSuccess && setup) {
    return (
      <Card className="w-full max-w-2xl">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center text-green-600">
            Setup enviado com sucesso!
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded-md text-center">
            Seu setup &quot;{setup.title}&quot; foi publicado.
          </div>
        </CardContent>
        <CardFooter className="flex gap-4">
          <Button onClick={goToSetup} className="flex-1">
            Ver Setup
          </Button>
          <Button variant="outline" onClick={goToSetups} className="flex-1">
            Ver Todos Setups
          </Button>
          <Button variant="ghost" onClick={resetForm}>
            Enviar Outro
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold text-center">
          Enviar Setup
        </CardTitle>
        <CardDescription className="text-center">
          Compartilhe seu setup com a comunidade
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-6">
          {/* Global Error */}
          {error && (
            <div className="p-3 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md">
              {error}
            </div>
          )}

          {/* File Upload */}
          <div className="space-y-2">
            <Label>Arquivo do Setup *</Label>
            <FileUpload
              file={file}
              onFileSelect={handleFileSelect}
              disabled={isLoading}
            />
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Título *</Label>
            <Input
              id="title"
              type="text"
              placeholder="Ex: Setup competitivo para Spa"
              disabled={isLoading}
              {...register("title")}
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              placeholder="Descreva seu setup, condições ideais de uso, etc."
              disabled={isLoading}
              rows={3}
              {...register("description")}
            />
            {errors.description && (
              <p className="text-sm text-destructive">
                {errors.description.message}
              </p>
            )}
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
              <p className="text-sm text-destructive">{errors.simulator.message}</p>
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
              <p className="text-sm text-destructive">{errors.car.message}</p>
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
              <p className="text-sm text-destructive">{errors.track.message}</p>
            )}
          </div>

          {/* Conditions */}
          <div className="space-y-2">
            <Label>Condições</Label>
            <div className="flex flex-wrap gap-2">
              {CONDITIONS.map((condition) => (
                <Button
                  key={condition.value}
                  type="button"
                  variant={
                    selectedConditions?.includes(condition.value)
                      ? "default"
                      : "outline"
                  }
                  size="sm"
                  onClick={() => toggleCondition(condition.value)}
                  disabled={isLoading}
                >
                  {condition.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Upload Progress */}
          {isLoading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>
                  {status === "validating"
                    ? "Validando..."
                    : status === "uploading"
                      ? "Enviando arquivo..."
                      : "Processando..."}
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

        <CardFooter className="flex flex-col space-y-4">
          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || !file}
          >
            {isLoading ? "Enviando..." : "Enviar Setup"}
          </Button>

          <p className="text-sm text-center text-muted-foreground">
            <Link href="/setups" className="text-primary hover:underline">
              Voltar para lista de setups
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
};

export default SetupUploadForm;
