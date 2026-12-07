'use client';

import { Skeleton, Tag, type TagProps } from '@navikt/ds-react';
import { useClientKodeverkFetch } from '@/lib/client/use-client-fetch';
import { type IKodeverkSimpleValue, Sakstype } from '@/lib/types';

const SAKSTYPE_TO_TAG_VARIANT: Record<Sakstype, TagProps['variant']> = {
  [Sakstype.KLAGE]: 'alt1-filled',
  [Sakstype.ANKE]: 'success-filled',
  [Sakstype.ANKE_I_TRYGDERETTEN]: 'error-filled',
  [Sakstype.OMGJØRINGSKRAV]: 'info-filled',
  [Sakstype.BEHANDLING_ETTER_TR_OPPHEVET]: 'alt2-filled',
  [Sakstype.BEGJÆRING_OM_GJENOPPTAK]: 'warning-filled',
  [Sakstype.BEGJÆRING_OM_GJENOPPTAK_I_TRYGDERETTEN]: 'alt3-filled',
};

const SAKSTYPE_TO_LABEL: Record<Sakstype, string> = {
  [Sakstype.KLAGE]: 'Klage',
  [Sakstype.ANKE]: 'Anke',
  [Sakstype.ANKE_I_TRYGDERETTEN]: 'Anke i Trygderetten',
  [Sakstype.OMGJØRINGSKRAV]: 'Omgjøringskrav',
  [Sakstype.BEHANDLING_ETTER_TR_OPPHEVET]: 'Behandling etter Trygderetten opphevet',
  [Sakstype.BEGJÆRING_OM_GJENOPPTAK]: 'Begjæring om gjenopptak',
  [Sakstype.BEGJÆRING_OM_GJENOPPTAK_I_TRYGDERETTEN]: 'Begjæring om gjenopptak i Trygderetten',
};

interface Props extends Omit<TagProps, 'variant' | 'children'> {
  type: Sakstype;
}

export const TypeTag = ({ type, size = 'small' }: Props) => {
  const {
    data: sakstyper,
    error,
    isLoading,
  } = useClientKodeverkFetch<IKodeverkSimpleValue<Sakstype>[]>('/kodeverk/sakstyper');

  if (error !== null) {
    throw new Error(error);
  }

  if (isLoading) {
    return <Skeleton width="100px" height="40px" className="inline-block" />;
  }

  const sakstype = sakstyper.find(({ id }) => id === type);

  if (sakstype === undefined) {
    throw new Error(`Sakstype ${type} not found in kodeverk`);
  }

  return (
    <Tag data-color={SAKSTYPE_TO_TAG_VARIANT[type]} variant="strong" size={size}>
      {sakstype.navn}
    </Tag>
  );
};
