
// 比較できるセンサーの種類
export type SensorKey =
  | "air"
  | "water"
  | "salt"
  | "oxygen1"
  | "oxygen2"
  | "oxygen3";

// 比較する1期間分の設定
export type Period = {
  id: number;
  color: string;
  year: number;
  month: number;
  day: number;
};

// 比較画面の設定全体
export type CompareSettings = {
  correlationMode: boolean;
  sensorType: SensorKey;
  correlationSensors: SensorKey[];
  graphPeriod: "day" | "month" | "year";
  periods: Period[];
};

// センサーの単位
const SENSOR_UNIT: Record<SensorKey, string> = {
  air: "℃",
  water: "℃",
  salt: "‰",
  oxygen1: "mg/L",
  oxygen2: "mg/L",
  oxygen3: "mg/L",
};

export function getSensorUnit(sensor: SensorKey): string {
  return SENSOR_UNIT[sensor];
}

// センサーの表示名
export const SENSOR_NAMES: Record<SensorKey, string> = {
  air: "気温",
  water: "水温",
  salt: "塩分濃度",
  oxygen1: "溶存酸素(DO01)",
  oxygen2: "溶存酸素(DO02)",
  oxygen3: "溶存酸素(DO03)",
};

// 旧形式の保存データを新形式に変換する
export function normalizeCompareSettings(
  value: unknown
): CompareSettings {
  const settings = value as Partial<CompareSettings> & {
    sensorType?: string;
    correlationSensors?: string[];
    periods?: (Period & {
      oxygenSensor?: "oxygen1" | "oxygen2" | "oxygen3";
    })[];
  };

  const periods = (settings.periods ?? []).map((period) => ({
    id: period.id,
    color: period.color,
    year: period.year,
    month: period.month,
    day: period.day,
  }));

  // 旧形式の「oxygen」をDO番号に変換
  const oldOxygen =
    settings.periods?.[0]?.oxygenSensor ?? "oxygen1";

  const convertSensor = (sensor: string): SensorKey => {
    if (sensor === "oxygen") return oldOxygen;

    if (
      sensor === "air" ||
      sensor === "water" ||
      sensor === "salt" ||
      sensor === "oxygen1" ||
      sensor === "oxygen2" ||
      sensor === "oxygen3"
    ) {
      return sensor;
    }

    return "water";
  };

  return {
    correlationMode: settings.correlationMode ?? false,
    sensorType: convertSensor(settings.sensorType ?? "water"),
    correlationSensors: (settings.correlationSensors ?? []).map(
      convertSensor
    ),
    graphPeriod: settings.graphPeriod ?? "month",
    periods,
  };
}
