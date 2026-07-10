import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
    fileName: { type: String, required: true },
    ipfsHash: { type: String, required: true, unique: true },
    uploaderAddress: { type: String, required: true },
    uploadDate: { type: Date, default: Date.now },
    tags: {
        type: [{ type: String, minlength: 1 }],
        default: [],
        validate: {
            validator: (arr) => arr.length <= 50,
            message: 'A document cannot have more than 50 tags.'
        }
    }
});

export default mongoose.model('Document', documentSchema);