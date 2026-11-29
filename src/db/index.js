import dns from "node:dns"
dns.setServers(["8.8.8.8", "1.1.1.1"]) // Node on this machine defaults to 127.0.0.1, which refuses SRV lookups


import mongoose from "mongoose"
import { DB_NAME } from "../constants.js"

const connectDB = async()=>{
    try{
        const mongoUri = process.env.MONGODB_URI
        if (!mongoUri) {
            throw new Error("MONGODB_URI is not configured")
        }

        const connectionInstance = await mongoose.connect(mongoUri, {
            dbName: DB_NAME
        })
        console.log(`\n MongoDB connected !! DB HOST: ${connectionInstance.connection.host}`)

    } catch(error){
        console.log("MONGODB connection error", error);
        process.exit(1)
    }
}

export default connectDB;
