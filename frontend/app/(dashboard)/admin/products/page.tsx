import { ProductsManagement } from "@/components/dashboard/products-management";

export default function AdminProductsPage() {
  return (
    <section className="container py-10">
      <h1 className="text-3xl font-black">Product Management</h1>
      <p className="mt-2 text-sm text-muted-foreground">Create, search, update stock, and delete products in real time.</p>
      <div className="mt-6">
        <ProductsManagement />
      </div>
    </section>
  );
}
