import { pal } from "src/services";

export const cookDeviceLogBackups = async () => {
  const now = new Date();
  const deadline = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  try {
    await pal.generateDeviceLogBackups({
      body: {
        start: now.toISOString(),
        end: deadline.toISOString(),
      },
    });
  } catch (error) {
    console.error("Error generating deviceLogBackups:", error);
  }
};
