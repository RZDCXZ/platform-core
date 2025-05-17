import { NextResponse } from "next/server";
import { getObjectMetadata } from "src/lib/s3";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");
  if (!url) {
    return NextResponse.json({ error: "无效的文件地址" }, { status: 400 });
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- ignore
  const metadata = await getObjectMetadata(url);
  if (!metadata) {
    return NextResponse.json({});
  }
  return NextResponse.json(metadata);
}
