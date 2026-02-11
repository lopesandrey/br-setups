"use client";

import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { SIMULATORS, SETUP_CONDITIONS } from "@/constants/simulators.constants";
import type { SetupFilters, SetupCondition } from "@/types";

// Validation schema
const searchSchema = z.object({
  simulator: z.string().min(1, "Selecione um simulador"),
  car: z.string().min(1, "Informe o carro"),
  track: z.string().min(1, "Informe a pista"),
  search: z.string().optional(),
  minRating: z.number().min(0).max(5).optional(),
  conditions: z.array(z.string()).optional(),
});

type SearchFormData = z.infer<typeof searchSchema>;

interface SetupSearchFormProps {
  onSearch: (filters: SetupFilters) => void;
  isSearching?: boolean;
  initialFilters?: Partial<SetupFilters>;
}

/**
 * Setup search form component
 * Requires simulator selection before searching
 */
export const SetupSearchForm = ({
  onSearch,
  isSearching = false,
  initialFilters,
}: SetupSearchFormProps) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [selectedConditions, setSelectedConditions] = useState<string[]>(
    initialFilters?.conditions || [],
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<SearchFormData>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      simulator: initialFilters?.simulator || "",
      search: initialFilters?.search || "",
      car: initialFilters?.car || "",
      track: initialFilters?.track || "",
      minRating: initialFilters?.minRating || undefined,
      conditions: initialFilters?.conditions || [],
    },
  });

  const selectedSimulator = watch("simulator");

  const handleConditionToggle = useCallback(
    (condition: string, checked: boolean) => {
      const newConditions = checked
        ? [...selectedConditions, condition]
        : selectedConditions.filter((c) => c !== condition);
      setSelectedConditions(newConditions);
      setValue("conditions", newConditions);
    },
    [selectedConditions, setValue],
  );

  const onSubmit = (data: SearchFormData) => {
    const filters: SetupFilters = {
      simulator: data.simulator,
      search: data.search || undefined,
      car: data.car || undefined,
      track: data.track || undefined,
      minRating: data.minRating || undefined,
      conditions:
        selectedConditions.length > 0
          ? (selectedConditions as SetupCondition[])
          : undefined,
    };
    onSearch(filters);
  };

  const handleClear = () => {
    reset({
      simulator: "",
      search: "",
      car: "",
      track: "",
      minRating: undefined,
      conditions: [],
    });
    setSelectedConditions([]);
  };

  // Count only advanced filters (not required ones)
  const activeFilterCount = [
    watch("search"),
    watch("minRating"),
    selectedConditions.length > 0,
  ].filter(Boolean).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Buscar Setups
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Required: Simulator */}
          <div className="space-y-2">
            <Label htmlFor="simulator" className="flex items-center gap-1">
              Simulador
              <span className="text-emerald-500">*</span>
            </Label>
            <Select
              value={selectedSimulator}
              onValueChange={(value) => {
                setValue("simulator", value);
                // Clear car/track when simulator changes
                setValue("car", "");
                setValue("track", "");
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um simulador" />
              </SelectTrigger>
              <SelectContent>
                {SIMULATORS.map((sim) => (
                  <SelectItem key={sim.id} value={sim.name}>
                    {sim.name}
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

          {/* Required: Car */}
          <div className="space-y-2">
            <Label htmlFor="car" className="flex items-center gap-1">
              Carro
              <span className="text-emerald-500">*</span>
            </Label>
            <Input
              id="car"
              placeholder="Ex: Porsche 911, BMW M4..."
              {...register("car")}
            />
            {errors.car && (
              <p className="text-sm text-destructive">{errors.car.message}</p>
            )}
          </div>

          {/* Required: Track */}
          <div className="space-y-2">
            <Label htmlFor="track" className="flex items-center gap-1">
              Pista
              <span className="text-emerald-500">*</span>
            </Label>
            <Input
              id="track"
              placeholder="Ex: Monza, Spa, Interlagos..."
              {...register("track")}
            />
            {errors.track && (
              <p className="text-sm text-destructive">{errors.track.message}</p>
            )}
          </div>

          {/* Advanced filters */}
          <Collapsible open={showAdvanced} onOpenChange={setShowAdvanced}>
            <CollapsibleTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                className="w-full justify-between"
              >
                <span className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  Filtros avançados
                  {activeFilterCount > 0 && (
                    <Badge variant="secondary">{activeFilterCount}</Badge>
                  )}
                </span>
                <span className="text-muted-foreground">
                  {showAdvanced ? "Ocultar" : "Mostrar"}
                </span>
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-4 pt-4">
              {/* Optional: Search text */}
              <div className="space-y-2">
                <Label htmlFor="search">Buscar por título ou descrição</Label>
                <Input
                  id="search"
                  placeholder="Ex: setup de corrida, quali..."
                  {...register("search")}
                />
              </div>

              {/* Min rating filter */}
              <div className="space-y-2">
                <Label>Avaliação mínima</Label>
                <Select
                  value={watch("minRating")?.toString() || "_any"}
                  onValueChange={(value) =>
                    setValue(
                      "minRating",
                      value === "_any" ? undefined : parseFloat(value),
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Qualquer avaliação" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_any">Qualquer avaliação</SelectItem>
                    <SelectItem value="4">4+ estrelas</SelectItem>
                    <SelectItem value="3">3+ estrelas</SelectItem>
                    <SelectItem value="2">2+ estrelas</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Conditions filter */}
              <div className="space-y-2">
                <Label>Condições</Label>
                <div className="grid grid-cols-2 gap-2">
                  {SETUP_CONDITIONS.map((condition) => (
                    <div key={condition.id} className="flex items-center gap-2">
                      <Checkbox
                        id={`condition-${condition.id}`}
                        checked={selectedConditions.includes(condition.id)}
                        onCheckedChange={(checked: boolean) =>
                          handleConditionToggle(condition.id, checked)
                        }
                      />
                      <label
                        htmlFor={`condition-${condition.id}`}
                        className="text-sm cursor-pointer"
                      >
                        {condition.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Action buttons */}
          <div className="flex gap-2 pt-2">
            <Button type="submit" className="flex-1" disabled={isSearching}>
              {isSearching ? "Buscando..." : "Buscar"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleClear}
              disabled={isSearching}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default SetupSearchForm;
