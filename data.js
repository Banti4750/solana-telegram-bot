// messages.js
const starter = `
👋 *Welcome to Sol Bot!* 👋

Here, you can perform tasks on the Solana devnet, including:

🔹 \`/creatacount\`  - *Create a new wallet*
🔹 \`/balance <Your public key>\`  - *Check your balance*
🔹 \`/send\` - *Send SOL*
🔹 \`/freesol++\` - *AirDrop Sol*

*Let’s get started!* 🚀
`;

const send = `
📝 *Transaction Steps* 📝

Follow these steps to complete a transaction on the devnet:

1️⃣ \`/sender <Your public key>\`  - *Specify the sender address*
2️⃣ \`/to <Recipient public key>\`  - *Specify the recipient address*
3️⃣ \`/yes\` - *Confirm the transaction*

*Make sure to double-check your entries!* ✔️
`;

export { starter, send };











// else if (text === '/send') {
//     transactionStates.set(chatId, { step: 'awaitingSender' });
//     await sendMessage(chatId, "📝 *Let's get started with your transaction!*\n\nFirst, send your sender's public key like this:\n`/sender YourPublicKeyHere`");
// } else if (text.startsWith('/sender')) {
//     const publicKeyString = text.split(' ')[1];
//     if (!publicKeyString) {
//         await sendMessage(chatId, '🚨 *Error:* Please provide a sender public key after `/sender`.');
//         return;
//     }

//     const senderPublicKey = new PublicKey(publicKeyString);
//     transactionStates.set(chatId, { step: 'awaitingRecipient', from: senderPublicKey });
//     await sendMessage(chatId, "📬 Great! Now, specify the recipient's public key:\n`/to RecipientPublicKeyHere`");
// } else if (text.startsWith('/to')) {
//     const currentState = transactionStates.get(chatId);
//     const publicKeyString = text.split(' ')[1];
//     if (!currentState || currentState.step !== 'awaitingRecipient') {
//         await sendMessage(chatId, '⚠️ Please specify the sender using `/sender` command first.');
//         return;
//     }
//     if (!publicKeyString) {
//         await sendMessage(chatId, '🚨 *Error:* Please provide a recipient public key after `/to`.');
//         return;
//     }

//     const recipientPublicKey = new PublicKey(publicKeyString);
//     transactionStates.set(chatId, { step: 'awaitingConfirmation', from: currentState.from, to: recipientPublicKey });
//     await sendMessage(chatId, "👍 Almost done! Confirm the transaction by sending `/yes` to proceed.");
// } else if (text === '/yes') {
//     const currentState = transactionStates.get(chatId);
//     if (currentState && currentState.step === 'awaitingConfirmation') {
//         const { from, to } = currentState;
//         const transferAmount = 1; // Amount in SOL

//         const transferInstruction = SystemProgram.transfer({
//             fromPubkey: from,
//             toPubkey: to,
//             lamports: transferAmount * LAMPORTS_PER_SOL, // Convert SOL to lamports
//         });

//         const transaction = new Transaction().add(transferInstruction);
//         await sendMessage(chatId, `⏳ *Transaction initiated* from \`${from.toBase58()}\` to \`${to.toBase58()}\` with *${transferAmount} SOL*.`);

//         // Clear the transaction state after completion
//         transactionStates.delete(chatId);
//     } else {
//         await sendMessage(chatId, '❗ Please complete the setup using `/send`, `/sender`, and `/to` commands first.');
//     }
// } else {
//     await sendMessage(chatId, '🤔 *Unknown command.* Try `/start` or `/balance`');
// }
// }