import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI as string);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 DB: ${conn.connection.name}\n`);
  } catch (error) {
    console.error('❌ Error in DB:', error);
    process.exit(1);
  }
};

export default connectDB;