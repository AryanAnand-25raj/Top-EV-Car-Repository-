import mongoose from 'mongoose';
const STATE_MAP = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
    99: 'uninitialized',
};
export function getDatabaseState() {
    return STATE_MAP[mongoose.connection.readyState] ?? 'disconnected';
}
export async function connectDatabase(mongoUri) {
    if (mongoose.connection.readyState === 1) {
        return mongoose;
    }
    return mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10,
    });
}
export async function disconnectDatabase() {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
}
