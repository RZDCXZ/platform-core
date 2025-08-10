import fs from "fs";

import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";

import { UserModule } from "src/user";

import { JwtStrategy } from "@repo/shared-module/auth/jwt.strategy";

@Module({
  imports: [
    UserModule,
    PassportModule.register({
      defaultStrategy: "jwt",
      session: false,
    }),
    JwtModule.register({
      privateKey: fs.readFileSync("ssl/private.key", "utf-8"),
      signOptions: {
        allowInsecureKeySizes: true,
        algorithm: "RS256",
        expiresIn: "60d",
      },
    }),
  ],
  providers: [JwtStrategy],
})
export class AuthModule {}
