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

    event DocumentLogged(string indexed manifestCid, address indexed uploader, uint256 timestamp);

    function logDocument(string memory _manifestCid) public {
        require(!documents[_manifestCid].exists, "Document already exists on-chain");
        
        documents[_manifestCid] = Document({
            manifestCid: _manifestCid,
            uploader: msg.sender,
            timestamp: block.timestamp,
            exists: true
        });

        emit DocumentLogged(_manifestCid, msg.sender, block.timestamp);
    }

    function verifyDocument(string memory _manifestCid) public view returns (address, uint256, bool) {
        Document memory doc = documents[_manifestCid];
        return (doc.uploader, doc.timestamp, doc.exists);
    }
}