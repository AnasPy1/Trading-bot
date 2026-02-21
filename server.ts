import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

import { GoogleGenAI } from "@google/genai";

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("trading.db");
const JWT_SECRET = process.env.JWT_SECRET || "default_secret";

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT DEFAULT 'user',
    plan TEXT DEFAULT 'free',
    stripe_customer_id TEXT
  );

  CREATE TABLE IF NOT EXISTS bots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    name TEXT,
    strategy TEXT,
    status TEXT DEFAULT 'stopped',
    config TEXT,
    balance REAL DEFAULT 1000.0,
    initial_balance REAL DEFAULT 1000.0,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS trades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bot_id INTEGER,
    symbol TEXT,
    type TEXT,
    price REAL,
    amount REAL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(bot_id) REFERENCES bots(id)
  );

  CREATE TABLE IF NOT EXISTS market_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    symbol TEXT,
    price REAL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed initial market data if empty
const marketCount = db.prepare("SELECT COUNT(*) as count FROM market_data").get() as { count: number };
if (marketCount.count === 0) {
  db.prepare("INSERT INTO market_data (symbol, price) VALUES (?, ?)").run("BTC/USDT", 65000);
  db.prepare("INSERT INTO market_data (symbol, price) VALUES (?, ?)").run("ETH/USDT", 3500);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Auth Middleware
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  // Auth Routes
  app.post("/api/auth/register", async (req, res) => {
    const { email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    try {
      const result = db.prepare("INSERT INTO users (email, password) VALUES (?, ?)").run(email, hashedPassword);
      const token = jwt.sign({ id: result.lastInsertRowid, email }, JWT_SECRET);
      res.json({ token, user: { id: result.lastInsertRowid, email, plan: 'free' } });
    } catch (err) {
      res.status(400).json({ error: "Email already exists" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET);
    res.json({ token, user: { id: user.id, email: user.email, plan: user.plan } });
  });

  // Bot Routes
  app.get("/api/bots", authenticate, (req: any, res) => {
    const bots = db.prepare("SELECT * FROM bots WHERE user_id = ?").all(req.user.id);
    res.json(bots);
  });

  app.post("/api/bots", authenticate, (req: any, res) => {
    const { name, strategy, config, initial_balance } = req.body;
    const result = db.prepare("INSERT INTO bots (user_id, name, strategy, config, balance, initial_balance) VALUES (?, ?, ?, ?, ?, ?)")
      .run(req.user.id, name, strategy, JSON.stringify(config), initial_balance, initial_balance);
    res.json({ id: result.lastInsertRowid, name, strategy, status: 'stopped', balance: initial_balance });
  });

  app.post("/api/bots/:id/toggle", authenticate, (req: any, res) => {
    const bot = db.prepare("SELECT * FROM bots WHERE id = ? AND user_id = ?").get(req.params.id, req.user.id) as any;
    if (!bot) return res.status(404).json({ error: "Bot not found" });
    const newStatus = bot.status === 'active' ? 'stopped' : 'active';
    db.prepare("UPDATE bots SET status = ? WHERE id = ?").run(newStatus, req.params.id);
    res.json({ status: newStatus });
  });

  // Market Data
  app.get("/api/market", (req, res) => {
    const data = db.prepare("SELECT * FROM market_data ORDER BY timestamp DESC LIMIT 20").all();
    res.json(data);
  });

  // Trade History
  app.get("/api/trades", authenticate, (req: any, res) => {
    const trades = db.prepare(`
      SELECT t.*, b.name as bot_name 
      FROM trades t 
      JOIN bots b ON t.bot_id = b.id 
      WHERE b.user_id = ? 
      ORDER BY t.timestamp DESC 
      LIMIT 50
    `).all(req.user.id);
    res.json(trades);
  });

  // Simulation Engine (Runs every 10 seconds)
  setInterval(() => {
    // 1. Update Market Prices
    const symbols = ["BTC/USDT", "ETH/USDT"];
    symbols.forEach(symbol => {
      const lastPrice = db.prepare("SELECT price FROM market_data WHERE symbol = ? ORDER BY timestamp DESC LIMIT 1").get(symbol) as any;
      const change = (Math.random() - 0.5) * 100; // Random change
      const newPrice = Math.max(1, lastPrice.price + change);
      db.prepare("INSERT INTO market_data (symbol, price) VALUES (?, ?)").run(symbol, newPrice);
    });

    // 2. Execute Bot Logic
    const activeBots = db.prepare("SELECT * FROM bots WHERE status = 'active'").all() as any[];
    activeBots.forEach(async (bot) => {
      const symbol = "BTC/USDT"; // Hardcoded for demo
      const marketHistory = db.prepare("SELECT price, timestamp FROM market_data WHERE symbol = ? ORDER BY timestamp DESC LIMIT 20").all(symbol) as any[];
      const currentPrice = marketHistory[0].price;
      
      let action: 'BUY' | 'SELL' | null = null;

      if (bot.strategy === 'AI_GENIUS') {
        // Use Gemini for AI Strategy
        try {
          const prompt = `As an expert crypto trading bot, analyze this price history for ${symbol} and decide if we should BUY, SELL, or HOLD. 
          History (latest first): ${JSON.stringify(marketHistory.map(h => h.price))}
          Current Price: ${currentPrice}
          Respond ONLY with a single word: BUY, SELL, or HOLD.`;
          
          const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
          });
          
          const decision = response.text?.trim().toUpperCase();
          if (decision === 'BUY') action = 'BUY';
          if (decision === 'SELL') action = 'SELL';
        } catch (err) {
          console.error("AI Strategy Error:", err);
        }
      } else {
        // Simple Random Strategy for other bots
        action = Math.random() > 0.8 ? (Math.random() > 0.5 ? 'BUY' : 'SELL') : null;
      }
      
      if (action === 'BUY' && bot.balance >= currentPrice * 0.1) {
        const amount = 0.1;
        db.prepare("INSERT INTO trades (bot_id, symbol, type, price, amount) VALUES (?, ?, ?, ?, ?)")
          .run(bot.id, symbol, 'BUY', currentPrice, amount);
        db.prepare("UPDATE bots SET balance = balance - ? WHERE id = ?").run(currentPrice * amount, bot.id);
      } else if (action === 'SELL') {
        const amount = 0.1;
        db.prepare("INSERT INTO trades (bot_id, symbol, type, price, amount) VALUES (?, ?, ?, ?, ?)")
          .run(bot.id, symbol, 'SELL', currentPrice, amount);
        db.prepare("UPDATE bots SET balance = balance + ? WHERE id = ?").run(currentPrice * amount, bot.id);
      }
    });
  }, 10000);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
