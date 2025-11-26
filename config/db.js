import mongoose from "mongoose";
import "dotenv/config";

const conectarDB = async () => {
  try {
    await mongoose.connect(process.env.DB_MONGO,{
      dbName: "uptask",
    });

    console.log("MongoDB conectado");
  } catch (error) {
    console.log("Hubo un error");
    console.log(error);
    process.exit(1);
  }
};

export default conectarDB;
