'use client';

import { BodyLong, Tag } from '@navikt/ds-react';
import { Skeleton } from '@/app/ferdigstilte/skeleton';
import { Card } from '@/components/cards';
import { LoadingError } from '@/components/charts/common/loading-error';
import {
  useBaseFiltered,
  useFerdigstilteInPeriod,
  useFerdigstiltInPeriod,
  useRegistreringshjemlerFiltered,
} from '@/components/charts/common/use-data';
import { useRelevantYtelser } from '@/components/charts/common/use-relevant-ytelser';
import { DaysThresholdPieChart } from '@/components/charts/days-threshold';
import { DaysThresholdPerYtelse } from '@/components/charts/days-threshold-per-ytelse';
import { FerdigstilteOverTid } from '@/components/charts/ferdigstilte-over-tid';
import { FristIKabal } from '@/components/charts/frist-i-kabal';
import { FristPerYtelse } from '@/components/charts/frist-per-ytelse';
import { SakerPerSakstype } from '@/components/charts/saker-per-sakstype';
import { SakerPerYtelseOgSakstype } from '@/components/charts/saker-per-ytelse-og-sakstype';
import { SendtTilTROverTid } from '@/components/charts/sendt-til-tr-over-tid';
import { TildelteSakerPerKlageenhet } from '@/components/charts/tildelte-saker-per-klageenhet';
import { TildelteSakerPerYtelseOgKlageenhet } from '@/components/charts/tildelte-saker-per-ytelse-og-klageenhet';
import { VarsletFrist } from '@/components/charts/varslet-frist';
import { VarsletFristPerYtelse } from '@/components/charts/varslet-frist-per-ytelse';
import { ChartsWrapper } from '@/components/charts-wrapper/charts-wrapper';
import { useClientKapteinApiFetch } from '@/lib/client/use-client-fetch';
import type {
  AnkeAfter2027Ferdigstilt,
  AnkeFerdigstilt,
  AnkerAfter2027FerdigstilteResponse,
  BegjæringOmGjenopptakAfter2027Ferdigstilt,
  BegjæringOmGjenopptakAfter2027FerdigstilteResponse,
  BegjæringOmGjenopptakFerdigstilt,
  BegjæringOmGjenopptakFerdigstilteResponse,
  BetongFerdigstilt,
  BetongFerdigstilteResponse,
  IKodeverkSimpleValue,
  IYtelse,
  KapteinApiResponse,
  KlageFerdigstilt,
  OmgjøringskravFerdigstilt,
  OmgjøringskravFerdigstilteResponse,
  SakITRUtfall,
  Sakstype,
  Utfall,
} from '@/lib/types';

type KlageResponse = KapteinApiResponse<KlageFerdigstilt>;
type AnkeResponse = KapteinApiResponse<AnkeFerdigstilt>;

interface KodeverkProps {
  ytelser: IYtelse[];
  sakstyper: IKodeverkSimpleValue<Sakstype>[];
  klageenheter: IKodeverkSimpleValue[];
  utfall: IKodeverkSimpleValue<Utfall | SakITRUtfall>[];
}

export const Behandlinger = (kodeverk: KodeverkProps) => {
  const {
    data: klager,
    isLoading: isLoadingKlager,
    error: errorKlager,
  } = useClientKapteinApiFetch<KlageResponse>('/klager/ferdigstilte');
  const {
    data: anker,
    isLoading: isLoadingAnker,
    error: errorAnker,
  } = useClientKapteinApiFetch<AnkeResponse>('/anker/ferdigstilte');
  const {
    data: betongFerdigstilte,
    isLoading: betongFerdigstilteLoading,
    error: betongFerdigstilteError,
  } = useClientKapteinApiFetch<BetongFerdigstilteResponse>('/behandlinger-etter-tr-opphevet/ferdigstilte');
  const {
    data: omgjøringskravFerdigstilte,
    isLoading: omgjøringskravFerdigstilteLoading,
    error: omgjøringskravFerdigstilteError,
  } = useClientKapteinApiFetch<OmgjøringskravFerdigstilteResponse>('/omgjoeringskrav/ferdigstilte');
  const {
    data: ferdigstilteGb,
    isLoading: isLoadingFerdigstilteGb,
    error: errorFerdigstilteGb,
  } = useClientKapteinApiFetch<BegjæringOmGjenopptakFerdigstilteResponse>('/begjaeringer-om-gjenopptak/ferdigstilte');
  const {
    data: ankerAfter2027,
    isLoading: isLoadingAnkerAfter2027,
    error: errorAnkerAfter2027,
  } = useClientKapteinApiFetch<AnkerAfter2027FerdigstilteResponse>('/anker-etter-2027/ferdigstilte');
  const {
    data: ferdigstilteGbAfter2027,
    isLoading: isLoadingFerdigstilteGbAfter2027,
    error: errorFerdigstilteGbAfter2027,
  } = useClientKapteinApiFetch<BegjæringOmGjenopptakAfter2027FerdigstilteResponse>(
    '/begjaeringer-om-gjenopptak-etter-2027/ferdigstilte',
  );

  if (
    isLoadingKlager ||
    isLoadingAnker ||
    betongFerdigstilteLoading ||
    omgjøringskravFerdigstilteLoading ||
    isLoadingFerdigstilteGb ||
    isLoadingAnkerAfter2027 ||
    isLoadingFerdigstilteGbAfter2027
  ) {
    return <Skeleton />;
  }

  if (errorKlager !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorKlager}`} />;
  }

  if (errorAnker !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorAnker}`} />;
  }

  if (betongFerdigstilteError !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${betongFerdigstilteError}`} />;
  }

  if (omgjøringskravFerdigstilteError !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${omgjøringskravFerdigstilteError}`} />;
  }

  if (errorFerdigstilteGb !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorFerdigstilteGb}`} />;
  }

  if (errorAnkerAfter2027 !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorAnkerAfter2027}`} />;
  }

  if (errorFerdigstilteGbAfter2027 !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorFerdigstilteGbAfter2027}`} />;
  }

  return (
    <BehandlingerData
      {...kodeverk}
      klager={klager.behandlinger}
      anker={anker.behandlinger}
      betong={betongFerdigstilte.behandlinger}
      omgjøringskrav={omgjøringskravFerdigstilte.behandlinger}
      begjæringerOmGjenopptak={ferdigstilteGb.behandlinger}
      ankerAfter2027={ankerAfter2027.behandlinger}
      begjæringerOmGjenopptakAfter2027={ferdigstilteGbAfter2027.behandlinger}
    />
  );
};

interface DataProps extends KodeverkProps {
  klager: KlageFerdigstilt[];
  anker: AnkeFerdigstilt[];
  betong: BetongFerdigstilt[];
  omgjøringskrav: OmgjøringskravFerdigstilt[];
  begjæringerOmGjenopptak: BegjæringOmGjenopptakFerdigstilt[];
  ankerAfter2027: AnkeAfter2027Ferdigstilt[];
  begjæringerOmGjenopptakAfter2027: BegjæringOmGjenopptakAfter2027Ferdigstilt[];
}

const BehandlingerData = ({
  klager,
  anker,
  betong,
  omgjøringskrav,
  begjæringerOmGjenopptak,
  ankerAfter2027,
  begjæringerOmGjenopptakAfter2027,
  sakstyper,
  ytelser,
  klageenheter,
  utfall,
}: DataProps) => {
  const behandlinger = [
    ...klager,
    ...anker,
    ...betong,
    ...omgjøringskrav,
    ...begjæringerOmGjenopptak,
    ...ankerAfter2027,
    ...begjæringerOmGjenopptakAfter2027,
  ];
  const filteredBehandlinger = useFerdigstilteInPeriod(behandlinger);

  const filteredAnker = useRegistreringshjemlerFiltered(
    useFerdigstiltInPeriod(useBaseFiltered([...anker, ...ankerAfter2027])),
  );

  const relevantYtelser = useRelevantYtelser(filteredBehandlinger, ytelser);

  return (
    <ChartsWrapper>
      <Card span={4}>
        <FerdigstilteOverTid
          title="Ferdigstilte over tid"
          description={`Viser data for ${filteredBehandlinger.length} ferdigstilte saker`}
          ferdigstilte={filteredBehandlinger}
        />
      </Card>

      <Card span={4}>
        <SendtTilTROverTid
          title="Anker sendt til Trygderetten"
          helpText={SENT_TIL_TR_OVER_TID_HELP_TEXT}
          ferdigstilte={filteredAnker}
          utfall={utfall}
        />
      </Card>

      <Card span={5}>
        <SakerPerYtelseOgSakstype
          title="Ferdigstilte saker per ytelse og sakstype"
          description={`Viser data for ${filteredBehandlinger.length} ferdigstilte saker`}
          behandlinger={filteredBehandlinger}
          sakstyper={sakstyper}
          relevantYtelser={relevantYtelser}
        />
      </Card>

      <Card>
        <SakerPerSakstype
          title="Ferdigstilte saker per sakstype"
          description={`Viser data for ${filteredBehandlinger.length} ferdigstilte saker`}
          behandlinger={filteredBehandlinger}
          sakstyper={sakstyper}
        />
      </Card>

      <Card>
        <TildelteSakerPerKlageenhet
          title="Ferdigstilte saker per klageenhet"
          description={`Viser data for ${filteredBehandlinger.length} ferdigstilte saker`}
          behandlinger={filteredBehandlinger}
          klageenheter={klageenheter}
        />
      </Card>

      <Card span={5}>
        <TildelteSakerPerYtelseOgKlageenhet
          title="Ferdigstilte saker per ytelse og klageenhet"
          description={`Viser data for ${filteredBehandlinger.length} ferdigstilte saker`}
          behandlinger={filteredBehandlinger}
          klageenheter={klageenheter}
          relevantYtelser={relevantYtelser}
        />
      </Card>

      <Card>
        <VarsletFrist
          title="Varslet frist"
          description={`Viser data for ${filteredBehandlinger.length} ferdigstilte saker`}
          helpText={VARSLET_FRIST_HELP_TEXT}
          behandlinger={filteredBehandlinger}
        />
      </Card>

      <Card>
        <FristIKabal
          title="Frist i Kabal"
          description={`Viser data for ${filteredBehandlinger.length} ferdigstilte saker`}
          helpText={FRIST_I_KABAL_HELP_TEXT}
          behandlinger={filteredBehandlinger}
        />
      </Card>

      <Card span={5}>
        <VarsletFristPerYtelse
          title="Varslet frist per ytelse"
          description={`Viser data for ${filteredBehandlinger.length} ferdigstilte saker`}
          helpText={VARSLET_FRIST_HELP_TEXT}
          behandlinger={filteredBehandlinger}
          relevantYtelser={relevantYtelser}
        />
      </Card>

      <Card span={5}>
        <FristPerYtelse
          title="Frist per ytelse"
          description={`Viser data for ${filteredBehandlinger.length} ferdigstilte saker`}
          helpText={FRIST_I_KABAL_HELP_TEXT}
          behandlinger={filteredBehandlinger}
          relevantYtelser={relevantYtelser}
        />
      </Card>

      <Card span={2}>
        <DaysThresholdPieChart
          title="Behandlingstid"
          description={`Viser data for ${filteredBehandlinger.length} ferdigstilte saker`}
          helpText={BEHANDLINGSTID_HELP_TEXT}
          behandlinger={filteredBehandlinger}
          getDays={(b) => b.behandlingstid}
        />
      </Card>

      <Card span={5}>
        <DaysThresholdPerYtelse
          title="Behandlingstid per ytelse"
          description={`Viser data for ${filteredBehandlinger.length} ferdigstilte saker`}
          helpText={BEHANDLINGSTID_HELP_TEXT}
          behandlinger={filteredBehandlinger}
          relevantYtelser={relevantYtelser}
          getDays={(b) => b.behandlingstid}
        />
      </Card>
    </ChartsWrapper>
  );
};

const SENT_TIL_TR_OVER_TID_HELP_TEXT = (
  <>
    <BodyLong spacing>
      Viser antall{' '}
      <Tag data-color="success" variant="outline" size="xsmall">
        anker
      </Tag>{' '}
      sendt til Trygderetten per måned, og fordeling av utfallene som innebærer at anken går til Trygderetten.
    </BodyLong>

    <BodyLong spacing>
      Trykk på{' '}
      <Tag data-color="info" variant="outline" size="xsmall">
        Prosent
      </Tag>{' '}
      for å se andel{' '}
      <Tag data-color="success" variant="outline" size="xsmall">
        anker
      </Tag>{' '}
      sendt til Trygderetten av totalt ferdigstilte{' '}
      <Tag data-color="success" variant="outline" size="xsmall">
        anker
      </Tag>{' '}
      per måned, med fordeling av utfall som innebærer at saken går til Trygderetten.
    </BodyLong>

    <BodyLong className="italic">Ikke påvirket av filtere for sakstype eller utfall.</BodyLong>
  </>
);
const VARSLET_FRIST_HELP_TEXT =
  'Varslet frist regnes som overskredet dersom saken ble ferdigstilt i Kabal etter dato for varslet frist. Varslet frist regnes som innenfor dersom saken ble ferdigstilt i Kabal samme dag som varslet frist eller før.';
const FRIST_I_KABAL_HELP_TEXT =
  'Frist i Kabal regnes som overskredet dersom saken ble ferdigstilt i Kabal etter dato for frist i Kabal. Frist i Kabal regnes som innenfor dersom saken ble ferdigstilt i Kabal samme dag som frist i Kabal eller før.';
const BEHANDLINGSTID_HELP_TEXT = 'Behandlingstid regnes fra dato mottatt klageinstans til dato ferdigstilt i Kabal.';
