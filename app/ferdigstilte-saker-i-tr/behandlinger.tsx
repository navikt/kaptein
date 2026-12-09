'use client';

import { BodyLong } from '@navikt/ds-react';
import { useMemo } from 'react';
import { Skeleton } from '@/app/ferdigstilte-saker-i-tr/skeleton';
import { Card } from '@/components/cards';
import { LoadingError } from '@/components/charts/common/loading-error';
import { useFerdigstiltInPeriod, useSakITRFilter, useSentInPeriod } from '@/components/charts/common/use-data';
import { useRelevantYtelser } from '@/components/charts/common/use-relevant-ytelser';
import { DaysThresholdPieChart } from '@/components/charts/days-threshold';
import { DaysThresholdPerYtelse } from '@/components/charts/days-threshold-per-ytelse';
import { HjemlerOmgjort } from '@/components/charts/hjemler-omgjort';
import { OmgjøringsprosentOverTid } from '@/components/charts/omgjøringsprosent';
import { Tidsfordeling } from '@/components/charts/tidsfordeling';
import { TildelteSakerPerKlageenhetOgYtelse } from '@/components/charts/tildelte-saker-per-klageenhet-og-ytelse';
import { TildelteSakerPerYtelseOgKlageenhet } from '@/components/charts/tildelte-saker-per-ytelse-og-klageenhet';
import { ChartsWrapper } from '@/components/charts-wrapper/charts-wrapper';
import { TypeTag } from '@/components/type-tag/type-tag';
import { useClientKapteinApiFetch } from '@/lib/client/use-client-fetch';
import { useTrUtfallFilter } from '@/lib/query-state/query-state';
import {
  type AnkeITRAfter2027Ferdigstilt,
  type AnkeITRAfter2027Ledig,
  type AnkeITRAfter2027Tildelt,
  type AnkeITRFerdigstilt,
  type AnkeITRLedig,
  type AnkeITRTildelt,
  type AnkerITRAfter2027FerdigstilteResponse,
  type AnkerITRAfter2027LedigeResponse,
  type AnkerITRAfter2027TildelteResponse,
  type AnkerITRFerdigstilteResponse,
  type AnkerITRLedigeResponse,
  type AnkerITRTildelteResponse,
  type BegjæringOmGjenopptakITRAfter2027Ferdigstilt,
  type BegjæringOmGjenopptakITRAfter2027FerdigstilteResponse,
  type BegjæringOmGjenopptakITRAfter2027Ledig,
  type BegjæringOmGjenopptakITRAfter2027LedigeResponse,
  type BegjæringOmGjenopptakITRAfter2027Tildelt,
  type BegjæringOmGjenopptakITRAfter2027TildelteResponse,
  type BegjæringOmGjenopptakITRFerdigstilt,
  type BegjæringOmGjenopptakITRFerdigstilteResponse,
  type BegjæringOmGjenopptakITRLedig,
  type BegjæringOmGjenopptakITRLedigeResponse,
  type BegjæringOmGjenopptakITRTildelt,
  type BegjæringOmGjenopptakITRTildelteResponse,
  type FerdigstiltSakITR,
  type IKodeverkSimpleValue,
  type IYtelse,
  type RegistreringshjemlerMap,
  type SakITRUtfall,
  Sakstype,
  type Utfall,
} from '@/lib/types';

interface KodeverkProps {
  ytelser: IYtelse[];
  klageenheter: IKodeverkSimpleValue[];
  registreringshjemlerMap: RegistreringshjemlerMap;
  utfall: IKodeverkSimpleValue<Utfall | SakITRUtfall>[];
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
    data: ferdigstilteAnker,
    isLoading: isLoadingFerdigstilteAnker,
    error: errorFerdigstilteAnker,
  } = useClientKapteinApiFetch<AnkerITRFerdigstilteResponse>('/anker-i-tr/ferdigstilte');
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
    data: ferdigstilteGb,
    isLoading: isLoadingFerdigstilteGb,
    error: errorFerdigstilteGb,
  } = useClientKapteinApiFetch<BegjæringOmGjenopptakITRFerdigstilteResponse>(
    '/begjaeringer-om-gjenopptak-i-tr/ferdigstilte',
  );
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
    data: ferdigstilteAnkerAfter2027,
    isLoading: isLoadingFerdigstilteAnkerAfter2027,
    error: errorFerdigstilteAnkerAfter2027,
  } = useClientKapteinApiFetch<AnkerITRAfter2027FerdigstilteResponse>('/anker-i-tr-etter-2027/ferdigstilte');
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
  const {
    data: ferdigstilteGbAfter2027,
    isLoading: isLoadingFerdigstilteGbAfter2027,
    error: errorFerdigstilteGbAfter2027,
  } = useClientKapteinApiFetch<BegjæringOmGjenopptakITRAfter2027FerdigstilteResponse>(
    '/begjaeringer-om-gjenopptak-i-tr-etter-2027/ferdigstilte',
  );

  if (
    isLoadingFerdigstilteAnker ||
    isLoadingLedigeAnker ||
    isLoadingTildelteAnker ||
    isLoadingFerdigstilteGb ||
    isLoadingLedigeGb ||
    isLoadingTildelteGb ||
    isLoadingLedigeAnkerAfter2027 ||
    isLoadingTildelteAnkerAfter2027 ||
    isLoadingFerdigstilteAnkerAfter2027 ||
    isLoadingLedigeGbAfter2027 ||
    isLoadingTildelteGbAfter2027 ||
    isLoadingFerdigstilteGbAfter2027
  ) {
    return <Skeleton />;
  }

  if (errorLedigeAnker !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorLedigeAnker}`} />;
  }

  if (errorTildelteAnker !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorTildelteAnker}`} />;
  }

  if (errorFerdigstilteAnker !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorFerdigstilteAnker}`} />;
  }

  if (errorLedigeGb !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorLedigeGb}`} />;
  }

  if (errorTildelteGb !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorTildelteGb}`} />;
  }

  if (errorFerdigstilteGb !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorFerdigstilteGb}`} />;
  }

  if (errorLedigeAnkerAfter2027 !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorLedigeAnkerAfter2027}`} />;
  }

  if (errorTildelteAnkerAfter2027 !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorTildelteAnkerAfter2027}`} />;
  }

  if (errorFerdigstilteAnkerAfter2027 !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorFerdigstilteAnkerAfter2027}`} />;
  }

  if (errorLedigeGbAfter2027 !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorLedigeGbAfter2027}`} />;
  }

  if (errorTildelteGbAfter2027 !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorTildelteGbAfter2027}`} />;
  }

  if (errorFerdigstilteGbAfter2027 !== null) {
    return <LoadingError title={`Feil ved lasting av data: ${errorFerdigstilteGbAfter2027}`} />;
  }

  return (
    <BehandlingerData
      {...kodeverk}
      ledigeAnker={ledigeAnker.behandlinger}
      tildelteAnker={tildelteAnker.behandlinger}
      ferdigstilteAnker={ferdigstilteAnker.behandlinger}
      ledigeGb={ledigeGb.behandlinger}
      tildelteGb={tildelteGb.behandlinger}
      ferdigstilteGb={ferdigstilteGb.behandlinger}
      ledigeAnkerAfter2027={ledigeAnkerAfter2027.behandlinger}
      tildelteAnkerAfter2027={tildelteAnkerAfter2027.behandlinger}
      ferdigstilteAnkerAfter2027={ferdigstilteAnkerAfter2027.behandlinger}
      ledigeGbAfter2027={ledigeGbAfter2027.behandlinger}
      tildelteGbAfter2027={tildelteGbAfter2027.behandlinger}
      ferdigstilteGbAfter2027={ferdigstilteGbAfter2027.behandlinger}
    />
  );
};

interface DataProps extends KodeverkProps {
  ledigeAnker: AnkeITRLedig[];
  tildelteAnker: AnkeITRTildelt[];
  ferdigstilteAnker: AnkeITRFerdigstilt[];
  ledigeGb: BegjæringOmGjenopptakITRLedig[];
  tildelteGb: BegjæringOmGjenopptakITRTildelt[];
  ferdigstilteGb: BegjæringOmGjenopptakITRFerdigstilt[];
  ledigeAnkerAfter2027: AnkeITRAfter2027Ledig[];
  tildelteAnkerAfter2027: AnkeITRAfter2027Tildelt[];
  ferdigstilteAnkerAfter2027: AnkeITRAfter2027Ferdigstilt[];
  ledigeGbAfter2027: BegjæringOmGjenopptakITRAfter2027Ledig[];
  tildelteGbAfter2027: BegjæringOmGjenopptakITRAfter2027Tildelt[];
  ferdigstilteGbAfter2027: BegjæringOmGjenopptakITRAfter2027Ferdigstilt[];
}

const BehandlingerData = ({
  ledigeAnker,
  tildelteAnker,
  ferdigstilteAnker,
  ledigeGb,
  tildelteGb,
  ferdigstilteGb,
  ledigeAnkerAfter2027,
  tildelteAnkerAfter2027,
  ferdigstilteAnkerAfter2027,
  ledigeGbAfter2027,
  tildelteGbAfter2027,
  ferdigstilteGbAfter2027,
  ytelser,
  klageenheter,
  registreringshjemlerMap,
  utfall,
}: DataProps) => {
  const baseFilteredFerdigstilte = useSakITRFilter(
    useUtfallFilter([
      ...ferdigstilteAnker,
      ...ferdigstilteGb,
      ...ferdigstilteAnkerAfter2027,
      ...ferdigstilteGbAfter2027,
    ]),
  );
  const ferdigstilteInPeriod = useFerdigstiltInPeriod(baseFilteredFerdigstilte);
  const sentInPeriodFerdigstilte = useSentInPeriod(baseFilteredFerdigstilte);
  const uferdige = [
    ...ledigeAnker,
    ...tildelteAnker,
    ...ledigeGb,
    ...tildelteGb,
    ...ledigeAnkerAfter2027,
    ...tildelteAnkerAfter2027,
    ...ledigeGbAfter2027,
    ...tildelteGbAfter2027,
  ];
  const baseFilteredUferdige = useSakITRFilter(uferdige);
  const sentInPeriodUferdige = useSentInPeriod(baseFilteredUferdige);
  const relevantYtelser = useRelevantYtelser(ferdigstilteInPeriod, ytelser);

  return (
    <ChartsWrapper>
      <Card span={4}>
        <OmgjøringsprosentOverTid
          uferdige={sentInPeriodUferdige}
          ferdigstilte={sentInPeriodFerdigstilte}
          utfall={utfall}
          helpContent={
            <>
              <BodyLong spacing>
                Sakene er filtrert etter når de ble sendt til Trygderetten, uavhengig av når de ble ferdigstilt.
              </BodyLong>

              <BodyLong spacing>
                Den grå linjen er saker som er sendt til Trygderetten i valgt periode, men som fortsatt er aktive. Den
                grå linjen indikerer hvor ufullstendig omgjøringsprosenten er for hver måned.
              </BodyLong>

              <BodyLong>
                Saker som er sendt til Trygderetten, men senere avbrutt fordi klageinstansen har startet ny behandling i
                saken, er ikke med.
              </BodyLong>
            </>
          }
        />
      </Card>

      <Card span={4}>
        <HjemlerOmgjort
          title="Topp 30 omgjorte hjemler"
          description={`Viser data for ${ferdigstilteInPeriod.length} ferdigstilte saker i TR`}
          maxHjemler={30}
          behandlinger={ferdigstilteInPeriod}
          klageenheter={klageenheter}
          ytelser={ytelser}
          registreringshjemlerMap={registreringshjemlerMap}
        />
      </Card>

      <Card span={3}>
        <TildelteSakerPerKlageenhetOgYtelse
          title="Ferdigstilte saker i TR per klageenhet og ytelse"
          description={`Viser data for ${ferdigstilteInPeriod.length} ferdigstilte saker i TR`}
          helpText={ANKE_I_TR_HELP_TEXT}
          behandlinger={ferdigstilteInPeriod}
          klageenheter={klageenheter}
          relevantYtelser={relevantYtelser}
        />
      </Card>

      <Card span={5}>
        <TildelteSakerPerYtelseOgKlageenhet
          title="Ferdigstilte saker i TR per ytelse og klageenhet"
          description={`Viser data for ${ferdigstilteInPeriod.length} ferdigstilte saker i TR`}
          helpText={ANKE_I_TR_HELP_TEXT}
          behandlinger={ferdigstilteInPeriod}
          klageenheter={klageenheter}
          relevantYtelser={relevantYtelser}
        />
      </Card>

      <Card span={4}>
        <Tidsfordeling
          title="Behandlingstid"
          helpText={BEHANDLINGSTID_HELP_TEXT}
          caseType="Ferdigstilte"
          behandlinger={ferdigstilteInPeriod}
          getDays={(b) => b.behandlingstid}
        />
      </Card>

      <Card span={2}>
        <DaysThresholdPieChart
          title="Behandlingstid"
          description={`Viser data for ${ferdigstilteInPeriod.length} ferdigstilte saker i TR`}
          helpText={BEHANDLINGSTID_HELP_TEXT}
          behandlinger={ferdigstilteInPeriod}
          getDays={(b) => b.behandlingstid}
        />
      </Card>

      <Card span={5}>
        <DaysThresholdPerYtelse
          title="Behandlingstid per ytelse"
          helpText={BEHANDLINGSTID_HELP_TEXT}
          description={`Viser data for ${ferdigstilteInPeriod.length} ferdigstilte saker i TR`}
          behandlinger={ferdigstilteInPeriod}
          relevantYtelser={relevantYtelser}
          getDays={(b) => b.behandlingstid}
        />
      </Card>
    </ChartsWrapper>
  );
};

const ANKE_I_TR_HELP_TEXT = (
  <>
    Viser <TypeTag type={Sakstype.ANKE_I_TRYGDERETTEN} />
    -oppgaver som er ferdigstilt i valgt periode. Ferdigstilt <TypeTag type={Sakstype.ANKE_I_TRYGDERETTEN} />
    -oppgave knyttes til samme klageenhet som den ferdigstilte <TypeTag type={Sakstype.ANKE} />
    -oppgaven i Kabal som førte til opprettelsen av <TypeTag type={Sakstype.ANKE_I_TRYGDERETTEN} />
    -oppgaven. Dersom vi mangler teknisk informasjon om hvilken klageenhet som ferdigstilte{' '}
    <TypeTag type={Sakstype.ANKE} />
    -oppgaven i Kabal, knyttes saken til enheten som ferdigstilte <TypeTag type={Sakstype.ANKE_I_TRYGDERETTEN} />
    -oppgaven.
  </>
);

const BEHANDLINGSTID_HELP_TEXT = (
  <>
    Behandlingstid regnes fra <TypeTag type={Sakstype.ANKE} />
    -oppgaven ble ferdigstilt / <TypeTag type={Sakstype.ANKE_I_TRYGDERETTEN} />
    -oppgaven ble opprettet til dato <TypeTag type={Sakstype.ANKE_I_TRYGDERETTEN} />
    -oppgaven ble ferdigstilt i Kabal.
  </>
);

const useUtfallFilter = <T extends FerdigstiltSakITR>(behandlinger: T[]) => {
  const [utfallFilter] = useTrUtfallFilter();

  return useMemo(
    () =>
      utfallFilter.length === 0
        ? behandlinger
        : behandlinger.filter(({ resultat }) => resultat !== null && utfallFilter.includes(resultat.utfallId)),
    [behandlinger, utfallFilter],
  );
};
