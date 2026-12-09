'use client';

import {
  differenceInCalendarMonths,
  differenceInDays,
  differenceInWeeks,
  eachMonthOfInterval,
  endOfDay,
  format,
  fromUnixTime,
  isAfter,
  isBefore,
  min,
  parse,
  subDays,
} from 'date-fns';
import { nb } from 'date-fns/locale';
import { Skeleton } from '@/app/behandlingstid/skeleton';
import { Card } from '@/components/cards';
import { BehandlingstidIKlageinstans } from '@/components/charts/behandlingstid-i-klageinstans';
import { LoadingError } from '@/components/charts/common/loading-error';
import { useFerdigstilteInPeriod } from '@/components/charts/common/use-data';
import { type Buckets, IntervalOverTime } from '@/components/charts/interval-over-time';
import { ChartsWrapper } from '@/components/charts-wrapper/charts-wrapper';
import { useClientKapteinApiFetch } from '@/lib/client/use-client-fetch';
import { ISO_DATE_FORMAT, PRETTY_DATE_FORMAT } from '@/lib/date';
import type {
  AnkeAfter2027Ferdigstilt,
  AnkeFerdigstilt,
  AnkerAfter2027FerdigstilteResponse,
  Avsluttet,
  BaseBehandling,
  BegjæringOmGjenopptakAfter2027Ferdigstilt,
  BegjæringOmGjenopptakAfter2027FerdigstilteResponse,
  BegjæringOmGjenopptakFerdigstilt,
  BegjæringOmGjenopptakFerdigstilteResponse,
  BetongFerdigstilt,
  BetongFerdigstilteResponse,
  KapteinApiResponse,
  KlageFerdigstilt,
  OmgjøringskravFerdigstilt,
  OmgjøringskravFerdigstilteResponse,
} from '@/lib/types';

type KlageResponse = KapteinApiResponse<KlageFerdigstilt>;
type AnkeResponse = KapteinApiResponse<AnkeFerdigstilt>;

export const Behandlinger = () => {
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

interface DataProps {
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
}: DataProps) => {
  const filteredKlager = useFerdigstilteInPeriod(klager);
  const filteredAnker = useFerdigstilteInPeriod(anker);
  const filteredBetong = useFerdigstilteInPeriod(betong);
  const filteredOmgjøringskrav = useFerdigstilteInPeriod(omgjøringskrav);
  const filteredBegjæringerOmGjenopptak = useFerdigstilteInPeriod(begjæringerOmGjenopptak);
  const filteredAnkerAfter2027 = useFerdigstilteInPeriod(ankerAfter2027);
  const filteredBegjæringerOmGjenopptakAfter2027 = useFerdigstilteInPeriod(begjæringerOmGjenopptakAfter2027);
  const behandlinger = [
    ...filteredKlager,
    ...filteredAnker,
    ...filteredBetong,
    ...filteredOmgjøringskrav,
    ...filteredBegjæringerOmGjenopptak,
    ...filteredAnkerAfter2027,
    ...filteredBegjæringerOmGjenopptakAfter2027,
  ];

  return (
    <ChartsWrapper>
      <Card fullWidth span={3}>
        <BehandlingstidIKlageinstans
          title="Behandlingstid i klageinstans"
          helpText={BEHANDLINGSTID_HELP_TEXT}
          ferdigstilte={behandlinger}
        />
      </Card>
      <Card fullWidth span={3}>
        <IntervalOverTime
          title="Behandlingstid over tid (uker)"
          helpText={BEHANDLINGSTID_HELP_TEXT}
          xAxisLabel="Ferdigstilt"
          behandlinger={behandlinger}
          getValue={getBehandlingstid}
          getBucketKey={getBehandlingstidWeekBucketKey}
          createBuckets={createWeekBuckets}
        />
      </Card>
      <Card fullWidth span={3}>
        <IntervalOverTime
          title="Behandlingstid over tid (måneder)"
          helpText={BEHANDLINGSTID_HELP_TEXT}
          xAxisLabel="Ferdigstilt"
          behandlinger={behandlinger}
          getValue={getBehandlingstid}
          getBucketKey={getBehandlingstidMonthBucketKey}
          createBuckets={createMonthBuckets}
        />
      </Card>
    </ChartsWrapper>
  );
};

const BEHANDLINGSTID_HELP_TEXT = 'Behandlingstid regnes fra dato mottatt klageinstans til dato ferdigstilt i Kabal.';

const SECONDS_IN_A_WEEK = 7 * 24 * 60 * 60;
const MS_IN_A_WEEK = SECONDS_IN_A_WEEK * 1000;

const createWeekBuckets = (from: Date, to: Date) => {
  const buckets: Buckets = {};

  for (let i = 0, t = from.getTime(); t <= to.getTime(); t += MS_IN_A_WEEK, i++) {
    buckets[i] = { label: getWeekLabel(fromUnixTime(t / 1000), to), values: [] };
  }

  return buckets;
};

const getWeekLabel = (date: Date, maxDate: Date) => {
  const from = format(date, PRETTY_DATE_FORMAT);
  const weekEnd = subDays(date.getTime() + MS_IN_A_WEEK, 1);
  const to = format(min([weekEnd, maxDate]), PRETTY_DATE_FORMAT);

  return `${from} - ${to}`;
};

const createMonthBuckets = (from: Date, to: Date): Buckets => {
  const monthStarts = eachMonthOfInterval({ start: from, end: to });

  const buckets: Buckets = {};

  for (const monthStart of monthStarts) {
    const relativeMonthNumber = differenceInCalendarMonths(monthStart, from);

    buckets[relativeMonthNumber] = { values: [], label: format(monthStart, 'LLL yy', { locale: nb }) };
  }

  return buckets;
};

const getBehandlingstidWeekBucketKey = (b: Avsluttet, from: Date, to: Date) => {
  const finished = parse(b.avsluttetAvSaksbehandlerDate, ISO_DATE_FORMAT, new Date());

  if (isBefore(finished, from) || isAfter(finished, endOfDay(to))) {
    return null;
  }

  return differenceInWeeks(finished, from);
};

const getBehandlingstidMonthBucketKey = (b: Avsluttet, from: Date, to: Date) => {
  const finished = parse(b.avsluttetAvSaksbehandlerDate, ISO_DATE_FORMAT, new Date());

  if (isBefore(finished, from) || isAfter(finished, endOfDay(to))) {
    return null;
  }

  return differenceInCalendarMonths(finished, from);
};

const getBehandlingstid = (b: BaseBehandling & Avsluttet) =>
  differenceInDays(
    parse(b.avsluttetAvSaksbehandlerDate, ISO_DATE_FORMAT, new Date()),
    parse(b.mottattKlageinstans, ISO_DATE_FORMAT, new Date()),
  );
