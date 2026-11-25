import { Product } from '../models/Product.js';
import { productSearchInputSchema } from '../schemas/toolSchemas.js';

/**
 * TOOL 2: PRODUCT SEARCH TOOL
 * Function: searchProducts
 * Searches real product database by keywords, category, price, and stock.
 * Never invents product prices or availability.
 */
export async function searchProducts(rawInput) {
  const parsed = productSearchInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Invalid product search parameters: ' + parsed.error.issues.map(i => i.message).join(', ')
    };
  }

  const { keyword, category, minPrice, maxPrice, inStockOnly } = parsed.data;

  const filter = {};

  if (category && category !== 'All') {
    filter.category = { $regex: category, $options: 'i' };
  }

  if (inStockOnly) {
    filter.stockQuantity = { $gt: 0 };
  }

  if (minPrice !== undefined && minPrice !== null) {
    if (!filter.price) filter.price = {};
    filter.price.$gte = minPrice;
  }
  if (maxPrice !== undefined && maxPrice !== null) {
    if (!filter.price) filter.price = {};
    filter.price.$lte = maxPrice;
  }

  let products = await Product.find(filter);

  // If keyword provided, score and filter by keyword relevance
  if (keyword && keyword.trim()) {
    const kw = keyword.toLowerCase().trim();
    // Stopwords removal
    const stopwords = new Set(['need', 'want', 'looking', 'with', 'under', 'from', 'best', 'some', 'good', 'the', 'and', 'for', 'any']);
    const tokens = kw.split(/\s+/).filter(w => w.length > 2 && !stopwords.has(w));

    products = products.filter(p => {
      const matchName = (p.name || '').toLowerCase();
      const matchDesc = (p.description || '').toLowerCase();
      const matchCategory = (p.category || '').toLowerCase();
      const matchTags = Array.isArray(p.tags) ? p.tags.map(t => String(t).toLowerCase()) : [];

      if (matchName.includes(kw) || matchDesc.includes(kw) || matchCategory.includes(kw)) return true;
      if (matchTags.some(t => t.includes(kw))) return true;

      // Match any token
      return tokens.some(tok => 
        matchName.includes(tok) || 
        matchDesc.includes(tok) || 
        matchCategory.includes(tok) || 
        matchTags.some(t => t.includes(tok))
      );
    });
  }

  // If no products match the restrictive filter, relax and return top products in category or catalog
  if (products.length === 0) {
    products = await Product.find(category ? { category: { $regex: category, $options: 'i' } } : {});
  }

  // Sort by rating & stock
  products.sort((a, b) => (b.rating || 0) - (a.rating || 0));

  const results = products.slice(0, 8).map(p => ({
    id: p._id,
    name: p.name,
    slug: p.slug,
    category: p.category,
    description: p.description,
    price: p.price,
    discountPrice: p.discountPrice || p.price,
    stockQuantity: p.stockQuantity,
    isAvailable: p.stockQuantity > 0,
    rating: p.rating,
    numReviews: p.numReviews,
    imageUrl: p.images && p.images.length > 0 ? p.images[0] : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30',
    tags: p.tags,
    specs: p.specs
  }));

  return {
    success: true,
    totalFound: results.length,
    products: results
  };
}
