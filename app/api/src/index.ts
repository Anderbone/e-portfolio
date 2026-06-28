import { Hono } from "hono";
import { createApiV1 } from "./api-v1.js";

export const app = new Hono();

app.route("/api/v1", createApiV1());

export default app;
