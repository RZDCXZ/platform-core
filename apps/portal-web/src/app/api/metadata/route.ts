import crypto from "crypto";

import { NextResponse } from "next/server";
import { getObject, getObjectMetadata, setObjectMetadata } from "src/lib/s3";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");
  if (!url) {
    return NextResponse.json({ error: "无效的文件地址" }, { status: 400 });
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- ignore
  const metadata = await getObjectMetadata(url);
  if (!metadata?.Metadata?.md5) {
    // 获取文件内容
    const sourceFileData = await getObject(url);

    if (!sourceFileData) {
      return NextResponse.json({});
    }
    // 计算 MD5
    const arrayBuffer = await sourceFileData.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const md5 = crypto.createHash("md5").update(buffer).digest("hex");
    // 设置元数据
    const newMedata = {
      ...metadata?.Metadata,
      md5,
    };
    await setObjectMetadata(url, newMedata);
    return NextResponse.json({
      ...metadata,
      Metadata: newMedata,
    });
  }
  return NextResponse.json(metadata);
}
