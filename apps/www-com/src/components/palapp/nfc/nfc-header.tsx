import Image from "next/image";

export default function NFCHeader() {
  return (
    <div
      className="absolute left-0 right-0 top-0 z-30 flex min-w-[320px] items-center justify-center py-6"
      style={{
        background:
          "linear-gradient(180deg, #FFF 84.69%, rgba(255, 255, 255, 0.00) 100%)",
      }}
    >
      <Image
        src="/assets/logo.svg"
        alt="Haivivi"
        width={110}
        height={24}
        className="w-27.5 h-6"
      />
    </div>
  );
}
