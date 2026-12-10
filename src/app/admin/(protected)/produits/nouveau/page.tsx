import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/ProductForm";
import { getCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nouveau produit",
};

export default async function NewProductPage() {
  const categories = await getCategories();
  return <ProductForm categories={categories} />;
}
