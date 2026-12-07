import { IcXNeutral600 } from '@/assets/icons';
import type { SpotifyTrack } from '@/common/apis/music';

import * as styles from './selectedTrackChip.css';

interface SelectedTrackChipProps {
  track: SpotifyTrack;
  onRemove: () => void;
}

export function SelectedTrackChip({ track, onRemove }: SelectedTrackChipProps) {
  return (
    <div className={styles.chip}>
      {track.albumImageUrl ? (
        <img src={track.albumImageUrl} alt="" className={styles.image} />
      ) : (
        <span className={styles.image} />
      )}

      <div className={styles.info}>
        <div className={styles.titleRow}>
          <p className={styles.title}>{track.title}</p>

          <button type="button" className={styles.removeButton} onClick={onRemove} aria-label="음악 제거">
            <IcXNeutral600 />
          </button>
        </div>

        <p className={styles.artist}>{track.artists.join(', ')}</p>
      </div>
    </div>
  );
}
