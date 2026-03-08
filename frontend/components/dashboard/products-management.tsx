"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { productService } from "@/services/products";
import { categoryService } from "@/services/categories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Category, Product } from "@/types";
import { formatCurrency, slugify } from "@/lib/utils";

interface ProductFormState {
  name: string;
  price: string;
  stock: string;
  brand: string;
  category: string;
  description: string;
}

const initialForm: ProductFormState = {
  name: "",
  price: "",
  stock: "",
  brand: "",
  category: "",
  description: ""
};

export function ProductsManagement() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<ProductFormState>(initialForm);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        productService.list({ search: search || undefined, limit: 100 }),
        categoryService.list()
      ]);
      setProducts(productsRes.data.products || []);
      setCategories(categoriesRes.data || []);
      if (!form.category && categoriesRes.data?.length) {
        setForm((prev) => ({ ...prev, category: categoriesRes.data[0]._id }));
      }
    } catch {
      setError("Failed to load products. Ensure backend is running and admin is logged in.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      loadData();
    }, 250);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const onCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await productService.create({
        name: form.name,
        slug: slugify(form.name),
        price: Number(form.price),
        stock: Number(form.stock),
        brand: form.brand,
        category: form.category,
        description: form.description || `${form.name} premium product`
      });
      setMessage("Product created successfully");
      setForm((prev) => ({ ...initialForm, category: prev.category }));
      await loadData();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Failed to create product");
    } finally {
      setSaving(false);
    }
  };

  const updateStock = async (product: Product, stock: number) => {
    try {
      await productService.update(product._id, { stock });
      setMessage(`Stock updated for ${product.name}`);
      await loadData();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Failed to update stock");
    }
  };

  const removeProduct = async (productId: string) => {
    try {
      await productService.remove(productId);
      setMessage("Product deleted");
      await loadData();
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Failed to delete product");
    }
  };

  const lowStockCount = useMemo(() => products.filter((item) => item.stock <= 10).length, [products]);

  return (
    <section className="space-y-6">
      {error ? <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p> : null}
      {message ? <p className="rounded-xl bg-success/10 px-3 py-2 text-sm text-success">{message}</p> : null}

      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-black">Create Product</h2>
          <p className="text-sm text-muted-foreground">Low stock items: {lowStockCount}</p>
        </div>
        <form className="grid gap-3 sm:grid-cols-2" onSubmit={onCreate}>
          <Input
            placeholder="Product name"
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            required
          />
          <Input
            placeholder="Brand"
            value={form.brand}
            onChange={(event) => setForm((prev) => ({ ...prev, brand: event.target.value }))}
            required
          />
          <Input
            placeholder="Price"
            type="number"
            value={form.price}
            onChange={(event) => setForm((prev) => ({ ...prev, price: event.target.value }))}
            required
          />
          <Input
            placeholder="Stock"
            type="number"
            value={form.stock}
            onChange={(event) => setForm((prev) => ({ ...prev, stock: event.target.value }))}
            required
          />
          <select
            className="h-11 rounded-xl border border-border bg-background px-3 text-sm"
            value={form.category}
            onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
            required
          >
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
          <Input
            placeholder="Description"
            value={form.description}
            onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
          />
          <div className="sm:col-span-2">
            <Button disabled={saving}>{saving ? "Creating..." : "Create Product"}</Button>
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-lg font-black">Products Table</h2>
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search product..." className="max-w-xs" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-muted-foreground">
              <tr>
                <th className="pb-2">Product</th>
                <th className="pb-2">Category</th>
                <th className="pb-2">Price</th>
                <th className="pb-2">Stock</th>
                <th className="pb-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(loading ? [] : products).map((product) => (
                <tr key={product._id} className="border-t border-border">
                  <td className="py-3">
                    <p className="font-medium">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.brand}</p>
                  </td>
                  <td className="py-3">{product.category?.name || "-"}</td>
                  <td className="py-3">{formatCurrency(product.discountPrice ?? product.price)}</td>
                  <td className="py-3">
                    <input
                      type="number"
                      defaultValue={product.stock}
                      min={0}
                      className="h-9 w-20 rounded-lg border border-border bg-background px-2"
                      onBlur={(event) => {
                        const next = Number(event.target.value);
                        if (!Number.isNaN(next) && next !== product.stock) updateStock(product, next);
                      }}
                    />
                  </td>
                  <td className="py-3">
                    <Button variant="danger" size="sm" onClick={() => removeProduct(product._id)}>
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && !products.length ? <p className="py-4 text-sm text-muted-foreground">No products found.</p> : null}
          {loading ? <p className="py-4 text-sm text-muted-foreground">Loading products...</p> : null}
        </div>
      </div>
    </section>
  );
}
