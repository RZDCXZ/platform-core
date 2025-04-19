import { Injectable, NestMiddleware, NotFoundException } from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";
import { NextFunction, Request, Response } from "express";

import { errCodes } from "src/common/err-code";

import { AgentService } from "./agent.service";
import { Agent } from "./entities/agent.entity";

@Injectable()
export class LoadAgentMiddleware implements NestMiddleware {
  constructor(private readonly agentService: AgentService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    let agent: Agent;
    const agentId = req.params.agentId;

    if (agentId) {
      try {
        agent = await this.agentService.get(agentId);
        lodash.set(req, "state.agent", agent);
      } catch (error) {
        // 处理查询agent失败的情况
        console.error("Error loading agent:", error);
      }
    }

    if (!agent) {
      throw new NotFoundException({
        code: errCodes.AGENT_NOT_FOUND,
        message: `Agent ${agentId} not found.`,
      });
    }
    next();
  }
}
