/**
 * Vercel serverless entry: runs the Express API (server/index.ts) as a function.
 * vercel.json sends every /api/... request here; Express sees the original path.
 */
import app from '../server/index.js';

export default app;
