import dotenv from 'dotenv';
dotenv.config();

export const config = {
    // Add this to the exported config object:
    encryptionSecret: process.env.ENCRYPTION_SECRET,
    port: process.env.PORT || 3000,
    mongoUri: process.env.MONGO_URI,
    ipfsApiUrl: process.env.IPFS_API_URL,
    ganacheRpcUrl: process.env.GANACHE_RPC_URL,
    // Add this to the exported config object:
    web3ProviderUrl: process.env.WEB3_PROVIDER_URL || 'http://127.0.0.1:8545',
    ethPrivateKey: process.env.ETH_PRIVATE_KEY,
    ethPublicAddress: process.env.ETH_PUBLIC_ADDRESS,
    contractAddress: process.env.CONTRACT_ADDRESS,
    env: process.env.NODE_ENV
};