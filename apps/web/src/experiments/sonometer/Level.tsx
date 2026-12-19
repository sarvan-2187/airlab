import { sonometerT as T } from '@airlab/content/experiments/sonometer';
import { METER_MIN_DB } from './listen';
import { OVER_ROOM_DB } from './pluck';

const percent = (db: number) => Math.max(0, Math.min(100, (1 - db / METER_MIN_DB) * 100));

/** The sound level. The tick is where a pluck starts to count. */
export function Level({ db, roomDb, text }: { db: number | null; roomDb: number | null; text: string }) {
  return (
    <div className="sono-level">
      <span>{T('level.label')}</span>
      <span className="sono-track" aria-hidden="true">
        <span style={{ width: `${db === null ? 0 : percent(db)}%` }} />
        {roomDb !== null && <u style={{ left: `${percent(roomDb + OVER_ROOM_DB)}%` }} />}
      </span>
      <span>{text}</span>
    </div>
  );
}
