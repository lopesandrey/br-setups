"use client";

import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useFavoriteIds, useToggleFavorite } from "@/hooks/useUser";
import { useAuth } from "@/hooks/useAuth";

interface FavoriteButtonProps {
  setupId: string;
  variant?: "icon" | "button";
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Favorite button component
 * Allows users to add/remove setups from favorites
 */
export const FavoriteButton = ({
  setupId,
  variant = "icon",
  size = "md",
  className,
}: FavoriteButtonProps) => {
  const { user } = useAuth();
  const { data: favoriteIds = [] } = useFavoriteIds();
  const { toggle, isLoading } = useToggleFavorite();

  // Check if setup is favorited
  const isFavorited = favoriteIds.includes(setupId);

  // Handle click
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      // Could redirect to login or show a modal
      return;
    }

    toggle(setupId, isFavorited);
  };

  // Size classes
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-12 w-12",
  };

  const iconSizes = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-6 w-6",
  };

  // Don't render for non-authenticated users
  if (!user) {
    return null;
  }

  if (variant === "icon") {
    return (
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          sizeClasses[size],
          "rounded-full",
          isFavorited && "text-emerald-500 hover:text-emerald-600",
          className,
        )}
        onClick={handleClick}
        disabled={isLoading}
        title={
          isFavorited ? "Remover dos favoritos" : "Adicionar aos favoritos"
        }
      >
        <Heart className={cn(iconSizes[size], isFavorited && "fill-current")} />
      </Button>
    );
  }

  // Button size mapping
  const buttonSizes = {
    sm: "sm" as const,
    md: "default" as const,
    lg: "lg" as const,
  };

  return (
    <Button
      variant={isFavorited ? "default" : "outline"}
      size={buttonSizes[size]}
      className={cn(
        isFavorited && "bg-emerald-500 hover:bg-emerald-600",
        className,
      )}
      onClick={handleClick}
      disabled={isLoading}
    >
      <Heart
        className={cn(iconSizes[size], "mr-2", isFavorited && "fill-current")}
      />
      {isFavorited ? "Favoritado" : "Favoritar"}
    </Button>
  );
};

export default FavoriteButton;
