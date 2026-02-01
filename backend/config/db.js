import mongoose from 'mongoose';

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI)
            .then(() => console.log("✅ Connected to MongoDB Atlas"))
    } catch (error) {
        console.log("Connection failed", error);
        process.exit(1);
    }
}

export default connectDB;
