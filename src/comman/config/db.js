import mongoose from "mongoose";

const connectDb= async ()=>{
    try {
        const connection= await mongoose.connect(process.env.MONGO_URI);
        if(connection){
            console.log(`MongoDB Connected: `);
        }
    } catch (error) {
        console.error(`MongoDB Connection Error: ${error.message}`);
        process.exit(1);
    }
}

export default connectDb;