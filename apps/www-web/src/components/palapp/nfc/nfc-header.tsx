import Image from "next/image";

export default function NFCHeader() {
  return (
    <div className="flex h-[clamp(54px,16.8vw,72px)] w-full flex-shrink-0 items-center justify-center">
      <div className="relative h-[33.3%] w-full">
        <Image src="/assets/logo.svg" alt="logo" fill />
      </div>
    </div>
  );
}
