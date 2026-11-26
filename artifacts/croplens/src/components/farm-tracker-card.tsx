import { useState, useMemo, useEffect } from 'react';
import { Sprout, Calendar, Edit3, Check, RotateCcw, Clock, ShieldAlert, Sparkles, ChevronRight, Leaf } from 'lucide-react';
import { useI18n } from '@/components/i18n-context';

export interface FarmCropConfig {
  farmName: string;
  cropName: string;
  plantingDate: string; // ISO format YYYY-MM-DD
  totalDays: number;
  fieldArea: string;
}

const PRESET_CROPS = [
  { name: 'Wheat (Sharbati)', defaultDays: 120 },
  { name: 'Paddy (Basmati)', defaultDays: 135 },
  { name: 'Tomato (Hybrid)', defaultDays: 110 },
  { name: 'Cotton (Bt Cotton)', defaultDays: 160 },
  { name: 'Tur Dal (Pigeon Pea)', defaultDays: 150 },
  { name: 'Mustard (Sarson)', defaultDays: 105 },
];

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

export function FarmTrackerCard() {
  const { t } = useI18n();
  const [config, setConfig] = useState<FarmCropConfig>(() => {
    try {
      const stored = localStorage.getItem('croplens-farm-tracker-data');
      if (stored) {
        return JSON.parse(stored) as FarmCropConfig;
      }
    } catch {
      /* ignore fallback */
    }
    return DEFAULT_CONFIG;
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<FarmCropConfig>(config);

  useEffect(() => {
    try {
      localStorage.setItem('croplens-farm-tracker-data', JSON.stringify(config));
    } catch {
      /* local save optional */
    }
  }, [config]);

  // Calculations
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

    let stage = 'Germination & Seedling';
    let icon = '🌱';
    let tip = 'Keep soil consistently moist. Monitor for seedling damping-off and cutworms.';
    let color = 'from-emerald-500 to-teal-500';

    if (percent > 85) {
      stage = 'Maturity & Harvest Ready';
      icon = '🌾';
      tip = 'Check grain/fruit moisture. Stop irrigation 7-10 days before harvest to prevent rotting.';
      color = 'from-amber-500 to-yellow-500';
    } else if (percent > 60) {
      stage = 'Fruiting & Grain Filling';
      icon = '🌽';
      tip = 'Ensure sufficient Potassium (K) fertilization. Maintain light irrigation during hot dry spells.';
      color = 'from-emerald-600 to-amber-500';
    } else if (percent > 35) {
      stage = 'Flowering & Pollination';
      icon = '🌸';
      tip = 'Avoid pesticide spraying during peak morning bee foraging hours. Monitor for flower drop.';
      color = 'from-teal-500 to-emerald-600';
    } else if (percent > 15) {
      stage = 'Vegetative & Tillering';
      icon = '🌿';
      tip = 'Apply top-dressing Nitrogen (Urea) and inspect leaves for early aphid or caterpillar infestation.';
      color = 'from-emerald-500 to-emerald-600';
    }

    return {
      daysSincePlanting: days,
      progressPercent: percent,
      daysRemaining: remaining,
      stageInfo: { stage, icon, tip, color },
    };
  }, [config]);

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    setConfig(editForm);
    setIsEditing(false);
  };

  const handleReset = () => {
    const def = DEFAULT_CONFIG;
    setConfig(def);
    setEditForm(def);
    setIsEditing(false);
  };

  return (
    <section className="card card-padding shadow-sm" data-testid="farm-tracker-card" style={{ gridColumn: '1 / -1' }}>
      {/* Header */}
      <div className="card-head flex items-center justify-between gap-2 border-b border-border/50 pb-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
            <Sprout size={20} />
          </div>
          <div>
            <span className="eyebrow text-emerald-600 dark:text-emerald-400 font-semibold tracking-wide uppercase">
              {config.farmName} · {config.fieldArea}
            </span>
            <h2 className="card-title text-lg font-bold text-foreground flex items-center gap-2">
              <span>{config.cropName} Growth Tracker</span>
            </h2>
          </div>
        </div>

        <button
          type="button"
          className="ghost-button px-3 py-1.5 rounded-lg text-xs font-semibold text-muted-foreground hover:text-foreground flex items-center gap-1.5 border border-border/60 hover:bg-accent/40 transition-colors"
          onClick={() => {
            setEditForm(config);
            setIsEditing(!isEditing);
          }}
          data-testid="button-edit-farm-tracker"
        >
          <Edit3 size={14} />
          <span>{isEditing ? 'Cancel' : 'Edit Farm'}</span>
        </button>
      </div>

      {/* Editing Form Modal / Inline Panel */}
      {isEditing ? (
        <form onSubmit={handleSaveEdit} className="bg-accent/30 rounded-xl p-4 border border-border/60 mb-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Farm / Field Name</label>
              <input
                type="text"
                value={editForm.farmName}
                onChange={(e) => setEditForm({ ...editForm, farmName: e.target.value })}
                className="w-full text-xs px-3 py-2 rounded-lg border border-border bg-card text-foreground"
                placeholder="e.g. Main Farm (North Plot)"
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Field Area / Size</label>
              <input
                type="text"
                value={editForm.fieldArea}
                onChange={(e) => setEditForm({ ...editForm, fieldArea: e.target.value })}
                className="w-full text-xs px-3 py-2 rounded-lg border border-border bg-card text-foreground"
                placeholder="e.g. 3.5 Acres"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Select / Enter Crop Name</label>
              <input
                type="text"
                value={editForm.cropName}
                onChange={(e) => setEditForm({ ...editForm, cropName: e.target.value })}
                className="w-full text-xs px-3 py-2 rounded-lg border border-border bg-card text-foreground"
                placeholder="e.g. Wheat (Sharbati)"
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Planting / Sowing Date</label>
              <input
                type="date"
                value={editForm.plantingDate}
                onChange={(e) => setEditForm({ ...editForm, plantingDate: e.target.value })}
                className="w-full text-xs px-3 py-2 rounded-lg border border-border bg-card text-foreground"
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Expected Total Cycle (Days)</label>
              <input
                type="number"
                min={30}
                max={365}
                value={editForm.totalDays}
                onChange={(e) => setEditForm({ ...editForm, totalDays: parseInt(e.target.value, 10) || 120 })}
                className="w-full text-xs px-3 py-2 rounded-lg border border-border bg-card text-foreground"
                required
              />
            </div>
            <div className="flex items-end">
              <div className="flex gap-1.5 flex-wrap w-full">
                <span className="text-[11px] text-muted-foreground w-full block">Quick Presets:</span>
                {PRESET_CROPS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    className="text-[10px] px-2 py-1 rounded bg-accent/60 hover:bg-accent text-foreground border border-border/40"
                    onClick={() => setEditForm({ ...editForm, cropName: p.name, totalDays: p.defaultDays })}
                  >
                    {p.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border/40">
            <button
              type="button"
              onClick={handleReset}
              className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1"
            >
              <RotateCcw size={13} /> Reset to Default
            </button>
            <button
              type="submit"
              className="primary-button text-xs py-1.5 px-4 rounded-lg flex items-center gap-1.5"
            >
              <Check size={14} /> Save Farm
            </button>
          </div>
        </form>
      ) : null}

      {/* Main Stats Display */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <div className="bg-emerald-500/10 dark:bg-emerald-950/30 border border-emerald-500/20 rounded-xl p-3 flex flex-col justify-between">
          <span className="text-xs font-medium text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
            <Clock size={13} /> Days Since Planting
          </span>
          <div className="mt-1">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-700 dark:text-emerald-400">
              {daysSincePlanting}
            </span>
            <span className="text-xs text-muted-foreground ml-1">Days</span>
          </div>
        </div>

        <div className="bg-accent/40 border border-border/60 rounded-xl p-3 flex flex-col justify-between">
          <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
            <Calendar size={13} /> Target Duration
          </span>
          <div className="mt-1">
            <span className="text-2xl sm:text-3xl font-extrabold text-foreground">
              {config.totalDays}
            </span>
            <span className="text-xs text-muted-foreground ml-1">Days</span>
          </div>
        </div>

        <div className="bg-accent/40 border border-border/60 rounded-xl p-3 flex flex-col justify-between">
          <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
            <Leaf size={13} /> Current Growth Stage
          </span>
          <div className="mt-1 flex items-center gap-1.5">
            <span className="text-xl">{stageInfo.icon}</span>
            <span className="text-xs font-bold text-foreground leading-tight">
              {stageInfo.stage}
            </span>
          </div>
        </div>

        <div className="bg-amber-500/10 dark:bg-amber-950/30 border border-amber-500/20 rounded-xl p-3 flex flex-col justify-between">
          <span className="text-xs font-medium text-amber-800 dark:text-amber-300 flex items-center gap-1">
            <Sparkles size={13} /> Days To Harvest
          </span>
          <div className="mt-1">
            <span className="text-2xl sm:text-3xl font-extrabold text-amber-700 dark:text-amber-400">
              {daysRemaining}
            </span>
            <span className="text-xs text-muted-foreground ml-1">{daysRemaining === 0 ? 'Ready!' : 'Days left'}</span>
          </div>
        </div>
      </div>

      {/* Visual Progress Bar Section */}
      <div className="bg-card border border-border/70 rounded-xl p-4 mb-3">
        <div className="flex justify-between items-center text-xs font-semibold mb-2">
          <span className="text-foreground flex items-center gap-1.5">
            <span>Sown: {config.plantingDate}</span>
          </span>
          <span className="text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-500/15 px-2.5 py-0.5 rounded-full">
            {progressPercent}% Complete
          </span>
        </div>

        {/* Progress Bar Track */}
        <div className="relative w-full h-4 bg-muted/80 rounded-full overflow-hidden p-0.5 border border-border/60 shadow-inner">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${stageInfo.color} transition-all duration-700 relative`}
            style={{ width: `${Math.max(4, progressPercent)}%` }}
          >
            {/* Glossy overlay */}
            <div className="absolute inset-0 bg-white/20 rounded-full" />
          </div>
        </div>

        {/* Stage Ticks & Markers */}
        <div className="grid grid-cols-4 text-[10px] sm:text-xs text-muted-foreground mt-2 pt-1 border-t border-border/30">
          <div className="text-left">
            <span className="font-semibold block text-foreground">0% Sown</span>
            <span className="opacity-75">Sprouting</span>
          </div>
          <div className="text-center">
            <span className="font-semibold block text-foreground">35% Vegetative</span>
            <span className="opacity-75">Stem Expansion</span>
          </div>
          <div className="text-center">
            <span className="font-semibold block text-foreground">65% Flowering</span>
            <span className="opacity-75">Grain Setting</span>
          </div>
          <div className="text-right">
            <span className="font-semibold block text-foreground">100% Harvest</span>
            <span className="opacity-75">Mature Crop</span>
          </div>
        </div>
      </div>

      {/* Smart Stage Guidance Card */}
      <div className="bg-emerald-500/10 dark:bg-emerald-950/20 border border-emerald-500/20 rounded-xl p-3 flex items-start gap-2.5">
        <div className="text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0">
          <Sparkles size={16} />
        </div>
        <div className="text-xs">
          <span className="font-bold text-foreground block mb-0.5">
            Stage Recommendation ({stageInfo.stage}):
          </span>
          <span className="text-muted-foreground leading-relaxed">
            {stageInfo.tip}
          </span>
        </div>
      </div>
    </section>
  );
}
