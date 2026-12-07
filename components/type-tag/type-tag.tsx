'use client';

import { Skeleton, Tag, type TagProps } from '@navikt/ds-react';
import { useClientKodeverkFetch } from '@/lib/client/use-client-fetch';
import { type IKodeverkSimpleValue, Sakstype } from '@/lib/types';

const SAKSTYPE_TO_TAG_VARIANT: Record<Sakstype, TagProps['data-color']> = {
  [Sakstype.KLAGE]: 'meta-purple',
  [Sakstype.ANKE]: 'success',
  [Sakstype.ANKE_AFTER_2027]: 'brand-magenta',
  [Sakstype.ANKE_I_TRYGDERETTEN]: 'danger',
  [Sakstype.ANKE_I_TR_AFTER_2027]: 'brand-beige',
  [Sakstype.OMGJØRINGSKRAV]: 'info',
  [Sakstype.BEHANDLING_ETTER_TR_OPPHEVET]: 'meta-lime',
  [Sakstype.BEGJÆRING_OM_GJENOPPTAK]: 'success',
  [Sakstype.BEGJÆRING_OM_GJENOPPTAK_I_TRYGDERETTEN]: 'neutral',
  [Sakstype.BEGJÆRING_OM_GJENOPPTAK_AFTER_2027]: 'brand-magenta',
  [Sakstype.BEGJÆRING_OM_GJENOPPTAK_I_TR_AFTER_2027]: 'warning',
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
