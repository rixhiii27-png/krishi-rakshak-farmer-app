import { useState, useMemo } from 'react';
import { Sprout, ArrowRight, Calendar, Leaf, Sparkles } from 'lucide-react';
import { Link } from 'wouter';
import { useI18n } from '@/components/i18n-context';
import { getLocalizedCropName } from '@/lib/dynamic-translator';
import type { FarmCropConfig } from '@/pages/tracker-page';

function getDefaultPlantingDate(daysAgo = 42): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

const DEFAULT_CONFIG: FarmCropConfig = {
  farmName: 'Main Farm (East Field)',
  cropName: 'Wheat (Sharbati)',
  plantingDate: getDefaultPlantingDate(42),
  totalDays: 120,
  fieldArea: '3.5 Acres',
};

export function HomeTrackerSummary() {
  const { t, language } = useI18n();
  const [config] = useState<FarmCropConfig>(() => {
    try {
      const stored = localStorage.getItem('croplens-farm-tracker-data');
      if (stored) {
        return JSON.parse(stored) as FarmCropConfig;
      }
    } catch {
      /* ignore */
    }
    return DEFAULT_CONFIG;
  });

  const displayedFarmName =
    config.farmName === 'Main Farm (East Field)'
      ? t('tracker.defaultFarmName') || config.farmName
      : config.farmName;

  const displayedCropName = getLocalizedCropName(config.cropName, language);

  const { daysSincePlanting, progressPercent, daysRemaining, stageInfo } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const planted = new Date(config.plantingDate || getDefaultPlantingDate(42));
    planted.setHours(0, 0, 0, 0);

    const diffTime = today.getTime() - planted.getTime();
    const days = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
    const total = Math.max(1, config.totalDays || 120);

    const percent = Math.min(100, Math.round((days / total) * 100));
    const remaining = Math.max(0, total - days);

    let stage = t('tracker.germination') || 'Germination';
    let icon = '🌱';

    if (percent > 85) {
      stage = t('tracker.harvestReady') || 'Harvest Ready';
      icon = '🌾';
    } else if (percent > 60) {
      stage = t('tracker.grainFilling') || 'Grain Filling';
      icon = '🌽';
    } else if (percent > 35) {
      stage = t('tracker.flowering') || 'Flowering';
      icon = '🌸';
    } else if (percent > 15) {
      stage = t('tracker.vegetative') || 'Vegetative';
      icon = '🌿';
    }

    return {
      daysSincePlanting: days,
      progressPercent: percent,
      daysRemaining: remaining,
      stageInfo: { stage, icon },
    };
  }, [config, t]);

  return (
    <section
      className="card card-padding shadow-sm border border-emerald-500/20 bg-gradient-to-r from-emerald-500/5 via-card to-card"
      data-testid="home-tracker-summary-card"
      style={{ gridColumn: '1 / -1' }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left Info Group */}
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold flex-shrink-0 mt-0.5">
            <Sprout size={22} />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="eyebrow text-emerald-600 dark:text-emerald-400 font-semibold tracking-wide uppercase">
                {displayedFarmName} · {config.fieldArea}
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                {stageInfo.icon} {stageInfo.stage} ({progressPercent}%)
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-foreground leading-tight flex items-center gap-2">
              <span>{displayedCropName} {t('tracker.growthStatus')}</span>
            </h3>
            <div className="flex items-center gap-4 text-xs text-muted-foreground pt-0.5">
              <span>{t('tracker.dayOf', { day: daysSincePlanting, total: config.totalDays })}</span>
              <span>•</span>
              <span>{t('tracker.daysToHarvest', { days: daysRemaining })}</span>
            </div>
          </div>
        </div>

        {/* Right Action Link */}
        <div className="flex items-center gap-3">
          <Link
            href="/tracker"
            className="primary-button text-xs py-2 px-4 rounded-xl flex items-center gap-2 shadow-sm whitespace-nowrap"
            data-testid="link-open-tracker"
          >
            <span>{t('tracker.openCropTracker')}</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {/* Mini Progress Track */}
      <div className="mt-3 relative w-full h-2 bg-muted/80 rounded-full overflow-hidden border border-border/40">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
          style={{ width: `${Math.max(3, progressPercent)}%` }}
        />
      </div>
    </section>
  );
}
