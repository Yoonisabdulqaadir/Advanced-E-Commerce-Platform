"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useDebounce } from "@/hooks/useDebounce";
import { ProductGrid } from "@/components/product/product-grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { productService } from "@/services/products";
import { categoryService } from "@/services/categories";
import { mockProducts } from "@/lib/mock-data";
import type { Category, Product, SearchSuggestion } from "@/types";

const ratings = [4, 3, 2];

interface ShopViewProps {
  initialCategory?: string;
}

export function ShopView({ initialCategory = "" }: ShopViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlCategory = (searchParams.get("category") || initialCategory || "").toLowerCase();

  const [search, setSearch] = useState("");
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [supplierSearch, setSupplierSearch] = useState("");
  const [countrySearch, setCountrySearch] = useState("");
  const [minMoq, setMinMoq] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [readyOnly, setReadyOnly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(urlCategory);
  const [sort, setSort] = useState<"relevance" | "newest" | "priceAsc" | "priceDesc" | "popular" | "bestRated">("relevance");
  const [mobileFilters, setMobileFilters] = useState(false);
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const debounced = useDebounce(search);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    setSelectedCategory(urlCategory);
  }, [urlCategory]);

  useEffect(() => {
    const currentCategory = (searchParams.get("category") || "").toLowerCase();
    if (currentCategory === selectedCategory) return;

    const nextParams = new URLSearchParams(searchParams.toString());
    if (selectedCategory) nextParams.set("category", selectedCategory);
    else nextParams.delete("category");

    const query = nextParams.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [selectedCategory, pathname, router, searchParams]);

  useEffect(() => {
    const loadFilterData = async () => {
      try {
        const [categoriesRes, productsRes] = await Promise.all([
          categoryService.list(),
          productService.list({ limit: 200 })
        ]);
        setCategories(categoriesRes.data || []);
        const allProducts = productsRes.data.products || [];
        setBrands(Array.from(new Set(allProducts.map((item) => item.brand))).sort());
      } catch {
        const fallbackCategories = Array.from(new Set(mockProducts.map((item) => item.category.slug))).map((slug) => ({
          _id: slug,
          slug,
          name: slug[0].toUpperCase() + slug.slice(1)
        }));
        setCategories(fallbackCategories);
        setBrands(Array.from(new Set(mockProducts.map((item) => item.brand))).sort());
      }
    };

    loadFilterData();
  }, []);

  useEffect(() => {
    const loadSuggestions = async () => {
      if (!debounced || debounced.length < 2) {
        setSuggestions([]);
        return;
      }
      try {
        const response = await productService.suggestions(debounced);
        setSuggestions(response.data || []);
      } catch {
        setSuggestions([]);
      }
    };

    loadSuggestions();
  }, [debounced]);

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await productService.list({
          search: debounced || undefined,
          category: selectedCategory || undefined,
          supplier: supplierSearch || undefined,
          company: supplierSearch || undefined,
          country: countrySearch || undefined,
          minMoq: minMoq ? Number(minMoq) : undefined,
          minRating: selectedRating || undefined,
          verifiedSupplier: verifiedOnly || undefined,
          readyToShip: readyOnly || undefined,
          sort,
          limit: 200
        });
        setProducts(response.data.products || []);
      } catch {
        setError("Live API unavailable. Showing local product data.");
        const fallback = mockProducts.filter((item) => {
          const matchSearch =
            item.name.toLowerCase().includes(debounced.toLowerCase()) ||
            item.brand.toLowerCase().includes(debounced.toLowerCase());
          const matchCategory = selectedCategory ? item.category.slug === selectedCategory : true;
          const matchSupplier = supplierSearch
            ? (item.createdBy?.companyName || item.createdBy?.name || "").toLowerCase().includes(supplierSearch.toLowerCase())
            : true;
          const matchCountry = countrySearch
            ? (item.supplierCountry || item.createdBy?.country || "").toLowerCase().includes(countrySearch.toLowerCase())
            : true;
          const matchReady = readyOnly ? Boolean(item.readyToShip) : true;
          const matchVerified = verifiedOnly ? Boolean(item.createdBy?.verifiedSupplier) : true;
          const matchMoq = minMoq ? (item.moq || 1) >= Number(minMoq) : true;
          return matchSearch && matchCategory && matchSupplier && matchCountry && matchReady && matchVerified && matchMoq;
        });
        setProducts(fallback);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [debounced, selectedCategory, supplierSearch, countrySearch, minMoq, selectedRating, verifiedOnly, readyOnly, sort]);

  const filtered = useMemo(() => {
    const result = products.filter((product) => {
      const matchBrand = selectedBrands.length ? selectedBrands.includes(product.brand) : true;
      const matchRating = selectedRating ? product.rating >= selectedRating : true;
      return matchBrand && matchRating;
    });

    if (sort === "priceAsc") return [...result].sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
    if (sort === "priceDesc") return [...result].sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
    if (sort === "popular") return [...result].sort((a, b) => b.reviewsCount - a.reviewsCount);
    if (sort === "bestRated") return [...result].sort((a, b) => b.rating - a.rating);
    return result;
  }, [products, selectedBrands, selectedRating, sort]);

  const toggleBrand = (brand: string) =>
    setSelectedBrands((prev) => (prev.includes(brand) ? prev.filter((item) => item !== brand) : [...prev, brand]));

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <aside className="hidden space-y-5 rounded-2xl border border-border bg-card p-4 lg:block">
        <h3 className="font-semibold">Filters</h3>
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Category</p>
          <select
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category._id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Brand</p>
          {brands.map((brand) => (
            <label key={brand} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={selectedBrands.includes(brand)} onChange={() => toggleBrand(brand)} />
              {brand}
            </label>
          ))}
        </div>
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Rating</p>
          {ratings.map((value) => (
            <label key={value} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="rating"
                checked={selectedRating === value}
                onChange={() => setSelectedRating(value)}
              />
              {value}+ stars
            </label>
          ))}
          <button className="text-xs text-danger" onClick={() => setSelectedRating(null)}>
            Clear rating
          </button>
        </div>
        <Input placeholder="Supplier/company" value={supplierSearch} onChange={(event) => setSupplierSearch(event.target.value)} />
        <Input placeholder="Country" value={countrySearch} onChange={(event) => setCountrySearch(event.target.value)} />
        <Input placeholder="Min MOQ" type="number" value={minMoq} onChange={(event) => setMinMoq(event.target.value)} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={verifiedOnly} onChange={(event) => setVerifiedOnly(event.target.checked)} />
          Verified supplier
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={readyOnly} onChange={(event) => setReadyOnly(event.target.checked)} />
          Ready to ship
        </label>
      </aside>

      <section>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="min-w-[220px] flex-1">
            <div className="relative">
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 120)}
                placeholder={selectedCategory ? `Search in ${selectedCategory}...` : "Search products, brand..."}
                className="h-12"
              />
              {showSuggestions && suggestions.length ? (
                <div className="absolute z-20 mt-1 max-h-72 w-full overflow-y-auto rounded-xl border border-border bg-card p-1 shadow-xl">
                  {suggestions.map((item, index) => (
                    <button
                      key={`${item.type}-${item.value}-${index}`}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-muted"
                      onClick={() => {
                        if (item.type === "product") {
                          router.push(`/products/${item.value}`);
                        } else if (item.type === "category") {
                          setSelectedCategory(item.value.toLowerCase());
                          setSearch(item.label);
                        } else {
                          router.push(`/suppliers/${item.value}`);
                        }
                        setShowSuggestions(false);
                      }}
                    >
                      <span>{item.label}</span>
                      <span className="text-xs uppercase text-muted-foreground">{item.type}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
          <select
            value={sort}
            onChange={(event) =>
              setSort(event.target.value as "relevance" | "newest" | "priceAsc" | "priceDesc" | "popular" | "bestRated")
            }
            className="h-12 rounded-xl border border-border bg-background px-3 text-sm"
          >
            <option value="relevance">Relevance</option>
            <option value="newest">Newest</option>
            <option value="priceAsc">Price: Low to High</option>
            <option value="priceDesc">Price: High to Low</option>
            <option value="popular">Popular</option>
            <option value="bestRated">Best rated</option>
          </select>
          <Button variant="secondary" className="lg:hidden" onClick={() => setMobileFilters(true)}>
            <SlidersHorizontal className="mr-1.5 h-4 w-4" />
            Filters
          </Button>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {selectedCategory ? (
            <Badge className="gap-1">
              {selectedCategory}
              <button onClick={() => setSelectedCategory("")}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ) : null}
          {selectedBrands.map((brand) => (
            <Badge key={brand} className="gap-1">
              {brand}
              <button onClick={() => toggleBrand(brand)}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          {selectedRating ? (
            <Badge className="gap-1">
              {selectedRating}+ stars
              <button onClick={() => setSelectedRating(null)}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ) : null}
          {supplierSearch ? (
            <Badge className="gap-1">
              Supplier: {supplierSearch}
              <button onClick={() => setSupplierSearch("")}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ) : null}
          {countrySearch ? (
            <Badge className="gap-1">
              Country: {countrySearch}
              <button onClick={() => setCountrySearch("")}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ) : null}
        </div>

        {error ? <p className="mb-4 text-sm text-danger">{error}</p> : null}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="space-y-3 rounded-2xl border border-border p-4">
                <Skeleton className="h-44 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            ))}
          </div>
        ) : (
          <ProductGrid products={filtered} />
        )}
      </section>

      <AnimatePresence>
        {mobileFilters ? (
          <motion.div
            className="fixed inset-0 z-50 bg-black/40 p-4 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute bottom-0 left-0 right-0 rounded-t-3xl border border-border bg-background p-5"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold">Filters</h3>
                <Button size="icon" variant="ghost" onClick={() => setMobileFilters(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <div className="space-y-3">
                <select
                  value={selectedCategory}
                  onChange={(event) => setSelectedCategory(event.target.value)}
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
                >
                  <option value="">All categories</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category.slug}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {brands.map((brand) => (
                  <label key={brand} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={selectedBrands.includes(brand)} onChange={() => toggleBrand(brand)} />
                    {brand}
                  </label>
                ))}
                <Input placeholder="Supplier/company" value={supplierSearch} onChange={(event) => setSupplierSearch(event.target.value)} />
                <Input placeholder="Country" value={countrySearch} onChange={(event) => setCountrySearch(event.target.value)} />
                <Input placeholder="Min MOQ" type="number" value={minMoq} onChange={(event) => setMinMoq(event.target.value)} />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={verifiedOnly} onChange={(event) => setVerifiedOnly(event.target.checked)} />
                  Verified supplier
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={readyOnly} onChange={(event) => setReadyOnly(event.target.checked)} />
                  Ready to ship
                </label>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
