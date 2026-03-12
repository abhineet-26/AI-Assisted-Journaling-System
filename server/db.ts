import mongoose from 'mongoose';

export const globalStore = {
  entries: [] as any[]
};

export const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    console.warn('⚠️ No MONGODB_URI provided. Using in-memory fallback for preview.');
    return false;
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected');
    return true;
  } catch (e) {
    console.error('❌ MongoDB connection error:', e);
    console.warn('⚠️ Falling back to in-memory storage.');
    return false;
  }
};
