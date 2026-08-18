import PartDetail from "@/components/part/PartDetail";
import { getPart } from "@/lib/data/parts";

export async function generateMetadata({ params }) {
  const { partno } = await params;
  const part = getPart(decodeURIComponent(partno));
  return {
    title: `${part.partNumber} by ${part.manufacturer}`,
    description: `Request a quote for ${part.partNumber} (${part.manufacturer}). ${part.description}. In stock, quoted within 15 minutes.`,
  };
}

export default async function Page({ params }) {
  const { partno } = await params;
  const part = getPart(decodeURIComponent(partno));
  return <PartDetail part={part} />;
}
