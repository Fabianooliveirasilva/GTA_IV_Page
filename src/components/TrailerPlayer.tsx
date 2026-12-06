import { useEffect, useRef, useState } from 'react';
import { announceTrailer } from '../audio/trailer-hold.ts';
import { embedUrl } from '../config/trailer.ts';

interface TrailerPlayerProps {
  video: { id: string; title: string };
}

/**
 * A play button and a modal dialog. The YouTube iframe exists only while the dialog is open, so
 * nothing is requested from YouTube before the visitor asks for it.
 */
export function TrailerPlayer({ video }: TrailerPlayerProps) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (open && element && !element.open) element.showModal();
  }, [open]);

  useEffect(() => announceTrailer(open), [open]);

  // Escape, the Close button and a click on the backdrop all end here.
  const handleClose = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className="trailer__play"
        aria-label={`Play trailer: ${video.title}`}
        onClick={() => setOpen(true)}
      >
        Play trailer
      </button>
      <dialog
        ref={dialog}
        className="trailer__dialog"
        aria-label={video.title}
        onClose={handleClose}
        onClick={(event) => {
          // The panel fills the dialog, so only the backdrop reaches the dialog itself.
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="trailer__panel">
          <button type="button" className="trailer__close" onClick={() => dialog.current?.close()}>
            Close trailer
          </button>
          {open && (
            <iframe
              title={video.title}
              src={embedUrl(video.id)}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          )}
        </div>
      </dialog>
    </>
  );
}
