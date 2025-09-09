import { MongoClient, Db } from 'mongodb';

// MongoDB connection
const MONGODB_URI = 'mongodb://localhost:27017';
const DB_NAME = 'mydb';
const COLLECTION_NAME = 'features';

interface GeoJSONPointFeature {
  type: 'Feature';
  geometry: {
    type: 'Point';
    coordinates: [number, number];
  };
  properties: {
    color: [number, number, number];
    radius: number;
  };
}

interface GeoJSONLineStringFeature {
  type: 'Feature';
  geometry: {
    type: 'LineString';
    coordinates: [number, number][];
  };
  properties: {
    color: [number, number, number];
    width: number;
  };
}

interface GeoJSONPolygonFeature {
  type: 'Feature';
  geometry: {
    type: 'Polygon';
    coordinates: [[number, number][]];
  };
  properties: {
    fillColor: [number, number, number, number];
    lineColor: [number, number, number, number];
  };
}

type GeoJSONFeature = GeoJSONPointFeature | GeoJSONLineStringFeature | GeoJSONPolygonFeature;

/**
 * Generates a random coordinate within reasonable geographic bounds
 */
export function generateRandomCoordinate(): [number, number] {
  // Generate coordinates within a reasonable geographic range
  // Longitude: -180 to 180, Latitude: -85 to 85 (avoiding extreme poles)
  const longitude = (Math.random() - 0.5) * 360; // -180 to 180
  const latitude = (Math.random() - 0.5) * 170; // -85 to 85
  return [longitude, latitude];
}

/**
 * Generates a random RGB color
 */
export function generateRandomColor(): [number, number, number] {
  return [
    Math.floor(Math.random() * 256),
    Math.floor(Math.random() * 256),
    Math.floor(Math.random() * 256)
  ];
}

/**
 * Generates a random RGBA color
 */
export function generateRandomRGBAColor(): [number, number, number, number] {
  return [
    Math.floor(Math.random() * 256),
    Math.floor(Math.random() * 256),
    Math.floor(Math.random() * 256),
    Math.floor(Math.random() * 100) + 100 // Alpha between 100-200 for visibility
  ];
}

/**
 * Generates a random Point feature
 */
export function generatePointFeature(): GeoJSONPointFeature {
  return {
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: generateRandomCoordinate()
    },
    properties: {
      color: generateRandomColor(),
      radius: Math.random() * 50 + 5 // Radius between 5-55
    }
  };
}

/**
 * Generates a random LineString feature (polyline)
 */
export function generateLineStringFeature(): GeoJSONLineStringFeature {
  const numPoints = Math.floor(Math.random() * 8) + 3; // 3-10 points
  const coordinates: [number, number][] = [];
  
  // Start with a random coordinate
  let [startLon, startLat] = generateRandomCoordinate();
  coordinates.push([startLon, startLat]);
  
  // Generate subsequent points within a reasonable distance
  for (let i = 1; i < numPoints; i++) {
    const offsetLon = (Math.random() - 0.5) * 2; // ±1 degree
    const offsetLat = (Math.random() - 0.5) * 2; // ±1 degree
    startLon += offsetLon;
    startLat += offsetLat;
    
    // Keep within bounds
    startLon = Math.max(-180, Math.min(180, startLon));
    startLat = Math.max(-85, Math.min(85, startLat));
    
    coordinates.push([startLon, startLat]);
  }
  
  return {
    type: 'Feature',
    geometry: {
      type: 'LineString',
      coordinates
    },
    properties: {
      color: generateRandomColor(),
      width: Math.random() * 8 + 1 // Width between 1-9
    }
  };
}

/**
 * Generates a random Polygon feature
 */
export function generatePolygonFeature(): GeoJSONPolygonFeature {
  const numPoints = Math.floor(Math.random() * 6) + 4; // 4-9 points (excluding closing point)
  const coordinates: [number, number][] = [];
  
  // Generate center point
  const [centerLon, centerLat] = generateRandomCoordinate();
  const radius = Math.random() * 0.05 + 0.01; // Radius between 0.01-0.06 degrees (much smaller)
  
  // Generate polygon points around the center
  for (let i = 0; i < numPoints; i++) {
    const angle = (i / numPoints) * 2 * Math.PI;
    const pointRadius = radius * (0.5 + Math.random() * 0.5); // Vary radius for irregular shape
    const lon = centerLon + Math.cos(angle) * pointRadius;
    const lat = centerLat + Math.sin(angle) * pointRadius;
    
    // Keep within bounds
    const boundedLon = Math.max(-180, Math.min(180, lon));
    const boundedLat = Math.max(-85, Math.min(85, lat));
    
    coordinates.push([boundedLon, boundedLat]);
  }
  
  // Close the polygon by adding the first point at the end
  coordinates.push(coordinates[0]);
  
  return {
    type: 'Feature',
    geometry: {
      type: 'Polygon',
      coordinates: [coordinates] // Polygon coordinates are nested arrays
    },
    properties: {
      fillColor: generateRandomRGBAColor(),
      lineColor: generateRandomRGBAColor()
    }
  };
}

/**
 * Generates a batch of mixed GeoJSON features
 */
export function generateFeatureBatch(batchSize: number): GeoJSONFeature[] {
  const features: GeoJSONFeature[] = [];
  
  for (let i = 0; i < batchSize; i++) {
    const rand = Math.random();
    
    // Distribution: 50% points, 25% polylines, 25% polygons
    if (rand < 0.5) {
      features.push(generatePointFeature());
    } else if (rand < 0.75) {
      features.push(generateLineStringFeature());
    } else {
      features.push(generatePolygonFeature());
    }
  }
  
  return features;
}

/**
 * Inserts features into MongoDB in batches
 */
export async function insertFeaturesInBatches(
  db: Db,
  totalFeatures: number,
  batchSize: number = 1000,
  collectionName: string = COLLECTION_NAME
): Promise<void> {
  const totalBatches = Math.ceil(totalFeatures / batchSize);
  let insertedCount = 0;
  
  console.log(`Starting insertion of ${totalFeatures} features in ${totalBatches} batches...`);
  
  for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
    const currentBatchSize = Math.min(batchSize, totalFeatures - insertedCount);
    const features = generateFeatureBatch(currentBatchSize);
    
    try {
      const result = await db.collection(collectionName).insertMany(features);
      insertedCount += result.insertedCount;
      
      const progress = Math.round((insertedCount / totalFeatures) * 100);
      console.log(`Batch ${batchIndex + 1}/${totalBatches} completed. Inserted ${result.insertedCount} features. Total: ${insertedCount}/${totalFeatures} (${progress}%)`);
      
      // Small delay to prevent overwhelming the database
      if (batchIndex % 10 === 0 && batchIndex > 0) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
    } catch (error) {
      console.error(`Error inserting batch ${batchIndex + 1}:`, error);
      throw error;
    }
  }
  
  console.log(`Successfully inserted ${insertedCount} features into MongoDB`);
}

/**
 * Main function to generate and insert 500,000 features
 */
export async function generateAndInsert500kFeatures(): Promise<void> {
  let client: MongoClient;
  
  try {
    // Connect to MongoDB
    client = new MongoClient(MONGODB_URI);
    await client.connect();
    const db = client.db(DB_NAME);
    
    console.log('Connected to MongoDB');
    
    // Get current count
    const currentCount = await db.collection(COLLECTION_NAME).countDocuments();
    console.log(`Current features in database: ${currentCount}`);
    
    // Insert 500,000 new features
    const featuresToAdd = 2;
    const batchSize = 1000; // Optimal batch size for MongoDB
    
    await insertFeaturesInBatches(db, featuresToAdd, batchSize);
    
    // Get final count
    const finalCount = await db.collection(COLLECTION_NAME).countDocuments();
    console.log(`Final features in database: ${finalCount}`);
    console.log(`Added ${finalCount - currentCount} features`);
    
  } catch (error) {
    console.error('Error during data generation:', error);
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
  generateAndInsert500kFeatures()
    .then(() => {
      console.log('Data generation completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Data generation failed:', error);
      process.exit(1);
    });
}
