interface SetupDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function SetupDetailPage({
  params,
}: SetupDetailPageProps) {
  const { id } = await params;

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold">Setup: {id}</h1>
      <p className="text-muted-foreground">Em desenvolvimento</p>
    </div>
  );
}
