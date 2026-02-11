"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { SIMULATORS, SETUP_CONDITIONS } from "@/constants/simulators.constants";
import type {
  SetupListFilters,
  SortBy,
} from "@/viewmodels/setup/useSetupListViewModel";

interface SetupFiltersProps {
  filters: SetupListFilters;
  sortBy: SortBy;
  onFilterChange: <K extends keyof SetupListFilters>(
    key: K,
    value: SetupListFilters[K],
  ) => void;
  onSortChange: (sortBy: SortBy) => void;
  onReset: () => void;
  hasFilters: boolean;
}

const SORT_OPTIONS: { value: SortBy; label: string }[] = [
  { value: "created_at", label: "Mais recentes" },
  { value: "downloads", label: "Mais baixados" },
  { value: "rating_average", label: "Melhor avaliados" },
];

/**
 * SetupFilters component
 * Filter controls for the setup list
 */
export const SetupFilters = ({
  filters,
  sortBy,
  onFilterChange,
  onSortChange,
  onReset,
  hasFilters,
}: SetupFiltersProps) => {
  return (
    <div className="space-y-4 p-4 bg-card rounded-lg border">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-muted-foreground" />
          <h3 className="font-medium">Filtros</h3>
        </div>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            <X className="h-4 w-4 mr-1" />
            Limpar
          </Button>
        )}
      </div>

      {/* Search */}
      <div className="space-y-2">
        <Label htmlFor="search">Buscar</Label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="search"
            placeholder="Buscar setups..."
            value={filters.search}
            onChange={(e) => onFilterChange("search", e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Simulator */}
      <div className="space-y-2">
        <Label>Simulador</Label>
        <Select
          value={filters.simulator || "all"}
          onValueChange={(value) =>
            onFilterChange("simulator", value === "all" ? "" : value)
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Todos os simuladores" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os simuladores</SelectItem>
            {SIMULATORS.map((sim) => (
              <SelectItem key={sim.id} value={sim.name}>
                {sim.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Car */}
      <div className="space-y-2">
        <Label htmlFor="car">Carro</Label>
        <Input
          id="car"
          placeholder="Ex: Ferrari 296 GT3"
          value={filters.car}
          onChange={(e) => onFilterChange("car", e.target.value)}
        />
      </div>

      {/* Track */}
      <div className="space-y-2">
        <Label htmlFor="track">Pista</Label>
        <Input
          id="track"
          placeholder="Ex: Spa-Francorchamps"
          value={filters.track}
          onChange={(e) => onFilterChange("track", e.target.value)}
        />
      </div>

      {/* Conditions */}
      <div className="space-y-2">
        <Label>Condições</Label>
        <div className="flex flex-wrap gap-2">
          {SETUP_CONDITIONS.map((condition) => {
            const isSelected = filters.conditions.includes(condition.id);
            return (
              <Button
                key={condition.id}
                variant={isSelected ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  const newConditions = isSelected
                    ? filters.conditions.filter((c) => c !== condition.id)
                    : [...filters.conditions, condition.id];
                  onFilterChange("conditions", newConditions);
                }}
              >
                {condition.label}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Sort */}
      <div className="space-y-2 pt-2 border-t">
        <Label>Ordenar por</Label>
        <Select
          value={sortBy}
          onValueChange={(value) => onSortChange(value as SortBy)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default SetupFilters;
