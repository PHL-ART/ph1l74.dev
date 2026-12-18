'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './DemoViewer.module.css';

export function DemoViewer({ title, src }: { title: string; src: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const pushed = useRef(false);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const sync = () => setOpen(location.hash === '#demo');
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === panel.current);
    sync();
    window.addEventListener('hashchange', sync);
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => {
      window.removeEventListener('hashchange', sync);
      document.removeEventListener('fullscreenchange', syncFullscreen);
    };
  }, []);

  useEffect(() => {
    const modal = dialog.current;
    if (!open || !modal) return;
    modal.showModal();
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      modal.close();
      document.documentElement.style.overflow = previous;
      setExpanded(false);
    };
  }, [open]);

  function close() {
    if (pushed.current) {
      history.back();
    } else {
      history.replaceState(history.state, '', location.pathname + location.search);
      setOpen(false);
    }
  }

  async function toggleSize() {
    if (fullscreen) await document.exitFullscreen();
    else if (expanded) setExpanded(false);
    else {
      try {
        if (!panel.current?.requestFullscreen) throw new Error();
        await panel.current.requestFullscreen();
      } catch {
        setExpanded(true);
      }
    }
  }

  return <>
    <button className="ds-project-visit-link" aria-haspopup="dialog" onClick={() => {
      pushed.current = true;
      history.pushState(history.state, '', '#demo');
      setOpen(true);
    }}>Посмотреть <span aria-hidden="true">▣</span></button>
    <dialog ref={dialog} aria-label={title} className={styles.dialog} data-expanded={expanded}
      onCancel={event => { event.preventDefault(); close(); }}>
      {open && <div ref={panel} className={styles.panel}>
        <div className={styles.toolbar}>
          <strong>{title}</strong>
          <button onClick={toggleSize}>{fullscreen || expanded ? 'Свернуть' : 'На весь экран'}</button>
          <button autoFocus onClick={close}>Закрыть</button>
        </div>
        <iframe src={src} title={title} className={styles.frame} />
      </div>}
    </dialog>
  </>;
}
