import express, { type Express } from "express";
import cors from "cors";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import router from "./routes";

const PgStore = connectPgSimple(session);

const app: Express = express();

app.set("trust proxy", 1);

app.use(cors({
  origin: true,
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const isHttps = process.env.REPL_ID != null || process.env.REPLIT_DEPLOYMENT === "1";

app.use(session({
  store: new PgStore({
    conString: process.env.DATABASE_URL,
    tableName: "session",
    createTableIfMissing: false,
    pruneSessionInterval: 60 * 60,
  }),
  secret: process.env.SESSION_SECRET ?? "quov-ai-super-secret-key-change-in-prod",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: isHttps,
    maxAge: 14 * 24 * 60 * 60 * 1000,
    sameSite: isHttps ? "none" : "lax",
  },
}));

app.use("/api", router);

export default app;
