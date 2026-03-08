import Link from "next/link";

const columns = [
  { title: "Shop", links: ["Electronics", "Clothing", "Shoes", "Accessories"] },
  { title: "Support", links: ["Help Center", "Shipping", "Returns", "Contact"] },
  { title: "Company", links: ["About", "Careers", "Vendors", "Privacy"] }
];

export function Footer() {
  return (
    <footer className="border-t border-border/70 bg-background">
      <div className="container grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-lg font-black">NovaCart</p>
          <p className="mt-3 text-sm text-muted-foreground">Premium marketplace experience with speed, security, and delight.</p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <p className="font-semibold">{column.title}</p>
            <div className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
              {column.links.map((link) => (
                <Link key={link} href="#" className="transition hover:text-foreground">
                  {link}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </footer>
  );
}
