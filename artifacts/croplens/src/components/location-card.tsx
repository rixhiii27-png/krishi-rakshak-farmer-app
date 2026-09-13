import { MapPin, RefreshCw } from 'lucide-react';
import { useLocationService } from '@/components/location-context';
import { useI18n } from '@/components/i18n-context';
import { manualLocations } from '@/lib/location-service';

function formatTime(timestamp: number) {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(timestamp);
}

export function LocationCard({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const {
    location,
    status,
    message,
    requestLocation,
    selectManualLocation,
  } = useLocationService();
  const placeLine = location
    ? [location.placeName, location.district, location.state]
        .filter(Boolean)
        .join(', ')
    : 'No location selected yet';

  return (
    <section className={`location-card ${compact ? 'location-card-compact' : ''}`}>
      <div className="location-card-top">
        <div>
          <span className="eyebrow">{t('location.shared')}</span>
          <h2 className="card-title">
            <MapPin size={18} aria-hidden="true" /> {location ? placeLine : t('location.none')}
          </h2>
        </div>
        <button
          className="ghost-button"
          onClick={() => void requestLocation()}
          disabled={status === 'requesting'}
          type="button"
          data-testid="button-refresh-location"
        >
          <RefreshCw size={15} className={status === 'requesting' ? 'spin' : ''} />
          {status === 'requesting' ? t('location.finding') : location ? t('location.refresh') : t('location.useLive')}
        </button>
      </div>
      {location?.source === 'live' && (
        <div className="location-technical">
          <span>Lat {location.latitude.toFixed(5)}</span>
          <span>Long {location.longitude.toFixed(5)}</span>
          <span>
            Accuracy {location.accuracy ? `${Math.round(location.accuracy)} m` : '—'}
          </span>
          <span>Updated {formatTime(location.timestamp)}</span>
        </div>
      )}
      {location?.source === 'manual' && (
        <p className="location-technical">
          {t('location.approximate')} · {t('location.updated')} {formatTime(location.timestamp)}
        </p>
      )}
      {!location && (
        <p className="muted location-help">
          {t('location.allow')}
        </p>
      )}
      {message && <p className="location-message">{message}</p>}
      <div className="location-manual">
        <label className="field-label" htmlFor="manual-location">
          {location ? t('location.change') : t('location.choose')}
        </label>
        <select
          id="manual-location"
          className="select-input"
          value=""
          onChange={(event) => {
            const selected = manualLocations.find(
              (item) => item.placeName === event.target.value,
            );
            if (selected) selectManualLocation(selected);
          }}
        >
          <option value="">{t('location.selectArea')}</option>
          {manualLocations.map((item) => (
            <option key={item.placeName} value={item.placeName}>
              {item.placeName}, {item.district}, {item.state}
            </option>
          ))}
        </select>
      </div>
      <p className="privacy-note">
        {t('location.privacy')}
      </p>
    </section>
  );
}
