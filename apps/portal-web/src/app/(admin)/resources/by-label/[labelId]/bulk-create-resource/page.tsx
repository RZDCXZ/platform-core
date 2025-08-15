import BulkCreateResourcePage from "@/app/(admin)/resources/bulk-create-resource/page";

export default function ByLabelBulkCreateResourcePage(props: {
  params: Promise<{ labelId?: string }>;
}) {
  return <BulkCreateResourcePage {...props} />;
}
