import { Logger } from "@nestjs/common";
import { RedisClientType } from "redis";

import { WindowAggregatorConfig, ComplianceCheckTask } from "./types";

/**
 * 任务窗口聚合器
 * 用于按窗口聚合合规检查任务，支持按数量阈值和时间阈值触发
 */
export class WindowAggregator {
  private readonly logger = new Logger(WindowAggregator.name);
  private periodicCheckId?: NodeJS.Timeout;
  private readonly instanceId: string;

  constructor(
    private readonly config: WindowAggregatorConfig,
    private readonly onWindowTrigger: (
      tasks: ComplianceCheckTask[],
      windowId: string,
    ) => Promise<void>,
    private readonly redisClient: RedisClientType,
    private readonly windowKey: string = "default",
  ) {
    // 生成唯一的实例ID，用于分布式锁
    this.instanceId = `${process.pid}_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    // 启动定期检查
    if (config.enabled) {
      this.startPeriodicCheck();
    }
  }

  /**
   * 添加任务到窗口
   * @param task 任务数据
   */
  async addTask(task: ComplianceCheckTask): Promise<void> {
    // 从任务中提取资源ID作为key
    const taskKey = task.resourceId;

    const windowRedisKey = this.getWindowRedisKey(this.windowKey);
    const windowDataKey = `${windowRedisKey}:data`;
    const windowInfoKey = `${windowRedisKey}:info`;

    // 获取或创建窗口信息
    let windowInfo = await this.getWindowInfo(windowInfoKey);
    if (!windowInfo) {
      windowInfo = await this.createWindow(windowInfoKey);
    }

    // 检查是否已存在该任务
    const existingTaskJson = await this.redisClient.hGet(
      windowDataKey,
      taskKey,
    );
    if (existingTaskJson) {
      const existingTask = JSON.parse(existingTaskJson);
      const mergedTask = this.mergeTasks(existingTask, task);
      await this.redisClient.hSet(
        windowDataKey,
        taskKey,
        JSON.stringify(mergedTask),
      );
      this.logger.debug(
        `Merged fields for existing task ${taskKey} in window ${this.windowKey}`,
      );
    } else {
      await this.redisClient.hSet(windowDataKey, taskKey, JSON.stringify(task));
      this.logger.debug(
        `Added new task ${taskKey} to window ${this.windowKey}`,
      );
    }

    // 检查任务数量是否达到阈值
    const taskCount = await this.redisClient.hLen(windowDataKey);
    if (taskCount >= this.config.maxTasks) {
      // 达到或超过阈值，立即触发当前窗口处理
      this.logger.debug(
        `Window ${this.windowKey} reached threshold (${taskCount}/${this.config.maxTasks}), triggering window`,
      );
      await this.triggerWindow("count_threshold");
    }
  }

  /**
   * 合并两个任务，主要是合并字段列表
   * @param existing 已存在的任务
   * @param newTaskData 新的任务
   * @returns 合并后的任务
   */
  private mergeTasks(
    existing: ComplianceCheckTask,
    newTaskData: ComplianceCheckTask,
  ): ComplianceCheckTask {
    // 直接使用 ComplianceCheckTask 类型
    const existingTask = existing;
    const newTask = newTaskData;

    if (
      existingTask.fields &&
      newTask.fields &&
      Array.isArray(existingTask.fields) &&
      Array.isArray(newTask.fields)
    ) {
      // 创建现有字段的Set用于快速查找和去重
      const existingFieldNames = new Set(existingTask.fields);

      // 合并字段：保留现有字段，添加新的不重复字段
      const mergedFields = [
        ...existingTask.fields,
        ...newTask.fields.filter(
          (fieldName: string) => !existingFieldNames.has(fieldName),
        ),
      ];

      // 返回合并后的任务
      return {
        ...existingTask,
        fields: mergedFields,
      };
    }

    // 如果不是预期的结构，直接返回新任务
    return newTaskData;
  }

  /**
   * 生成窗口键
   */
  private getWindowRedisKey(windowKey: string): string {
    return `${this.config.redisKeyPrefix}:window:${windowKey}`;
  }

  /**
   * 获取窗口信息
   */
  private async getWindowInfo(windowInfoKey: string): Promise<any> {
    const infoJson = await this.redisClient.get(windowInfoKey);
    return infoJson ? JSON.parse(infoJson) : null;
  }

  /**
   * 创建窗口
   */
  private async createWindow(windowInfoKey: string): Promise<any> {
    const windowId = `${this.windowKey}_${Date.now()}`;
    const windowInfo = {
      windowId,
      createdAt: Date.now(),
    };

    // 设置窗口信息（不设置过期时间，由应用逻辑控制）
    await this.redisClient.set(windowInfoKey, JSON.stringify(windowInfo));

    this.logger.debug(
      `Created new window ${windowId} with key ${this.windowKey}`,
    );
    return windowInfo;
  }

  /**
   * 触发窗口处理
   */
  private async triggerWindow(
    trigger: "count_threshold" | "time_threshold",
  ): Promise<void> {
    const windowRedisKey = this.getWindowRedisKey(this.windowKey);
    const windowDataKey = `${windowRedisKey}:data`;
    const windowInfoKey = `${windowRedisKey}:info`;
    const lockKey = `${windowRedisKey}:lock`;

    // 尝试获取分布式锁，确保只有一个实例处理窗口
    const lockAcquired = await this.acquireWindowLock(lockKey);
    if (!lockAcquired) {
      this.logger.debug(
        `Failed to acquire lock for window ${this.windowKey}, another instance is processing`,
      );
      return;
    }

    try {
      // 重新获取窗口信息（可能在等待锁期间被其他实例处理）
      const windowInfo = await this.getWindowInfo(windowInfoKey);
      if (!windowInfo || !windowInfo.windowId) {
        this.logger.debug(
          `Window info not found for ${this.windowKey} after acquiring lock, already processed`,
        );
        return;
      }

      const windowId = windowInfo.windowId;

      // 获取所有任务
      const taskEntries = await this.redisClient.hGetAll(windowDataKey);
      const tasks = Object.values(taskEntries).map((taskJson) =>
        JSON.parse(taskJson),
      ) as ComplianceCheckTask[];

      if (tasks.length === 0) {
        this.logger.debug(
          `No tasks found in window ${windowId}, skipping processing`,
        );
        return;
      }

      this.logger.debug(
        `Triggering window ${this.windowKey} (${windowId}) by ${trigger}, processing ${tasks.length} tasks`,
      );

      // 先执行回调处理，再清理窗口数据
      try {
        // 执行回调处理，传递已存在的windowId
        await this.onWindowTrigger(tasks, windowId);
        this.logger.debug(
          `Successfully processed window ${this.windowKey} (${windowId})`,
        );
      } catch (error) {
        this.logger.error(
          `Failed to process window ${this.windowKey} (${windowId}):`,
          error,
        );
      } finally {
        // 无论处理成功还是失败，都要清理窗口数据
        await this.clearWindow();
      }
    } finally {
      // 释放分布式锁
      await this.releaseWindowLock(lockKey);
    }
  }

  /**
   * 清理窗口
   */
  private async clearWindow(): Promise<void> {
    const windowRedisKey = this.getWindowRedisKey(this.windowKey);
    const windowDataKey = `${windowRedisKey}:data`;
    const windowInfoKey = `${windowRedisKey}:info`;

    await this.redisClient.del(windowDataKey);
    await this.redisClient.del(windowInfoKey);
    this.logger.debug(`Cleared window ${this.windowKey}`);
  }

  /**
   * 获取当前所有窗口的统计信息
   */
  async getWindowStats() {
    // 只获取当前默认窗口键的统计信息
    const windowRedisKey = this.getWindowRedisKey(this.windowKey);
    const windowInfoKey = `${windowRedisKey}:info`;
    const windowDataKey = `${windowRedisKey}:data`;

    const windowInfoJson = await this.redisClient.get(windowInfoKey);
    if (windowInfoJson) {
      const windowInfo = JSON.parse(windowInfoJson);
      const taskCount = await this.redisClient.hLen(windowDataKey);

      const stats = [
        {
          windowKey: this.windowKey,
          windowId: windowInfo.windowId,
          taskCount,
          age: Date.now() - windowInfo.createdAt,
        },
      ];

      return {
        totalWindows: 1,
        windows: stats,
      };
    }

    return {
      totalWindows: 0,
      windows: [],
    };
  }

  /**
   * 手动触发所有窗口（用于服务关闭时清理）
   */
  async flushAllWindows(): Promise<void> {
    const windowRedisKey = this.getWindowRedisKey(this.windowKey);
    const windowInfoKey = `${windowRedisKey}:info`;

    // 检查窗口是否存在并立即处理
    const exists = await this.redisClient.exists(windowInfoKey);
    if (exists) {
      await this.triggerWindow("time_threshold");
      this.logger.debug(`Flushed window ${this.windowKey}`);
    } else {
      this.logger.debug(`No windows to flush for ${this.windowKey}`);
    }
  }

  /**
   * 获取分布式锁
   * @param lockKey 锁的键名
   * @param ttl 锁的生存时间（秒），默认30秒
   */
  private async acquireWindowLock(
    lockKey: string,
    ttl: number = 30,
  ): Promise<boolean> {
    try {
      // 使用 SET key value EX ttl NX 命令，原子性地设置锁
      // NX: 只有当键不存在时才设置
      // EX: 设置过期时间
      const result = await this.redisClient.set(lockKey, this.instanceId, {
        EX: ttl,
        NX: true,
      });

      const acquired = result === "OK";
      if (acquired) {
        this.logger.debug(
          `Acquired window lock ${lockKey} for instance ${this.instanceId}`,
        );
      }
      return acquired;
    } catch (error) {
      this.logger.error(`Failed to acquire window lock ${lockKey}:`, error);
      return false;
    }
  }

  /**
   * 释放分布式锁
   * @param lockKey 锁的键名
   */
  private async releaseWindowLock(lockKey: string): Promise<void> {
    try {
      // 使用 Lua 脚本确保只有锁的持有者才能释放锁
      const luaScript = `
        if redis.call("GET", KEYS[1]) == ARGV[1] then
          return redis.call("DEL", KEYS[1])
        else
          return 0
        end
      `;

      const result = await this.redisClient.eval(luaScript, {
        keys: [lockKey],
        arguments: [this.instanceId],
      });

      if (result === 1) {
        this.logger.debug(
          `Released window lock ${lockKey} for instance ${this.instanceId}`,
        );
      } else {
        this.logger.warn(
          `Failed to release window lock ${lockKey}: not owned by instance ${this.instanceId}`,
        );
      }
    } catch (error) {
      this.logger.error(`Failed to release window lock ${lockKey}:`, error);
    }
  }

  /**
   * 启动定期检查机制
   * 每隔一定时间检查是否有窗口需要触发
   */
  private startPeriodicCheck(): void {
    const checkInterval = Math.min(this.config.maxWindowTime / 4, 5000); // 最多5秒检查一次

    this.periodicCheckId = setInterval(async () => {
      try {
        await this.checkAndTriggerExpiredWindows();
      } catch (error) {
        this.logger.error("Error in periodic window check:", error);
      }
    }, checkInterval);

    this.logger.debug(`Started periodic window check every ${checkInterval}ms`);
  }

  /**
   * 检查并触发过期的窗口
   */
  private async checkAndTriggerExpiredWindows(): Promise<void> {
    const windowRedisKey = this.getWindowRedisKey(this.windowKey);
    const windowInfoKey = `${windowRedisKey}:info`;

    const windowInfo = await this.getWindowInfo(windowInfoKey);
    if (!windowInfo) {
      return; // 没有活跃窗口
    }

    const windowAge = Date.now() - windowInfo.createdAt;
    if (windowAge >= this.config.maxWindowTime) {
      this.logger.debug(
        `Window ${windowInfo.windowId} expired (age: ${windowAge}ms), triggering by time`,
      );
      await this.triggerWindow("time_threshold");
    }
  }

  /**
   * 停止定期检查
   * 用于清理资源
   */
  private stopPeriodicCheck(): void {
    if (this.periodicCheckId) {
      clearInterval(this.periodicCheckId);
      this.periodicCheckId = undefined;
      this.logger.debug("Stopped periodic window check");
    }
  }

  /**
   * 销毁聚合器，清理所有定时器
   */
  async destroy(): Promise<void> {
    if (this.config.enabled) {
      // 停止定期检查
      this.stopPeriodicCheck();

      // 处理剩余的窗口
      await this.flushAllWindows();
    }

    this.logger.debug("WindowAggregator destroyed");
  }
}
