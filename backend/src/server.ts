import express, { Application, Request, Response } from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import connectDB from "./config/database";
import { errorHandler, notFound } from "./middleware/error.middleware";
import { setupSwagger } from './config/swagger';


// Import Routes
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import productRoutes from "./routes/product.routes";
import storeRoutes from "./routes/store.routes";
import pointsRoutes from "./routes/points.routes";
import auctionRoutes from "./routes/auction.routes";
import competitionRoutes from "./routes/competition.routes";

dotenv.config();
connectDB();

const app: Application = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(helmet());

// Swagger Documentation
setupSwagger(app);


// Route تجريبية
app.get("/", (req: Request, res: Response) => {
  res.json({
    message: "🕌 مرحباً بك في منصة مسابقة تحفيظ القرآن",
    status: "working",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      users: "/api/users",
      products: "/api/products",
      store: "/api/store",
      points: "/api/points",
      auctions: "/api/auctions",
      competitions: "/api/competitions",
    },
  });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/store", storeRoutes);
app.use("/api/points", pointsRoutes);
app.use("/api/auctions", auctionRoutes);
app.use("/api/competitions", competitionRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);
// تشغيل السيرفر
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`\n🚀 Server Connected on: http://localhost:${PORT}\n`);
  });
}

export default app;