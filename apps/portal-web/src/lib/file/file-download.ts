export async function downloadFile(fileName: string, filePath: string) {
  const response = await fetch("/api/download", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ filePath }),
  });

  if (response.ok) {
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  } else {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- 历史遗留问题，暂时忽略
    const data = await response.json();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access -- 历史遗留问题，暂时忽略
    throw new Error(data.error || "下载失败");
  }
}
