import express from "express";
import "dotenv/config";

const app = express();
app.get("/health", (_request, response) => response.json({ ok: true }));
