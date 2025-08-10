import fs from "fs";

import { NestMiddleware } from "@nestjs/common";
import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export class JwtAuthMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const unauthorizedResponse = (
      req: Request,
      res: Response,
      message: string = "Unauthorized",
    ) => {
      res.status(401).json({
        status: 401,
        code: "ERROR_401",
        message,
        timestamp: new Date().toISOString(),
        path: req.originalUrl,
      });
    };
    const authHeader =
      req.headers["authorization"] || req.headers["Authorization"];
    if (
      !authHeader ||
      typeof authHeader !== "string" ||
      !authHeader.startsWith("Bearer ")
    ) {
      return unauthorizedResponse(req, res);
    }
    const token = authHeader.replace("Bearer ", "").trim();
    try {
      const publicKey = fs.readFileSync("ssl/public.key", "utf-8");
      jwt.verify(token, publicKey, {
        algorithms: ["RS256"],
      });
    } catch (_err) {
      return unauthorizedResponse(req, res);
    }
    next();
  }
}
