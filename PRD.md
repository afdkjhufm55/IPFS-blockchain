# Product Requirements Document (PRD)
## Decentralized Document Vault (IDP)

**Version:** 1.1.0
**Last Updated:** 2026-07-10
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
15. [Changelog](#15-changelog)

---

## 1. Executive Summary

The **Decentralized Document Vault (IDP)** is a Web3 application that enables users to securely store documents on IPFS (InterPlanetary File System) while cryptographically proving ownership and authenticity on the Ethereum blockchain. The system combines decentralized storage with blockchain immutability to create a tamper-proof document verification platform.

As of v1.1.0, the system has been extended with document tagging and search capabilities. Users can now attach comma-separated tags to documents at upload time, and later search the document history by tag (AND-logic, case-insensitive) or by filename (partial, case-insensitive). Tags are stored as MongoDB metadata and are not recorded on-chain.

### Key Value Propositions

- **Immutable Proof of Existence:** Documents anchored to the Ethereum blockchain cannot be altered or backdated
- **Decentralized Storage:** Files stored on IPFS ensure no single point of failure
- **Cryptographic Security:** AES-256-GCM encryption protects document contents
- **Transparent Verification:** Anyone can verify a document's authenticity without trusting a central authority
- **Flexible Categorisation:** Documents can be tagged and searched by category or filename for fast retrieval

---

## 2. Product Overview

### 2.1 Product Vision

Create a trustless, decentralized system where users can:
1. Upload documents with cryptographic proof of ownership
2. Attach metadata tags to documents for categorisation
3. Verify document authenticity at any time
4. Search and filter uploaded documents by tag or filename
5. Maintain a searchable history of all uploaded documents

### 2.2 System Components

| Component | Technology | Purpose |
|-----------|------------|---------|
| Frontend | HTML5 + Tailwind CSS + Vanilla JS | User interface for upload/verify/search operations |
| Backend API | Node.js + Express.js | RESTful API handling business logic |
| Database | MongoDB | High-speed indexing of document metadata including tags |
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
5. **Discoverability:** Without metadata, finding specific documents in large collections is slow and error-prone

### 3.2 User Pain Points

- Legal documents require expensive notarization services
- Academic credentials can be forged without easy verification
- Intellectual property claims lack cryptographic proof of creation date
- Organizations cannot easily prove document integrity to auditors
- Users with many uploaded documents have no way to filter or categorize them

---

## 4. Solution

### 4.1 Core Approach

The IDP system solves these problems through a three-layer architecture:

1. **Storage Layer (IPFS):** Documents are uploaded to IPFS, receiving a unique content-addressed hash (CID)
2. **Indexing Layer (MongoDB):** Document metadata — including tags — is indexed for fast queries and history retrieval
3. **Verification Layer (Ethereum):** The IPFS hash is recorded on-chain, providing immutable proof of existence

### 4.2 How It Works

User Upload Flow:

User selects a document via the web interface
User optionally enters comma-separated tags (e.g. "invoice, legal, 2026")
Backend receives the file and tags, uploads file to IPFS
IPFS returns a unique hash (CID) for the content
The hash is recorded on the Ethereum blockchain via smart contract
Document metadata (filename, hash, uploader, timestamp, tags) is saved to MongoDB
User receives confirmation with the IPFS hash and saved tags
Verification Flow:

User provides an IPFS hash to verify
Backend queries the smart contract on Ethereum
Smart contract returns uploader address and timestamp if document exists
User can cross-reference the IPFS hash with on-chain record
Tag Search Flow:

User enters one or more tags in the "Search Tags" bar (comma-separated)
Frontend calls GET /api/documents/search?tags=<encoded tags>
Backend normalises tags (trim, lowercase) and queries MongoDB with $all (AND logic)
Results sorted by upload date descending are returned and rendered in the history table
Filename Search Flow:

User enters a partial or full filename in the "Search Name" bar
Frontend calls GET /api/documents/search-name?q=<encoded query>
Backend performs a case-insensitive regex match on the fileName field in MongoDB
Results sorted by upload date descending are returned and rendered in the history table

---

## 5. Target Users

### 5.1 Primary User Segments

| Segment | Use Cases |
|---------|-----------|
| **Legal Professionals** | Store contracts, agreements, legal filings with immutable timestamps; tag by case or matter |
| **Academic Institutions** | Issue verifiable certificates and transcripts; tag by year or programme |
| **Content Creators** | Prove creation date for intellectual property; tag by project or medium |
| **Healthcare Providers** | Maintain tamper-evident medical records; tag by patient category or record type |
| **Government Agencies** | Store official documents with cryptographic proof; tag by department or classification |
| **Enterprises** | Compliance documentation and audit trails; tag by department, project, or compliance standard |

### 5.2 User Personas

**Persona 1: Legal Administrator**
- Needs to store and verify legal documents
- Requires immutable proof of document existence
- Values audit trails, timestamps, and the ability to filter documents by matter or case tag

**Persona 2: University Registrar**
- Issues academic credentials
- Needs to enable third-party verification
- Requires scalable batch processing and the ability to search transcripts by year or programme tag

---

## 6. System Architecture

### 6.1 High-Level Architecture Diagram

┌─────────────────────────────────────────────────────────────────┐ │ User Interface │ │ (HTML/CSS/JavaScript + Tailwind CSS) │ │ Upload Form (file + tags) │ Verify Form │ History + Search │ └─────────────────────────────────────────────────────────────────┘ │ ▼ ┌─────────────────────────────────────────────────────────────────┐ │ Express.js API Server │ │ ┌──────────┐ ┌──────────┐ ┌────────────┐ ┌─────────────┐ │ │ │ Upload │ │ Verify │ │ History │ │ Search │ │ │ │ Endpoint │ │ Endpoint │ │ Endpoint │ │ Endpoints │ │ │ └──────────┘ └──────────┘ └────────────┘ └─────────────┘ │ └─────────────────────────────────────────────────────────────────┘ │ │ │ ▼ ▼ ▼ ┌─────────────────┐ ┌─────────────────┐ ┌───────────────────────┐ │ IPFS │ │ Ethereum │ │ MongoDB │ │ (Kubo Node) │ │ (Ganache) │ │ (Document Index) │ │ │ │ Smart Contract │ │ │ │ - File Storage │ │ - logDocument │ │ - fileName │ │ - Content │ │ - verifyDoc │ │ - ipfsHash (unique) │ │ Addressing │ │ - events │ │ - uploaderAddress │ │ │ │ │ │ - uploadDate │ └─────────────────┘ └─────────────────┘ │ - tags (array) │ └───────────────────────┘


### 6.2 Service Layer Architecture

| Service | Responsibility |
|---------|----------------|
| `chunkingService.js` | Splits files into 1MB chunks for IPFS storage |
| `encryptionService.js` | AES-256-GCM encryption/decryption of file chunks |
| `ipfsService.js` | IPFS upload/download operations via Kubo RPC |
| `web3Service.js` | Ethereum blockchain interactions (log/verify) |
| `dbService.js` | MongoDB operations for document metadata |

### 6.3 Tag Normalisation Pipeline

All tags — both at write time (upload) and read time (search) — pass through the same normalisation pipeline:

Raw input string │ ▼ Split on commas │ ▼ Trim whitespace from each token │ ▼ Convert to lowercase │ ▼ Discard empty strings │ ▼ Discard tokens longer than 50 characters │ ▼ Remove case-insensitive duplicates (keep first occurrence) │ ▼ Cap at 50 tags (upload) / 10 tags (search query) │ ▼ Normalised tag array


---

## 7. Core Features

### 7.1 Feature: Document Upload

**Description:** Users can upload any file type to be stored on IPFS with blockchain verification and optional metadata tags.

**User Story:**
> As a user, I want to upload a document and attach tags to it, so that I have cryptographic proof of its existence and can find it later by category.

**Acceptance Criteria:**
- [x] User can select a file from their local device
- [x] User can optionally enter comma-separated tags in a dedicated input field
- [x] System displays upload progress message
- [x] Upon success, user receives the IPFS hash and the saved tags
- [x] System provides a link to view the file on IPFS gateway
- [x] Tags input is cleared after a successful upload
- [x] Document (with tags) is immediately added to the history table

**Technical Flow:**
1. File and optional `tags` string uploaded via multipart form to `POST /api/documents/upload`
2. Backend saves file temporarily to `uploads/` directory
3. File uploaded to IPFS via Kubo RPC
4. IPFS hash recorded on blockchain via `logDocument()` smart contract function
5. Tags parsed via normalisation pipeline (split, trim, lowercase, dedupe, max 50)
6. Metadata saved to MongoDB including the normalised tags array
7. Temporary file deleted
8. Response includes `ipfsHash` and `tags` array

---

### 7.2 Feature: Document Verification

**Description:** Users can verify any document by providing its IPFS hash, which is checked against the Ethereum blockchain.

**User Story:**
> As a verifier, I want to check if a document exists on the blockchain so I can confirm its authenticity and original upload timestamp.

**Acceptance Criteria:**
- [x] User can input an IPFS hash (CID)
- [x] System queries the blockchain smart contract
- [x] If found, displays uploader address and timestamp
- [x] If not found, displays appropriate error message
- [x] Provides link to view file on IPFS gateway

**Technical Flow:**
1. Hash submitted to `GET /api/documents/verify/:hash`
2. Backend calls `verifyDocument()` on smart contract (read-only `.call()`)
3. Smart contract returns uploader address, timestamp, and exists flag
4. Backend formats response with human-readable date
5. Frontend displays verification result

**Note on Ganache Restarts:** Ganache is an in-memory blockchain. If the Ganache container is restarted (e.g. via `docker-compose down`), all on-chain state is wiped and the contract must be redeployed with `node scripts/deploy.js`. Use `docker-compose stop` (not `down`) to preserve state between sessions, or configure a persistent volume in `docker-compose.yml`.

---

### 7.3 Feature: Document History

**Description:** Users can view all documents uploaded through the system, including their tags.

**User Story:**
> As a user, I want to see a history of all uploaded documents so I can track my submissions, view their tags, and access previous files.

**Acceptance Criteria:**
- [x] History table displays filename, IPFS hash, upload date, tags, and action link
- [x] Tags displayed alphabetically as comma-separated list; `—` shown for untagged documents
- [x] Table sorted by newest first
- [x] Each row has a "View File" link to IPFS gateway
- [x] Refresh button reloads full history and clears any active search
- [x] Empty state message when no documents exist

**Technical Flow:**
1. Frontend calls `GET /api/documents/history` on page load
2. Backend queries MongoDB for all documents (sorted by `uploadDate` descending)
3. Frontend renders table rows dynamically including the `tags` field

---

### 7.4 Feature: Tag-Based Search

**Description:** Users can filter the document history by entering one or more tags. All entered tags must match (AND logic).

**User Story:**
> As a user, I want to search my uploaded documents by tag so that I can quickly find documents belonging to a specific category.

**Acceptance Criteria:**
- [x] Search bar labelled with placeholder "Search by tags, e.g. invoice, legal" in the Document History section
- [x] User enters one or more comma-separated tags and clicks "Search Tags"
- [x] Results show only documents whose tag list contains ALL entered tags
- [x] Tag matching is case-insensitive
- [x] Results sorted newest first
- [x] If no documents match, a "No documents found" message is shown
- [x] Validation message shown if the search bar is empty on submit
- [x] "Clear" button and "Refresh" button both reset the search and reload full history
- [x] Error message shown if the API call fails

**Technical Flow:**
1. Frontend normalises and URL-encodes the tag input and calls `GET /api/documents/search?tags=<encoded>`
2. Backend normalises query tags (trim, lowercase, discard empty, cap at 10)
3. MongoDB `$all` operator used for AND-logic matching against stored lowercase tag arrays
4. Results sorted by `uploadDate` descending and returned as JSON array

---

### 7.5 Feature: Filename Search

**Description:** Users can filter the document history by entering a partial or full filename.

**User Story:**
> As a user, I want to search my uploaded documents by filename so that I can quickly locate a specific file without scrolling through the full history.

**Acceptance Criteria:**
- [x] Search bar labelled with placeholder "Search by filename..." in the Document History section
- [x] User enters a partial or full filename and clicks "Search Name"
- [x] Results show all documents whose filename contains the entered string (partial match)
- [x] Matching is case-insensitive
- [x] Results sorted newest first
- [x] If no documents match, a "No documents found" message is shown
- [x] Validation message shown if the search bar is empty on submit
- [x] "Clear" button and "Refresh" button both reset the search and reload full history
- [x] Error message shown if the API call fails

**Technical Flow:**
1. Frontend URL-encodes the input and calls `GET /api/documents/search-name?q=<encoded>`
2. Backend validates `q` parameter is non-empty
3. MongoDB regex query with `$options: 'i'` performs case-insensitive partial match on `fileName`
4. Results sorted by `uploadDate` descending and returned as JSON array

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

idp/ ├── contracts/ │ └── DocumentRegistry.sol # Ethereum smart contract ├── frontend/ │ └── index.html # Single-page application ├── scripts/ │ └── deploy.js # Contract deployment script ├── src/ │ ├── config/ │ │ ├── env.js # Environment configuration │ │ ├── db.js # MongoDB connection │ │ └── contractABI.json # Compiled contract ABI │ ├── controllers/ │ │ └── documentController.js # Request handlers (upload, verify, history, search by tags, search by name) │ ├── models/ │ │ └── Document.js # Mongoose schema (includes tags field) │ ├── routes/ │ │ └── documentRoutes.js # API route definitions │ ├── services/ │ │ ├── chunkingService.js # File chunking logic │ │ ├── dbService.js # Database operations │ │ ├── encryptionService.js # AES encryption │ │ ├── ipfsService.js # IPFS operations │ │ └── web3Service.js # Blockchain operations │ └── app.js # Express application entry ├── uploads/ # Temporary upload directory ├── .env # Environment variables ├── docker-compose.yml # Infrastructure containers ├── package.json # Node.js dependencies └── PRD.md # This document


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
| `CONTRACT_ADDRESS` | Deployed contract address | [set after running deploy.js] |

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
9.3 State Variables
mapping(string => Document) public documents;
9.4 Events
event DocumentLogged(
    string indexed manifestCid,
    address indexed uploader,
    uint256 timestamp
);
9.5 Functions
logDocument(string memory _manifestCid)
Visibility: Public
Purpose: Records a document's IPFS hash on-chain
Parameters: _manifestCid — The IPFS CID to register
Behavior:
Reverts if document already exists (prevents duplicate registration)
Stores document struct with uploader, timestamp, and existence flag
Emits DocumentLogged event
Gas Cost: ~100,000–150,000 gas (varies by CID length)
verifyDocument(string memory _manifestCid)
Visibility: Public (View)
Purpose: Verifies if a document exists on-chain
Parameters: _manifestCid — The IPFS CID to verify
Returns: address (uploader), uint256 (timestamp), bool (exists)
Gas Cost: 0 (read-only call)
10. API Reference
10.1 Base URL
http://localhost:3000/api/documents
10.2 Endpoints
POST /upload
Upload a document to IPFS and register on blockchain. Optionally attach tags.

Request:

Content-Type: multipart/form-data
Body fields:
document (file, required) — the file to upload
tags (string, optional) — comma-separated tag string e.g. "invoice, legal, 2026"
Tag Processing Rules:

Split on commas, trim whitespace, convert to lowercase
Empty tokens discarded; tokens longer than 50 characters discarded
Case-insensitive duplicates removed (first occurrence kept)
Maximum 50 tags stored
Response (200 OK):

{
  "message": "Document secured on IPFS and Blockchain!",
  "ipfsHash": "QmXyZ...abc123",
  "tags": ["invoice", "legal", "2026"]
}
Response (400 Bad Request):

{ "error": "No file provided" }
Response (500 Internal Server Error):

{ "error": "<error message>" }
GET /verify/:hash
Verify a document's existence on the blockchain.

Parameters: hash (path) — IPFS CID to verify

Response (200 OK):

{
  "message": "Document cryptographically verified!",
  "ipfsHash": "QmXyZ...abc123",
  "uploader": "0xe2533a3f5Da8Afa999315E59cFFea596e9d47BE1",
  "uploadDate": "5/1/2026, 10:30:45 PM"
}
Response (404 Not Found):

{ "message": "Document not found on the blockchain." }
GET /history
Retrieve all uploaded documents from the database, sorted newest first. Includes tags for each document.

Response (200 OK):

[
  {
    "_id": "507f1f77bcf86cd799439011",
    "fileName": "contract.pdf",
    "ipfsHash": "QmXyZ...abc123",
    "uploaderAddress": "0xe2533a3f5Da8Afa999315E59cFFea596e9d47BE1",
    "uploadDate": "2026-05-01T22:30:45.123Z",
    "tags": ["legal", "contract", "2026"]
  }
]
GET /search?tags=<tag1,tag2,...>
Search documents by tags. All provided tags must be present on a document (AND logic).

Query Parameters:

tags (required) — comma-separated tag values, 1–10 tags, e.g. ?tags=invoice,legal
Matching Rules:

Query tags are trimmed and lowercased before matching
Uses MongoDB $all operator — document must contain every query tag
Results sorted by uploadDate descending
Response (200 OK):

[
  {
    "_id": "507f1f77bcf86cd799439011",
    "fileName": "invoice_jan.pdf",
    "ipfsHash": "QmABC...123",
    "uploaderAddress": "0xe2533...",
    "uploadDate": "2026-06-01T10:00:00.000Z",
    "tags": ["invoice", "legal", "2026"]
  }
]
Response (200 OK — no matches):

[]
Response (400 Bad Request):

{ "error": "tags query parameter is required and must contain at least one non-empty tag" }
Response (500 Internal Server Error):

{ "error": "Internal server error" }
GET /search-name?q=<query>
Search documents by filename using a case-insensitive partial match.

Query Parameters:

q (required) — partial or full filename string, e.g. ?q=invoice
Matching Rules:

MongoDB regex query with $options: 'i' on the fileName field
Matches any document whose filename contains the query string
Results sorted by uploadDate descending
Response (200 OK):

[
  {
    "_id": "507f1f77bcf86cd799439012",
    "fileName": "invoice_jan.pdf",
    "ipfsHash": "QmDEF...456",
    "uploaderAddress": "0xe2533...",
    "uploadDate": "2026-06-01T10:00:00.000Z",
    "tags": ["invoice", "2026"]
  }
]
Response (400 Bad Request):

{ "error": "q query parameter is required" }
Response (500 Internal Server Error):

{ "error": "Internal server error" }
11. Data Models
11.1 MongoDB Schema
Collection: documents

{
  _id: ObjectId,
  fileName: String,           // Original filename (required)
  ipfsHash: String,           // IPFS CID (required, unique indexed)
  uploaderAddress: String,    // Ethereum wallet address (required)
  uploadDate: Date,           // Timestamp of upload (default: Date.now)
  tags: [String]              // Array of normalised lowercase tag strings (default: [])
                              // Each element: minlength 1, max 50 elements total
}
Indexes:

ipfsHash: Unique index for fast lookups and duplicate prevention
tags: Used by $all queries for tag-based search (MongoDB uses the index on array fields automatically)
11.2 Tag Field Constraints (enforced by Mongoose)
Constraint	Value
Field type	Array of Strings
Default value	[] (empty array)
Min element length	1 character
Max elements	50
Normalisation	Lowercase, trimmed, deduped at write time
11.3 Blockchain State
Contract Storage:

documents[_manifestCid] => {
  manifestCid: string,
  uploader: address,
  timestamp: uint256,
  exists: bool
}
12. Infrastructure Requirements
12.1 Development Environment
Docker Containers (via docker-compose.yml):

Service	Image	Port	Purpose
MongoDB	mongo:6.0	27017	Document metadata storage (including tags)
Ganache	trufflesuite/ganache:latest	8545	Local Ethereum blockchain
IPFS	ipfs/kubo:latest	5001 (API), 8080 (Gateway), 4001 (Swarm)	Decentralized file storage
12.2 System Requirements
Resource	Minimum	Recommended
RAM	4 GB	8 GB
Storage	10 GB	50 GB+ (IPFS data)
CPU	2 cores	4+ cores
Node.js	18.x	20.x LTS
12.3 Setup Instructions
Start Infrastructure:

docker-compose up -d
Install Dependencies:

npm install
Configure Environment:

Copy .env file and update values as needed
Ensure ENCRYPTION_SECRET is a 64-character hex string
Deploy Smart Contract:

node scripts/deploy.js
Copy the deployed contract address to .env as CONTRACT_ADDRESS
Important: Must be re-run any time Ganache state is wiped (i.e. after docker-compose down)
Start API Server:

npm run dev    # Development with hot reload
npm start      # Production mode
Access Frontend:

Open 
index.html
 in a browser
Or serve via a static file server
12.4 Avoiding Contract Redeployment
Ganache is an in-memory blockchain and loses state on container restart. To preserve state:

Use docker-compose stop instead of docker-compose down between sessions
Or add a named volume to the Ganache service in docker-compose.yml to persist chain data to disk
13. Security Considerations
13.1 Encryption
Algorithm: AES-256-GCM
Key Size: 256 bits (32 bytes)
IV Size: 12 bytes (96 bits, GCM standard)
Auth Tag: 16 bytes (128 bits)
Storage: IV + AuthTag + Ciphertext packaged together
### 13.2 Security Measures (continued)

| Concern | Mitigation |
|---------|------------|
| **Data Integrity** | AES-GCM authentication tag ensures tamper detection |
| **Blockchain Immutability** | Ethereum provides cryptographic proof of existence |
| **Content Addressing** | IPFS CIDs are content-hashed; any change produces different hash |
| **Private Key Security** | `.env` file should be excluded from version control |
| **Tag Injection** | Tags are normalised (trimmed, lowercased, length-capped) before storage; no raw user strings are executed |
| **Search Injection** | Filename search uses Mongoose regex which escapes input via the driver; no raw query string is executed directly |

### 13.3 Known Limitations

1. **Development Keys:** Current `.env` contains example private keys — must be replaced for production
2. **No Authentication:** API endpoints are open; no user authentication implemented
3. **No Access Control:** Anyone can query any document hash or search all documents
4. **Single Encryption Key:** All documents use the same key; key compromise affects all data
5. **Ganache Volatility:** Local blockchain state is lost on container restart; contract must be redeployed
6. **Unescaped Regex in Search:** The filename search uses the raw query string as a MongoDB regex. In production this should be escaped to prevent ReDoS attacks

### 13.4 Production Recommendations

- [ ] Implement user authentication (OAuth, JWT, or Web3 login)
- [ ] Use per-document encryption keys with key derivation
- [ ] Implement rate limiting on all API endpoints
- [ ] Add HTTPS with TLS certificates
- [ ] Use production Ethereum network (mainnet or L2)
- [ ] Implement proper secrets management (AWS Secrets Manager, HashiCorp Vault)
- [ ] Add CORS restrictions for specific origins
- [ ] Implement file type validation and virus scanning
- [ ] Escape regex special characters in the `/search-name` endpoint before passing to MongoDB
- [ ] Add MongoDB indexes on `tags` and `fileName` fields for large-scale search performance

---

## 14. Future Enhancements

### 14.1 Short-Term Roadmap (v1.2 – v1.5)

| Feature | Priority | Description |
|---------|----------|-------------|
| **User Authentication** | High | Web3 login with wallet signature verification |
| **Access Control** | High | Only document uploaders can manage their own documents |
| **Tag Editing** | Medium | Allow users to add or remove tags on existing documents |
| **Batch Upload** | Medium | Upload multiple documents in a single operation |
| **File Type Validation** | Medium | Restrict allowed MIME types on upload |
| **Document Deletion** | Low | Soft-delete with blockchain tombstone markers |

### 14.2 Medium-Term Roadmap (v2.0)

| Feature | Priority | Description |
|---------|----------|-------------|
| **IPFS Pinning Service** | High | Integrate Pinata or Infura for persistent IPFS storage |
| **Multi-Chain Support** | Medium | Deploy to Polygon, Arbitrum for lower gas fees |
| **Document Sharing** | Medium | Encrypted sharing with specific wallet addresses |
| **Version History** | Low | Track document versions with parent references |
| **Combined Search** | Medium | Single search bar that matches both filename and tags simultaneously |
| **Tag Autocomplete** | Low | Suggest existing tags from MongoDB as user types |
| **Regex Hardening** | High | Escape special characters in `/search-name` to prevent ReDoS |

### 14.3 Long-Term Vision (v3.0+)

| Feature | Priority | Description |
|---------|----------|-------------|
| **Zero-Knowledge Proofs** | Research | Prove document properties without revealing contents |
| **Decentralized Identity** | High | Integrate with ENS, Ceramic for user identities |
| **DAO Governance** | Low | Community-governed document registry |
| **Mobile Application** | Medium | React Native app for mobile uploads with tag support |
| **IPFS Cluster** | Medium | Self-hosted IPFS cluster for redundancy |
| **Full-Text Search** | Medium | Index document content (for plaintext files) alongside metadata |

---

## 15. Changelog

### v1.1.0 — 2026-07-10

**New Features:**

- **Document Tagging:** Users can attach comma-separated tags to a document at upload time. Tags are normalised (trimmed, lowercased, deduplicated, max 50 tags, max 50 chars per tag) before storage in MongoDB.
- **Tag-Based Search (`GET /api/documents/search?tags=...`):** New API endpoint that returns documents matching ALL provided tags (AND logic, case-insensitive, max 10 query tags). Results sorted newest first.
- **Filename Search (`GET /api/documents/search-name?q=...`):** New API endpoint that returns documents whose filename contains the query string (case-insensitive partial match using MongoDB regex). Results sorted newest first.
- **Tags Column in History Table:** The Document History table now includes a Tags column showing each document's tags alphabetically as a comma-separated list. Untagged documents show `—`.
- **Dual Search UI:** The Document History section now includes two independent search bars — one for filename search (blue) and one for tag search (purple). A shared "Clear" button resets both and reloads full history.
- **Tags in Upload Response:** The `POST /upload` response now includes the stored `tags` array alongside `ipfsHash`. Tags are displayed in the upload success message on the frontend.

**Data Model Changes:**

- `Document` Mongoose schema extended with a `tags` field: `[String]`, default `[]`, each element minlength 1, max 50 elements.

**API Changes:**

- `POST /upload` — now accepts optional `tags` field in multipart form body; response now includes `tags` array
- `GET /history` — response now includes `tags` array on each document
- `GET /search` — new endpoint (tag-based AND search)
- `GET /search-name` — new endpoint (filename partial match search)

**Frontend Changes:**

- Upload form: added "Tags (comma-separated, optional)" input field; cleared on successful upload
- History table: added Tags column
- History section: added filename search bar ("Search Name" button) and tag search bar ("Search Tags" button) with shared "Clear" button
- Refresh button now clears both search inputs and reloads full history

---

### v1.0.0 — 2026-05-01

- Initial release
- Document upload to IPFS with blockchain registration
- Document verification via smart contract
- Document history table
- AES-256-GCM encryption
- MongoDB metadata indexing

---

## Appendix A: Glossary

| Term | Definition |
|------|------------|
| **CID** | Content Identifier — IPFS's content-addressed hash |
| **IPFS** | InterPlanetary File System — peer-to-peer distributed file storage |
| **Ganache** | Local Ethereum blockchain for development |
| **Web3** | Decentralized web technologies built on blockchain |
| **Smart Contract** | Self-executing code on the Ethereum blockchain |
| **AES-256-GCM** | Advanced Encryption Standard with Galois/Counter Mode |
| **Manifest** | JSON metadata file describing document structure |
| **Tag** | A short user-defined label attached to a document, stored in MongoDB as a lowercase string |
| **AND Search** | A search mode where ALL provided tags must be present on a document for it to be returned |
| **Partial Match** | A search mode where the query string need only appear as a substring of the target field |

---

## Appendix B: API Error Codes

| HTTP Status | Meaning |
|-------------|---------|
| 200 | Success |
| 400 | Bad Request (missing file, missing/empty query params) |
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
