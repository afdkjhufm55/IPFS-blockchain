# Product Requirements Document (PRD)
## Decentralized Document Vault (IDP)

**Version:** 1.0.0  
**Last Updated:** 2026-05-01  
**Status:** In Development

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Product Overview](#2-product-overview)
3. [Problem Statement](#3-problem-statement)
4. [Solution](#4-solution)
5. [Target Users](#5-target-users)
6. [System Architecture](#6-system-architecture)
7. [Core Features](#7-core-features)
8. [Technical Specifications](#8-technical-specifications)
9. [Smart Contract Specification](#9-smart-contract-specification)
10. [API Reference](#10-api-reference)
11. [Data Models](#11-data-models)
12. [Infrastructure Requirements](#12-infrastructure-requirements)
13. [Security Considerations](#13-security-considerations)
14. [Future Enhancements](#14-future-enhancements)

---

## 1. Executive Summary

The **Decentralized Document Vault (IDP)** is a Web3 application that enables users to securely store documents on IPFS (InterPlanetary File System) while cryptographically proving ownership and authenticity on the Ethereum blockchain. The system combines decentralized storage with blockchain immutability to create a tamper-proof document verification platform.

### Key Value Propositions

- **Immutable Proof of Existence:** Documents anchored to the Ethereum blockchain cannot be altered or backdated
- **Decentralized Storage:** Files stored on IPFS ensure no single point of failure
- **Cryptographic Security:** AES-256-GCM encryption protects document contents
- **Transparent Verification:** Anyone can verify a document's authenticity without trusting a central authority

---

## 2. Product Overview

### 2.1 Product Vision

Create a trustless, decentralized system where users can:
1. Upload documents with cryptographic proof of ownership
2. Verify document authenticity at any time
3. Maintain a searchable history of all uploaded documents

### 2.2 System Components

| Component | Technology | Purpose |
|-----------|------------|---------|
| Frontend | HTML5 + Tailwind CSS + Vanilla JS | User interface for upload/verify operations |
| Backend API | Node.js + Express.js | RESTful API handling business logic |
| Database | MongoDB | High-speed indexing of document metadata |
| File Storage | IPFS (Kubo) | Decentralized file storage |
| Blockchain | Ethereum (Ganache for dev) | Immutable proof of document existence |
| Smart Contract | Solidity 0.8.x | On-chain document registry |

---

## 3. Problem Statement

### 3.1 Current Challenges

1. **Document Authenticity:** Traditional document systems rely on trusted third parties
2. **Single Point of Failure:** Centralized storage can be lost, corrupted, or censored
3. **Timestamp Disputes:** Proving when a document existed is difficult without notarization
4. **Trust Dependencies:** Users must trust the storage provider not to tamper with records

### 3.2 User Pain Points

- Legal documents require expensive notarization services
- Academic credentials can be forged without easy verification
- Intellectual property claims lack cryptographic proof of creation date
- Organizations cannot easily prove document integrity to auditors

---

## 4. Solution

### 4.1 Core Approach

The IDP system solves these problems through a three-layer architecture:

1. **Storage Layer (IPFS):** Documents are uploaded to IPFS, receiving a unique content-addressed hash (CID)
2. **Indexing Layer (MongoDB):** Document metadata is indexed for fast queries and history retrieval
3. **Verification Layer (Ethereum):** The IPFS hash is recorded on-chain, providing immutable proof of existence

### 4.2 How It Works

```
User Upload Flow:
1. User selects a document via the web interface
2. Backend receives the file and uploads to IPFS
3. IPFS returns a unique hash (CID) for the content
4. The hash is recorded on the Ethereum blockchain via smart contract
5. Document metadata (filename, hash, uploader, timestamp) is saved to MongoDB
6. User receives confirmation with the IPFS hash and blockchain transaction

Verification Flow:
1. User provides an IPFS hash to verify
2. Backend queries the smart contract on Ethereum
3. Smart contract returns uploader address and timestamp if document exists
4. User can cross-reference the IPFS hash with on-chain record
```

---

## 5. Target Users

### 5.1 Primary User Segments

| Segment | Use Cases |
|---------|-----------|
| **Legal Professionals** | Store contracts, agreements, legal filings with immutable timestamps |
| **Academic Institutions** | Issue verifiable certificates and transcripts |
| **Content Creators** | Prove creation date for intellectual property |
| **Healthcare Providers** | Maintain tamper-evident medical records |
| **Government Agencies** | Store official documents with cryptographic proof |
| **Enterprises** | Compliance documentation and audit trails |

### 5.2 User Personas

**Persona 1: Legal Administrator**
- Needs to store and verify legal documents
- Requires immutable proof of document existence
- Values audit trails and timestamps

**Persona 2: University Registrar**
- Issues academic credentials
- Needs to enable third-party verification
- Requires scalable batch processing

---

## 6. System Architecture

### 6.1 High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         User Interface                          │
│                    (HTML/CSS/JavaScript)                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Express.js API Server                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │   Upload    │  │   Verify    │  │   Document History      │ │
│  │   Endpoint  │  │   Endpoint  │  │   Endpoint              │ │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
         │                    │                    │
         ▼                    ▼                    ▼
┌─────────────────┐  ┌─────────────────┐  ┌───────────────────────┐
│     IPFS        │  │   Ethereum      │  │      MongoDB          │
│   (Kubo Node)   │  │  (Ganache)      │  │   (Document Index)    │
│                 │  │  Smart Contract │  │                       │
│  - File Storage │  │  - logDocument  │  │  - fileName           │
│  - Content      │  │  - verifyDoc    │  │  - ipfsHash (unique)  │
│    Addressing   │  │  - events       │  │  - uploaderAddress    │
│                 │  │                 │  │  - uploadDate         │
└─────────────────┘  └─────────────────┘  └───────────────────────┘
```

### 6.2 Service Layer Architecture

| Service | Responsibility |
|---------|----------------|
| `chunkingService.js` | Splits files into 1MB chunks for IPFS storage |
| `encryptionService.js` | AES-256-GCM encryption/decryption of file chunks |
| `ipfsService.js` | IPFS upload/download operations via Kubo RPC |
| `web3Service.js` | Ethereum blockchain interactions (log/verify) |
| `dbService.js` | MongoDB operations for document metadata |

---

## 7. Core Features

### 7.1 Feature: Document Upload

**Description:** Users can upload any file type to be stored on IPFS with blockchain verification.

**User Story:**
> As a user, I want to upload a document so that I have cryptographic proof of its existence at a specific point in time.

**Acceptance Criteria:**
- [ ] User can select a file from their local device
- [ ] System displays upload progress
- [ ] Upon success, user receives the IPFS hash
- [ ] System provides a link to view the file on IPFS gateway
- [ ] Document is added to the history table

**Technical Flow:**
1. File uploaded via multipart form to `/api/documents/upload`
2. Backend saves file temporarily to `uploads/` directory
3. File uploaded to IPFS via Kubo RPC
4. IPFS hash recorded on blockchain via `logDocument()` smart contract function
5. Metadata saved to MongoDB
6. Temporary file deleted

---

### 7.2 Feature: Document Verification

**Description:** Users can verify any document by providing its IPFS hash.

**User Story:**
> As a verifier, I want to check if a document exists on the blockchain so I can confirm its authenticity and original upload timestamp.

**Acceptance Criteria:**
- [ ] User can input an IPFS hash (CID)
- [ ] System queries the blockchain smart contract
- [ ] If found, displays uploader address and timestamp
- [ ] If not found, displays appropriate error message
- [ ] Provides link to view file on IPFS gateway

**Technical Flow:**
1. Hash submitted to `/api/documents/verify/:hash`
2. Backend calls `verifyDocument()` on smart contract (read-only `.call()`)
3. Smart contract returns uploader address, timestamp, and exists flag
4. Backend formats response with human-readable date
5. Frontend displays verification result

---

### 7.3 Feature: Document History

**Description:** Users can view all documents uploaded through the system.

**User Story:**
> As a user, I want to see a history of all uploaded documents so I can track my submissions and access previous files.

**Acceptance Criteria:**
- [ ] History table displays filename, IPFS hash, upload date
- [ ] Table sorted by newest first
- [ ] Each row has a "View File" link to IPFS gateway
- [ ] Refresh button to reload data
- [ ] Empty state message when no documents exist

**Technical Flow:**
1. Frontend calls `/api/documents/history` on page load
2. Backend queries MongoDB for all documents (sorted by uploadDate descending)
3. Frontend renders table rows dynamically

---

## 8. Technical Specifications

### 8.1 Technology Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Runtime | Node.js | Latest (ES Modules) |
| Framework | Express.js | 5.2.1 |
| Database | MongoDB | 6.0 (via Docker) |
| ODM | Mongoose | 9.6.0 |
| Blockchain | Ethereum (Ganache) | Network ID 1337 |
| Web3 Library | Web3.js | 4.16.0 |
| Smart Contract | Solidity | 0.8.x |
| Storage | IPFS (Kubo) | Latest |
| IPFS Client | kubo-rpc-client | 6.1.0 |
| Frontend | HTML5 + Tailwind CSS | CDN |
| Build Tool | Solc | 0.8.19 |

### 8.2 File Structure

```
idp/
├── contracts/
│   └── DocumentRegistry.sol      # Ethereum smart contract
├── frontend/
│   └── index.html                # Single-page application
├── scripts/
│   └── deploy.js                 # Contract deployment script
├── src/
│   ├── config/
│   │   ├── env.js                # Environment configuration
│   │   ├── db.js                 # MongoDB connection
│   │   └── contractABI.json      # Compiled contract ABI
│   ├── controllers/
│   │   └── documentController.js # Request handlers
│   ├── models/
│   │   └── Document.js           # Mongoose schema
│   ├── routes/
│   │   └── documentRoutes.js     # API route definitions
│   ├── services/
│   │   ├── chunkingService.js    # File chunking logic
│   │   ├── dbService.js          # Database operations
│   │   ├── encryptionService.js  # AES encryption
│   │   ├── ipfsService.js        # IPFS operations
│   │   └── web3Service.js        # Blockchain operations
│   └── app.js                    # Express application entry
├── uploads/                       # Temporary upload directory
├── .env                           # Environment variables
├── docker-compose.yml             # Infrastructure containers
├── package.json                   # Node.js dependencies
└── PRD.md                         # This document
```

### 8.3 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | API server port | 3000 |
| `NODE_ENV` | Environment mode | development |
| `MONGO_URI` | MongoDB connection string | mongodb://127.0.0.1:27017/cpl-network |
| `IPFS_API_URL` | IPFS Kubo RPC endpoint | http://127.0.0.1:5001 |
| `GANACHE_RPC_URL` | Ganache RPC endpoint | http://127.0.0.1:8545 |
| `ENCRYPTION_SECRET` | AES-256 hex key (64 chars) | [configured value] |
| `WEB3_PROVIDER_URL` | Ethereum provider URL | http://127.0.0.1:8545 |
| `ETH_PRIVATE_KEY` | Deployer wallet private key | [configured value] |
| `ETH_PUBLIC_ADDRESS` | Deployer wallet address | 0xe2533a3f5Da8Afa999315E59cFFea596e9d47BE1 |
| `CONTRACT_ADDRESS` | Deployed contract address | 0xd31c93218D10DC9F885a34c3F0311BeC9f1F3a19 |

---

## 9. Smart Contract Specification

### 9.1 Contract Overview

**Contract Name:** `DocumentRegistry`  
**Solidity Version:** 0.8.0  
**License:** MIT

### 9.2 Data Structures

```solidity
struct Document {
    string manifestCid;    // IPFS CID of the document manifest
    address uploader;      // Ethereum address that logged the document
    uint256 timestamp;     // Unix timestamp of registration
    bool exists;           // Existence flag
}
```

### 9.3 State Variables

```solidity
mapping(string => Document) public documents;
```

### 9.4 Events

```solidity
event DocumentLogged(
    string indexed manifestCid,
    address indexed uploader,
    uint256 timestamp
);
```

### 9.5 Functions

#### `logDocument(string memory _manifestCid)`
- **Visibility:** Public
- **Purpose:** Records a document's IPFS hash on-chain
- **Parameters:**
  - `_manifestCid`: The IPFS CID to register
- **Behavior:**
  - Reverts if document already exists (prevents duplicate registration)
  - Stores document struct with uploader, timestamp, and existence flag
  - Emits `DocumentLogged` event
- **Gas Cost:** ~100,000-150,000 gas (varies by CID length)

#### `verifyDocument(string memory _manifestCid)`
- **Visibility:** Public (View)
- **Purpose:** Verifies if a document exists on-chain
- **Parameters:**
  - `_manifestCid`: The IPFS CID to verify
- **Returns:**
  - `address`: Uploader's Ethereum address
  - `uint256`: Registration timestamp
  - `bool`: Existence flag
- **Gas Cost:** 0 (read-only call)

---

## 10. API Reference

### 10.1 Base URL

```
http://localhost:3000/api/documents
```

### 10.2 Endpoints

#### POST `/upload`

Upload a document to IPFS and register on blockchain.

**Request:**
- Content-Type: `multipart/form-data`
- Body: `document` (file field)

**Response (200 OK):**
```json
{
  "message": "Document secured on IPFS and Blockchain!",
  "ipfsHash": "QmXyZ...abc123"
}
```

**Response (400 Bad Request):**
```json
{
  "error": "No file provided"
}
```

**Response (500 Internal Server Error):**
```json
{
  "error": "<error message>"
}
```

---

#### GET `/verify/:hash`

Verify a document's existence on the blockchain.

**Parameters:**
- `hash` (path): IPFS CID to verify

**Response (200 OK):**
```json
{
  "message": "Document cryptographically verified!",
  "ipfsHash": "QmXyZ...abc123",
  "uploader": "0xe2533a3f5Da8Afa999315E59cFFea596e9d47BE1",
  "uploadDate": "5/1/2026, 10:30:45 PM"
}
```

**Response (404 Not Found):**
```json
{
  "message": "Document not found on the blockchain."
}
```

---

#### GET `/history`

Retrieve all uploaded documents from the database.

**Response (200 OK):**
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "fileName": "contract.pdf",
    "ipfsHash": "QmXyZ...abc123",
    "uploaderAddress": "0xe2533a3f5Da8Afa999315E59cFFea596e9d47BE1",
    "uploadDate": "2026-05-01T22:30:45.123Z"
  }
]
```

---

## 11. Data Models

### 11.1 MongoDB Schema

**Collection:** `documents`

```javascript
{
  _id: ObjectId,
  fileName: String,           // Original filename
  ipfsHash: String,           // IPFS CID (unique indexed)
  uploaderAddress: String,    // Ethereum wallet address
  uploadDate: Date            // Timestamp of upload
}
```

**Indexes:**
- `ipfsHash`: Unique index for fast lookups

### 11.2 Blockchain State

**Contract Storage:**
```
documents[_manifestCid] => {
  manifestCid: string,
  uploader: address,
  timestamp: uint256,
  exists: bool
}
```

---

## 12. Infrastructure Requirements

### 12.1 Development Environment

**Docker Containers (via docker-compose.yml):**

| Service | Image | Port | Purpose |
|---------|-------|------|---------|
| MongoDB | mongo:6.0 | 27017 | Document metadata storage |
| Ganache | trufflesuite/ganache:latest | 8545 | Local Ethereum blockchain |
| IPFS | ipfs/kubo:latest | 5001 (API), 8080 (Gateway), 4001 (Swarm) | Decentralized file storage |

### 12.2 System Requirements

| Resource | Minimum | Recommended |
|----------|---------|-------------|
| RAM | 4 GB | 8 GB |
| Storage | 10 GB | 50 GB+ (IPFS data) |
| CPU | 2 cores | 4+ cores |
| Node.js | 18.x | 20.x LTS |

### 12.3 Setup Instructions

1. **Start Infrastructure:**
   ```bash
   docker-compose up -d
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment:**
   - Copy `.env` file and update values as needed
   - Ensure `ENCRYPTION_SECRET` is a 64-character hex string

4. **Deploy Smart Contract:**
   ```bash
   node scripts/deploy.js
   ```
   - Copy the deployed contract address to `.env`

5. **Start API Server:**
   ```bash
   npm run dev    # Development with hot reload
   npm start      # Production mode
   ```

6. **Access Frontend:**
   - Open `frontend/index.html` in a browser
   - Or serve via a static file server

---

## 13. Security Considerations

### 13.1 Encryption

- **Algorithm:** AES-256-GCM
- **Key Size:** 256 bits (32 bytes)
- **IV Size:** 12 bytes (96 bits, GCM standard)
- **Auth Tag:** 16 bytes (128 bits)
- **Storage:** IV + AuthTag + Ciphertext packaged together

### 13.2 Security Measures

| Concern | Mitigation |
|---------|------------|
| **Data Integrity** | AES-GCM authentication tag ensures tamper detection |
| **Blockchain Immutability** | Ethereum provides cryptographic proof of existence |
| **Content Addressing** | IPFS CIDs are content-hashed; any change produces different hash |
| **Private Key Security** | `.env` file should be excluded from version control |

### 13.3 Known Limitations

1. **Development Keys:** Current `.env` contains example private keys - must be replaced for production
2. **No Authentication:** API endpoints are open; no user authentication implemented
3. **No Access Control:** Anyone can query any document hash
4. **Single Encryption Key:** All documents use the same key; key compromise affects all data

### 13.4 Production Recommendations

- [ ] Implement user authentication (OAuth, JWT, or Web3 login)
- [ ] Use per-document encryption keys with key derivation
- [ ] Implement rate limiting on API endpoints
- [ ] Add HTTPS with TLS certificates
- [ ] Use production Ethereum network (mainnet or L2)
- [ ] Implement proper secrets management (AWS Secrets Manager, HashiCorp Vault)
- [ ] Add CORS restrictions for specific origins
- [ ] Implement file type validation and virus scanning

---

## 14. Future Enhancements

### 14.1 Short-Term Roadmap (v1.1 - v1.5)

| Feature | Priority | Description |
|---------|----------|-------------|
| **User Authentication** | High | Web3 login with wallet signature verification |
| **Access Control** | High | Only document uploaders can delete/manage their documents |
| **Batch Upload** | Medium | Upload multiple documents in a single transaction |
| **Document Deletion** | Low | Soft-delete with blockchain tombstone markers |
| **File Type Validation** | Medium | Restrict allowed MIME types |

### 14.2 Medium-Term Roadmap (v2.0)

| Feature | Priority | Description |
|---------|----------|-------------|
| **IPFS Pinning Service** | High | Integrate Pinata or Infura for persistent IPFS storage |
| **Multi-Chain Support** | Medium | Deploy to Polygon, Arbitrum for lower gas fees |
| **Document Sharing** | Medium | Encrypted sharing with specific wallet addresses |
| **Version History** | Low | Track document versions with parent references |
| **Search Functionality** | Medium | Full-text search on document metadata |

### 14.3 Long-Term Vision (v3.0+)

| Feature | Priority | Description |
|---------|----------|-------------|
| **Zero-Knowledge Proofs** | Research | Prove document properties without revealing contents |
| **Decentralized Identity** | High | Integrate with ENS, Ceramic for user identities |
| **DAO Governance** | Low | Community-governed document registry |
| **Mobile Application** | Medium | React Native app for mobile uploads |
| **IPFS Cluster** | Medium | Self-hosted IPFS cluster for redundancy |

---

## Appendix A: Glossary

| Term | Definition |
|------|------------|
| **CID** | Content Identifier - IPFS's content-addressed hash |
| **IPFS** | InterPlanetary File System - peer-to-peer distributed file storage |
| **Ganache** | Local Ethereum blockchain for development |
| **Web3** | Decentralized web technologies built on blockchain |
| **Smart Contract** | Self-executing code on the Ethereum blockchain |
| **AES-256-GCM** | Advanced Encryption Standard with Galois/Counter Mode |
| **Manifest** | JSON metadata file describing document structure |

---

## Appendix B: API Error Codes

| HTTP Status | Meaning |
|-------------|---------|
| 200 | Success |
| 400 | Bad Request (missing file, invalid parameters) |
| 404 | Not Found (document not on blockchain) |
| 500 | Internal Server Error (blockchain/IPFS/DB failure) |

---

## Appendix C: Smart Contract Events

Applications can listen to blockchain events for real-time document tracking:

```javascript
contract.events.DocumentLogged({
    fromBlock: 'latest'
}, (error, event) => {
    if (error) console.error(error);
    console.log('New document registered:', event.returnValues);
});
```

Event data includes:
- `manifestCid`: The IPFS hash that was registered
- `uploader`: The Ethereum address that paid for the transaction
- `timestamp`: Unix timestamp of registration

---

**Document End**
