import fs from 'fs';
import path from 'path';
import solc from 'solc';
import { Web3 } from 'web3';
import { config } from '../src/config/env.js';

const web3 = new Web3(config.web3ProviderUrl);

const deploy = async () => {
    console.log('[Web3] Compiling Smart Contract...');
    
    const contractPath = path.resolve('contracts', 'DocumentRegistry.sol');
    const source = fs.readFileSync(contractPath, 'utf8');

    const input = {
        language: 'Solidity',
        sources: { 'DocumentRegistry.sol': { content: source } },
        settings: { outputSelection: { '*': { '*': ['*'] } } }
    };

    const output = JSON.parse(solc.compile(JSON.stringify(input)));
    const contract = output.contracts['DocumentRegistry.sol']['DocumentRegistry'];
    
    const abi = contract.abi;
    const bytecode = contract.evm.bytecode.object;

    // Save ABI for the Express service to use later
    fs.writeFileSync(path.resolve('src', 'config', 'contractABI.json'), JSON.stringify(abi, null, 2));

    console.log('[Web3] Deploying to Ganache...');
    const account = web3.eth.accounts.privateKeyToAccount(config.ethPrivateKey);
    web3.eth.accounts.wallet.add(account);

    const deployContract = new web3.eth.Contract(abi);
    const deployTx = deployContract.deploy({ data: '0x' + bytecode });
    
    const gas = await deployTx.estimateGas({ from: account.address });
    
    const deployedInstance = await deployTx.send({
        from: account.address,
        gas: gas.toString(),
        gasPrice: '20000000000'
    });

    console.log(`\n✅ Contract deployed successfully!`);
    console.log(`⚠️ ADD THIS TO YOUR .env FILE:`);
    console.log(`CONTRACT_ADDRESS=${deployedInstance.options.address}\n`);
};

deploy().catch(console.error);