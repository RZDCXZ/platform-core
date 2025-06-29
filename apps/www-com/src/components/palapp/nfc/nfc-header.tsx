import Image from "next/image";

export default function NFCHeader() {
  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
          .header-shadow {
            box-shadow: none;
            background: transparent;
          }
          @media (max-width: 430px) {
            .header-shadow {
              box-shadow: 0 23px 35px 5px rgba(255, 255, 255, 1);
              background: linear-gradient(to bottom, transparent, white);
            }
          }
        `,
        }}
      />
      <div className="header-shadow relative z-30 flex h-[72px] flex-none items-center justify-center min-[430px]:mt-[24px] min-[430px]:h-[72px]">
        <div className="relative h-[24px] w-full">
          <Image src="/assets/logo.svg" alt="logo" fill />
        </div>
      </div>
    </>
  );
}
