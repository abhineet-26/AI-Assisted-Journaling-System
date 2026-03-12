import { Router } from 'express';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import { JournalEntry } from '../models/JournalEntry.js';
import { analyzeText } from '../services/llmService.js';
import { globalStore } from '../db.js';

const router = Router();

// Rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: 'Too many requests, please try again later.' },
  keyGenerator: (req) => {
    return (req.headers['x-forwarded-for'] as string) || req.ip || 'unknown';
  },
  validate: {
    xForwardedForHeader: false,
    default: true
  }
});
router.use(apiLimiter);

const isDbConnected = () => mongoose.connection.readyState === 1;

router.post('/', async (req, res) => {
  try {
    const { userId, ambience, text } = req.body;
    if (!userId || !ambience || !text) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    let analysis: any = {};
    try {
      analysis = await analyzeText(text);
    } catch (err) {
      console.error('LLM Analysis failed during creation:', err);
    }

    const entryData = {
      userId, ambience, text,
      emotion: analysis.emotion,
      keywords: analysis.keywords || [],
      summary: analysis.summary,
      createdAt: new Date()
    };

    if (isDbConnected()) {
      const newEntry = new JournalEntry(entryData);
      const savedEntry = await newEntry.save();
      res.status(201).json(savedEntry);
    } else {
      const newEntry = { _id: Math.random().toString(36).substring(7), ...entryData };
      globalStore.entries.push(newEntry);
      res.status(201).json(newEntry);
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    if (isDbConnected()) {
      const entries = await JournalEntry.find({ userId }).sort({ createdAt: -1 });
      res.json(entries);
    } else {
      const entries = globalStore.entries
        .filter(e => e.userId === userId)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      res.json(entries);
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

router.post('/analyze', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'Text is required' });
    const analysis = await analyzeText(text);
    res.json(analysis);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

router.get('/insights/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ message: 'userId is required' });

    if (isDbConnected()) {
      const totalEntries = await JournalEntry.countDocuments({ userId });
      if (totalEntries === 0) return res.json({ totalEntries: 0, topEmotion: null, mostUsedAmbience: null, recentKeywords: [] });

      const emotionAgg = await JournalEntry.aggregate([
        { $match: { userId, emotion: { $exists: true, $ne: null } } },
        { $group: { _id: '$emotion', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 }
      ]);
      const topEmotion = emotionAgg.length ? emotionAgg[0]._id : null;

      const ambienceAgg = await JournalEntry.aggregate([
        { $match: { userId } },
        { $group: { _id: '$ambience', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 }
      ]);
      const mostUsedAmbience = ambienceAgg.length ? ambienceAgg[0]._id : null;

      const recentEntries = await JournalEntry.find({ userId }).sort({ createdAt: -1 }).limit(5).select('keywords');
      const keywordCounts: Record<string, number> = {};
      recentEntries.forEach(entry => {
        (entry.keywords || []).forEach(kw => {
          const lowerKw = kw.toLowerCase();
          keywordCounts[lowerKw] = (keywordCounts[lowerKw] || 0) + 1;
        });
      });

      const recentKeywords = Object.entries(keywordCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(e => e[0]);

      res.json({ totalEntries, topEmotion, mostUsedAmbience, recentKeywords });
    } else {
      // In-memory fallback
      const userEntries = globalStore.entries.filter(e => e.userId === userId);
      const totalEntries = userEntries.length;
      if (totalEntries === 0) return res.json({ totalEntries: 0, topEmotion: null, mostUsedAmbience: null, recentKeywords: [] });

      const emotionCounts: Record<string, number> = {};
      const ambienceCounts: Record<string, number> = {};
      userEntries.forEach(e => {
        if (e.emotion) emotionCounts[e.emotion] = (emotionCounts[e.emotion] || 0) + 1;
        if (e.ambience) ambienceCounts[e.ambience] = (ambienceCounts[e.ambience] || 0) + 1;
      });

      const topEmotion = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
      const mostUsedAmbience = Object.entries(ambienceCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

      const recentEntries = [...userEntries].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 5);
      const keywordCounts: Record<string, number> = {};
      recentEntries.forEach(entry => {
        (entry.keywords || []).forEach((kw: string) => {
          const lowerKw = kw.toLowerCase();
          keywordCounts[lowerKw] = (keywordCounts[lowerKw] || 0) + 1;
        });
      });

      const recentKeywords = Object.entries(keywordCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(e => e[0]);

      res.json({ totalEntries, topEmotion, mostUsedAmbience, recentKeywords });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

export default router;
