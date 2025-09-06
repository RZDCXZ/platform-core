import { CharacterContextProvider } from "./character-context";
import { CharacterDesktop } from "./character-desktop";
import { CharacterMobile } from "./character-mobile";

export function CharacterBanner() {
  return (
    <>
      <CharacterContextProvider>
        <CharacterDesktop />
        <CharacterMobile />
      </CharacterContextProvider>
    </>
  );
}
