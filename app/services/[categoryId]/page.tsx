import { notFound } from "next/navigation";
import { ServiceSelectionPage } from "@/components/ServiceSelectionPage";
import { site } from "@/content/site";

export function generateStaticParams() {
  return site.categories.map(category => ({ categoryId: category.id }));
}

export default async function ServiceRoute({ params }: {
  params: Promise<{ categoryId: string }>;
}) {
  const { categoryId } = await params;
  const categoryIndex = site.categories.findIndex(item => item.id === categoryId);
  if (categoryIndex < 0) notFound();

  return <ServiceSelectionPage category={site.categories[categoryIndex]} categoryIndex={categoryIndex} />;
}
