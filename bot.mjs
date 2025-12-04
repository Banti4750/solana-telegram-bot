// // bot.js
// import fetch from 'node-fetch';
// import { PublicKey, Connection, clusterApiUrl, Keypair } from '@solana/web3.js';
// import dotenv from 'dotenv';

// dotenv.config();

// const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN;
// const TELEGRAM_API_URL = `https://api.telegram.org/bot${TELEGRAM_TOKEN}`;
// const connection = new Connection(clusterApiUrl('devnet'));

// // Sample Keypair for testing
// const payer = Keypair.generate();

// async function sendMessage(chatId, text) {
//   await fetch(`${TELEGRAM_API_URL}/sendMessage`, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({ chat_id: chatId, text }),
//   });
// }

// // Example command to check SOL balance
// async function handleCommands(message) {
//   const chatId = message.chat.id;
//   const text = message.text;

//   if (text === '/start') {
//     await sendMessage(chatId, 'Welcome to the Solana Telegram Bot!');
//   } else if (text === '/balance') {
//     const balance = await connection.getBalance(payer.publicKey);
//     await sendMessage(chatId, `Your balance is ${balance / 1e9} SOL`);
//   } else {
//     await sendMessage(chatId, 'Unknown command. Try /start or /balance');
//   }
// }

// // Set up webhook or polling
// async function startPolling() {
//   let lastUpdateId = 0;
//   setInterval(async () => {
//     try {
//       const response = await fetch(`${TELEGRAM_API_URL}/getUpdates?offset=${lastUpdateId + 1}`);
//       const data = await response.json();

//       // Check if 'result' exists and is an array
//       if (data.result && Array.isArray(data.result)) {
//         for (const update of data.result) {
//           lastUpdateId = update.update_id;
//           if (update.message) {
//             await handleCommands(update.message);
//           }
//         }
//       } else {
//         console.error("Unexpected response format:", data);
//       }
//     } catch (error) {
//       console.error("Error fetching updates:", error);
//     }
//   }, 1000);
// }


// startPolling();



// commands.js
import fetch from 'node-fetch';
import { Connection, clusterApiUrl, PublicKey } from '@solana/web3.js'; // Import PublicKey

const TELEGRAM_TOKEN = '8052077756:AAHP28teMv-oIOBeWE3C5NZ-5gf0uKboFgg';
const TELEGRAM_API_URL = `https://api.telegram.org/bot8052077756:AAHP28teMv-oIOBeWE3C5NZ-5gf0uKboFgg`;
// https://api.telegram.org/bot123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11/getMe
const connection = new Connection(clusterApiUrl('devnet'));

// Example of handling commands
export async function handleCommands(message) {
  const chatId = message.chat.id;
  const text = message.text;

  if (text === '/start') {
    await sendMessage(chatId, 'Welcome to the Solana Telegram Bot!');
  } else if (text.startsWith('/balance')) {
    // Split the message to get the public key
    const args = text.split(' ');
    if (args.length < 2) {
      await sendMessage(chatId, 'Please provide a public key after /balance command.');
      return;
    }
    
    const publicKeyString = args[1]; // The second argument is the public key
    try {
      const publicKey = new PublicKey(publicKeyString); // Create a PublicKey object
      const balance = await connection.getBalance(publicKey); // Get balance
      await sendMessage(chatId, `Your balance is ${balance / 1e9} SOL`); // Convert to SOL
    } catch (error) {
      await sendMessage(chatId, 'Invalid public key. Please check and try again.');
    }
  } else {
    await sendMessage(chatId, 'Unknown command. Try /start or /balance <your_public_key>');
  }
}

async function sendMessage(chatId, text) {
  await fetch(`${TELEGRAM_API_URL}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text }),
  });
}
