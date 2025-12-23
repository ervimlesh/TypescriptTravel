import mongoose from "mongoose";
import chalk from "chalk";

const connectDB = async (): Promise<void> => {
  try {
    const mongoUrl = process.env.MONGO_URL;

    if (!mongoUrl) {
      throw new Error("MONGO_URL is missing");
    }

    const conn = await mongoose.connect(mongoUrl);

    console.log(
      chalk.bgMagenta.white(
        ` Connected To MongoDB Database: ${conn.connection.host} `
      )
    );
  } catch (error) {
    const err = error as Error;
    console.error(chalk.bgRed.white(` Error in MongoDB: ${err.message} `));
    process.exit(1);
  }
};

export default connectDB;
