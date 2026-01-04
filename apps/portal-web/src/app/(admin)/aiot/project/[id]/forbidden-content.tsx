import Image from "next/image";

import error403Image from "@/assets/images/landscape/error-403.svg";

export function ForbiddenContent({ description }: { description?: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center">
      <Image alt="error" src={error403Image} />
      {description && (
        <p className="mt-4 text-center text-gray-600">{description}</p>
      )}
    </div>
  );
}
