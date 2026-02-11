"use client";

import { useState, useCallback } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { RATING, RATING_LABELS } from "@/constants/rating.constants";

interface StarRatingProps {
  /** Current rating value */
  value: number | null;
  /** Callback when rating changes */
  onChange?: (value: number) => void;
  /** Size of stars */
  size?: "sm" | "md" | "lg";
  /** Whether the component is read-only */
  readonly?: boolean;
  /** Whether the component is disabled */
  disabled?: boolean;
  /** Show rating label on hover */
  showLabel?: boolean;
  /** Additional class names */
  className?: string;
}

const sizeClasses = {
  sm: "w-4 h-4",
  md: "w-5 h-5",
  lg: "w-6 h-6",
};

/**
 * Interactive star rating component
 * Displays 1-5 stars that can be clicked/hovered
 */
export const StarRating = ({
  value,
  onChange,
  size = "md",
  readonly = false,
  disabled = false,
  showLabel = false,
  className,
}: StarRatingProps) => {
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const handleMouseEnter = useCallback(
    (starValue: number) => {
      if (readonly || disabled) return;
      setHoverValue(starValue);
    },
    [readonly, disabled],
  );

  const handleMouseLeave = useCallback(() => {
    setHoverValue(null);
  }, []);

  const handleClick = useCallback(
    (starValue: number) => {
      if (readonly || disabled || !onChange) return;
      onChange(starValue);
    },
    [readonly, disabled, onChange],
  );

  const displayValue = hoverValue ?? value ?? 0;
  const label = displayValue > 0 ? RATING_LABELS[displayValue] : null;

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <div
        className={cn(
          "flex gap-0.5",
          !readonly && !disabled && "cursor-pointer",
        )}
        onMouseLeave={handleMouseLeave}
      >
        {Array.from({ length: RATING.MAX_STARS }, (_, index) => {
          const starValue = index + 1;
          const isFilled = starValue <= displayValue;

          return (
            <button
              key={starValue}
              type="button"
              className={cn(
                "transition-colors duration-150 focus:outline-none",
                !readonly &&
                  !disabled &&
                  "hover:scale-110 transition-transform",
                disabled && "opacity-50 cursor-not-allowed",
              )}
              onMouseEnter={() => handleMouseEnter(starValue)}
              onClick={() => handleClick(starValue)}
              disabled={disabled || readonly}
              aria-label={`${starValue} ${starValue === 1 ? "estrela" : "estrelas"}`}
            >
              <Star
                className={cn(
                  sizeClasses[size],
                  isFilled
                    ? "fill-yellow-400 text-yellow-400"
                    : "fill-transparent text-gray-300",
                )}
              />
            </button>
          );
        })}
      </div>

      {showLabel && label && (
        <span className="text-xs text-muted-foreground">{label}</span>
      )}
    </div>
  );
};

export default StarRating;
