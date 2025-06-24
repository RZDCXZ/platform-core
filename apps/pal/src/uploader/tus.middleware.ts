import { Injectable, NestMiddleware } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";

import { TusService } from "./tus.service";

@Injectable()
export class TusMiddleware implements NestMiddleware {
  constructor(private readonly tusService: TusService) {}

  use(req: Request, res: Response, next: NextFunction) {
    res.header(
      "Access-Control-Expose-Headers",
      "Location, tus-resumable, upload-offset, upload-length",
    );

    if (req.method === "OPTIONS") {
      res.header("tus-resumable", "1.0.0");
      res.header("tus-version", "1.0.0");
      res.header("tus-extension", "creation,expiration,checksum,termination");
      res.status(204).end();
      return;
    }

    // 判断是否为 TUS 协议请求
    if (req.headers["tus-resumable"]) {
      const tusServer = this.tusService.getTusServer();
      return tusServer.handle(req, res);
    }

    // 非 TUS 请求，继续走传统上传
    next();
  }
}
