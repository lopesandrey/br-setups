"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingDisplayProps {
  /** Average rating value (0-5) */
  average: number;
  /** Total number of ratings */
  count: number;
  /** Size of the display */
  size?: "sm" | "md" | "lg";
  /** Show count alongside stars */
  showCount?: boolean;
  /** Compact mode (stars + number only) */
  compact?: boolean;
  /** Additional class names */
  className?: string;
}

const sizeClasses = {
  sm: { star: "w-3.5 h-3.5", text: "text-xs" },
  md: { star: "w-4 h-4", text: "text-sm" },
  lg: { star: "w-5 h-5", text: "text-base" },
};

/**
 * Read-only rating display component
 * Shows average rating with stars and count
 */
export const RatingDisplay = ({
  average,
  count,
  size = "md",
  showCount = true,
  compact = false,
  className,
}: RatingDisplayProps) => {
  // Round to 1 decimal place for display
  const displayAverage = Math.round(average * 10) / 10;

  // Calculate filled stars (supports partial fills via percentage)
  const fullStars = Math.floor(average);
  const partialFill = (average - fullStars) * 100;

  if (compact) {
    return (
      <div className={cn("flex items-center gap-1", className)}>
        <Star
          className={cn(
            sizeClasses[size].star,
            "fill-yellow-400 text-yellow-400",
          )}
        />
        <span className={cn(sizeClasses[size].text, "font-medium")}>
          {displayAverage > 0 ? displayAverage.toFixed(1) : "-"}
        </span>
        {showCount && (
          <span className={cn(sizeClasses[size].text, "text-muted-foreground")}>
            ({count})
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <div className="flex gap-0.5">
        {Array.from({ length: 5 }, (_, index) => {
          const starIndex = index + 1;
          const isFull = starIndex <= fullStars;
          const isPartial = starIndex === fullStars + 1 && partialFill > 0;

          return (
            <div key={starIndex} className="relative">
              {/* Background star (empty) */}
              <Star
                className={cn(
                  sizeClasses[size].star,
                  "fill-transparent text-gray-300",
                )}
              />

              {/* Filled star (full or partial) */}
              {(isFull || isPartial) && (
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: isFull ? "100%" : `${partialFill}%` }}
                >
                  <Star
                    className={cn(
                      sizeClasses[size].star,
                      "fill-yellow-400 text-yellow-400",
                    )}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <span className={cn(sizeClasses[size].text, "font-medium")}>
        {displayAverage > 0 ? displayAverage.toFixed(1) : "-"}
      </span>

      {showCount && (
        <span className={cn(sizeClasses[size].text, "text-muted-foreground")}>
          ({count} {count === 1 ? "avaliação" : "avaliações"})
        </span>
      )}
    </div>
  );
};

export default RatingDisplay;
