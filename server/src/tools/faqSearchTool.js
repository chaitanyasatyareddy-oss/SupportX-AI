import { FAQ } from '../models/FAQ.js';
import { faqSearchInputSchema } from '../schemas/toolSchemas.js';

/**
 * TOOL 4: FAQ SEARCH TOOL
 * Function: searchBusinessFAQ
 * Searches official business FAQs and store policies.
 * Only answers policy questions using stored business policies.
 */
export async function searchBusinessFAQ(rawInput) {
  const parsed = faqSearchInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Invalid FAQ search parameters: ' + parsed.error.issues.map(i => i.message).join(', ')
    };
  }

  const { query, category } = parsed.data;
  const qLower = query.toLowerCase().trim();

  let faqs = await FAQ.find({ isActive: true });

  if (category && category !== 'general') {
    faqs = faqs.filter(f => f.category === category);
  }

  // Score FAQs based on query match in question, answer, keywords, and officialPolicy
  const scored = faqs.map(faq => {
    let score = 0;
    const qText = faq.question.toLowerCase();
    const aText = faq.answer.toLowerCase();
    const polText = (faq.officialPolicy || '').toLowerCase();
    const kwText = (faq.keywords || []).map(k => k.toLowerCase()).join(' ');

    const words = qLower.split(/\s+/).filter(w => w.length > 2);
    for (const w of words) {
      if (qText.includes(w)) score += 5;
      if (kwText.includes(w)) score += 4;
      if (polText.includes(w)) score += 3;
      if (aText.includes(w)) score += 2;
    }

    if (qText.includes(qLower)) score += 10;

    return { faq, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const topMatches = scored.filter(s => s.score > 0).slice(0, 3).map(s => s.faq);

  // If no match by keyword score, fall back to category or return top general
  const finalMatches = topMatches.length > 0 ? topMatches : faqs.slice(0, 2);

  return {
    success: true,
    totalFound: finalMatches.length,
    matches: finalMatches.map(m => ({
      id: m._id,
      question: m.question,
      answer: m.answer,
      category: m.category,
      officialPolicy: m.officialPolicy,
      keywords: m.keywords
    }))
  };
}
