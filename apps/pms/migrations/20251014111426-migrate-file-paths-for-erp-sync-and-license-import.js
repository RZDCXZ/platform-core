const { S3Client, CopyObjectCommand, DeleteObjectCommand, HeadObjectCommand } = require("@aws-sdk/client-s3");

module.exports = {
  async up(db, client) {
    console.log("Starting file path and MinIO migration for ERP sync and license import records...");

    const BATCH_SIZE = 100; // 减少批次大小，因为包含文件操作
    let totalProcessed = 0;
    let totalFilesMigrated = 0;
    let totalFilesArchived = 0;

    // 记录需要归档的源文件（去重）
    const sourceFilesToArchive = new Set();

    // 从 PMS 配置读取 OSS 默认值
    const ossConfig = {
      domain: process.env.OSS_DOMAIN || "https://s3.z-aliyun-stage.36node.com",
      endpoint: process.env.OSS_ENDPOINT || "https://s3.z-aliyun-stage.36node.com",
      accessKeyId: process.env.OSS_ACCESS_KEY_ID || "g9YxzCl4Rrohj8Obhrst",
      accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET || "JWxBtBRpjapHc5BEn94ozswqvsTpDssrcZHt1AhX",
      bucket: process.env.OSS_BUCKET || "haivivi-dev",
      archiveBucket: process.env.OSS_ARCHIVE_BUCKET || "haivivi-archive",
      region: process.env.OSS_REGION || "cn",
      forcePathStyle: true,
    };

    // 初始化 S3 客户端
    const s3Client = new S3Client({
      forcePathStyle: ossConfig.forcePathStyle,
      endpoint: ossConfig.endpoint,
      credentials: {
        accessKeyId: ossConfig.accessKeyId,
        secretAccessKey: ossConfig.accessKeySecret,
      },
      region: ossConfig.region,
    });

    const bucket = ossConfig.bucket;
    const domain = ossConfig.domain;

    // 辅助函数：从完整的 MinIO URL 提取 key
    const extractKeyFromUrl = (fileUrl) => {
      if (!fileUrl) return null;
      try {
        // 处理完整的 MinIO URL，如: https://s3.z-aliyun-stage.36node.com/haivivi-dev/path/to/file.xlsx
        const url = new URL(fileUrl);
        const pathParts = url.pathname.split("/").filter(Boolean);
        // 找到 bucket 在路径中的位置
        const bucketIndex = pathParts.indexOf(bucket);
        if (bucketIndex !== -1 && bucketIndex < pathParts.length - 1) {
          // 返回 bucket 之后的路径部分
          return pathParts.slice(bucketIndex + 1).join("/");
        }
        // 如果没有找到 bucket，可能是相对路径
        return pathParts.join("/");
      } catch (error) {
        console.warn(`Failed to parse URL: ${fileUrl}`, error);
        return null;
      }
    };

    // 辅助函数：构建新的 MinIO URL
    const buildNewUrl = (newKey) => {
      return `${domain}/${bucket}/${newKey}`;
    };

    // 辅助函数：验证文件是否可以通过 GetObject 访问
    const verifyFileAccess = async (fileKey) => {
      if (!fileKey) return false;
      
      try {
        const headCommand = new HeadObjectCommand({
          Bucket: bucket,
          Key: fileKey,
        });
        
        // 只获取文件头信息，不下载文件内容
        await s3Client.send(headCommand);
        return true;
      } catch (error) {
        console.warn(`File verification failed for ${fileKey}:`, error.message);
        return false;
      }
    };

    // 辅助函数：将源文件移动到归档 bucket
    const moveToArchiveBucket = async (sourceKey) => {
      if (!sourceKey) return false;
      
      const archiveBucket = ossConfig.archiveBucket;
      
      try {
        // 1. 复制文件到归档 bucket，保持原有目录结构
        const copyCommand = new CopyObjectCommand({
          Bucket: archiveBucket,
          Key: sourceKey, // 保持原有的目录结构
          CopySource: `/${bucket}/${sourceKey}`,
        });
        
        await s3Client.send(copyCommand);
        
        // 2. 验证归档文件是否存在
        const verifyCommand = new HeadObjectCommand({
          Bucket: archiveBucket,
          Key: sourceKey,
        });
        
        await s3Client.send(verifyCommand);
        
        // 3. 删除原始文件
        const deleteCommand = new DeleteObjectCommand({
          Bucket: bucket,
          Key: sourceKey,
        });
        
        await s3Client.send(deleteCommand);
        
        return true;
      } catch (error) {
        console.warn(`Failed to move file ${sourceKey} to archive bucket:`, error.message);
        return false;
      }
    };

    // 辅助函数：复制 MinIO 文件并验证（不立即归档源文件）
    const copyMinIOFile = async (sourceUrl, newKey) => {
      let sourceKey = null;
      try {
        sourceKey = extractKeyFromUrl(sourceUrl);
        if (!sourceKey) {
          throw new Error(`Cannot extract source key from URL: ${sourceUrl}`);
        }

        // 使用 CopyObjectCommand 复制文件
        const copyCommand = new CopyObjectCommand({
          Bucket: bucket,
          Key: newKey,
          CopySource: `/${bucket}/${sourceKey}`,
        });

        await s3Client.send(copyCommand);
        
        // 验证复制后的文件是否可以访问
        const isAccessible = await verifyFileAccess(newKey);
        if (!isAccessible) {
          throw new Error(`Copied file is not accessible at ${newKey}`);
        }
        
        // 记录源文件待归档（避免重复记录）
        sourceFilesToArchive.add(sourceKey);
        console.log(`  Copied and verified file: ${sourceKey} -> ${newKey}`);
        
        return buildNewUrl(newKey);
      } catch (error) {
        console.error(`Failed to copy file from ${sourceUrl} to ${newKey}:`, error);
        // 如果复制失败，返回原 URL（保持向后兼容）
        return sourceUrl;
      }
    };

    // 迁移 ERP 同步记录的文件路径
    console.log("Processing ERP sync records...");
    
    const erpSyncCollection = "erpsyncrecords";
    
    // 检查 ERP 同步记录集合是否存在
    const collections = await db.listCollections({ name: erpSyncCollection }).toArray();
    if (collections.length > 0) {
      const erpCursor = db
        .collection(erpSyncCollection)
        .find({
          $or: [
            { 
              input: { 
                $exists: true, 
                $ne: null, 
                $not: { $regex: /private\/erp\// } 
              } 
            },
            { 
              log: { 
                $exists: true, 
                $ne: null, 
                $not: { $regex: /private\/erp\// } 
              } 
            }
          ]
        })
        .project({ _id: 1, input: 1, log: 1 })
        .batchSize(BATCH_SIZE);

      let erpBatch = [];
      let erpProcessed = 0;

      while (await erpCursor.hasNext()) {
        const doc = await erpCursor.next();
        const updateFields = {};

        // 迁移 input 字段 - 处理完整的 MinIO URL 和文件复制
        if (doc.input && !doc.input.includes("private/erp/")) {
          try {
            const sourceKey = extractKeyFromUrl(doc.input);
            if (sourceKey) {
              // 提取原始文件名
              const originalFilename = sourceKey.split('/').pop() || `input_${doc._id}`;
              const newKey = `private/erp/${doc._id}/i/${originalFilename}`;
              
              // 复制文件到新位置
              const newUrl = await copyMinIOFile(doc.input, newKey);
              
              // 验证迁移后的文件是否可以正常访问
              const newKeyFromUrl = extractKeyFromUrl(newUrl);
              const isAccessible = await verifyFileAccess(newKeyFromUrl);
              
              if (isAccessible) {
                updateFields.input = newUrl;
                totalFilesMigrated++;
                console.log(`Migrated and verified ERP input file: ${doc._id}`);
              } else {
                console.warn(`Skipping ERP input file ${doc._id}: migrated file not accessible`);
              }
            }
          } catch (error) {
            console.error(`Failed to migrate ERP input file for ${doc._id}:`, error);
            // 如果复制失败，跳过更新（不更新数据库）
          }
        }

        // 迁移 log 字段 - 处理完整的 MinIO URL 和文件复制
        if (doc.log && !doc.log.includes("private/erp/")) {
          try {
            const sourceKey = extractKeyFromUrl(doc.log);
            if (sourceKey) {
              // 提取原始文件名
              const originalLogname = sourceKey.split('/').pop() || `log_${doc._id}.log`;
              const newKey = `private/erp/${doc._id}/l/${originalLogname}`;
              
              // 复制文件到新位置
              const newUrl = await copyMinIOFile(doc.log, newKey);
              
              // 验证迁移后的文件是否可以正常访问
              const newKeyFromUrl = extractKeyFromUrl(newUrl);
              const isAccessible = await verifyFileAccess(newKeyFromUrl);
              
              if (isAccessible) {
                updateFields.log = newUrl;
                totalFilesMigrated++;
                console.log(`Migrated and verified ERP log file: ${doc._id}`);
              } else {
                console.warn(`Skipping ERP log file ${doc._id}: migrated file not accessible`);
              }
            }
          } catch (error) {
            console.error(`Failed to migrate ERP log file for ${doc._id}:`, error);
            // 如果复制失败，跳过更新（不更新数据库）
          }
        }

        // 如果有需要更新的字段，添加到批次中
        if (Object.keys(updateFields).length > 0) {
          erpBatch.push({
            updateOne: {
              filter: { _id: doc._id },
              update: { $set: updateFields },
            },
          });
        }

        if (erpBatch.length === BATCH_SIZE) {
          try {
            const result = await db.collection(erpSyncCollection).bulkWrite(erpBatch);
            erpProcessed += result.modifiedCount;
            console.log(`ERP sync records: processed ${erpProcessed} documents so far...`);
            erpBatch = [];
          } catch (error) {
            console.error(`Failed to update ERP sync records:`, error.message);
            throw error;
          }
        }
      }

      // 处理剩余的文档
      if (erpBatch.length > 0) {
        try {
          const result = await db.collection(erpSyncCollection).bulkWrite(erpBatch);
          erpProcessed += result.modifiedCount;
        } catch (error) {
          console.error(`Failed to update ERP sync records:`, error.message);
          throw error;
        }
      }

      totalProcessed += erpProcessed;
      console.log(`ERP sync records migration completed: ${erpProcessed} records updated`);
    } else {
      console.log(`Collection ${erpSyncCollection} not found, skipping ERP sync migration`);
    }

    // 迁移 License 导入记录的文件路径
    console.log("Processing license import records...");
    
    const licenseCollection = "licenseimportrecords";
    
    // 检查 License 导入记录集合是否存在
    const licenseCollections = await db.listCollections({ name: licenseCollection }).toArray();
    if (licenseCollections.length > 0) {
      const licenseCursor = db
        .collection(licenseCollection)
        .find({
          $or: [
            { 
              input: { 
                $exists: true, 
                $ne: null, 
                $not: { $regex: /private\/license\// } 
              } 
            },
            { 
              log: { 
                $exists: true, 
                $ne: null, 
                $not: { $regex: /private\/license\// } 
              } 
            }
          ]
        })
        .project({ _id: 1, input: 1, log: 1 })
        .batchSize(BATCH_SIZE);

      let licenseBatch = [];
      let licenseProcessed = 0;

      while (await licenseCursor.hasNext()) {
        const doc = await licenseCursor.next();
        const updateFields = {};

        // 迁移 input 字段 - 处理完整的 MinIO URL 和文件复制
        if (doc.input && !doc.input.includes("private/license/")) {
          try {
            const sourceKey = extractKeyFromUrl(doc.input);
            if (sourceKey) {
              // 提取原始文件名
              const originalFilename = sourceKey.split('/').pop() || `input_${doc._id}`;
              const newKey = `private/license/${doc._id}/i/${originalFilename}`;
              
              // 复制文件到新位置
              const newUrl = await copyMinIOFile(doc.input, newKey);
              
              // 验证迁移后的文件是否可以正常访问
              const newKeyFromUrl = extractKeyFromUrl(newUrl);
              const isAccessible = await verifyFileAccess(newKeyFromUrl);
              
              if (isAccessible) {
                updateFields.input = newUrl;
                totalFilesMigrated++;
                console.log(`Migrated and verified License input file: ${doc._id}`);
              } else {
                console.warn(`Skipping License input file ${doc._id}: migrated file not accessible`);
              }
            }
          } catch (error) {
            console.error(`Failed to migrate License input file for ${doc._id}:`, error);
            // 如果复制失败，跳过更新（不更新数据库）
          }
        }

        // 迁移 log 字段 - 处理完整的 MinIO URL 和文件复制
        if (doc.log && !doc.log.includes("private/license/")) {
          try {
            const sourceKey = extractKeyFromUrl(doc.log);
            if (sourceKey) {
              // 提取原始文件名
              const originalLogname = sourceKey.split('/').pop() || `log_${doc._id}.log`;
              const newKey = `private/license/${doc._id}/l/${originalLogname}`;
              
              // 复制文件到新位置
              const newUrl = await copyMinIOFile(doc.log, newKey);
              
              // 验证迁移后的文件是否可以正常访问
              const newKeyFromUrl = extractKeyFromUrl(newUrl);
              const isAccessible = await verifyFileAccess(newKeyFromUrl);
              
              if (isAccessible) {
                updateFields.log = newUrl;
                totalFilesMigrated++;
                console.log(`Migrated and verified License log file: ${doc._id}`);
              } else {
                console.warn(`Skipping License log file ${doc._id}: migrated file not accessible`);
              }
            }
          } catch (error) {
            console.error(`Failed to migrate License log file for ${doc._id}:`, error);
            // 如果复制失败，跳过更新（不更新数据库）
          }
        }

        // 如果有需要更新的字段，添加到批次中
        if (Object.keys(updateFields).length > 0) {
          licenseBatch.push({
            updateOne: {
              filter: { _id: doc._id },
              update: { $set: updateFields },
            },
          });
        }

        if (licenseBatch.length === BATCH_SIZE) {
          try {
            const result = await db.collection(licenseCollection).bulkWrite(licenseBatch);
            licenseProcessed += result.modifiedCount;
            console.log(`License import records: processed ${licenseProcessed} documents so far...`);
            licenseBatch = [];
          } catch (error) {
            console.error(`Failed to update license import records:`, error.message);
            throw error;
          }
        }
      }

      // 处理剩余的文档
      if (licenseBatch.length > 0) {
        try {
          const result = await db.collection(licenseCollection).bulkWrite(licenseBatch);
          licenseProcessed += result.modifiedCount;
        } catch (error) {
          console.error(`Failed to update license import records:`, error.message);
          throw error;
        }
      }

      totalProcessed += licenseProcessed;
      console.log(`License import records migration completed: ${licenseProcessed} records updated`);
    } else {
      console.log(`Collection ${licenseCollection} not found, skipping license import migration`);
    }

    // 批量归档源文件（避免重复归档和并发冲突）
    console.log("Archiving source files to haivivi-archive bucket...");
    for (const sourceKey of sourceFilesToArchive) {
      try {
        const archiveSuccess = await moveToArchiveBucket(sourceKey);
        if (archiveSuccess) {
          totalFilesArchived++;
          console.log(`  Archived source file: ${sourceKey} -> haivivi-archive`);
        } else {
          console.warn(`  Failed to archive source file: ${sourceKey}`);
        }
      } catch (error) {
        console.error(`  Error archiving file ${sourceKey}:`, error.message);
      }
    }

    console.log(`Migration completed successfully! Total processed: ${totalProcessed} documents, Total files migrated: ${totalFilesMigrated}, Total files archived: ${totalFilesArchived}`);
  },

  /**
   * 不支持回滚 - 此迁移为单向迁移
   * 迁移后的文件可以通过 GetObject 正常访问
   */
  async down(db, client) {
    throw new Error('This migration does not support rollback. Files are accessible via GetObject after migration.');
  }
};
