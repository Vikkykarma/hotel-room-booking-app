import mongoose from "mongoose";

const DBconnect = async () => {
    mongoose.connection.readyState === 1 ? console.log('mongodb already connected')
        : await mongoose.connect(process.env.MONGOURL)
    console.log('mongodb connected');
}

export default DBconnect