import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

/**
 * Skeleton loading placeholder for user profile card
 */
export function ProfileCardSkeleton() {
  return (
    <Card className="animate-pulse">
      <CardHeader>
        <div className="flex items-center gap-4">
          {/* Avatar skeleton */}
          <Skeleton className="h-16 w-16 rounded-full" />
          <div className="space-y-2">
            {/* Name skeleton */}
            <Skeleton className="h-6 w-32" />
            {/* Email skeleton */}
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {/* Stats skeleton */}
          <div className="space-y-1">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-8 w-12" />
          </div>
          <div className="space-y-1">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-8 w-12" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Full profile page skeleton including tabs
 */
export function ProfilePageSkeleton() {
  return (
    <div
      className="container max-w-4xl mx-auto px-4 py-8 space-y-6"
      role="status"
      aria-label="Carregando perfil..."
    >
      {/* Header skeleton */}
      <div className="space-y-2">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-5 w-64" />
      </div>

      {/* Profile card skeleton */}
      <ProfileCardSkeleton />

      {/* Tabs skeleton */}
      <div className="space-y-4">
        <div className="flex gap-2 border-b pb-2">
          <Skeleton className="h-9 w-24 rounded-md" />
          <Skeleton className="h-9 w-28 rounded-md" />
          <Skeleton className="h-9 w-24 rounded-md" />
          <Skeleton className="h-9 w-24 rounded-md" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-72" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-20 w-full" />
          </CardContent>
        </Card>
      </div>
      <span className="sr-only">Carregando...</span>
    </div>
  );
}

export default ProfileCardSkeleton;
