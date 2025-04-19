import { MqttContext } from "@nestjs/microservices";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { plainToInstance } from "class-transformer";

import { AgentController } from "./agent.controller";
import { AgentService } from "./agent.service";
import { AgentStateDto } from "./dto/agent-state.dto";
import { AgentState } from "./entities/agent-state.entity";

const mockAgentState = (): AgentStateDto => ({
  beatAt: dayjs("2024-01-30").valueOf(),
});

describe("AgentController", () => {
  let controller: AgentController;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AgentController],
      providers: [
        {
          provide: AgentService,
          useValue: {
            saveAgentState: jest
              .fn()
              .mockResolvedValue(plainToInstance(AgentState, mockAgentState())),
          },
        },
      ],
    }).compile();

    controller = module.get<AgentController>(AgentController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("subscribeAgentState", () => {
    it("should save agent state to redis", async () => {
      const contextMock = {
        getTopic: jest.fn(() => "agent/123/heartbeat"),
      } as unknown as MqttContext;

      const agentState = await controller.subscribeAgentState(
        plainToInstance(AgentStateDto, mockAgentState()),
        contextMock,
      );
      expect(agentState).toBeDefined();
      expect(agentState).toMatchObject(
        plainToInstance(AgentState, mockAgentState()),
      );
    });
  });
});
