import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import ProductCard from "@/components/ProductCard";
import { findCategory, getAllCategories, getCategoryProducts } from "@/lib/catalog";
import { categoryPath, recordSlug } from "@/lib/slug";

// Every category page is built ahead of time and refreshed from the cache every few
// minutes, so opening a category shows its products at once instead of a loading screen.
// A category added after the build is rendered on its first visit and cached from then on.
export async function generateStaticParams() {
  const categories = await getAllCategories();
  return categories.filter(category => category?._id).map(category => ({ slug: recordSlug(category) }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const category = await findCategory(slug).catch(() => null);
  if (!category) return { title: "Category not found | Samarth Enterprises", robots: { index: false } };
  const description = category.description || `Explore ${category.name} from Samarth Enterprises.`;
  return {
    title: `${category.name} | Samarth Enterprises`,
    description,
    alternates: { canonical: categoryPath(category) },
    openGraph: { title: category.name, description, url: categoryPath(category) },
  };
}

export default function CategoryPage({ params }) {
  return (
    <>
      <Navbar activeLink="Categories" />
      <main className="flex-1 bg-[#f8f7f2] py-8 sm:py-12">
        <CategoryProducts params={params} />
      </main>
    </>
  );
}

async function CategoryProducts({ params }) {
  const { slug } = await params;
  const category = await findCategory(slug);
  if (!category) notFound();
  // Old id-based links and renamed categories move to the current slug.
  if (categoryPath(category) !== `/categories/${slug}`) permanentRedirect(categoryPath(category));
  const products = await getCategoryProducts(category._id);

  return <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-gray-500">
      <ol className="flex flex-wrap items-center gap-2">
        <li><Link href="/" className="hover:text-brand-700">Home</Link></li>
        <li aria-hidden="true">/</li>
        <li><Link href="/#categories" className="hover:text-brand-700">Categories</Link></li>
        <li aria-hidden="true">/</li>
        <li aria-current="page" className="text-gray-700">{category.name}</li>
      </ol>
    </nav>

    <span aria-hidden="true" className="mb-4 block h-1 w-12 rounded-full bg-brand-500" />
    <h1 className="text-2xl font-bold tracking-tight text-[#10212e] sm:text-3xl lg:text-4xl">{category.name}</h1>
    <p className="mt-2 text-sm text-gray-500 sm:text-base">
      {category.description || `${products.length} ${products.length === 1 ? "product" : "products"}`}
    </p>

    {products.length
      ? <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
        {products.map(product => <li key={product._id}><ProductCard product={product} /></li>)}
      </ul>
      : <div className="mt-8 rounded-2xl border border-[#e2dfd6] bg-white p-8 text-center">
        <p className="text-gray-600">Products in this category are coming soon.</p>
        <Link href="/#categories" className="mt-4 inline-block font-semibold text-brand-700 hover:text-brand-800">Browse other categories</Link>
      </div>}
  </div>;
}
