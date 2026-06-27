import { Web3 } from 'web3';
import { create } from 'kubo-rpc-client';
import fs from 'fs';
import path from 'path';
import { config } from '../config/env.js';
import Document from '../models/Document.js';
// Assuming you have a Mongoose model setup for Document
// import Document from '../models/Document.js'; 

// 1. Initialize Web3 & IPFS
const web3 = new Web3(config.web3ProviderUrl);
const ipfs = create({ url: 'http://127.0.0.1:5001' }); // Default local IPFS port

// 2. Load Contract ABI and Address
const contractABI = JSON.parse(fs.readFileSync(path.resolve('src', 'config', 'contractABI.json')));
const contractAddress = config.contractAddress || process.env.CONTRACT_ADDRESS;

console.log('[Web3] Contract Address:', contractAddress);
console.log('[Web3] Provider URL:', config.web3ProviderUrl);

const contract = new web3.eth.Contract(contractABI, contractAddress);

export const uploadDocument = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'No file provided' });

        console.log('[API] Uploading file to IPFS...');
        const fileData = fs.readFileSync(req.file.path);
        const ipfsResult = await ipfs.add(fileData);
        const ipfsHash = ipfsResult.path;

        console.log(`[API] File on IPFS with Hash: ${ipfsHash}`);

        // Get the unlocked account to pay for the transaction
        const accounts = await web3.eth.getAccounts();
        const deployerAccount = accounts[0];

        console.log('[API] Storing hash on Blockchain...');
        
        // 👇 THIS IS THE FIXED LINE 👇
        await contract.methods.logDocument(ipfsHash).send({ 
            from: deployerAccount,
            gas: '3000000'
        });

        console.log('[API] Saving metadata to MongoDB...');
        const newDoc = new Document({ 
            fileName: req.file.originalname, 
            ipfsHash: ipfsHash,
            uploaderAddress: deployerAccount
        });
        await newDoc.save();
        // Clean up local temp file
        fs.unlinkSync(req.file.path);

        res.status(200).json({ 
            message: 'Document secured on IPFS and Blockchain!', 
            ipfsHash 
        });

    } catch (error) {
        console.error('[API] Error during upload:', error);
        res.status(500).json({ error: error.message });
    }
};


export const verifyDocument = async (req, res) => {
    try {
        const { hash } = req.params;
        if (!hash) return res.status(400).json({ error: 'Hash is required' });

        console.log(`[API] Verifying hash on Blockchain: ${hash}`);
        console.log(`[DEBUG] Contract address: ${contract.options.address}`);
        console.log(`[DEBUG] Contract ABI length: ${contractABI.length}`);
        console.log(`[DEBUG] Web3 provider: ${web3.currentProvider.host}`);

        // Call the verifyDocument function on the smart contract (use .call() for reading data)
        const result = await contract.methods.verifyDocument(hash).call();

        // result returns: [uploader (address), timestamp (uint256), exists (bool)]
        const uploader = result[0];
        const timestamp = Number(result[1]); // Convert blockchain BigInt to standard Number
        const exists = result[2];

        if (!exists) {
            return res.status(404).json({ message: 'Document not found on the blockchain.' });
        }

        // Convert the Unix timestamp into a readable date and time
        const date = new Date(timestamp * 1000).toLocaleString();

        res.status(200).json({
            message: 'Document cryptographically verified!',
            ipfsHash: hash,
            uploader: uploader,
            uploadDate: date
        });

    } catch (error) {
        console.error('[API] Error during verification:', error);
        res.status(500).json({ error: error.message });
    }
};

export const getDocumentHistory = async (req, res) => {
    try {
        console.log('[API] Fetching document history from MongoDB...');
        // Find all documents and sort by newest first
        const documents = await Document.find().sort({ uploadDate: -1 });
        res.status(200).json(documents);
    } catch (error) {
        console.error('[API] Error fetching history:', error);
        res.status(500).json({ error: error.message });
    }
};