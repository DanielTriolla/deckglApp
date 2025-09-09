import express from 'express';
import cors from 'cors';
import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

const app = express();
const port = 8080;

// Enable CORS for all routes
app.use(cors());

// Middleware to parse JSON
app.use(express.json());

// Define a route for GET requests to the root URL
app.get('/', (req: Request, res: Response) => {
  res.send('Hello World from Express!');
});

// Route to serve GeoJSON data
app.get('/api/geojson', (req: Request, res: Response) => {
  try {
    const geoJsonPath = path.join(__dirname, 'data', 'sample-geojson.json');
    const geoJsonData = fs.readFileSync(geoJsonPath, 'utf8');
    const parsedData = JSON.parse(geoJsonData);
    
    res.json(parsedData);
  } catch (error) {
    console.error('Error reading GeoJSON file:', error);
    res.status(500).json({ error: 'Failed to load GeoJSON data' });
  }
});

// Route to get API info
app.get('/api', (req: Request, res: Response) => {
  res.json({
    message: 'DeckGL App API',
    version: '1.0.0',
    endpoints: {
      geojson: '/api/geojson',
      health: '/api/health'
    }
  });
});

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Start the server
app.listen(port, () => {
  console.log(`Example app listening at http://localhost:${port}`);
  console.log(`API endpoints:`);
  console.log(`  - GeoJSON data: http://localhost:${port}/api/geojson`);
  console.log(`  - API info: http://localhost:${port}/api`);
  console.log(`  - Health check: http://localhost:${port}/api/health`);
});