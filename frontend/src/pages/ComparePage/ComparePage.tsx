import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./ComparePage.css";
import PageLayout from "@/components/PageLayout";
import CompareChart from "./CompareChart";
import CompareScatter from "./CompareScatter";
import {
  normalizeCompareSettings,
  SENSOR_NAMES,
  type CompareSettings,
} from "./compareData";
import type { HelpStep } from "@/components/HelpOverlay";

// ヘルプ内容
const helpSteps: HelpStep[] = [
  {
    target: "compare-type",
    title: "種類",
    description: "比較するセンサデータの種類を確認できます。",
  },
  {
    target: "compare-setting",
    title: "設定",
    description: "比較するデータの種類や期間などを変更できます。",
  },
  {
    target: "compare-period",
    title: "比較期間",
    description: "設定した比較期間を色分けして表示します。",
  },
  {
    target: "compare-chart",
    title: "比較グラフ",
    description:
      "選択した期間のデータを比較できます。通常の比較と相関関係の確認に対応しています。",
  },
];

export default function ComparePage() {
  const [settings, setSettings] = useState<CompareSettings | null>(null);

  // 保存された設定を読み込む
  useEffect(() => {
    const saved = localStorage.getItem("compareSettings");
    if (!saved) return;

    try {
      setSettings(normalizeCompareSettings(JSON.parse(saved)));
    } catch {
      localStorage.removeItem("compareSettings");
    }
  }, []);

  // 比較画面専用のセンサー表示名
  const getCompareSensorName = (sensor: keyof typeof SENSOR_NAMES) => {
    if (sensor === "oxygen1") return "DO01";
    if (sensor === "oxygen2") return "DO02";
    if (sensor === "oxygen3") return "DO03";

    return SENSOR_NAMES[sensor];
  };

  // 種類表示
  const getSensorName = () => {
    if (!settings) return "";

    if (settings.correlationMode) {
      const sensorPriority: (keyof typeof SENSOR_NAMES)[] = [
        "air",
        "water",
        "salt",
        "oxygen1",
        "oxygen2",
        "oxygen3",
      ];

      const sortedSensors = [...settings.correlationSensors].sort(
        (a, b) =>
          sensorPriority.indexOf(a) -
          sensorPriority.indexOf(b)
      );

      return sortedSensors
        .map((sensor) => getCompareSensorName(sensor))
        .join(" × ");
    }

    return getCompareSensorName(settings.sensorType);
  };

  // 期間表示
  const getPeriodText = (period: CompareSettings["periods"][number]) => {
    const month = String(period.month).padStart(2, "0");
    const day = String(period.day).padStart(2, "0");

    if (settings?.graphPeriod === "year") {
      return `${period.year}`;
    }

    if (settings?.graphPeriod === "month") {
      return `${period.year}/${month}`;
    }

    return `${period.year}/${month}/${day}`;
  };

  return (
    <PageLayout title="比較" helpSteps={helpSteps}>
      <section className="compare-header">
        {/* 上段 */}
        <div className="compare-top">
          {/* 種類 */}
          <div className="compare-type" data-help-target="compare-type">
            <span className="compare-title">種類</span>

            <div className="sensor-box">
              {settings ? getSensorName() : "-"}
            </div>
          </div>

          <Link
            to="/compare-setting"
            className="setting-button"
            data-help-target="compare-setting"
          >
            設定
          </Link>
        </div>

        {/* 下段：比較期間 */}
        <div className="compare-period" data-help-target="compare-period">
          {settings?.periods.map((period) => (
            <div
              key={period.id}
              className="period-tag"
              style={{
                backgroundColor: period.color,
              }}
            >
              {getPeriodText(period)}
            </div>
          ))}
        </div>
      </section>

      {/* グラフ表示エリア */}
      <section className="compare-area" data-help-target="compare-chart">
        {/* 相関モード OFF */}
        {settings && !settings.correlationMode && (
          <CompareChart settings={settings} />
        )}

        {/* 相関モード ON */}
        {settings && settings.correlationMode && (
          <CompareScatter settings={settings} />
        )}
      </section>
    </PageLayout>
  );
}