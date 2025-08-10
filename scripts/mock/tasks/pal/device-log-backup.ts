import { generateDeviceLogBackups } from "@haivivi/pal-sdk-ts-fetch";

export const cookDeviceLogBackups = async () => {
  const now = new Date();
  const deadline = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  try {
    await generateDeviceLogBackups({
      body: {
        start: now,
        end: deadline,
      },
    });
  } catch (error) {
    console.error("Error generating deviceLogBackups:", error);
  }
};
