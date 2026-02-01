import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    uuid: String,
    accemail: String,
    blockedSites: [{
        url: String,
        duration: Number,
        currentLeft: Number,
        block: Boolean
    }]
});

const User = mongoose.model('User', userSchema);

export default User;
