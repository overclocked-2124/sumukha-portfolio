import Link from "next/link";
import { ArrowUp, ArrowUpRight, Minus, Plus } from "lucide-react";
import { writingNotes } from "@/data/profile";
import { NoteContentRenderer } from "@/components/note-content-renderer";
import styles from "@/components/notes-reader.module.css";

const MONTH_INDEX: Record<string, string> = {
  Jan: "01",
  Feb: "02",
  Mar: "03",
  Apr: "04",
  May: "05",
  Jun: "06",
  Jul: "07",
  Aug: "08",
  Sep: "09",
  Oct: "10",
  Nov: "11",
  Dec: "12",
};

function toIsoDate(label: string): string | undefined {
  const match = /^([A-Z][a-z]{2})\s+(\d{1,2}),\s+(\d{4})$/.exec(label.trim());
  if (!match) return undefined;
  const month = MONTH_INDEX[match[1]];
  if (!month) return undefined;
  const day = match[2].padStart(2, "0");
  return `${match[3]}-${month}-${day}`;
}

export function NotesReader() {
  return (
    <div className={styles.reader}>
      {writingNotes.map((note) => {
        const isoDate = toIsoDate(note.date);
        const summaryId = `note-${note.slug}-summary`;
        const titleId = `note-${note.slug}-title`;

        return (
          <article
            key={note.slug}
            id={`note-${note.slug}`}
            aria-labelledby={titleId}
            className={styles.entry}
          >
            <details className={styles.disclosure}>
              <summary id={summaryId} className={styles.summary}>
                <h4 id={titleId} className={styles.title}>
                  {note.title}
                </h4>

                <span className={styles.toggleIcon} aria-hidden="true">
                  <Plus
                    className={styles.iconClosed}
                    size={22}
                    strokeWidth={1.5}
                  />
                  <Minus
                    className={styles.iconOpen}
                    size={22}
                    strokeWidth={1.5}
                  />
                </span>
              </summary>

              <div className={styles.articleBody}>
                <header className={styles.articleMeta}>
                  <p className={styles.metaLine}>
                    <time dateTime={isoDate} className={styles.date}>
                      {note.date}
                    </time>
                    <span className={styles.metaSep} aria-hidden="true">
                      ·
                    </span>
                    <span className={styles.category}>{note.category}</span>
                    <span className={styles.metaSep} aria-hidden="true">
                      ·
                    </span>
                    <span className={styles.readTime}>{note.readTime}</span>
                  </p>

                  <Link
                    href={`/writing/${note.slug}`}
                    className={styles.permalink}
                  >
                    <span>Full article</span>
                    <ArrowUpRight
                      size={14}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </Link>
                </header>

                <div className={styles.prose}>
                  <NoteContentRenderer content={note.content} headingTag="h5" />
                </div>

                <footer className={styles.articleFooter}>
                  <a href={`#${summaryId}`} className={styles.jumpTop}>
                    <ArrowUp size={14} strokeWidth={1.5} aria-hidden="true" />
                    <span>Back to title</span>
                  </a>
                </footer>
              </div>
            </details>
          </article>
        );
      })}
    </div>
  );
}
