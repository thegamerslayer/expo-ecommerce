import express from "express";
import path from "path";
import { ENV } from "./src/config/env.js"
import { connectDB } from "./src/config/db.js";
import { clerkMiddleware } from '@clerk/express'
import {serve} from "inngest/express"
import { functions,inngest } from "./src/config/inngest.js";

const app = express();
app.use(clerkMiddleware());
app.use(express.json())

const __dirname = path.resolve()


app.use("/api/inngest",serve({client:inngest,functions:functions}))


app.get("/api/health", (req, res) => {
    res.status(200).json({ message: "Success" });
})


if (ENV.NODE_ENV === "production") {
    app.use(express.static(path.join(__dirname, "../admin/dist")));

    app.get("/{*any}", (req, res) => {
        res.sendFile(path.join(__dirname, "../admin", "dist", "index.html"));
    });
}


connectDB()
    .then(() => {
        app.listen(ENV.PORT, () => {
            console.log(`Server is running on port ${ENV.PORT}`);
        });
    })
    .catch((error) => {
        console.error("Failed to start server:", error);
        process.exit(1);
    });