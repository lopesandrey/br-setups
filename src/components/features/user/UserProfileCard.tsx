"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  MapPin,
  Calendar,
  Upload,
  Download,
  Star,
  Heart,
  Pencil,
  X,
  Check,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { UserProfileWithStats, ProfileUpdate } from "@/types";

// Validation schema
const profileUpdateSchema = z.object({
  name: z
    .string()
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(100, "Nome muito longo"),
  country: z
    .string()
    .length(2, "Código de país deve ter 2 letras")
    .regex(/^[A-Z]{2}$/, "Use código ISO de 2 letras maiúsculas"),
});

type ProfileUpdateForm = z.infer<typeof profileUpdateSchema>;

interface UserProfileCardProps {
  profile: UserProfileWithStats;
  isEditing: boolean;
  isUpdating: boolean;
  onStartEditing: () => void;
  onCancelEditing: () => void;
  onUpdateProfile: (data: ProfileUpdate) => void;
  updateError?: string | null;
}

/**
 * User profile card component
 * Displays user info and stats with edit functionality
 */
export const UserProfileCard = ({
  profile,
  isEditing,
  isUpdating,
  onStartEditing,
  onCancelEditing,
  onUpdateProfile,
  updateError,
}: UserProfileCardProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileUpdateForm>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      name: profile.name,
      country: profile.country,
    },
  });

  const handleCancel = () => {
    reset({
      name: profile.name,
      country: profile.country,
    });
    onCancelEditing();
  };

  const onSubmit = (data: ProfileUpdateForm) => {
    onUpdateProfile(data);
  };

  // Get initials for avatar
  const initials = profile.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  // Format date
  const memberSince = new Date(profile.createdAt).toLocaleDateString("pt-BR", {
    year: "numeric",
    month: "long",
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-lg bg-primary text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-2xl">{profile.name}</CardTitle>
              <CardDescription className="flex items-center gap-2 mt-1">
                <MapPin className="h-4 w-4" />
                {profile.country}
                <span className="mx-2">•</span>
                <Calendar className="h-4 w-4" />
                Membro desde {memberSince}
              </CardDescription>
            </div>
          </div>
          {!isEditing && (
            <Button variant="outline" size="sm" onClick={onStartEditing}>
              <Pencil className="h-4 w-4 mr-2" />
              Editar
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome</Label>
              <Input id="name" {...register("name")} disabled={isUpdating} />
              {errors.name && (
                <p className="text-sm text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="country">País (código ISO)</Label>
              <Input
                id="country"
                {...register("country")}
                disabled={isUpdating}
                placeholder="BR"
                maxLength={2}
                className="uppercase w-20"
              />
              {errors.country && (
                <p className="text-sm text-destructive">
                  {errors.country.message}
                </p>
              )}
            </div>
            {updateError && (
              <p className="text-sm text-destructive">{updateError}</p>
            )}
            <div className="flex gap-2">
              <Button type="submit" disabled={isUpdating}>
                {isUpdating ? (
                  "Salvando..."
                ) : (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Salvar
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isUpdating}
              >
                <X className="h-4 w-4 mr-2" />
                Cancelar
              </Button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              icon={Upload}
              label="Setups Enviados"
              value={profile.setupCount}
            />
            <StatCard
              icon={Download}
              label="Downloads Totais"
              value={profile.downloadCount}
            />
            <StatCard
              icon={Heart}
              label="Favoritos"
              value={profile.favoriteCount}
            />
            <StatCard
              icon={Star}
              label="Avaliação Média"
              value={profile.averageRating.toFixed(1)}
              suffix="★"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Stat card sub-component
interface StatCardProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  suffix?: string;
}

const StatCard = ({ icon: Icon, label, value, suffix }: StatCardProps) => (
  <div className="flex flex-col items-center p-4 rounded-lg bg-muted/50">
    <Icon className="h-6 w-6 text-muted-foreground mb-2" />
    <span className="text-2xl font-bold">
      {value}
      {suffix}
    </span>
    <span className="text-sm text-muted-foreground text-center">{label}</span>
  </div>
);

export default UserProfileCard;
