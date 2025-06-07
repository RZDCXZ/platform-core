import Image from "next/image";

export default function NFCHeader() {
  return (
    <div className="h-[72px] flex-none items-center justify-center bg-white">
      <div className="relative h-[24px] w-full">
        <Image src="/assets/logo.svg" alt="logo" fill />
      </div>
    </div>
  );
}
