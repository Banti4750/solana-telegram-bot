import mongoose from 'mongoose';
import bs58 from 'bs58'; // Import bs58 for Base58 encoding/decoding
import { Keypair } from '@solana/web3.js'; // Import Keypair from the Solana Web3 library

// Define a schema for storing Keypairs
const keypairSchema = new mongoose.Schema({
    chatId: { type: String, required: true, unique: true },
    secretKey: { type: String, required: true }, // Store as a Base58 string
});

// Create a model based on the schema
const KeypairModel = mongoose.model('Keypair', keypairSchema);

// Connect to MongoDB
const connectDB = async () => {
    try {
        await mongoose.connect('mongodb+srv://banticode7:XzZg2cQFdmBBnUsq@cluster0.q4am8.mongodb.net/solbot', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB connected successfully');
    } catch (error) {
        console.error('MongoDB connection error:', error.message);
        process.exit(1);
    }
};

// Function to save a Keypair
const saveKeypair = async (chatId, keypair) => {
    // Convert secretKey to Uint8Array and then encode to Base58
    const secretKey = bs58.encode(Uint8Array.from(keypair.secretKey)); // Assuming keypair.secretKey is an array of numbers

    const existingKeypair = await KeypairModel.findOne({ chatId });
    if (existingKeypair) {
        existingKeypair.secretKey = secretKey; // Update existing Keypair
        await existingKeypair.save();
    } else {
        const newKeypair = new KeypairModel({ chatId, secretKey });
        await newKeypair.save();
    }
};



// Function to retrieve a Keypair by chatId
const getKeypairByChatId = async (chatId) => {
    const keypairRecord = await KeypairModel.findOne({ chatId });
    if (keypairRecord) {
        console.log(`Retrieved secretKey for chatId: ${chatId}, secretKey: ${keypairRecord.secretKey}`); // Log the retrieved key
        
        // Decode the secretKey and check for errors
        try {
            const decodedKey = Uint8Array.from(bs58.decode(keypairRecord.secretKey)); 
            return Keypair.fromSecretKey(decodedKey);
        } catch (error) {
            console.error('Failed to decode secretKey:', error);
            throw new Error('Invalid secretKey format');
        }
    }
    return null;
};


export { connectDB, saveKeypair, getKeypairByChatId };
