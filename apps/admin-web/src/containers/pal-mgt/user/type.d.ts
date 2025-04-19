import { Membership, PalUser } from '@haivivi/pal-sdk-ts';

export interface OutletContextData {
  user: PalUser;
  membership?: Membership;
}
