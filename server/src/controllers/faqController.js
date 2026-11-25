import { FAQ } from '../models/FAQ.js';

export const getFAQs = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    let filter = { isActive: true };

    if (category && category !== 'All') {
      filter.category = category;
    }

    let faqs = await FAQ.find(filter);

    if (search && search.trim()) {
      const q = search.toLowerCase().trim();
      faqs = faqs.filter(f => 
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        (f.keywords || []).some(k => k.toLowerCase().includes(q))
      );
    }

    res.json({ success: true, count: faqs.length, faqs });
  } catch (error) {
    next(error);
  }
};

export const createFAQ = async (req, res, next) => {
  try {
    const { question, answer, category, keywords, officialPolicy } = req.body;
    const faq = await FAQ.create({
      question,
      answer,
      category: category || 'general',
      keywords: keywords || [],
      officialPolicy: officialPolicy || answer
    });
    res.status(201).json({ success: true, faq });
  } catch (error) {
    next(error);
  }
};

export const updateFAQ = async (req, res, next) => {
  try {
    const faq = await FAQ.findByIdAndUpdate(req.params.id, { ...req.body, updatedAt: new Date() }, { new: true });
    if (!faq) return res.status(404).json({ success: false, message: 'FAQ not found' });
    res.json({ success: true, faq });
  } catch (error) {
    next(error);
  }
};

export const deleteFAQ = async (req, res, next) => {
  try {
    await FAQ.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'FAQ deleted successfully' });
  } catch (error) {
    next(error);
  }
};
