import express from 'express';
import cors from 'cors';
import { Request, Response } from 'express';
import { MongoClient, Db } from 'mongodb';

const app = express();
const port = 8080;

// MongoDB connection
const MONGODB_URI = 'mongodb://localhost:27017';
const DB_NAME = 'mydb';
const COLLECTION_NAME = 'features';

let db: Db;

// Connect to MongoDB
async function connectToMongoDB() {
  try {
    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    db = client.db(DB_NAME);
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error);
    process.exit(1);
  }
}

// Enable CORS for all routes
app.use(cors());

// Middleware to parse JSON
app.use(express.json());

// Define a route for GET requests to the root URL
app.get('/', (req: Request, res: Response) => {
  res.send('Hello World from Express!');
});

// Route to serve GeoJSON data from MongoDB
app.get('/api/geojson', async (req: Request, res: Response) => {
  try {
    // Get query parameters for pagination and filtering
    const limit = parseInt(req.query.limit as string) || 1000; // Default to 1000 features
    const skip = parseInt(req.query.skip as string) || 0;
    const geometryType = req.query.type as string; // Filter by geometry type
    
    // Build query filter
    const filter: any = {};
    if (geometryType) {
      filter['geometry.type'] = geometryType;
    }
    
    // Fetch features from MongoDB
    const features = await db.collection(COLLECTION_NAME)
      .find(filter)
      .skip(skip)
      .limit(limit)
      .toArray();
    
    // Create GeoJSON FeatureCollection
    const geoJsonData = {
      type: 'FeatureCollection',
      features: features
    };
    
    res.json(geoJsonData);
  } catch (error) {
    console.error('Error fetching GeoJSON data from MongoDB:', error);
    res.status(500).json({ error: 'Failed to load GeoJSON data from database' });
  }
});

// Route to get API info
app.get('/api', (req: Request, res: Response) => {
  res.json({
    message: 'DeckGL App API',
    version: '1.0.0',
    dataSource: 'MongoDB',
    endpoints: {
      geojson: '/api/geojson?limit=1000&skip=0',
      health: '/api/health',
      stats: '/api/stats'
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

// Route to serve mixed GeoJSON data (points + polygons)
app.get('/api/geojson/mixed', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 500;
    const pointsLimit = Math.floor(limit * 0.7); // 70% points
    const polygonsLimit = Math.floor(limit * 0.3); // 30% polygons
    
    // Fetch points and polygons separately
    const [points, polygons] = await Promise.all([
      db.collection(COLLECTION_NAME).find({ 'geometry.type': 'Point' }).limit(pointsLimit).toArray(),
      db.collection(COLLECTION_NAME).find({ 'geometry.type': 'Polygon' }).limit(polygonsLimit).toArray()
    ]);
    
    // Combine and shuffle the features
    const allFeatures = [...points, ...polygons];
    
    // Create GeoJSON FeatureCollection
    const geoJsonData = {
      type: 'FeatureCollection',
      features: allFeatures
    };
    
    res.json(geoJsonData);
  } catch (error) {
    console.error('Error fetching mixed GeoJSON data from MongoDB:', error);
    res.status(500).json({ error: 'Failed to load mixed GeoJSON data from database' });
  }
});

// Database stats endpoint
app.get('/api/stats', async (req: Request, res: Response) => {
  try {
    const count = await db.collection(COLLECTION_NAME).countDocuments();
    res.json({
      totalFeatures: count,
      collection: COLLECTION_NAME,
      database: DB_NAME
    });
  } catch (error) {
    console.error('Error getting database stats:', error);
    res.status(500).json({ error: 'Failed to get database statistics' });
  }
});

// Start the server
async function startServer() {
  await connectToMongoDB();
  
  app.listen(port, () => {
    console.log(`Example app listening at http://localhost:${port}`);
    console.log(`API endpoints:`);
    console.log(`  - GeoJSON data: http://localhost:${port}/api/geojson`);
    console.log(`  - API info: http://localhost:${port}/api`);
    console.log(`  - Health check: http://localhost:${port}/api/health`);
  });
}

startServer().catch(console.error);