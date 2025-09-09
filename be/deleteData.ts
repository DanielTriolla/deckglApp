import { MongoClient, Db } from 'mongodb';

// MongoDB connection
const MONGODB_URI = 'mongodb://localhost:27017';
const DB_NAME = 'mydb';
const COLLECTION_NAME = 'features';

/**
 * Deletes a specified number of features from MongoDB
 */
export async function deleteFeatures(
  db: Db,
  featuresToDelete: number,
  collectionName: string = COLLECTION_NAME
): Promise<void> {
  console.log(`Starting deletion of ${featuresToDelete} features...`);
  
  // Get current count by geometry type
  const [pointCount, lineStringCount, polygonCount, totalCount] = await Promise.all([
    db.collection(collectionName).countDocuments({ 'geometry.type': 'Point' }),
    db.collection(collectionName).countDocuments({ 'geometry.type': 'LineString' }),
    db.collection(collectionName).countDocuments({ 'geometry.type': 'Polygon' }),
    db.collection(collectionName).countDocuments()
  ]);

  console.log(`Current database stats:`);
  console.log(`  - Total features: ${totalCount}`);
  console.log(`  - Points: ${pointCount}`);
  console.log(`  - LineStrings: ${lineStringCount}`);
  console.log(`  - Polygons: ${polygonCount}`);

  if (featuresToDelete >= totalCount) {
    throw new Error(`Cannot delete ${featuresToDelete} features. Database only has ${totalCount} features.`);
  }

  // Calculate how many of each type to delete to maintain proportions
  const pointsToDelete = Math.floor(featuresToDelete * (pointCount / totalCount));
  const lineStringsToDelete = Math.floor(featuresToDelete * (lineStringCount / totalCount));
  const polygonsToDelete = featuresToDelete - pointsToDelete - lineStringsToDelete;

  console.log(`Deletion plan:`);
  console.log(`  - Points to delete: ${pointsToDelete}`);
  console.log(`  - LineStrings to delete: ${lineStringsToDelete}`);
  console.log(`  - Polygons to delete: ${polygonsToDelete}`);

  let deletedCount = 0;

  // Delete points in batches
  if (pointsToDelete > 0) {
    console.log('Deleting points...');
    const pointsToDeleteIds = await db.collection(collectionName)
      .find({ 'geometry.type': 'Point' })
      .limit(pointsToDelete)
      .project({ _id: 1 })
      .toArray();
    
    const pointIds = pointsToDeleteIds.map(doc => doc._id);
    const pointResult = await db.collection(collectionName).deleteMany({ _id: { $in: pointIds } });
    deletedCount += pointResult.deletedCount;
    console.log(`Deleted ${pointResult.deletedCount} points`);
  }

  // Delete linestrings in batches
  if (lineStringsToDelete > 0) {
    console.log('Deleting linestrings...');
    const lineStringsToDeleteIds = await db.collection(collectionName)
      .find({ 'geometry.type': 'LineString' })
      .limit(lineStringsToDelete)
      .project({ _id: 1 })
      .toArray();
    
    const lineStringIds = lineStringsToDeleteIds.map(doc => doc._id);
    const lineStringResult = await db.collection(collectionName).deleteMany({ _id: { $in: lineStringIds } });
    deletedCount += lineStringResult.deletedCount;
    console.log(`Deleted ${lineStringResult.deletedCount} linestrings`);
  }

  // Delete polygons in batches
  if (polygonsToDelete > 0) {
    console.log('Deleting polygons...');
    const polygonsToDeleteIds = await db.collection(collectionName)
      .find({ 'geometry.type': 'Polygon' })
      .limit(polygonsToDelete)
      .project({ _id: 1 })
      .toArray();
    
    const polygonIds = polygonsToDeleteIds.map(doc => doc._id);
    const polygonResult = await db.collection(collectionName).deleteMany({ _id: { $in: polygonIds } });
    deletedCount += polygonResult.deletedCount;
    console.log(`Deleted ${polygonResult.deletedCount} polygons`);
  }

  console.log(`Successfully deleted ${deletedCount} features from MongoDB`);
}

/**
 * Main function to delete 400,000 features
 */
export async function delete400kFeatures(): Promise<void> {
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
    
    // Delete 400,000 features
    const featuresToDelete = 400000;
    
    if (currentCount < featuresToDelete) {
      console.log(`Warning: Database only has ${currentCount} features, but ${featuresToDelete} requested for deletion.`);
      console.log(`Will delete all ${currentCount} features instead.`);
    }
    
    const actualFeaturesToDelete = Math.min(featuresToDelete, currentCount);
    await deleteFeatures(db, actualFeaturesToDelete);
    
    // Get final count
    const finalCount = await db.collection(COLLECTION_NAME).countDocuments();
    console.log(`Final features in database: ${finalCount}`);
    console.log(`Deleted ${currentCount - finalCount} features`);
    
  } catch (error) {
    console.error('Error during data deletion:', error);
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
  delete400kFeatures()
    .then(() => {
      console.log('Data deletion completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Data deletion failed:', error);
      process.exit(1);
    });
}
