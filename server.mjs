import express from 'express';
import dotenv from 'dotenv';
import fetch from 'node-fetch';
import pkg from '@solana/web3.js';
import { SystemProgram, Transaction, LAMPORTS_PER_SOL, Connection, clusterApiUrl, PublicKey, Keypair } from '@solana/web3.js';

const transactionStates = new Map();
const keypairStore = new Map(); // Store Keypairs by chat ID

import { starter, send } from './data.js';

import { connectDB, saveKeypair, getKeypairByChatId } from './db.js';

// Connect to the database when the server starts
// connectDB();


const TELEGRAM_TOKEN = '8052077756:AAHP28teMv-oIOBeWE3C5NZ-5gf0uKboFgg'
const TELEGRAM_API_URL = `https://api.telegram.org/bot${TELEGRAM_TOKEN}`;
const WEBHOOK_URL = `https://22e1-2401-4900-1ca3-483b-ddf5-bdae-3f6c-e9f3.ngrok-free.app/webhook/${TELEGRAM_TOKEN}`; // Replace with your server URL
// const WEBHOOK_URL = `https://dee6-2401-4900-1ca3-38d6-e991-e77f-5a04-ccf6.ngrok-free.app/webhook/${TELEGRAM_TOKEN}`;

const connection = new Connection(clusterApiUrl('devnet'));


const app = express();
app.use(express.json());

// Example of handling commands
async function handleCommands(message) {
    const chatId = message.chat.id;
    const text = message.text.trim();

    if (text === '/start') {
        await sendMessage(chatId, starter);
    } else if (text.startsWith('/balance')) {
        const publicKeyString = text.split(' ')[1];
        if (!publicKeyString) {
            await sendMessage(chatId, '🚨 *Oops!* Please provide your public key after `/balance` to get your balance.\n\nExample:\n`/balance YourPublicKeyHere`');
            return;
        }

        const publicKey = new PublicKey(publicKeyString);
        const balance = await connection.getBalance(publicKey);
        await sendMessage(chatId, `💰 Your balance: *${balance / LAMPORTS_PER_SOL} SOL*`);
    } else if (text.startsWith('/hi')) {
        await sendMessage(chatId, '👋 Hi there, friend!');
    } else if (text === '/creatacount') {
        const newAccount = Keypair.generate(); // Create new keypair

        // Store Keypair in the Map with chatId as the key
        // await saveKeypair(chatId, newAccount);

        keypairStore.set(chatId, newAccount);

        // Notify user of the new wallet and airdrop SOL
        await sendMessage(chatId, `🚀 *Wallet created!*\n\nYour public key:\n\`${newAccount.publicKey.toString()}\``);

        // Request an airdrop of 1 SOL to the new wallet
        try {
            const airdropSignature = await connection.requestAirdrop(newAccount.publicKey, LAMPORTS_PER_SOL);
            await connection.confirmTransaction(airdropSignature); // Confirm the airdrop transaction
            await sendMessage(chatId, "💸 1 SOL has been airdropped to your new wallet!");
        } catch (error) {
            console.error("Airdrop failed:", error);
            await sendMessage(chatId, "🚨 Airdrop failed. Please try again later.");
        }
    } else if (text === '/send') {
        transactionStates.set(chatId, { step: 'awaitingSender' });
        await sendMessage(chatId, "🔄 Please specify the sender's public key using `/sender <YourPublicKey>`.");
    } else if (text.startsWith('/sender')) {
        const publicKeyString = text.split(' ')[1];
        if (!publicKeyString) {
            await sendMessage(chatId, '🚨 Please provide a sender public key after `/sender`.');
            return;
        }
    
        const senderPublicKey = new PublicKey(publicKeyString);
    
        // Retrieve the Keypair associated with the chatId
        // const senderSecretKey = await getKeypairByChatId(chatId);
        

        // const senderKeypair = Keypair.fromSecretKey(senderSecretKey);

        
        
        const senderKeypair = keypairStore.get(chatId);
        if (!senderKeypair  || senderPublicKey.toBase58() !== senderPublicKey.toBase58()) {
            await sendMessage(chatId, '🚨 Sender Keypair not found or does not match the provided public key.');
            return;
        }
    
        
        
        transactionStates.set(chatId, { step: 'awaitingRecipient', from: senderKeypair });
        await sendMessage(chatId, "📥 Now, specify the recipient's public key using `/to <RecipientPublicKey>`.");
    }else if (text.startsWith('/to')) {
        const currentState = transactionStates.get(chatId);
        const publicKeyString = text.split(' ')[1];
        if (!currentState || currentState.step !== 'awaitingRecipient') {
            await sendMessage(chatId, '🚨 Please specify the sender using `/sender` command first.');
            return;
        }
        if (!publicKeyString) {
            await sendMessage(chatId, '🚨 Please provide a recipient public key after `/to`.');
            return;
        }

        const recipientPublicKey = new PublicKey(publicKeyString);
        transactionStates.set(chatId, { step: 'awaitingAmount', from: currentState.from, to: recipientPublicKey });
        await sendMessage(chatId, "💵 Specify the amount to send using `/amount <AmountInSOL>`.");
    } else if (text.startsWith('/amount')) {
        const currentState = transactionStates.get(chatId);
        const amountString = text.split(' ')[1];
        if (!currentState || currentState.step !== 'awaitingAmount') {
            await sendMessage(chatId, '🚨 Please complete the setup using `/send`, `/sender`, and `/to` commands first.');
            return;
        }
        if (!amountString || isNaN(amountString)) {
            await sendMessage(chatId, '🚨 Please provide a valid amount after `/amount`.');
            return;
        }

        const transferAmount = parseFloat(amountString);
        if (transferAmount <= 0) {
            await sendMessage(chatId, '🚨 Amount must be greater than 0.');
            return;
        }

        transactionStates.set(chatId, { ...currentState, amount: transferAmount });
        await sendMessage(chatId, `🔄 You are about to send ${transferAmount} SOL from ${currentState.from.publicKey.toBase58()} to ${currentState.to.toBase58()}. Confirm with \`/confirm\` or cancel with \`/cancel\`.`);
    } else if (text === '/confirm') {
        const currentState = transactionStates.get(chatId);
        if (currentState && currentState.amount) {
            const { from, to, amount } = currentState;

            const transferInstruction = SystemProgram.transfer({
                fromPubkey: from.publicKey, // Use from.publicKey
                toPubkey: to,
                lamports: amount * LAMPORTS_PER_SOL, // Convert SOL to lamports
            });

            const transaction = new Transaction().add(transferInstruction);
            try {
                const signature = await connection.sendTransaction(transaction, [from]); // Send the Keypair to sign the transaction
                await connection.confirmTransaction(signature);
                await sendMessage(chatId, `✅ Transaction successful! Sent ${amount} SOL from ${from.publicKey.toBase58()} to ${to.toBase58()}.`);
            } catch (error) {
                console.error("Transaction failed:", error);
                await sendMessage(chatId, '🚨 Transaction failed. Please ensure you have enough balance and try again.');
            }

            // Clear the transaction state after completion
            transactionStates.delete(chatId);
        } else {
            await sendMessage(chatId, '🚨 Please complete the setup using `/send`, `/sender`, `/to`, and `/amount` commands first.');
        }
    } else if (text === '/cancel') {
        transactionStates.delete(chatId);
        await sendMessage(chatId, '❌ Transaction canceled.');
    } else {
        await sendMessage(chatId, '🤖 Unknown command. Try /start or /balance');
    }
}

async function sendMessage(chatId, text) {
    try {
        const response = await fetch(`${TELEGRAM_API_URL}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'Markdown' }),
        });
        const data = await response.json();
        if (!data.ok) {
            console.error(`Error sending message: ${data.description}`);
        }
    } catch (error) {
        console.error(`Error sending message: ${error.message}`);
    }
}

// Set webhook endpoint
app.post(`/webhook/${TELEGRAM_TOKEN}`, async (req, res) => {
    const { message } = req.body;
    if (message) {
        await handleCommands(message);
    }
    res.sendStatus(200);
});

// Set webhook route
app.get('/setWebhook', async (req, res) => {
    try {
        const response = await fetch(`${TELEGRAM_API_URL}/setWebhook?url=${WEBHOOK_URL}`);
        const data = await response.json();

        if (data.ok) {
            res.send("Webhook set successfully!");
        } else {
            res.send("Failed to set webhook: " + JSON.stringify(data));
        }
    } catch (error) {
        res.send("Error setting webhook: " + error.message);
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});