import { requireAdmin } from "@/server/auth/admin";
import { readFestival } from "@/server/services/festival";
import { FESTIVALS, type Festival, type FestivalKey } from "@/config/festivals";
import { Garland } from "@/components/festival/Garland";
import { Particles } from "@/components/festival/Particles";
import decor from "@/components/festival/festival.module.css";
import { setFestivalAction } from "../actions";
import styles from "../../admin.module.css";

export const metadata = { title: "Festival themes" };

/** Switching a festival on replaces the current one; switching it off goes back to the normal look. */
function FestivalSwitch({ name, on, next }: { name: string; on: boolean; next: FestivalKey | null }) {
  return (
    <form action={setFestivalAction.bind(null, next)}>
      <button type="submit" role="switch" aria-checked={on} aria-label={name} title={`${name}: ${on ? "on" : "off"}`} className={styles.switch} />
    </form>
  );
}

export default async function FestivalsPage() {
  await requireAdmin("content");
  const active = await readFestival();

  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1>Festival themes</h1>
          <p className={styles.sub}>
            {active ? `${FESTIVALS[active].name} is on in the shop.` : "The shop has its normal look."} One festival can be on at a time.
          </p>
        </div>
        <a href="/" target="_blank">View store</a>
      </div>
      <div className={decor.grid}>
        <section className={decor.card} data-on={!active}>
          <div className={decor.preview}>
            <div className={decor.previewStrip} style={{ background: "var(--brick-yellow)" }} />
            <div className={decor.previewPlain}>No decorations</div>
          </div>
          <div className={decor.cardFoot}>
            <div>
              <h2>None</h2>
              <p>Normal look</p>
            </div>
            <FestivalSwitch name="None" on={!active} next={null} />
          </div>
        </section>
        {(Object.entries(FESTIVALS) as [FestivalKey, Festival][]).map(([key, f]) => (
          <section key={key} className={decor.card} data-on={active === key}>
            <div className={decor.preview} aria-hidden="true">
              <div className={decor.previewStrip} style={{ background: f.deep }} />
              <Garland festival={f} />
              <Particles festival={f} count={6} loops="infinite" />
            </div>
            <div className={decor.cardFoot}>
              <div>
                <h2>{f.name}</h2>
                <p>{f.look}</p>
              </div>
              <FestivalSwitch name={f.name} on={active === key} next={active === key ? null : key} />
            </div>
          </section>
        ))}
      </div>
    </>
  );
}