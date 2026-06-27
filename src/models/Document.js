import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
    fileName: { type: String, required: true },
    ipfsHash: { type: String, required: true, unique: true },
    uploaderAddress: { type: String, required: true },
    uploadDate: { type: Date, default: Date.now }
});

export default mongoose.model('Document', documentSchema);