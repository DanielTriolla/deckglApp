import { MongoClient, Db } from 'mongodb';
import { generatePointFeature } from './generateData';
import { Server as SocketIOServer } from 'socket.io';

// MongoDB connection
const MONGODB_URI = 'mongodb://localhost:27017';
const DB_NAME = 'mydb';
const COLLECTION_NAME = 'features';

/**
 * Adds a single feature to the database and broadcasts it live
 */
export async function addLiveFeature(
  db: Db,
  io: SocketIOServer,
  featureType: 'point' | 'linestring' | 'polygon' = 'point',
  collectionName: string = COLLECTION_NAME
): Promise<any> {
  let newFeature;
  
  // Generate the appropriate feature type
  switch (featureType) {
    case 'point':
      newFeature = generatePointFeature();
      break;
    case 'linestring':
      const { generateLineStringFeature } = await import('./generateData');
      newFeature = generateLineStringFeature();
      break;
    case 'polygon':
      const { generatePolygonFeature } = await import('./generateData');
      newFeature = generatePolygonFeature();
      break;
    default:
      newFeature = generatePointFeature();
  }
  
  try {
    // Insert into database
    const result = await db.collection(collectionName).insertOne(newFeature);
    
    if (result.acknowledged) {
      // Add the MongoDB _id to the feature for the client
      const featureWithId = { ...newFeature, _id: result.insertedId };
      
      // Broadcast to all connected clients
      io.emit('newFeature', featureWithId);
      
      console.log(`✅ Added new ${featureType} and broadcasted to clients:`, result.insertedId);
      return featureWithId;
    } else {
      throw new Error('Failed to insert feature into database');
    }
  } catch (error) {
    console.error('❌ Error adding live feature:', error);
    throw error;
  }
}

/**
 * Main function to add a live point
 */
export async function addLivePoint(): Promise<void> {
  let client: MongoClient;
  
  try {
    // Note: In a real implementation, you would get the io instance from your main server
    // For this demo, we'll just add to database without broadcasting
    client = new MongoClient(MONGODB_URI);
    await client.connect();
    const db = client.db(DB_NAME);
    
    console.log('Connected to MongoDB');
    
    // Generate and insert a new point
    const newPoint = generatePointFeature();
    const result = await db.collection(COLLECTION_NAME).insertOne(newPoint);
    
    if (result.acknowledged) {
      console.log(`✅ Added new point to database:`, result.insertedId);
      console.log('📍 Point coordinates:', newPoint.geometry.coordinates);
      console.log('🎨 Point properties:', newPoint.properties);
    }
    
  } catch (error) {
    console.error('Error adding live point:', error);
    throw error;
  } finally {
    if (client!) {
      await client.close();
      console.log('MongoDB connection closed');
    }
  }
}

// Run the script if called directly
if (require.main === module) {
  addLivePoint()
    .then(() => {
      console.log('Live point added successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Failed to add live point:', error);
      process.exit(1);
    });
}
