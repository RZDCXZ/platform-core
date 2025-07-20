import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";

import { CreateMIITLicenseDto } from "./dto/create-miit-license.dto";
import { MIITLicense, MIITLicenseSchema } from "./entities/miit-license.entity";
import { MIITLicenseService } from "./miit-license.service";

const mockMIITLicense = (
  imei: string,
  licenseNumber?: string,
): CreateMIITLicenseDto => ({
  imei,
  licenseNumber: licenseNumber || `LICENSE-${imei}`,
  model: "Test Model",
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pms-miit-license-service-test`;

describe("MIITLicenseService", () => {
  let miitLicenseService: MIITLicenseService;
  let mongoConnection: Connection;
  let miitLicenseModel: Model<MIITLicense>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    miitLicenseModel = mongoConnection.model<MIITLicense>(
      MIITLicense.name,
      MIITLicenseSchema,
    );

    // Ensure unique indexes are created
    await miitLicenseModel.createIndexes();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MIITLicenseService,
        {
          provide: getModelToken(MIITLicense.name),
          useValue: miitLicenseModel,
        },
      ],
    }).compile();

    miitLicenseService = module.get<MIITLicenseService>(MIITLicenseService);
  });

  afterAll(async () => {
    // drop the database
    await mongoConnection.db.dropDatabase();
    await mongoConnection.close();
  });

  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  it("should be defined", () => {
    expect(miitLicenseService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("create", () => {
    it("should create a MIIT license", async () => {
      const toBeCreated = mockMIITLicense("867322040001234");
      const miitLicense = await miitLicenseService.create(toBeCreated);
      expect(miitLicense).toBeDefined();
      expect(miitLicense).toMatchObject(toBeCreated);
      expect(miitLicense.id).toBeDefined();
    });

    it("should not create MIIT license with duplicate IMEI", async () => {
      const imei = "867322040001234";
      await miitLicenseService.create(mockMIITLicense(imei, "LICENSE-001"));

      try {
        await miitLicenseService.create(mockMIITLicense(imei, "LICENSE-002"));
        throw new Error("Should have thrown an error for duplicate IMEI");
      } catch (e) {
        // code 11000 corresponds to DuplicateKey exception
        expect(e).toMatchObject({ code: 11000 });
      }
    });

    it("should not create MIIT license with duplicate license number", async () => {
      const licenseNumber = "LICENSE-001";
      await miitLicenseService.create(
        mockMIITLicense("867322040001234", licenseNumber),
      );

      try {
        await miitLicenseService.create(
          mockMIITLicense("867322040001235", licenseNumber),
        );
        throw new Error(
          "Should have thrown an error for duplicate license number",
        );
      } catch (e) {
        // code 11000 corresponds to DuplicateKey exception
        expect(e).toMatchObject({ code: 11000 });
      }
    });
  });

  describe("list", () => {
    it("should list MIIT licenses", async () => {
      await miitLicenseService.create(mockMIITLicense("867322040001234"));
      await miitLicenseService.create(mockMIITLicense("867322040001235"));
      await miitLicenseService.create(mockMIITLicense("867322040001236"));

      const miitLicenses = await miitLicenseService.list({});
      expect(miitLicenses).toBeDefined();
      expect(miitLicenses).toHaveLength(3);
    });

    it("should list MIIT licenses with filtering", async () => {
      await miitLicenseService.create(
        mockMIITLicense("867322040001234", "LICENSE-001"),
      );
      await miitLicenseService.create(
        mockMIITLicense("867322040001235", "LICENSE-002"),
      );
      await miitLicenseService.create(
        mockMIITLicense("867322040001236", "LICENSE-003"),
      );

      // Test IMEI filtering
      const filteredByImei = await miitLicenseService.list({
        imei: "867322040001234",
      });
      expect(filteredByImei).toHaveLength(1);
      expect(filteredByImei[0].imei).toBe("867322040001234");

      // Test license number filtering
      const filteredByLicense = await miitLicenseService.list({
        licenseNumber: "LICENSE-002",
      });
      expect(filteredByLicense).toHaveLength(1);
      expect(filteredByLicense[0].licenseNumber).toBe("LICENSE-002");
    });

    it("should list MIIT licenses with fuzzy search", async () => {
      await miitLicenseService.create(
        mockMIITLicense("867322040001234", "LICENSE-001"),
      );
      await miitLicenseService.create(
        mockMIITLicense("867322040001235", "LICENSE-002"),
      );
      await miitLicenseService.create(
        mockMIITLicense("123456789012345", "OTHER-001"),
      );

      // Test IMEI fuzzy search
      const filteredByImeiLike = await miitLicenseService.list({
        imei_like: "867322",
      });
      expect(filteredByImeiLike).toHaveLength(2);

      // Test license number fuzzy search
      const filteredByLicenseLike = await miitLicenseService.list({
        licenseNumber_like: "LICENSE",
      });
      expect(filteredByLicenseLike).toHaveLength(2);
    });

    it("should list MIIT licenses with pagination", async () => {
      await miitLicenseService.create(mockMIITLicense("867322040001234"));
      await miitLicenseService.create(mockMIITLicense("867322040001235"));
      await miitLicenseService.create(mockMIITLicense("867322040001236"));

      const firstPage = await miitLicenseService.list({
        _limit: 2,
        _offset: 0,
      });
      expect(firstPage).toHaveLength(2);

      const secondPage = await miitLicenseService.list({
        _limit: 2,
        _offset: 2,
      });
      expect(secondPage).toHaveLength(1);
    });

    it("should list MIIT licenses with sorting", async () => {
      await miitLicenseService.create(
        mockMIITLicense("867322040001236", "LICENSE-003"),
      );
      await miitLicenseService.create(
        mockMIITLicense("867322040001234", "LICENSE-001"),
      );
      await miitLicenseService.create(
        mockMIITLicense("867322040001235", "LICENSE-002"),
      );

      const sortedByImei = await miitLicenseService.list({
        _sort: "imei",
      });
      expect(sortedByImei[0].imei).toBe("867322040001234");
      expect(sortedByImei[1].imei).toBe("867322040001235");
      expect(sortedByImei[2].imei).toBe("867322040001236");

      const sortedByImeiDesc = await miitLicenseService.list({
        _sort: "-imei",
      });
      expect(sortedByImeiDesc[0].imei).toBe("867322040001236");
      expect(sortedByImeiDesc[1].imei).toBe("867322040001235");
      expect(sortedByImeiDesc[2].imei).toBe("867322040001234");
    });

    it("should list MIIT licenses with ID array filtering", async () => {
      const license1 = await miitLicenseService.create(
        mockMIITLicense("867322040001234"),
      );
      const license2 = await miitLicenseService.create(
        mockMIITLicense("867322040001235"),
      );
      await miitLicenseService.create(mockMIITLicense("867322040001236"));

      const filteredByIds = await miitLicenseService.list({
        id: [license1.id, license2.id],
      });
      expect(filteredByIds).toHaveLength(2);
      expect(filteredByIds.map((l) => l.id)).toEqual(
        expect.arrayContaining([license1.id, license2.id]),
      );
    });
  });

  describe("count", () => {
    it("should count MIIT licenses", async () => {
      await miitLicenseService.create(mockMIITLicense("867322040001234"));
      await miitLicenseService.create(mockMIITLicense("867322040001235"));
      await miitLicenseService.create(mockMIITLicense("867322040001236"));

      const count = await miitLicenseService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });

    it("should count MIIT licenses with filtering", async () => {
      await miitLicenseService.create(
        mockMIITLicense("867322040001234", "LICENSE-001"),
      );
      await miitLicenseService.create(
        mockMIITLicense("867322040001235", "LICENSE-002"),
      );
      await miitLicenseService.create(
        mockMIITLicense("123456789012345", "OTHER-001"),
      );

      const countByImeiLike = await miitLicenseService.count({
        imei_like: "867322",
      });
      expect(countByImeiLike).toBe(2);
    });
  });

  describe("get", () => {
    it("should get MIIT license by MongoDB ObjectId", async () => {
      const toBeCreated = mockMIITLicense("867322040001234");
      const miitLicense = await miitLicenseService.create(toBeCreated);

      const found = await miitLicenseService.get(miitLicense.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
      expect(found!.id).toBe(miitLicense.id);
    });

    it("should get MIIT license by imei:value format", async () => {
      const toBeCreated = mockMIITLicense("867322040001234");
      await miitLicenseService.create(toBeCreated);

      const found = await miitLicenseService.get("imei:867322040001234");
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });

    it("should get MIIT license by licenseNumber:value format", async () => {
      const toBeCreated = mockMIITLicense("867322040001234", "LICENSE-001");
      await miitLicenseService.create(toBeCreated);

      const found = await miitLicenseService.get("licenseNumber:LICENSE-001");
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });

    it("should return null for invalid search criteria", async () => {
      // Invalid ObjectId format
      const notFoundById = await miitLicenseService.get("invalid-id");
      expect(notFoundById).toBeNull();

      // Invalid prop:value format (missing colon)
      const notFoundByFormat = await miitLicenseService.get("invalidformat");
      expect(notFoundByFormat).toBeNull();

      // Invalid prop:value format (too many parts)
      const notFoundByMultiColon =
        await miitLicenseService.get("prop:value:extra");
      expect(notFoundByMultiColon).toBeNull();
    });

    it("should return null for non-existent record", async () => {
      const notFound = await miitLicenseService.get("507f1f77bcf86cd799439011");
      expect(notFound).toBeNull();
    });
  });

  describe("update", () => {
    it("should update MIIT license by MongoDB ObjectId", async () => {
      const toBeCreated = mockMIITLicense("867322040001234");
      const miitLicense = await miitLicenseService.create(toBeCreated);

      const updateDoc = { model: "Updated Model" };
      const updated = await miitLicenseService.update(
        miitLicense.id,
        updateDoc,
      );

      expect(updated).toBeDefined();
      expect(updated!.model).toBe("Updated Model");
      expect(updated!.id).toBe(miitLicense.id);
    });

    it("should update MIIT license by imei:value format", async () => {
      const toBeCreated = mockMIITLicense("867322040001234");
      await miitLicenseService.create(toBeCreated);

      const updateDoc = { model: "Updated Model" };
      const updated = await miitLicenseService.update(
        "imei:867322040001234",
        updateDoc,
      );

      expect(updated).toBeDefined();
      expect(updated!.model).toBe("Updated Model");
    });

    it("should update MIIT license by licenseNumber:value format", async () => {
      const toBeCreated = mockMIITLicense("867322040001234", "LICENSE-001");
      await miitLicenseService.create(toBeCreated);

      const updateDoc = { model: "Updated Model" };
      const updated = await miitLicenseService.update(
        "licenseNumber:LICENSE-001",
        updateDoc,
      );

      expect(updated).toBeDefined();
      expect(updated!.model).toBe("Updated Model");
    });

    it("should return null for invalid search criteria", async () => {
      const updateDoc = { model: "Updated Model" };

      // Invalid ObjectId format
      const notUpdatedById = await miitLicenseService.update(
        "invalid-id",
        updateDoc,
      );
      expect(notUpdatedById).toBeNull();

      // Invalid prop:value format
      const notUpdatedByFormat = await miitLicenseService.update(
        "invalidformat",
        updateDoc,
      );
      expect(notUpdatedByFormat).toBeNull();
    });

    it("should return null for non-existent record", async () => {
      const updateDoc = { model: "Updated Model" };
      const notUpdated = await miitLicenseService.update(
        "507f1f77bcf86cd799439011",
        updateDoc,
      );
      expect(notUpdated).toBeNull();
    });
  });

  describe("delete", () => {
    it("should delete MIIT license by MongoDB ObjectId", async () => {
      const toBeCreated = mockMIITLicense("867322040001234");
      const miitLicense = await miitLicenseService.create(toBeCreated);

      const deleted = await miitLicenseService.delete(miitLicense.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);

      // Verify it's actually deleted
      const notFound = await miitLicenseService.get(miitLicense.id);
      expect(notFound).toBeNull();
    });

    it("should delete MIIT license by imei:value format", async () => {
      const toBeCreated = mockMIITLicense("867322040001234");
      await miitLicenseService.create(toBeCreated);

      const deleted = await miitLicenseService.delete("imei:867322040001234");
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);

      // Verify it's actually deleted
      const notFound = await miitLicenseService.get("imei:867322040001234");
      expect(notFound).toBeNull();
    });

    it("should delete MIIT license by licenseNumber:value format", async () => {
      const toBeCreated = mockMIITLicense("867322040001234", "LICENSE-001");
      await miitLicenseService.create(toBeCreated);

      const deleted = await miitLicenseService.delete(
        "licenseNumber:LICENSE-001",
      );
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);

      // Verify it's actually deleted
      const notFound = await miitLicenseService.get(
        "licenseNumber:LICENSE-001",
      );
      expect(notFound).toBeNull();
    });

    it("should return null for invalid search criteria", async () => {
      // Invalid ObjectId format
      const notDeletedById = await miitLicenseService.delete("invalid-id");
      expect(notDeletedById).toBeNull();

      // Invalid prop:value format
      const notDeletedByFormat =
        await miitLicenseService.delete("invalidformat");
      expect(notDeletedByFormat).toBeNull();
    });

    it("should return null for non-existent record", async () => {
      const notDeleted = await miitLicenseService.delete(
        "507f1f77bcf86cd799439011",
      );
      expect(notDeleted).toBeNull();
    });
  });
});
