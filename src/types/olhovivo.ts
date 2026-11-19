export type Linha = {
  cl: number;
  lc: boolean;
  lt: string;
  sl: number;
  tl: number;
  tp: string;
  ts: string;
};

export type Parada = {
  cp: number;
  np: string;
  ed: string;
  py: number;
  px: number;
};

export type VeiculoPrevisao = {
  p: string;
  t: string;
  ta: string;
  a: boolean;
  py: number;
  px: number;
};

export type PrevisaoLinha = {
  c: string;
  cl: number;
  sl: number;
  lt0: string;
  lt1: string;
  qv: number;
  vs: VeiculoPrevisao[];
};

export type PrevisaoParada = {
  hr: string;
  p: {
    cp: number;
    np: string;
    py: number;
    px: number;
    l: PrevisaoLinha[];
  } | null;
};

export type Arrival = {
  vehicleId: string;
  minutes: number;
  predictedTime: string;
  accessible: boolean;
};
