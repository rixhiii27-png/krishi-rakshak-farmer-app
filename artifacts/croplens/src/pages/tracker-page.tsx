import { useState, useMemo, useEffect } from 'react';
import {
  Sprout,
  Calendar,
  Edit3,
  Check,
  RotateCcw,
  Clock,
  Sparkles,
  ChevronRight,
  Leaf,
  Droplets,
  Zap,
  ShieldAlert,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  FileText,
  History,
  Info,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'wouter';
import { useI18n } from '@/components/i18n-context';
import { getLocalizedCropName, translateAIResponse } from '@/lib/dynamic-translator';

export interface FarmCropConfig {
  farmName: string;
  cropName: string;
  plantingDate: string; // ISO format YYYY-MM-DD
  totalDays: number;
  fieldArea: string;
}

export interface ActivityLogItem {
  id: string;
  date: string;
  category: 'sowing' | 'irrigation' | 'fertilizer' | 'pest' | 'weeding' | 'harvest' | 'general';
  title: string;
  notes: string;
  originalText?: string;
  language?: string;
  titleKey?: string;
  notesKey?: string;
  translations?: Partial<Record<string, { title?: string; notes?: string }>>;
  metadata?: Record<string, any>;
}

export interface TaskItem {
  id: string;
  dueDate: string;
  title: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
  originalText?: string;
  language?: string;
  titleKey?: string;
  dueDateKey?: string;
  translations?: Partial<Record<string, string>>;
  metadata?: Record<string, any>;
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

const INITIAL_ACTIVITIES: ActivityLogItem[] = [
  {
    id: '1',
    date: getDefaultPlantingDate(42),
    category: 'sowing',
    title: 'Seed Sowing & Basal Fertilizer',
    notes: 'Sowed high-yield Wheat seeds along with Single Super Phosphate (SSP) basal dose.',
    titleKey: 'tracker.act1.title',
    notesKey: 'tracker.act1.notes',
    originalText: 'Seed Sowing & Basal Fertilizer',
    language: 'en',
  },
  {
    id: '2',
    date: getDefaultPlantingDate(25),
    category: 'irrigation',
    title: 'Crown Root Irrigation',
    notes: 'Applied 1st critical irrigation 21 days after sowing. Soil moisture optimal.',
    titleKey: 'tracker.act2.title',
    notesKey: 'tracker.act2.notes',
    originalText: 'Crown Root Irrigation',
    language: 'en',
  },
  {
    id: '3',
    date: getDefaultPlantingDate(12),
    category: 'fertilizer',
    title: 'Top Dressing Nitrogen (Urea)',
    notes: 'Broadcasted 45kg/acre Urea prior to light rain.',
    titleKey: 'tracker.act3.title',
    notesKey: 'tracker.act3.notes',
    originalText: 'Top Dressing Nitrogen (Urea)',
    language: 'en',
  },
];

const INITIAL_TASKS: TaskItem[] = [
  {
    id: 't1',
    dueDate: 'In 3 days',
    dueDateKey: 'tracker.dueIn3Days',
    title: 'Inspect field for Aphid / Leaf Rust signs',
    titleKey: 'tracker.task1.title',
    completed: false,
    priority: 'high',
    originalText: 'Inspect field for Aphid / Leaf Rust signs',
    language: 'en',
  },
  {
    id: 't2',
    dueDate: 'In 7 days',
    dueDateKey: 'tracker.dueIn7Days',
    title: '2nd Top-Dressing Potassium Feeding',
    titleKey: 'tracker.task2.title',
    completed: false,
    priority: 'medium',
    originalText: '2nd Top-Dressing Potassium Feeding',
    language: 'en',
  },
  {
    id: 't3',
    dueDate: 'In 14 days',
    dueDateKey: 'tracker.dueIn14Days',
    title: 'Mid-stage Tillering Irrigation',
    titleKey: 'tracker.task3.title',
    completed: false,
    priority: 'low',
    originalText: 'Mid-stage Tillering Irrigation',
    language: 'en',
  },
];

export function TrackerPage() {
  const { t, language } = useI18n();

  // Farm configuration state
  const [config, setConfig] = useState<FarmCropConfig>(() => {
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

  // Activity logs state
  const [activities, setActivities] = useState<ActivityLogItem[]>(() => {
    try {
      const stored = localStorage.getItem('croplens-farm-activities');
      if (stored) return JSON.parse(stored);
    } catch {
      /* ignore */
    }
    return INITIAL_ACTIVITIES;
  });

  // Tasks state
  const [tasks, setTasks] = useState<TaskItem[]>(() => {
    try {
      const stored = localStorage.getItem('croplens-farm-tasks');
      if (stored) return JSON.parse(stored);
    } catch {
      /* ignore */
    }
    return INITIAL_TASKS;
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<FarmCropConfig>(config);

  // New activity form modal/inline
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [newActivity, setNewActivity] = useState<Omit<ActivityLogItem, 'id'>>({
    date: new Date().toISOString().split('T')[0],
    category: 'irrigation',
    title: '',
    notes: '',
  });

  // New task form
  const [newTaskTitle, setNewTaskTitle] = useState('');

  // Persist config
  useEffect(() => {
    try {
      localStorage.setItem('croplens-farm-tracker-data', JSON.stringify(config));
    } catch {
      /* ignore */
    }
  }, [config]);

  // Persist activities
  useEffect(() => {
    try {
      localStorage.setItem('croplens-farm-activities', JSON.stringify(activities));
    } catch {
      /* ignore */
    }
  }, [activities]);

  // Persist tasks
  useEffect(() => {
    try {
      localStorage.setItem('croplens-farm-tasks', JSON.stringify(tasks));
    } catch {
      /* ignore */
    }
  }, [tasks]);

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

    let stage = t('tracker.germination') || 'Germination & Seedling';
    let icon = '🌱';
    let tip = t('tracker.tipGermination') || 'Keep soil consistently moist. Monitor for seedling damping-off and cutworms.';
    let color = 'from-emerald-500 to-teal-500';

    if (percent > 85) {
      stage = t('tracker.harvestReady') || 'Maturity & Harvest Ready';
      icon = '🌾';
      tip = t('tracker.tipHarvest') || 'Check grain/fruit moisture. Stop irrigation 7-10 days before harvest to prevent rotting.';
      color = 'from-amber-500 to-yellow-500';
    } else if (percent > 60) {
      stage = t('tracker.grainFilling') || 'Fruiting & Grain Filling';
      icon = '🌽';
      tip = t('tracker.tipGrainFilling') || 'Ensure sufficient Potassium (K) fertilization. Maintain light irrigation during hot dry spells.';
      color = 'from-emerald-600 to-amber-500';
    } else if (percent > 35) {
      stage = t('tracker.flowering') || 'Flowering & Pollination';
      icon = '🌸';
      tip = t('tracker.tipFlowering') || 'Avoid pesticide spraying during peak morning bee foraging hours. Monitor for flower drop.';
      color = 'from-teal-500 to-emerald-600';
    } else if (percent > 15) {
      stage = t('tracker.vegetative') || 'Vegetative & Tillering';
      icon = '🌿';
      tip = t('tracker.tipVegetative') || 'Apply top-dressing Nitrogen (Urea) and inspect leaves for early aphid or caterpillar infestation.';
      color = 'from-emerald-500 to-emerald-600';
    }

    return {
      daysSincePlanting: days,
      progressPercent: percent,
      daysRemaining: remaining,
      stageInfo: { stage, icon, tip, color },
    };
  }, [config, t]);

  // Dynamic automatic translation of custom tasks when user switches language
  useEffect(() => {
    if (language === 'en') return;

    // Check custom tasks
    tasks.forEach(async (task) => {
      if (task.translations && task.translations[language]) return;
      if (task.titleKey) return;
      const textToTranslate = task.originalText || task.title;
      if (!textToTranslate) return;
      try {
        const translated = await translateAIResponse(textToTranslate, language, 'Crop farming task title');
        if (translated && translated !== textToTranslate) {
          setTasks((prev) =>
            prev.map((t) =>
              t.id === task.id
                ? { ...t, translations: { ...(t.translations || {}), [language]: translated } }
                : t
            )
          );
        }
      } catch (err) {
        console.warn('Could not auto-translate task:', err);
      }
    });

    // Check custom activities
    activities.forEach(async (act) => {
      if (act.translations && act.translations[language]?.title) return;
      if (act.titleKey) return;
      const textToTranslate = act.originalText || act.title;
      if (!textToTranslate) return;
      try {
        const translatedTitle = await translateAIResponse(textToTranslate, language, 'Crop activity title');
        const translatedNotes = act.notes ? await translateAIResponse(act.notes, language, 'Crop activity notes') : '';
        if (translatedTitle && translatedTitle !== textToTranslate) {
          setActivities((prev) =>
            prev.map((a) =>
              a.id === act.id
                ? {
                    ...a,
                    translations: {
                      ...(a.translations || {}),
                      [language]: { title: translatedTitle, notes: translatedNotes || a.notes },
                    },
                  }
                : a
            )
          );
        }
      } catch (err) {
        console.warn('Could not auto-translate activity:', err);
      }
    });
  }, [language, tasks, activities]);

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

  const handleAddActivitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActivity.title.trim()) return;
    const item: ActivityLogItem = {
      id: Date.now().toString(),
      ...newActivity,
      originalText: newActivity.title.trim(),
      language,
      translations: {
        [language]: {
          title: newActivity.title.trim(),
          notes: newActivity.notes,
        },
      },
    };
    setActivities([item, ...activities]);
    setNewActivity({
      date: new Date().toISOString().split('T')[0],
      category: 'irrigation',
      title: '',
      notes: '',
    });
    setShowAddActivity(false);
  };

  const handleDeleteActivity = (id: string) => {
    try {
      if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
        if (!window.confirm(t('common.confirmDelete') || 'Are you sure you want to delete this item?')) {
          return;
        }
      }
    } catch {
      // In restricted iframe environments where confirm is blocked
    }
    setActivities((prev) => prev.filter((a) => a.id !== id));
  };

  const handleToggleTask = (id: string) => {
    setTasks(
      tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    );
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const item: TaskItem = {
      id: Date.now().toString(),
      title: newTaskTitle.trim(),
      dueDate: t('tracker.dueIn3Days') || 'In 3 days',
      dueDateKey: 'tracker.dueIn3Days',
      completed: false,
      priority: 'medium',
      originalText: newTaskTitle.trim(),
      language,
      translations: {
        [language]: newTaskTitle.trim(),
      },
      metadata: {
        createdAt: Date.now(),
      },
    };
    setTasks([item, ...tasks]);
    setNewTaskTitle('');
  };

  const handleDeleteTask = (id: string) => {
    try {
      if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
        if (!window.confirm(t('common.confirmDelete') || 'Are you sure you want to delete this item?')) {
          return;
        }
      }
    } catch {
      // In restricted iframe environments where confirm is blocked
    }
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const getActivityTitle = (act: ActivityLogItem): string => {
    if (act.titleKey && t(act.titleKey) && t(act.titleKey) !== act.titleKey) return t(act.titleKey);
    if (act.id === '1' || act.title.includes('Seed Sowing') || act.originalText?.includes('Seed Sowing')) return t('tracker.act1.title') || act.title;
    if (act.id === '2' || act.title.includes('Crown Root') || act.originalText?.includes('Crown Root')) return t('tracker.act2.title') || act.title;
    if (act.id === '3' || act.title.includes('Top Dressing') || act.title.includes('Nitrogen') || act.originalText?.includes('Nitrogen')) return t('tracker.act3.title') || act.title;
    if (act.translations && act.translations[language]?.title) return act.translations[language].title!;
    return act.title;
  };

  const getActivityNotes = (act: ActivityLogItem): string => {
    if (act.notesKey && t(act.notesKey) && t(act.notesKey) !== act.notesKey) return t(act.notesKey);
    if (act.id === '1' || act.notes?.includes('Single Super Phosphate') || act.originalText?.includes('SSP')) return t('tracker.act1.notes') || act.notes;
    if (act.id === '2' || act.notes?.includes('21 days') || act.notes?.includes('critical irrigation')) return t('tracker.act2.notes') || act.notes;
    if (act.id === '3' || act.notes?.includes('45kg/acre Urea') || act.notes?.includes('Urea prior')) return t('tracker.act3.notes') || act.notes;
    if (act.translations && act.translations[language]?.notes) return act.translations[language].notes!;
    return act.notes;
  };

  const getTaskTitle = (task: TaskItem): string => {
    if (task.titleKey && t(task.titleKey) && t(task.titleKey) !== task.titleKey) return t(task.titleKey);
    if (task.id === 't1' || task.title.includes('Aphid') || task.title.includes('Leaf Rust') || task.originalText?.includes('Aphid')) return t('tracker.task1.title') || task.title;
    if (task.id === 't2' || task.title.includes('Potassium') || task.title.includes('Top-Dressing') || task.originalText?.includes('Potassium')) return t('tracker.task2.title') || task.title;
    if (task.id === 't3' || task.title.includes('Tillering') || task.originalText?.includes('Tillering')) return t('tracker.task3.title') || task.title;
    if (task.translations && task.translations[language]) return task.translations[language]!;
    return task.title;
  };

  const getTaskDueDate = (task: TaskItem): string => {
    if (task.dueDateKey && t(task.dueDateKey) && t(task.dueDateKey) !== task.dueDateKey) return t(task.dueDateKey);
    if (task.dueDate.includes('3')) return t('tracker.dueIn3Days') || task.dueDate;
    if (task.dueDate.includes('7')) return t('tracker.dueIn7Days') || task.dueDate;
    if (task.dueDate.includes('14')) return t('tracker.dueIn14Days') || task.dueDate;
    return task.dueDate;
  };

  const displayedFarmName = config.farmName === 'Main Farm (East Field)' ? (t('tracker.defaultFarmName') || config.farmName) : config.farmName;
  const displayedCropName = getLocalizedCropName(config.cropName, language);

  return (
    <div className="page-wrap space-y-5" data-testid="tracker-page">
      {/* Header Breadcrumb & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-emerald-900/40 via-teal-900/20 to-slate-900/40 border border-emerald-500/20 rounded-2xl p-5 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wider uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              {displayedFarmName}
            </span>
            <span className="text-xs text-muted-foreground">• {config.fieldArea}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight flex items-center gap-2.5">
            <Sprout className="text-emerald-500" size={28} />
            <span>{displayedCropName} {t('tracker.title')}</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {t('tracker.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-foreground bg-card border border-border/70 hover:bg-accent/50 flex items-center gap-2 transition-colors shadow-sm"
            onClick={() => {
              setEditForm(config);
              setIsEditing(!isEditing);
            }}
            data-testid="button-edit-farm-config"
          >
            <Edit3 size={15} className="text-emerald-500" />
            <span>{isEditing ? t('common.close') : t('tracker.editCrop')}</span>
          </button>
        </div>
      </div>

      {/* Farm Edit Form Panel */}
      {isEditing && (
        <form onSubmit={handleSaveEdit} className="bg-card border border-border rounded-2xl p-5 space-y-4 shadow-sm animate-in fade-in-50">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2 border-b border-border/50 pb-2">
            <Edit3 size={16} className="text-emerald-500" /> {t('tracker.editCrop')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1">{t('guide.farmName') || 'Farm / Plot Name'}</label>
              <input
                type="text"
                value={editForm.farmName}
                onChange={(e) => setEditForm({ ...editForm, farmName: e.target.value })}
                className="w-full text-xs px-3 py-2 rounded-xl border border-border bg-accent/20 text-foreground"
                placeholder="e.g. East Plot (Main Farm)"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1">{t('tracker.fieldArea')}</label>
              <input
                type="text"
                value={editForm.fieldArea}
                onChange={(e) => setEditForm({ ...editForm, fieldArea: e.target.value })}
                className="w-full text-xs px-3 py-2 rounded-xl border border-border bg-accent/20 text-foreground"
                placeholder="e.g. 3.5 Acres"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1">{t('search.cropLabel') || 'Crop Name'}</label>
              <input
                type="text"
                value={editForm.cropName}
                onChange={(e) => setEditForm({ ...editForm, cropName: e.target.value })}
                className="w-full text-xs px-3 py-2 rounded-xl border border-border bg-accent/20 text-foreground"
                placeholder="e.g. Wheat (Sharbati)"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1">{t('tracker.plantingDate')}</label>
              <input
                type="date"
                value={editForm.plantingDate}
                onChange={(e) => setEditForm({ ...editForm, plantingDate: e.target.value })}
                className="w-full text-xs px-3 py-2 rounded-xl border border-border bg-accent/20 text-foreground"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1">{t('crop.season') || 'Total Crop Cycle (Days)'}</label>
              <input
                type="number"
                min={30}
                max={365}
                value={editForm.totalDays}
                onChange={(e) => setEditForm({ ...editForm, totalDays: parseInt(e.target.value, 10) || 120 })}
                className="w-full text-xs px-3 py-2 rounded-xl border border-border bg-accent/20 text-foreground"
                required
              />
            </div>
            <div className="flex items-end">
              <div className="flex gap-1.5 flex-wrap w-full">
                <span className="text-[11px] text-muted-foreground w-full block">{t('tracker.quickPresets') || 'Quick Crop Presets:'}</span>
                {PRESET_CROPS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-accent/60 hover:bg-emerald-500/20 text-foreground border border-border/40 transition-colors"
                    onClick={() => setEditForm({ ...editForm, cropName: p.name, totalDays: p.defaultDays })}
                  >
                    {getLocalizedCropName(p.name, language).split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-border/40">
            <button
              type="button"
              onClick={handleReset}
              className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1.5"
            >
              <RotateCcw size={14} /> {t('common.reset') || 'Reset'}
            </button>
            <button
              type="submit"
              className="primary-button text-xs py-2 px-5 rounded-xl flex items-center gap-1.5 font-bold"
            >
              <Check size={15} /> {t('tracker.saveChanges')}
            </button>
          </div>
        </form>
      )}

      {/* Main Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-emerald-500/10 dark:bg-emerald-950/40 border border-emerald-500/20 rounded-2xl p-4 flex flex-col justify-between">
          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
            <Clock size={15} /> {t('tracker.dayOf', { day: daysSincePlanting, total: config.totalDays })}
          </span>
          <div className="mt-2">
            <span className="text-3xl sm:text-4xl font-black text-emerald-600 dark:text-emerald-400">
              {daysSincePlanting}
            </span>
            <span className="text-xs text-muted-foreground ml-1.5 font-medium">/ {config.totalDays}</span>
          </div>
        </div>

        <div className="bg-card border border-border/70 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
            <Calendar size={15} /> {t('crop.season') || 'Season Cycle'}
          </span>
          <div className="mt-2">
            <span className="text-3xl sm:text-4xl font-black text-foreground">
              {config.totalDays}
            </span>
            <span className="text-xs text-muted-foreground ml-1.5 font-medium">{t('crop.growthDays') || 'Days'}</span>
          </div>
        </div>

        <div className="bg-card border border-border/70 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
            <Leaf size={15} /> {t('tracker.growthStage')}
          </span>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-2xl">{stageInfo.icon}</span>
            <span className="text-xs font-extrabold text-foreground leading-tight">
              {stageInfo.stage}
            </span>
          </div>
        </div>

        <div className="bg-amber-500/10 dark:bg-amber-950/40 border border-amber-500/20 rounded-2xl p-4 flex flex-col justify-between">
          <span className="text-xs font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
            <Sparkles size={15} /> {t('tracker.harvest')}
          </span>
          <div className="mt-2">
            <span className="text-3xl sm:text-4xl font-black text-amber-600 dark:text-amber-400">
              {daysRemaining}
            </span>
            <span className="text-xs text-muted-foreground ml-1.5 font-medium">
              {daysRemaining === 0 ? (t('tracker.harvestReady') || 'Ready to harvest!') : t('tracker.daysToHarvest', { days: daysRemaining })}
            </span>
          </div>
        </div>
      </div>

      {/* Visual Progress Bar Card */}
      <div className="bg-card border border-border/80 rounded-2xl p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <Calendar size={15} className="text-emerald-500" />
            <span className="text-foreground">{t('cropGuide.sowing') || 'Sown Date'}: <strong>{config.plantingDate}</strong></span>
          </div>
          <span className="text-emerald-600 dark:text-emerald-400 font-extrabold bg-emerald-500/15 px-3 py-1 rounded-full text-xs">
            {progressPercent}% {t('tracker.completed') || 'Complete'}
          </span>
        </div>

        {/* Progress Track */}
        <div className="relative w-full h-5 bg-muted/80 rounded-full overflow-hidden p-0.5 border border-border shadow-inner">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${stageInfo.color} transition-all duration-700 relative`}
            style={{ width: `${Math.max(4, progressPercent)}%` }}
          >
            <div className="absolute inset-0 bg-white/20 rounded-full" />
          </div>
        </div>

        {/* Stage Milestone Markers */}
        <div className="grid grid-cols-4 text-xs text-muted-foreground pt-2 border-t border-border/40 gap-1">
          <div className="text-left">
            <span className="font-bold text-foreground block">0% {t('cropGuide.sowing') || 'Sowing'}</span>
            <span className="text-[11px] opacity-80">{t('tracker.germination') || 'Germination'}</span>
          </div>
          <div className="text-center">
            <span className="font-bold text-foreground block">35% {t('tracker.vegetative') || 'Vegetative'}</span>
            <span className="text-[11px] opacity-80">{t('crop.tillering') || 'Tillering'}</span>
          </div>
          <div className="text-center">
            <span className="font-bold text-foreground block">65% {t('tracker.flowering') || 'Flowering'}</span>
            <span className="text-[11px] opacity-80">{t('tracker.grainFilling') || 'Grain Filling'}</span>
          </div>
          <div className="text-right">
            <span className="font-bold text-foreground block">100% {t('cropGuide.harvesting') || 'Harvest'}</span>
            <span className="text-[11px] opacity-80">{t('tracker.harvestReady') || 'Ripening'}</span>
          </div>
        </div>
      </div>

      {/* Agronomy Guidance & Quick Scan Recommendation */}
      <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-500 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Sparkles size={20} />
          </div>
          <div>
            <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider mb-0.5">
              {t('assistant.whatToDo') || 'Stage Guidance'} ({stageInfo.stage})
            </h4>
            <p className="text-xs text-foreground leading-relaxed">
              {stageInfo.tip}
            </p>
          </div>
        </div>
        <Link
          href="/scan"
          className="secondary-button text-xs py-2 px-4 rounded-xl flex items-center justify-center gap-2 whitespace-nowrap self-start sm:self-center"
        >
          <span>{t('cropLens.result') || 'Scan Leaf Health'}</span>
          <ArrowRight size={14} />
        </Link>
      </div>

      {/* Grid: Activity History Log & Reminders/Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Activity Timeline (2 cols) */}
        <div className="lg:col-span-2 bg-card border border-border/80 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border/60">
            <div className="flex items-center gap-2">
              <History size={18} className="text-emerald-500" />
              <h2 className="text-base font-bold text-foreground">{t('tracker.activityLog')}</h2>
            </div>
            <button
              type="button"
              className="primary-button text-xs py-1.5 px-3 rounded-xl flex items-center gap-1.5"
              onClick={() => setShowAddActivity(!showAddActivity)}
            >
              <Plus size={14} /> {t('tracker.addActivity')}
            </button>
          </div>

          {/* Add Activity Form */}
          {showAddActivity && (
            <form onSubmit={handleAddActivitySubmit} className="bg-accent/30 border border-border/80 rounded-xl p-4 space-y-3 animate-in fade-in-50">
              <h4 className="text-xs font-bold text-foreground">{t('tracker.addActivity')}</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground block mb-1">{t('tracker.plantingDate') || 'Date'}</label>
                  <input
                    type="date"
                    value={newActivity.date}
                    onChange={(e) => setNewActivity({ ...newActivity, date: e.target.value })}
                    className="w-full text-xs px-3 py-1.5 rounded-lg border border-border bg-card text-foreground"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground block mb-1">{t('guide.type') || 'Category'}</label>
                  <select
                    value={newActivity.category}
                    onChange={(e) => setNewActivity({ ...newActivity, category: e.target.value as any })}
                    className="w-full text-xs px-3 py-1.5 rounded-lg border border-border bg-card text-foreground"
                  >
                    <option value="irrigation">{t('tracker.irrigation')}</option>
                    <option value="fertilizer">{t('tracker.fertilizer')}</option>
                    <option value="pest">{t('tracker.pestControl')}</option>
                    <option value="weeding">{t('tracker.weeding')}</option>
                    <option value="sowing">{t('tracker.sowing')}</option>
                    <option value="harvest">{t('tracker.harvest')}</option>
                    <option value="general">{t('tracker.notes')}</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground block mb-1">{t('common.title') || 'Title'}</label>
                  <input
                    type="text"
                    value={newActivity.title}
                    onChange={(e) => setNewActivity({ ...newActivity, title: e.target.value })}
                    className="w-full text-xs px-3 py-1.5 rounded-lg border border-border bg-card text-foreground"
                    placeholder="e.g. Drip Irrigation (2 hours)"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground block mb-1">{t('tracker.notes')}</label>
                <textarea
                  value={newActivity.notes}
                  onChange={(e) => setNewActivity({ ...newActivity, notes: e.target.value })}
                  className="w-full text-xs px-3 py-1.5 rounded-lg border border-border bg-card text-foreground"
                  placeholder="e.g. Applied 45kg Urea per acre, field soil condition good."
                  rows={2}
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddActivity(false)}
                  className="ghost-button text-xs py-1 px-3"
                >
                  {t('common.cancel') || 'Cancel'}
                </button>
                <button type="submit" className="primary-button text-xs py-1.5 px-4 rounded-lg">
                  {t('common.save') || 'Save'}
                </button>
              </div>
            </form>
          )}

          {/* Activity Timeline List */}
          <div className="space-y-3">
            {activities.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6">{t('tracker.noTasks') || 'No activity logs recorded yet.'}</p>
            ) : (
              activities.map((act) => (
                <div key={act.id} className="bg-accent/20 border border-border/50 rounded-xl p-3.5 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      {act.category === 'irrigation' ? <Droplets size={16} /> :
                       act.category === 'fertilizer' ? <Zap size={16} /> :
                       act.category === 'pest' ? <ShieldAlert size={16} /> :
                       <FileText size={16} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-foreground">{getActivityTitle(act)}</span>
                        <span className="text-[10px] font-medium text-muted-foreground bg-accent/60 px-2 py-0.5 rounded-md">
                          {act.date}
                        </span>
                      </div>
                      {getActivityNotes(act) && <p className="text-xs text-muted-foreground mt-1 leading-normal">{getActivityNotes(act)}</p>}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteActivity(act.id)}
                    className="text-muted-foreground hover:text-destructive p-1 rounded transition-colors"
                    title={t('common.delete') || 'Delete log'}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Tasks & Reminders Checklist (1 col) */}
        <div className="bg-card border border-border/80 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border/60">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={18} className="text-emerald-500" />
              <h2 className="text-base font-bold text-foreground">{t('tracker.tasks')} & {t('tracker.reminders')}</h2>
            </div>
          </div>

          {/* Add Task Form */}
          <form onSubmit={handleAddTask} className="flex gap-2">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder={(t('tracker.reminders') || 'Add task') + '...'}
              className="flex-1 text-xs px-3 py-1.5 rounded-xl border border-border bg-accent/20 text-foreground"
            />
            <button type="submit" className="primary-button text-xs py-1.5 px-3 rounded-xl flex items-center gap-1">
              <Plus size={14} /> {t('common.add') || 'Add'}
            </button>
          </form>

          {/* Task Items */}
          <div className="space-y-2">
            {tasks.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">{t('tracker.noTasks') || 'No pending tasks.'}</p>
            ) : (
              tasks.map((tItem) => (
                <div
                  key={tItem.id}
                  className={`border rounded-xl p-3 flex items-center justify-between gap-2 transition-all ${
                    tItem.completed
                      ? 'bg-accent/10 border-border/40 opacity-60 line-through'
                      : 'bg-accent/20 border-border/60'
                  }`}
                >
                  <button
                    onClick={() => handleToggleTask(tItem.id)}
                    className="flex items-center gap-2.5 text-left flex-1"
                  >
                    {tItem.completed ? (
                      <CheckCircle2 size={16} className="text-emerald-500 flex-shrink-0" />
                    ) : (
                      <Circle size={16} className="text-muted-foreground flex-shrink-0" />
                    )}
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-foreground leading-tight">{getTaskTitle(tItem)}</span>
                      <span className="text-[10px] text-muted-foreground mt-0.5">{getTaskDueDate(tItem)}</span>
                    </div>
                  </button>
                  <button
                    onClick={() => handleDeleteTask(tItem.id)}
                    className="text-muted-foreground hover:text-destructive p-1 rounded"
                    title={t('common.delete') || 'Delete task'}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
