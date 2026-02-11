"use client";

import Link from "next/link";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Download, User, MapPin, Clock, Car, Flag } from "lucide-react";
import type { SetupWithAuthor } from "@/types";
import { RatingDisplay } from "@/components/features/rating/RatingDisplay";

interface SetupCardProps {
  setup: SetupWithAuthor;
  onDownload?: (id: string) => void;
}

/**
 * Format date to localized string
 */
const formatDate = (date: Date | string): string => {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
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
 * SetupCard component
 * Displays a setup in a card format for the list view
 */
export const SetupCard = ({ setup, onDownload }: SetupCardProps) => {
  const handleDownloadClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onDownload?.(setup.id);
  };

  return (
    <Link href={`/setups/${setup.id}`} className="group">
      <Card className="h-full transition-all hover:shadow-lg hover:border-primary/50 cursor-pointer relative">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-lg line-clamp-2 flex-1">
              {setup.title}
            </h3>
            <div className="shrink-0">
              <RatingDisplay
                average={setup.ratingAverage}
                count={setup.ratingCount}
                size="sm"
                compact
              />
            </div>
          </div>
          <Badge variant="secondary" className="w-fit">
            {setup.simulator}
          </Badge>
        </CardHeader>

        <CardContent className="pb-2 space-y-3">
          {/* Car and Track */}
          <div className="space-y-1.5 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Car className="h-4 w-4 shrink-0" />
              <span className="line-clamp-1">{setup.car}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Flag className="h-4 w-4 shrink-0" />
              <span className="line-clamp-1">{setup.track}</span>
            </div>
          </div>

          {/* Conditions */}
          {setup.conditions && setup.conditions.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {setup.conditions.slice(0, 3).map((condition) => (
                <Badge key={condition} variant="outline" className="text-xs">
                  {condition}
                </Badge>
              ))}
              {setup.conditions.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{setup.conditions.length - 3}
                </Badge>
              )}
            </div>
          )}

          {/* Description */}
          {setup.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {setup.description}
            </p>
          )}
        </CardContent>

        <CardFooter className="pt-2 flex items-center justify-between text-xs text-muted-foreground border-t">
          <div className="flex items-center gap-3">
            {/* Author */}
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              <span>{setup.authorName || "Anônimo"}</span>
            </div>

            {/* Country */}
            {setup.authorCountry && (
              <div className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                <span>{setup.authorCountry}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Downloads */}
            <div className="flex items-center gap-1">
              <Download className="h-3 w-3" />
              <span>{formatNumber(setup.downloads)}</span>
            </div>

            {/* Date */}
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>{formatDate(setup.createdAt)}</span>
            </div>
          </div>
        </CardFooter>

        {/* Download button overlay */}
        {onDownload && (
          <button
            onClick={handleDownloadClick}
            className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity bg-secondary text-secondary-foreground px-3 py-1.5 rounded-md text-sm flex items-center gap-1 hover:bg-secondary/80"
          >
            <Download className="h-4 w-4" />
            Download
          </button>
        )}
      </Card>
    </Link>
  );
};

export default SetupCard;
