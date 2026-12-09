'use client';

import { BodyLong, BodyShort } from '@navikt/ds-react';
import { useMemo } from 'react';
import { Skeleton } from '@/app/aktive-saker-i-tr/skeleton';
import { Card } from '@/components/cards';
import { LoadingError } from '@/components/charts/common/loading-error';
import { useSakITRFilter } from '@/components/charts/common/use-data';
import { useRelevantYtelser } from '@/components/charts/common/use-relevant-ytelser';
import { DaysThresholdPieChart } from '@/components/charts/days-threshold';
import { DaysThresholdPerYtelse } from '@/components/charts/days-threshold-per-ytelse';
import { Tidsfordeling } from '@/components/charts/tidsfordeling';
import { TildelteSakerPerKlageenhetOgYtelse } from '@/components/charts/tildelte-saker-per-klageenhet-og-ytelse';
import { TildelteSakerPerYtelseOgKlageenhet } from '@/components/charts/tildelte-saker-per-ytelse-og-klageenhet';
import { TildelteSakerPåVentIkkePåVent } from '@/components/charts/tildelte-saker-på-vent-ikke-på-vent';
import { ÅrsakerForBehandlingerPåVentGruppertEtterYtelse } from '@/components/charts/årsaker-for-behandlinger-på-vent-gruppert-etter-ytelse';
import { ChartsWrapper } from '@/components/charts-wrapper/charts-wrapper';
import { TypeTag } from '@/components/type-tag/type-tag';
import { useClientKapteinApiFetch } from '@/lib/client/use-client-fetch';
import { useRelevantPåVentReasons } from '@/lib/hooks/use-relevant-på-vent-reasons';
import { useTrSakstyperFilter } from '@/lib/query-state/query-state';
import {
  type AnkeITRAfter2027Ledig,
  type AnkeITRAfter2027Tildelt,
  type AnkeITRLedig,
  type AnkeITRTildelt,
  type AnkerITRAfter2027LedigeResponse,
  type AnkerITRAfter2027TildelteResponse,
  type AnkerITRLedigeResponse,
  type AnkerITRTildelteResponse,
  type BegjæringOmGjenopptakITRAfter2027Ledig,
  type BegjæringOmGjenopptakITRAfter2027LedigeResponse,
  type BegjæringOmGjenopptakITRAfter2027Tildelt,
  type BegjæringOmGjenopptakITRAfter2027TildelteResponse,
  type BegjæringOmGjenopptakITRLedig,
  type BegjæringOmGjenopptakITRLedigeResponse,
  type BegjæringOmGjenopptakITRTildelt,
  type BegjæringOmGjenopptakITRTildelteResponse,
  type IKodeverkSimpleValue,
  type IYtelse,
  Sakstype,
  type SakstypeToPåVentReasons,
  TR_SAKSTYPER,
} from '@/lib/types';

interface KodeverkProps {
  ytelser: IYtelse[];
  klageenheter: IKodeverkSimpleValue[];
  sakstyperToPåVentReasons: SakstypeToPåVentReasons[];
}

export const Behandlinger = (kodeverk: KodeverkProps) => {
  const {
    data: ledigeAnker,
    isLoading: isLoadingLedigeAnker,
    error: errorLedigeAnker,
  } = useClientKapteinApiFetch<AnkerITRLedigeResponse>('/anker-i-tr/ledige');
  const {
    data: tildelteAnker,
    isLoading: isLoadingTildelteAnker,
    error: errorTildelteAnker,
  } = useClientKapteinApiFetch<AnkerITRTildelteResponse>('/anker-i-tr/tildelte');
  const {
    data: ledigeGb,
    isLoading: isLoadingLedigeGb,
    error: errorLedigeGb,
  } = useClientKapteinApiFetch<BegjæringOmGjenopptakITRLedigeResponse>('/begjaeringer-om-gjenopptak-i-tr/ledige');
  const {
    data: tildelteGb,
    isLoading: isLoadingTildelteGb,
    error: errorTildelteGb,
  } = useClientKapteinApiFetch<BegjæringOmGjenopptakITRTildelteResponse>('/begjaeringer-om-gjenopptak-i-tr/tildelte');
  const {
    data: ledigeAnkerAfter2027,
    isLoading: isLoadingLedigeAnkerAfter2027,
    error: errorLedigeAnkerAfter2027,
  } = useClientKapteinApiFetch<AnkerITRAfter2027LedigeResponse>('/anker-i-tr-etter-2027/ledige');
  const {
    data: tildelteAnkerAfter2027,
    isLoading: isLoadingTildelteAnkerAfter2027,
    error: errorTildelteAnkerAfter2027,
  } = useClientKapteinApiFetch<AnkerITRAfter2027TildelteResponse>('/anker-i-tr-etter-2027/tildelte');
  const {
    data: ledigeGbAfter2027,
    isLoading: isLoadingLedigeGbAfter2027,
    error: errorLedigeGbAfter2027,
  } = useClientKapteinApiFetch<BegjæringOmGjenopptakITRAfter2027LedigeResponse>(
    '/begjaeringer-om-gjenopptak-i-tr-etter-2027/ledige',
  );
  const {
    data: tildelteGbAfter2027,
    isLoading: isLoadingTildelteGbAfter2027,
    error: errorTildelteGbAfter2027,
  } = useClientKapteinApiFetch<BegjæringOmGjenopptakITRAfter2027TildelteResponse>(
    '/begjaeringer-om-gjenopptak-i-tr-etter-2027/tildelte',
  );

  if (
    isLoadingLedigeAnker ||
    isLoadingTildelteAnker ||
    isLoadingLedigeGb ||
    isLoadingTildelteGb ||
    isLoadingLedigeAnkerAfter2027 ||
    isLoadingTildelteAnkerAfter2027 ||
    isLoadingLedigeGbAfter2027 ||
    isLoadingTildelteGbAfter2027
  ) {
    return <Skeleton />;
  }

  if (errorLedigeAnker !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorLedigeAnker}`} />;
  }

  if (errorTildelteAnker !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorTildelteAnker}`} />;
  }

  if (errorLedigeGb !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorLedigeGb}`} />;
  }

  if (errorTildelteGb !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorTildelteGb}`} />;
  }

  if (errorLedigeAnkerAfter2027 !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorLedigeAnkerAfter2027}`} />;
  }

  if (errorTildelteAnkerAfter2027 !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorTildelteAnkerAfter2027}`} />;
  }

  if (errorLedigeGbAfter2027 !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorLedigeGbAfter2027}`} />;
  }

  if (errorTildelteGbAfter2027 !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorTildelteGbAfter2027}`} />;
  }

  return (
    <BehandlingerData
      {...kodeverk}
      ledigeAnker={ledigeAnker.behandlinger}
      tildelteAnker={tildelteAnker.behandlinger}
      ledigeGb={ledigeGb.behandlinger}
      tildelteGb={tildelteGb.behandlinger}
      ledigeAnkerAfter2027={ledigeAnkerAfter2027.behandlinger}
      tildelteAnkerAfter2027={tildelteAnkerAfter2027.behandlinger}
      ledigeGbAfter2027={ledigeGbAfter2027.behandlinger}
      tildelteGbAfter2027={tildelteGbAfter2027.behandlinger}
    />
  );
};

interface DataProps extends KodeverkProps {
  ledigeAnker: AnkeITRLedig[];
  tildelteAnker: AnkeITRTildelt[];
  ledigeGb: BegjæringOmGjenopptakITRLedig[];
  tildelteGb: BegjæringOmGjenopptakITRTildelt[];
  ledigeAnkerAfter2027: AnkeITRAfter2027Ledig[];
  tildelteAnkerAfter2027: AnkeITRAfter2027Tildelt[];
  ledigeGbAfter2027: BegjæringOmGjenopptakITRAfter2027Ledig[];
  tildelteGbAfter2027: BegjæringOmGjenopptakITRAfter2027Tildelt[];
}

const BehandlingerData = ({
  ledigeAnker,
  tildelteAnker,
  ledigeGb,
  tildelteGb,
  ledigeAnkerAfter2027,
  tildelteAnkerAfter2027,
  ledigeGbAfter2027,
  tildelteGbAfter2027,
  ytelser,
  klageenheter,
  sakstyperToPåVentReasons,
}: DataProps) => {
  const ledigeFiltered = useSakITRFilter([...ledigeAnker, ...ledigeGb, ...ledigeAnkerAfter2027, ...ledigeGbAfter2027]);
  const tildelteFiltered = useSakITRFilter([
    ...tildelteAnker,
    ...tildelteGb,
    ...tildelteAnkerAfter2027,
    ...tildelteGbAfter2027,
  ]);

  const [selectedSakstyper] = useTrSakstyperFilter();

  const påVentReasons = useRelevantPåVentReasons(
    selectedSakstyper.length === 0 ? TR_SAKSTYPER : selectedSakstyper,
    sakstyperToPåVentReasons,
  );

  const uferdige = useMemo(() => [...ledigeFiltered, ...tildelteFiltered], [ledigeFiltered, tildelteFiltered]);
  const relevantYtelser = useRelevantYtelser([...ledigeFiltered, ...tildelteFiltered], ytelser);

  return (
    <ChartsWrapper>
      <Card>
        <TildelteSakerPåVentIkkePåVent behandlinger={tildelteFiltered} påVentReasons={påVentReasons} />
      </Card>

      <Card span={5}>
        <ÅrsakerForBehandlingerPåVentGruppertEtterYtelse
          title="Årsaker for saker på vent gruppert etter ytelse"
          behandlinger={tildelteFiltered}
          relevantYtelser={relevantYtelser}
          påVentReasons={påVentReasons}
        />
      </Card>

      <Card span={3}>
        <TildelteSakerPerKlageenhetOgYtelse
          title="Aktive saker i TR per klageenhet og ytelse"
          description={`Viser data for ${uferdige.length} aktive saker i TR`}
          helpText={ANKE_I_TR_HELP_TEXT}
          behandlinger={uferdige}
          klageenheter={klageenheter}
          relevantYtelser={relevantYtelser}
        />
      </Card>

      <Card span={5}>
        <TildelteSakerPerYtelseOgKlageenhet
          title="Aktive saker i TR per ytelse og klageenhet"
          description={`Viser data for ${uferdige.length} aktive saker i TR`}
          helpText={ANKE_I_TR_HELP_TEXT}
          behandlinger={uferdige}
          klageenheter={klageenheter}
          relevantYtelser={relevantYtelser}
        />
      </Card>

      <Card span={4}>
        <Tidsfordeling
          title="Aldersfordeling"
          helpText={ALDER_HELP_TEXT}
          caseType="Aktive"
          behandlinger={uferdige}
          getDays={(b) => b.ageKA}
        />
      </Card>

      <Card span={2}>
        <DaysThresholdPieChart
          title="Alder"
          helpText={ALDER_HELP_TEXT}
          description={`Viser data for ${uferdige.length} aktive saker`}
          behandlinger={uferdige}
        />
      </Card>

      <Card span={5}>
        <DaysThresholdPerYtelse
          title="Alder per ytelse"
          helpText={ALDER_HELP_TEXT}
          description={`Viser data for ${uferdige.length} aktive saker`}
          behandlinger={uferdige}
          relevantYtelser={relevantYtelser}
        />
      </Card>
    </ChartsWrapper>
  );
};

const ANKE_I_TR_HELP_TEXT = (
  <>
    <BodyLong spacing>
      Hver gang en <TypeTag type={Sakstype.ANKE} /> i Kabal ferdigstilles med et utfall som innebærer at saken går
      videre til Trygderetten, opprettes en <TypeTag type={Sakstype.ANKE_I_TRYGDERETTEN} />
      -oppgave. Aktive anker i TR-fanen i Kaptein viser hvor mange slike aktive{' '}
      <TypeTag type={Sakstype.ANKE_I_TRYGDERETTEN} />
      -saker som ligger i Kabal til enhver tid.
    </BodyLong>
    <BodyLong>
      Aktiv <TypeTag type={Sakstype.ANKE_I_TRYGDERETTEN} />
      -oppgave knyttes til samme klageenhet som den ferdigstilte <TypeTag type={Sakstype.ANKE} />
      -oppgaven i Kabal som førte til opprettelsen av
      <TypeTag type={Sakstype.ANKE_I_TRYGDERETTEN} />
      -oppgaven.
    </BodyLong>
  </>
);

const ALDER_HELP_TEXT = (
  <BodyShort>
    Alder regnes fra dato <TypeTag type={Sakstype.ANKE} />
    -oppgaven ble ferdigstilt / <TypeTag type={Sakstype.ANKE_I_TRYGDERETTEN} />
    -oppgaven ble opprettet til dagens dato.
  </BodyShort>
);
