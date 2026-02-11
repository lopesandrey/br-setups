/**
 * User Profile ViewModel
 * Handles profile page logic and state
 */

import { useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useUserProfile, useUpdateProfile } from "@/hooks/useUser";
import type { ProfileUpdate } from "@/types";

type ProfileTab = "overview" | "setups" | "favorites" | "ratings";

/**
 * ViewModel for user profile page
 */
export const useUserProfileViewModel = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ProfileTab>("overview");
  const [isEditing, setIsEditing] = useState(false);

  // Queries
  const { data: profile, isLoading, error, refetch } = useUserProfile();

  // Mutations
  const updateProfileMutation = useUpdateProfile();

  // Computed values
  const hasError = error !== null;
  const errorMessage = error instanceof Error ? error.message : null;

  // Profile stats
  const stats = useMemo(() => {
    if (!profile) return null;
    return {
      setupCount: profile.setupCount,
      downloadCount: profile.downloadCount,
      favoriteCount: profile.favoriteCount,
      averageRating: profile.averageRating,
    };
  }, [profile]);

  // Handlers
  const handleUpdateProfile = useCallback(
    async (data: ProfileUpdate) => {
      try {
        await updateProfileMutation.mutateAsync(data);
        setIsEditing(false);
      } catch {
        // Error is handled by the mutation
      }
    },
    [updateProfileMutation],
  );

  const handleTabChange = useCallback((tab: ProfileTab) => {
    setActiveTab(tab);
  }, []);

  const handleStartEditing = useCallback(() => {
    setIsEditing(true);
  }, []);

  const handleCancelEditing = useCallback(() => {
    setIsEditing(false);
  }, []);

  const handleRetry = useCallback(() => {
    refetch();
  }, [refetch]);

  const goToSetups = useCallback(() => {
    router.push("/setups");
  }, [router]);

  const goToUpload = useCallback(() => {
    router.push("/upload");
  }, [router]);

  return {
    // State
    profile,
    stats,
    activeTab,
    isEditing,
    isLoading,
    isUpdating: updateProfileMutation.isPending,
    hasError,
    errorMessage,
    updateError:
      updateProfileMutation.error instanceof Error
        ? updateProfileMutation.error.message
        : null,

    // Handlers
    handleUpdateProfile,
    handleTabChange,
    handleStartEditing,
    handleCancelEditing,
    handleRetry,
    goToSetups,
    goToUpload,
  };
};

export type UserProfileViewModelReturn = ReturnType<
  typeof useUserProfileViewModel
>;
