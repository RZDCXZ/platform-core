module.exports = {
  async up(db) {
    console.log("Starting backup fields renaming migration...");
    let totalUpdated = 0;
    
    // Helper function to handle field renaming with conflict resolution
    async function renameFieldSafely(collection, oldField, newField, collectionName) {
      console.log(`Processing ${collectionName} collection: ${oldField} -> ${newField}`);
      
      // Check for documents that have both old and new fields
      const conflictCount = await db.collection(collection).countDocuments({
        [oldField]: { $exists: true },
        [newField]: { $exists: true }
      });
      
      if (conflictCount > 0) {
        console.log(`WARNING: Found ${conflictCount} documents in ${collectionName} with both ${oldField} and ${newField} fields`);
        console.log(`Merging strategy: Keeping ${newField} value, removing ${oldField}`);
        
        // Remove old field from documents that have both
        const conflictResult = await db.collection(collection).updateMany(
          {
            [oldField]: { $exists: true },
            [newField]: { $exists: true }
          },
          { $unset: { [oldField]: "" } }
        );
        console.log(`Removed ${oldField} from ${conflictResult.modifiedCount} conflicted documents`);
      }
      
      // Count documents with only old field
      const renameCount = await db.collection(collection).countDocuments({
        [oldField]: { $exists: true },
        [newField]: { $exists: false }
      });
      console.log(`Found ${renameCount} ${collectionName} documents to rename ${oldField} -> ${newField}`);
      
      if (renameCount > 0) {
        // Rename old field to new field for documents that don't have the new field
        const renameResult = await db.collection(collection).updateMany(
          {
            [oldField]: { $exists: true },
            [newField]: { $exists: false }
          },
          { $rename: { [oldField]: newField } }
        );
        console.log(`Successfully renamed ${oldField} -> ${newField} in ${renameResult.modifiedCount} ${collectionName} documents`);
        return renameResult.modifiedCount;
      } else {
        console.log(`No documents need renaming in ${collectionName}`);
        return 0;
      }
    }
    
    // 1. 重命名 chat-topics 集合中的 tunedLLMIdBackup -> tunedLLMBackup
    try {
      const chatTopicsUpdated = await renameFieldSafely("chattopics", "tunedLLMIdBackup", "tunedLLMBackup", "chattopics");
      totalUpdated += chatTopicsUpdated;
    } catch (error) {
      console.error("Failed to rename tunedLLMIdBackup in chattopics:", error.message);
      throw error;
    }

    // 2. 重命名 characters 集合中的 tunedLLMIdBackup -> tunedLLMBackup
    try {
      const charactersUpdated = await renameFieldSafely("characters", "tunedLLMIdBackup", "tunedLLMBackup", "characters");
      totalUpdated += charactersUpdated;
    } catch (error) {
      console.error("Failed to rename tunedLLMIdBackup in characters:", error.message);
      throw error;
    }

    // 3. 重命名 podcasts 集合中的 tunedLLMIdBackup -> tunedLLMBackup
    try {
      const podcastsUpdated = await renameFieldSafely("podcasts", "tunedLLMIdBackup", "tunedLLMBackup", "podcasts");
      totalUpdated += podcastsUpdated;
    } catch (error) {
      console.error("Failed to rename tunedLLMIdBackup in podcasts:", error.message);
      throw error;
    }

    // 4. 重命名 voices 集合中的 ttsModelIdBackup -> ttsModelBackup
    try {
      const voicesUpdated = await renameFieldSafely("voices", "ttsModelIdBackup", "ttsModelBackup", "voices");
      totalUpdated += voicesUpdated;
    } catch (error) {
      console.error("Failed to rename ttsModelIdBackup in voices:", error.message);
      throw error;
    }

    console.log(`Backup fields renaming migration completed successfully! Total documents updated: ${totalUpdated}`);
  },

  async down(db) {
    console.log("Starting backup fields renaming rollback...");
    let totalRolledBack = 0;
    
    // Helper function to handle rollback with conflict resolution
    async function rollbackFieldSafely(collection, newField, oldField, collectionName) {
      console.log(`Rolling back ${collectionName} collection: ${newField} -> ${oldField}`);
      
      // Check for documents that have both new and old fields
      const conflictCount = await db.collection(collection).countDocuments({
        [newField]: { $exists: true },
        [oldField]: { $exists: true }
      });
      
      if (conflictCount > 0) {
        console.log(`WARNING: Found ${conflictCount} documents in ${collectionName} with both ${newField} and ${oldField} fields`);
        console.log(`Rollback strategy: Keeping ${oldField} value, removing ${newField}`);
        
        // Remove new field from documents that have both
        const conflictResult = await db.collection(collection).updateMany(
          {
            [newField]: { $exists: true },
            [oldField]: { $exists: true }
          },
          { $unset: { [newField]: "" } }
        );
        console.log(`Removed ${newField} from ${conflictResult.modifiedCount} conflicted documents`);
      }
      
      // Count documents with only new field
      const rollbackCount = await db.collection(collection).countDocuments({
        [newField]: { $exists: true },
        [oldField]: { $exists: false }
      });
      console.log(`Found ${rollbackCount} ${collectionName} documents to rollback ${newField} -> ${oldField}`);
      
      if (rollbackCount > 0) {
        // Rename new field back to old field for documents that don't have the old field
        const rollbackResult = await db.collection(collection).updateMany(
          {
            [newField]: { $exists: true },
            [oldField]: { $exists: false }
          },
          { $rename: { [newField]: oldField } }
        );
        console.log(`Successfully rolled back ${newField} -> ${oldField} in ${rollbackResult.modifiedCount} ${collectionName} documents`);
        return rollbackResult.modifiedCount;
      } else {
        console.log(`No documents need rollback in ${collectionName}`);
        return 0;
      }
    }
    
    // 回滚操作：将新字段名改回旧字段名
    try {
      const chatTopicsRolledBack = await rollbackFieldSafely("chattopics", "tunedLLMBackup", "tunedLLMIdBackup", "chattopics");
      totalRolledBack += chatTopicsRolledBack;
    } catch (error) {
      console.error("Failed to rollback tunedLLMBackup in chattopics:", error.message);
      throw error;
    }

    try {
      const charactersRolledBack = await rollbackFieldSafely("characters", "tunedLLMBackup", "tunedLLMIdBackup", "characters");
      totalRolledBack += charactersRolledBack;
    } catch (error) {
      console.error("Failed to rollback tunedLLMBackup in characters:", error.message);
      throw error;
    }

    try {
      const podcastsRolledBack = await rollbackFieldSafely("podcasts", "tunedLLMBackup", "tunedLLMIdBackup", "podcasts");
      totalRolledBack += podcastsRolledBack;
    } catch (error) {
      console.error("Failed to rollback tunedLLMBackup in podcasts:", error.message);
      throw error;
    }

    try {
      const voicesRolledBack = await rollbackFieldSafely("voices", "ttsModelBackup", "ttsModelIdBackup", "voices");
      totalRolledBack += voicesRolledBack;
    } catch (error) {
      console.error("Failed to rollback ttsModelBackup in voices:", error.message);
      throw error;
    }

    console.log(`Backup fields renaming rollback completed! Total documents rolled back: ${totalRolledBack}`);
  },
};