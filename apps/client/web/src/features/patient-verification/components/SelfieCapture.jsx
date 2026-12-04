'use client';

import { Camera, Paperclip, RefreshCw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { tokens } from '@/components/ui/tokens';
import { cn } from '@/lib/utils/cn';
import { acceptFor, checkFile } from '../lib/files';

const OPTIONS = { allowPdf: false };
const MAX_SIDE = 1280;

/**
 * Selfie step: live front camera (getUserMedia) with preview, capture and retake. A file picker stays as the
 * fallback (no camera, permission denied, or an insecure page). On phones the fallback input has capture="user",
 * so it opens the camera app. The result is a normal File, so it goes through the same upload rules and requests.
 */
export function SelfieCapture({ file, onChange, onError, disabled }) {
  const t = useTranslations('patient.verification.selfie');
  const video = useRef(null);
  const stream = useRef(null);
  const galleryInput = useRef(null);
  const cameraInput = useRef(null);
  const [live, setLive] = useState(false);
  const [starting, setStarting] = useState(false);
  const [problem, setProblem] = useState(null);

  const stop = useCallback(() => {
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    setLive(false);
  }, []);

  // Release the camera when the component goes away.
  useEffect(() => stop, [stop]);

  // Preview of the chosen file; the object URL is released when the file changes.
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => previewUrl && URL.revokeObjectURL(previewUrl), [previewUrl]);

  const accept = (picked) => {
    const bad = checkFile(picked, OPTIONS);
    if (bad) {
      onError(bad);
      return;
    }
    onError(null);
    setProblem(null);
    onChange(picked);
  };

  const openCamera = async () => {
    setProblem(null);
    onError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      // No live camera API (old browser or a page that is not https): use the phone camera app via the input.
      setProblem('unsupported');
      cameraInput.current?.click();
      return;
    }
    setStarting(true);
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      stream.current = media;
      setLive(true);
    } catch (error) {
      if (error?.name === 'NotAllowedError' || error?.name === 'SecurityError') setProblem('denied');
      else if (error?.name === 'NotFoundError' || error?.name === 'OverconstrainedError') setProblem('noCamera');
      else setProblem('failed');
    } finally {
      setStarting(false);
    }
  };

  // Attach the stream once the <video> exists.
  useEffect(() => {
    if (live && video.current && stream.current) {
      video.current.srcObject = stream.current;
      video.current.play().catch(() => {});
    }
  }, [live]);

  const capture = () => {
    const el = video.current;
    if (!el || !el.videoWidth) return;
    const scale = Math.min(1, MAX_SIDE / Math.max(el.videoWidth, el.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(el.videoWidth * scale);
    canvas.height = Math.round(el.videoHeight * scale);
    canvas.getContext('2d').drawImage(el, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setProblem('failed');
          return;
        }
        stop();
        accept(new File([blob], `selfie-${Date.now()}.jpg`, { type: 'image/jpeg' }));
      },
      'image/jpeg',
      0.9,
    );
  };

  const notice = problem && problem !== 'unsupported' ? t(`problem.${problem}`) : problem === 'unsupported' ? t('problem.unsupported') : null;

  return (
    <div className="flex flex-col gap-3">
      {live ? (
        <div className="flex flex-col gap-3">
          <div className="relative aspect-[3/4] w-full max-w-xs overflow-hidden rounded-xl bg-black">
            {/* Mirrored like a normal selfie preview; the captured picture is not mirrored. */}
            <video ref={video} playsInline muted aria-label={t('preview')} className="size-full -scale-x-100 object-cover" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" onClick={capture}>
              <Camera aria-hidden="true" className="size-4" strokeWidth={1.75} />
              {t('capture')}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={stop}>
              {t('cancel')}
            </Button>
          </div>
        </div>
      ) : (
        <>
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt={t('captured')} className="aspect-[3/4] w-full max-w-xs rounded-xl object-cover" />
          ) : null}
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant={file ? 'secondary' : 'primary'} loading={starting} disabled={disabled} onClick={openCamera}>
              {file ? <RefreshCw aria-hidden="true" className="size-4" strokeWidth={1.75} /> : <Camera aria-hidden="true" className="size-4" strokeWidth={1.75} />}
              {file ? t('retake') : t('open')}
            </Button>
            <Button type="button" size="sm" variant="ghost" disabled={disabled} onClick={() => galleryInput.current?.click()}>
              <Paperclip aria-hidden="true" className="size-4" strokeWidth={1.75} />
              {t('chooseFile')}
            </Button>
          </div>
          {file ? <span className={cn('truncate text-xs', tokens.textMuted)} dir="auto">{file.name}</span> : null}
        </>
      )}

      {notice ? <Alert tone="warning">{notice}</Alert> : null}

      <input
        ref={galleryInput}
        type="file"
        accept={acceptFor(OPTIONS)}
        className="sr-only"
        aria-label={t('chooseFile')}
        onChange={(event) => {
          const picked = event.target.files?.[0];
          event.target.value = '';
          if (picked) accept(picked);
        }}
      />
      {/* capture="user": on phones this opens the camera app, used when live capture is not available. */}
      <input
        ref={cameraInput}
        type="file"
        accept="image/*"
        capture="user"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          const picked = event.target.files?.[0];
          event.target.value = '';
          if (picked) accept(picked);
        }}
      />
    </div>
  );
}
