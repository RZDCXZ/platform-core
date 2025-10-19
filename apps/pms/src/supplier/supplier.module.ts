import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { Supplier, SupplierSchema } from "./entities/supplier.entity";
import { SupplierController } from "./supplier.controller";
import { SupplierService } from "./supplier.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Supplier.name,
        schema: SupplierSchema,
      },
    ]),
  ],
  controllers: [SupplierController],
  providers: [SupplierService],
  exports: [SupplierService],
})
export class SupplierModule {}
