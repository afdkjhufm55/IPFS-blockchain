# IPFS-blockchain

A decentralized application (dApp) that integrates IPFS (InterPlanetary File System) with Ethereum smart contracts. This project uses a Node.js/Express backend, MongoDB for database management, Ganache for a local blockchain environment, and a dedicated local IPFS node (Kubo) to securely and efficiently store distributed files.

*   **Backend:** Node.js, Express.js, Mongoose
*   **Blockchain:** Web3.js, Solidity (`solc`), Ganache (Local RPC)
*   **Decentralized Storage:** IPFS (via `kubo-rpc-client` and local Docker node)
*   **Database:** MongoDB
*   **Infrastructure:** Docker & Docker Compose

## Prerequisites

Before you begin, ensure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/en/) (v16.x or higher is recommended)
*   [Docker](https://www.docker.com/get-started) 
*   A modern web browser (Chrome, Firefox, Brave, etc.)

## Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone [https://github.com/afdkjhufm55/IPFS-blockchain.git](https://github.com/afdkjhufm55/IPFS-blockchain.git)
    cd IPFS-blockchain
    ```

2.  **Install backend dependencies:**
    Install all required Node.js packages (Express, Mongoose, Web3, etc.) by running:
    ```bash
    npm install
    ```

3.  **Spin up the infrastructure (Docker):**
    The project relies on local Docker containers for MongoDB, Ganache (Ethereum test network), and IPFS. Start them in detached mode by running:
    ```bash
    docker-compose up -d
    ```
    *This command will pull the required images (`mongo:6.0`, `trufflesuite/ganache:latest`, `ipfs/kubo:latest`) and bind the necessary ports (27017 for Mongo, 8545 for Ganache, 5001/8080/4001 for IPFS).*

## 💻 Running the Application

1.  **Start the backend development server:**
    In the root directory, run the backend using `nodemon`:
    ```bash
    npm run dev
    ```
    *(Note: If you want to run it without hot-reloading, you can use `npm start` instead).*

2.  **Open the frontend:**
    Navigate to the `frontend` directory and open `index.html` in your web browser. You can do this by double-clicking the file in your file explorer, or by using a tool like VS Code's "Live Server" extension.

## Stopping the Application
The App can be closed by closing the terminal then by quitting docker desktop app
