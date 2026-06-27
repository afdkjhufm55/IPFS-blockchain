# Comprehensive Project Report: Decentralized Document Vault

## Project Overview & Problem Statement

In the current landscape of public administration and justice systems, the management, storage, and retrieval of legal documents—such as property deeds, court records, and identity certificates—suffer from severe systemic inefficiencies and security vulnerabilities.

Centralized databases or physical archives present distinct liabilities:

- Centralized servers create single points of failure susceptible to cyberattacks and data manipulation.
- Physical papers are prone to environmental degradation and unauthorized destruction.
- Weak authentication models (e.g., passwords or SMS OTPs) expose digital systems to identity theft.
- Traditional systems lack immutable audit trails, making it difficult to trace document access or modification.

The **Decentralized Document Vault** addresses these challenges through an integrated cyber-physical legal document network that combines secure public infrastructure with decentralized technologies. The system provides:

- Tamper-proof storage
- Hardware-level access control
- Automated physical document handling
- High-speed retrieval
- Transparent zero-trust governance for sensitive records

---

# Interdisciplinary Engineering Principles

This project integrates Mechanical Engineering (MEC), Electronics & Communication Engineering (EC), and Computer Science (CS) to create a complete cyber-physical ecosystem.

## 1. Mechanical Engineering (MEC)

### Physical Architecture
An ergonomically designed, tamper-proof public kiosk serves as the system interface.

### Prototyping & CAD Modeling
- Components were designed using CAD software.
- A high-fidelity scaled 3D-printed prototype validated:
  - Structural integrity
  - Component placement
  - User ergonomics

### Automated Ingestion
A motorized roller system driven by stepper motors ensures:

- Precise torque control
- Controlled document movement
- Prevention of paper tearing or jamming

---

## 2. Electronics & Communication Engineering (EC)

### Circuit Simulation & Architecture

The hardware layer uses a microprocessor-driven architecture.

Components include:

- Raspberry Pi (simulated environment)
- Fingerprint scanner (UART communication)
- RFID reader (SPI/I2C communication)

### Access Control Logic

The firmware operates as a local verification state machine:

1. User scans RFID smart card.
2. User provides fingerprint.
3. Credentials are verified.
4. If authenticated:
   - Terminal enters an authorized state.
   - Scanning system unlocks.
   - Blockchain operations become accessible.

### Secure Data Transmission

All communications are encrypted.

Protocols used:

| Function | Protocol |
|-----------|-----------|
| File Transfer | HTTPS/TLS |
| Telemetry & Monitoring | MQTT over TLS |

---

## 3. Computer Science (CS)

The CS layer manages:

- Cryptographic security
- Data chunking
- IPFS storage
- Smart contract execution
- Metadata indexing
- Search and retrieval

---

# System Architecture & Computer Science Components

## 1. Hybrid Web3 Architecture

The solution combines traditional Web2 infrastructure with decentralized Web3 technologies.

### Client Layer
Single Page Application (SPA)

Responsibilities:

- User interface
- DOM rendering
- Secure interactions
- HTTP communication

### Middleware/API Layer

Built using:

- Node.js
- Express.js

Responsibilities:

- REST API management
- Blockchain interaction
- Secure key handling
- File processing

### State Layer (Off-Chain)

MongoDB stores:

- File metadata
- Search tags
- User access configurations

### Storage Layer

IPFS provides:

- Distributed storage
- Content-addressed retrieval
- Peer-to-peer hosting

### Ledger Layer

Ganache (Ethereum Virtual Machine simulation) provides:

- Timestamping
- Ownership tracking
- Immutable verification

### Architecture Diagram

```mermaid
graph TD
    Client[Kiosk SPA]
        -->|HTTP| API[Node.js + Express]

    API -->|JSON-RPC| Blockchain[Ganache EVM]
    API -->|HTTP RPC| IPFS[Distributed IPFS]
    API -->|Mongoose| MongoDB[MongoDB]
```

---

# 2. Cryptography & Hashing Mechanisms

## 2.1 Content-Based Addressing & Encryption

Workflow:

1. Upload document.
2. Encrypt using AES-256.
3. Split into chunks.
4. Store in IPFS.
5. Generate SHA-256 content hash (CID).

Benefits:

- Tamper detection
- Deduplication
- Integrity verification

### Avalanche Effect

A single-bit change in a document generates a completely different hash, enabling instant detection of modifications.

---

## 2.2 Asymmetric Cryptography & Non-Repudiation

Transactions are signed using:

- ECDSA
- Secp256k1 elliptic curve

Benefits:

- Authentication
- Non-repudiation
- Origin verification

---

# 3. Smart Contract & Data Structures

## Solidity Contract

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract DocumentRegistry {

    struct Document {
        string manifestCid;
        address uploader;
        uint256 timestamp;
        bool exists;
    }

    mapping(string => Document) public documents;

    event DocumentLogged(
        string indexed manifestCid,
        address indexed uploader,
        uint256 timestamp
    );

    function logDocument(string memory _manifestCid) public {

        require(
            !documents[_manifestCid].exists,
            "Error: Document already registered."
        );

        documents[_manifestCid] = Document({
            manifestCid: _manifestCid,
            uploader: msg.sender,
            timestamp: block.timestamp,
            exists: true
        });

        emit DocumentLogged(
            _manifestCid,
            msg.sender,
            block.timestamp
        );
    }

    function verifyDocument(
        string memory _manifestCid
    )
        public
        view
        returns (
            address,
            uint256,
            bool
        )
    {
        Document memory doc = documents[_manifestCid];

        return (
            doc.uploader,
            doc.timestamp,
            doc.exists
        );
    }
}
```

### Lookup Optimization

Using Solidity mappings provides:

\[
O(1)
\]

average lookup complexity.

The EVM computes a Keccak-256 hash to directly locate storage slots.

---

## State Transitions

When `logDocument()` executes:

1. Validation occurs.
2. Data is written into blockchain state.
3. Merkle Patricia Trie updates.
4. Duplicate entries trigger:

```solidity
REVERT
```

which restores previous state and refunds unused gas.

---

# 4. Backend I/O & Network Protocols

## File Handling Pipeline

The backend uses:

- Multer
- Node.js File System (`fs`)

Workflow:

```text
Upload
 → Temporary Storage
 → AES Encryption
 → IPFS Upload
 → Local File Deletion
```

### Privacy Protection

After processing:

```javascript
fs.unlinkSync(...)
```

removes local copies.

---

## Network Communication

### IPFS

- HTTP RPC
- Port 5001

### Blockchain

- JSON-RPC
- Port 8545

### Concurrency Model

Upload sequence:

```text
IPFS
  ↓
Blockchain
  ↓
MongoDB
```

This guarantees transactional consistency.

---

# 5. MongoDB Database Schema

Collection:

```text
documents
```

Schema:

```json
{
  "fileName": "String",
  "ipfsHash": "String",
  "uploaderAddress": "String",
  "tags": ["String"],
  "uploadDate": "Date"
}
```

### Indexing

| Field | Index Type |
|---------|------------|
| ipfsHash | Unique B-Tree |
| tags | Multikey |
| uploadDate | B-Tree |

### Query Example

```javascript
Document.find({
    tags: "Deed"
})
.sort({
    uploadDate: -1
});
```

### Performance

Typical search complexity:

\[
O(\log N)
\]

or

\[
O(1)
\]

depending on index coverage.

---

# Innovation & Contribution

## Computer Science

- Decouples storage, indexing, and authentication.
- Combines blockchain integrity with MongoDB search efficiency.
- Eliminates blockchain search bottlenecks.

## Electronics & Communication

- Uses RFID and fingerprint authentication.
- Reduces password-based vulnerabilities.
- Enforces proof-of-physical-presence.

## Mechanical Engineering

- Provides inclusive public access through kiosks.
- Introduces automated paper handling.
- Enables secure digitization of legacy legal records.

---

# Conclusion

The **Decentralized Document Vault** presents a complete Cyber-Physical System (CPS) integrating Mechanical Engineering, Electronics & Communication Engineering, and Computer Science. By combining biometric authentication, secure hardware infrastructure, decentralized storage, blockchain immutability, and high-performance metadata indexing, the system delivers a scalable, transparent, and tamper-resistant framework for legal document management and e-governance applications.