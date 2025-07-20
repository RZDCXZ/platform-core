import { NextResponse } from "next/server";

import { getObject } from "src/lib/s3";

export async function POST(request: Request) {

  const { fileName, filePath } = await request.json();
  if (!filePath) {
    return NextResponse.json({ error: "无效的文件地址" }, { status: 400 });
  }

  const sourceFileData = await getObject(filePath);
  if (!sourceFileData) {
    return NextResponse.json({ error: "文件不存在" }, { status: 404 });
  }
  const response = new Response(sourceFileData, {
    headers: {
      "Content-Disposition": `attachment;${fileName ? `filename=${fileName}` : ""}`,
      "Content-Type": "application/octet-stream",
    },
  });
  return response;
}
