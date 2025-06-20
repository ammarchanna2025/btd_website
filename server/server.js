import express from "express";
import cors from "cors";
import 'dotenv/config';
import cookieParser from "cookie-parser";
import connectDB from "./config/mongodb.js";
import { authRouter } from "./routes/authRoutes.js";
import { userRouter } from "./routes/userRoutes.js";
import { uploadRouter } from "./routes/uploadRoutes.js";
import { analysisRouter } from "./routes/analysisRoutes.js";
import { reportRouter } from "./routes/reportRoutes.js";
import { adminRouter } from "./routes/adminRoutes.js";
import { fastapiRouter } from "./routes/fastapiRoutes.js";
import { doctorRouter } from "./routes/doctorRoutes.js";

const app = express();
const port = process.env.PORT || 4001;
connectDB();

const allowedOrigins = ['http://localhost:5173']

app.use(express.json());
app.use(cookieParser());
app.use(cors({origin:allowedOrigins, credentials: true}))

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

app.get('/',(req, res)=>res.send("Brain Tumor Detection API Working"));
app.use('/api/auth',authRouter)
app.use('/api/user', userRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/analysis', analysisRouter);
app.use('/api/report', reportRouter);
app.use('/api/admin', adminRouter);
app.use('/api/fastapi', fastapiRouter);
app.use('/api/doctor', doctorRouter);

app.listen(port, ()=>console.log(`Server started on PORT:${port}`));

