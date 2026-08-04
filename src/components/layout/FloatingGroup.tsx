/**
 * FloatingGroup Component
 *
 * Floating action buttons for navigation and utilities.
 * - Scroll to top/bottom
 * - Christmas effects toggle
 * - Expand/collapse toggle
 */

import { LazyMotionProvider } from '@components/common/LazyMotionProvider';
import { preloadSettingsPanel } from '@components/settings/SettingsPanel';
import { christmasConfig } from '@constants/site-config';
import { useIsMounted } from '@hooks/useIsMounted';
import { useTranslation } from '@hooks/useTranslation';
import { Icon } from '@iconify/react';
import { cn } from '@lib/utils';
import { useStore } from '@nanostores/react';
import { christmasEnabled, disableChristmasCompletely, enableChristmas, initChristmasState } from '@store/christmas';
import { $isDrawerOpen, $isSettingsOpen, toggleSettings } from '@store/modal';
import { initSettings } from '@store/settings';
import { AnimatePresence, m } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

interface FloatingButtonProps {
  onClick: () => void;
  ariaLabel: string;
  title: string;
  children: React.ReactNode;
  className?: string;
  /** Optional data attribute for identifying BGM toggle button */
  dataBgmToggle?: boolean;
  /** Optional data attribute for identifying settings toggle button */
  dataSettingsToggle?: boolean;
  /** Optional preload callback for controls that reveal lazy UI. */
  onIntent?: () => void;
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function scrollToBottom() {
  window.scrollTo({
    top: document.documentElement.scrollHeight,
    behavior: 'smooth',
  });
}

function toggleChristmas() {
  if (christmasEnabled.get()) {
    disableChristmasCompletely();
  } else {
    enableChristmas();
  }
}

function FloatingButton({
  onClick,
  ariaLabel,
  title,
  children,
  className,
  dataBgmToggle,
  dataSettingsToggle,
  onIntent,
}: FloatingButtonProps) {
  const isMounted = useIsMounted();

  return (
    <button
      type="button"
      onClick={onClick}
      onPointerEnter={onIntent}
      onPointerDown={onIntent}
      onFocus={onIntent}
      className={cn(
        'rounded-full bg-background/80 p-2 opacity-80 shadow-lg backdrop-blur-sm transition-all duration-200 hover:bg-background hover:opacity-100',
        className,
      )}
      aria-label={ariaLabel}
      title={isMounted ? title : undefined}
      data-bgm-toggle={dataBgmToggle || undefined}
      data-settings-toggle={dataSettingsToggle || undefined}
    >
      {children}
    </button>
  );
}

export default function FloatingGroup() {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(true);
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const resumeRef = useRef<HTMLDivElement>(null);
  const isDrawerOpen = useStore($isDrawerOpen);
  const isChristmasEnabled = useStore(christmasEnabled);
  const isSettingsOpen = useStore($isSettingsOpen);

  // Initialize christmas & settings state on mount
  useEffect(() => {
    initChristmasState();
    initSettings();
  }, []);

  // Close resume dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (resumeRef.current && !resumeRef.current.contains(e.target as Node)) {
        setIsResumeOpen(false);
      }
    }
    if (isResumeOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isResumeOpen]);

  const toggleExpand = () => setIsExpanded((prev) => !prev);

  // Hide when drawer is open
  const isHidden = isDrawerOpen;

  return (
    <LazyMotionProvider>
      <m.div
        className="fixed right-4 bottom-4 z-50 flex flex-col gap-2 text-primary"
        animate={{
          x: isHidden ? 200 : 0,
          opacity: isHidden ? 0 : 1,
          pointerEvents: isHidden ? 'none' : 'auto',
        }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      >
        <AnimatePresence>
          {isExpanded && (
            <m.div
              className="flex flex-col gap-2"
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              transition={{ duration: 0.15, ease: 'easeInOut' }}
            >
              {christmasConfig.enabled && (
                <FloatingButton onClick={toggleChristmas} ariaLabel={t('floating.christmas')} title={t('floating.christmas')}>
                  <Icon icon={isChristmasEnabled ? 'ri:snowy-fill' : 'ri:snowy-line'} className="h-5 w-5" />
                </FloatingButton>
              )}
              <div ref={resumeRef} className="relative">
                <FloatingButton
                  onClick={() => setIsResumeOpen((prev) => !prev)}
                  ariaLabel={t('floating.resume')}
                  title={t('floating.resume')}
                >
                  <Icon icon={isResumeOpen ? 'ri:file-user-fill' : 'ri:file-user-line'} className="h-5 w-5" />
                </FloatingButton>
                <AnimatePresence>
                  {isResumeOpen && (
                    <m.div
                      className="absolute right-0 bottom-full mb-2 flex min-w-45 flex-col gap-1 rounded-lg border border-border bg-background/95 p-1.5 shadow-lg backdrop-blur-sm"
                      initial={{ opacity: 0, scale: 0.9, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: 8 }}
                      transition={{ duration: 0.15, ease: 'easeOut' }}
                    >
                      <a
                        href="/resumes/Aamira_web_dev_resume - Copy.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-primary text-sm transition-colors hover:bg-accent"
                        onClick={() => setIsResumeOpen(false)}
                      >
                        <Icon icon="ri:code-s-slash-line" className="h-4 w-4 shrink-0" />
                        {t('floating.resumeWebDev')}
                      </a>
                      <a
                        href="/resumes/Aamira_ai_resume.1.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-primary text-sm transition-colors hover:bg-accent"
                        onClick={() => setIsResumeOpen(false)}
                      >
                        <Icon icon="ri:robot-2-line" className="h-4 w-4 shrink-0" />
                        {t('floating.resumeAI')}
                      </a>
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
              <FloatingButton
                onClick={toggleSettings}
                ariaLabel={t('floating.settings')}
                title={t('floating.settings')}
                dataSettingsToggle
                onIntent={preloadSettingsPanel}
              >
                <Icon icon={isSettingsOpen ? 'ri:settings-3-fill' : 'ri:settings-3-line'} className="h-5 w-5" />
              </FloatingButton>
              <FloatingButton onClick={scrollToTop} ariaLabel={t('floating.backToTop')} title={t('floating.backToTop')}>
                <Icon icon="ri:arrow-up-s-line" className="h-5 w-5" />
              </FloatingButton>
              <FloatingButton
                onClick={scrollToBottom}
                ariaLabel={t('floating.scrollToBottom')}
                title={t('floating.scrollToBottom')}
              >
                <Icon icon="ri:arrow-down-s-line" className="h-5 w-5" />
              </FloatingButton>
            </m.div>
          )}
        </AnimatePresence>

        <FloatingButton
          onClick={toggleExpand}
          ariaLabel={t('floating.toggleToolbar')}
          title={t('floating.toggleToolbar')}
          className="size-9 flex-center"
        >
          <Icon icon={isExpanded ? 'ri:close-large-fill' : 'ri:magic-fill'} className="size-4" />
        </FloatingButton>
      </m.div>
    </LazyMotionProvider>
  );
}
