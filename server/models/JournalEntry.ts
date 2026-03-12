import mongoose, { Document, Model } from 'mongoose';

interface IJournalEntry extends Document {
  userId: string;
  ambience: string;
  text: string;
  emotion?: string;
  keywords?: string[];
  summary?: string;
  createdAt: Date;
}

const journalEntrySchema = new mongoose.Schema<IJournalEntry>({
  userId: { type: String, required: true, index: true },
  ambience: { type: String, required: true, enum: ['forest', 'ocean', 'mountain'] },
  text: { type: String, required: true },
  emotion: { type: String },
  keywords: { type: [String], default: [] },
  summary: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export const JournalEntry = (mongoose.models.JournalEntry as Model<IJournalEntry>) || mongoose.model<IJournalEntry>('JournalEntry', journalEntrySchema);
