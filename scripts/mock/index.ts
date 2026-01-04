import { Command } from "commander";
import "dotenv/config";
import { taskList } from "./tasks";
import { initAllServices } from "./services";

const program = new Command();

program
  .name("mock-script")
  .description("Mock data generator for Haivivi")
  .option("-c, --clear", "Clear database before mock") // 是否清空数据库
  .option("-e, --endpoint <url>", "Target API endpoint"); // 自定义请求地址

program.parse(process.argv);
const options = program.opts();

async function runMockScript() {
  console.log("🚀 初始化服务...");

  const clearDatabase = await initAllServices(options.endpoint);

  console.log("✅ 服务初始化完成");

  if (options.clear) {
    console.log("🧹 开始清理数据库...");
    await clearDatabase();
    console.log("✅ 数据库清理完成");
  }

  console.log("🔧 开始执行模拟任务...");

  for (const task of taskList) {
    try {
      console.log(`🛠️ 任务开始: ${task.name}`);
      await task.handle();
      console.log(`✅ 任务完成: ${task.name}`);
    } catch (err: any) {
      console.error(`❌ 错误: ${task.name} 执行失败，脚本终止`);
      console.error(err);
      process.exit(1);
    }
  }

  console.log("🎉 所有模拟任务执行完成!");
  process.exit(0);
}

runMockScript();
