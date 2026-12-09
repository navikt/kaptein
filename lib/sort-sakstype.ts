import { Sakstype } from '@/lib/types';

const ORDER: Sakstype[] = [
  Sakstype.KLAGE,
  Sakstype.OMGJØRINGSKRAV,
  Sakstype.ANKE_AFTER_2027,
  Sakstype.ANKE,
  Sakstype.BEGJÆRING_OM_GJENOPPTAK_AFTER_2027,
  Sakstype.BEGJÆRING_OM_GJENOPPTAK,
  Sakstype.BEHANDLING_ETTER_TR_OPPHEVET,
  Sakstype.ANKE_I_TR_AFTER_2027,
  Sakstype.ANKE_I_TRYGDERETTEN,
  Sakstype.BEGJÆRING_OM_GJENOPPTAK_I_TR_AFTER_2027,
  Sakstype.BEGJÆRING_OM_GJENOPPTAK_I_TRYGDERETTEN,
];

export const sortSakstype = (a: Sakstype, b: Sakstype): number => getSakstypeOrder(a) - getSakstypeOrder(b);

const getSakstypeOrder = (sakstype: Sakstype): number => {
  const index = ORDER.indexOf(sakstype);

  return index === -1 ? ORDER.length : index;
};
