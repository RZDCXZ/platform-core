import Image from "next/image";

export default function NFCHeader() {
  return (
    <div className="justify-cente flex h-[72px] flex-none items-center">
      <div className="relative h-[24px] w-full">
        <Image src="/assets/logo.svg" alt="logo" fill />
      </div>
    </div>
  );
}
