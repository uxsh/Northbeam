import React, { useCallback, useEffect, useRef, useState } from 'react';

const AUTO_HIDE_DELAY_MS = 1100;
const MIN_THUMB_HEIGHT_PX = 36;
const TRACK_PADDING_PX = 8;

interface ScrollMetrics {
  scrollable: boolean;
  thumbHeight: number;
  thumbTop: number;
}

const computeMetrics = (
  scrollTop: number,
  clientHeight: number,
  scrollHeight: number,
  trackHeight: number
): ScrollMetrics => {
  const maxScroll = scrollHeight - clientHeight;
  if (maxScroll <= 2 || trackHeight <= 0) {
    return { scrollable: false, thumbHeight: 0, thumbTop: 0 };
  }

  const usableTrack = Math.max(1, trackHeight - TRACK_PADDING_PX * 2);
  const rawThumbHeight = (clientHeight / scrollHeight) * usableTrack;
  const thumbHeight = Math.min(
    usableTrack,
    Math.max(MIN_THUMB_HEIGHT_PX, rawThumbHeight)
  );
  const maxThumbTravel = Math.max(0, usableTrack - thumbHeight);
  const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));
  const thumbTop = TRACK_PADDING_PX + ratio * maxThumbTravel;

  return {
    scrollable: true,
    thumbHeight,
    thumbTop,
  };
};

interface AutoHideThumbProps {
  metrics: ScrollMetrics;
  visible: boolean;
  isDragging: boolean;
  isHovered: boolean;
  trackRef: React.RefObject<HTMLDivElement | null>;
  onTrackMouseEnter: () => void;
  onTrackMouseLeave: () => void;
  onTrackPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onThumbPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  className: string;
  ariaLabel: string;
}

const AutoHideThumbTrack: React.FC<AutoHideThumbProps> = ({
  metrics,
  visible,
  isDragging,
  isHovered,
  trackRef,
  onTrackMouseEnter,
  onTrackMouseLeave,
  onTrackPointerDown,
  onThumbPointerDown,
  className,
  ariaLabel,
}) => {
  if (!metrics.scrollable) return null;

  const isActive = visible || isDragging || isHovered;

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      title={ariaLabel}
      onMouseEnter={onTrackMouseEnter}
      onMouseLeave={onTrackMouseLeave}
      onPointerDown={onTrackPointerDown}
      className={`${className} custom-scrollbar-track ${
        isActive ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        onPointerDown={onThumbPointerDown}
        className={`custom-scrollbar-thumb ${
          isDragging || isHovered ? 'is-active' : ''
        }`}
        style={{
          height: `${metrics.thumbHeight}px`,
          transform: `translate3d(0, ${metrics.thumbTop}px, 0)`,
        }}
      />
    </div>
  );
};

interface WindowAutoHideScrollbarProps {
  routeKey: string;
}

/**
 * Custom auto-hiding overlay scrollbar for the entire website (desktop & mobile).
 * Appears smoothly during scroll, touch, or pointer interaction near the edge,
 * and auto-hides after inactivity.
 */
export const WindowAutoHideScrollbar: React.FC<WindowAutoHideScrollbarProps> = ({
  routeKey,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const hideTimerRef = useRef<number | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startY: number;
    startScrollTop: number;
  }>({ active: false, startY: 0, startScrollTop: 0 });

  const [metrics, setMetrics] = useState<ScrollMetrics>({
    scrollable: false,
    thumbHeight: 0,
    thumbTop: 0,
  });
  const [visible, setVisible] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const scheduleHide = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      if (!dragStateRef.current.active) {
        setVisible(false);
      }
    }, AUTO_HIDE_DELAY_MS);
  }, []);

  const revealTemporarily = useCallback(() => {
    setVisible(true);
    scheduleHide();
  }, [scheduleHide]);

  const updateMetrics = useCallback(() => {
    const doc = document.documentElement;
    const trackHeight =
      trackRef.current?.clientHeight || Math.max(0, window.innerHeight - 16);
    const next = computeMetrics(
      window.scrollY || doc.scrollTop,
      window.innerHeight,
      doc.scrollHeight,
      trackHeight
    );
    setMetrics(next);
  }, []);

  useEffect(() => {
    updateMetrics();

    const onScroll = () => {
      updateMetrics();
      revealTemporarily();
    };

    const onTouchOrWheel = () => {
      updateMetrics();
      revealTemporarily();
    };

    const onResize = () => {
      updateMetrics();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onTouchOrWheel, { passive: true });
    window.addEventListener('touchstart', onTouchOrWheel, { passive: true });
    window.addEventListener('touchmove', onTouchOrWheel, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => updateMetrics());
      ro.observe(document.documentElement);
      ro.observe(document.body);
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onTouchOrWheel);
      window.removeEventListener('touchstart', onTouchOrWheel);
      window.removeEventListener('touchmove', onTouchOrWheel);
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [routeKey, updateMetrics, revealTemporarily]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!dragStateRef.current.active) return;
      const doc = document.documentElement;
      const trackHeight =
        trackRef.current?.clientHeight || Math.max(1, window.innerHeight - 16);
      const usableTrack = Math.max(1, trackHeight - TRACK_PADDING_PX * 2);
      const maxThumbTravel = Math.max(1, usableTrack - metrics.thumbHeight);
      const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);

      const dy = e.clientY - dragStateRef.current.startY;
      const nextScrollTop =
        dragStateRef.current.startScrollTop + (dy / maxThumbTravel) * maxScroll;

      window.scrollTo({
        top: Math.min(maxScroll, Math.max(0, nextScrollTop)),
        behavior: 'auto',
      });
    };

    const onPointerUp = () => {
      if (!dragStateRef.current.active) return;
      dragStateRef.current.active = false;
      setIsDragging(false);
      scheduleHide();
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [metrics.thumbHeight, scheduleHide]);

  const handleThumbPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragStateRef.current = {
      active: true,
      startY: e.clientY,
      startScrollTop: window.scrollY || document.documentElement.scrollTop,
    };
    setIsDragging(true);
    setVisible(true);
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const usableTrack = Math.max(1, rect.height - TRACK_PADDING_PX * 2);
    const clickOffset =
      e.clientY - rect.top - TRACK_PADDING_PX - metrics.thumbHeight / 2;
    const maxThumbTravel = Math.max(1, usableTrack - metrics.thumbHeight);
    const ratio = Math.min(1, Math.max(0, clickOffset / maxThumbTravel));
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );

    window.scrollTo({ top: ratio * maxScroll, behavior: 'smooth' });
    revealTemporarily();
  };

  return (
    <AutoHideThumbTrack
      metrics={metrics}
      visible={visible}
      isDragging={isDragging}
      isHovered={isHovered}
      trackRef={trackRef}
      onTrackMouseEnter={() => {
        setIsHovered(true);
        setVisible(true);
        if (hideTimerRef.current !== null) {
          window.clearTimeout(hideTimerRef.current);
        }
      }}
      onTrackMouseLeave={() => {
        setIsHovered(false);
        scheduleHide();
      }}
      onTrackPointerDown={handleTrackPointerDown}
      onThumbPointerDown={handleThumbPointerDown}
      className="fixed top-2 bottom-2 right-1 w-3.5 z-[80]"
      ariaLabel="Page scrollbar"
    />
  );
};

interface ContainerAutoHideScrollbarProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  contentTrigger?: unknown;
}

/**
 * Custom auto-hiding overlay scrollbar for scrollable inner containers (such as the Tally form).
 * Matches the website's custom scrollbar aesthetic on both desktop and mobile.
 */
export const ContainerAutoHideScrollbar: React.FC<
  ContainerAutoHideScrollbarProps
> = ({ containerRef, contentTrigger }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const hideTimerRef = useRef<number | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startY: number;
    startScrollTop: number;
  }>({ active: false, startY: 0, startScrollTop: 0 });

  const [metrics, setMetrics] = useState<ScrollMetrics>({
    scrollable: false,
    thumbHeight: 0,
    thumbTop: 0,
  });
  const [visible, setVisible] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const scheduleHide = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      if (!dragStateRef.current.active) {
        setVisible(false);
      }
    }, AUTO_HIDE_DELAY_MS);
  }, []);

  const revealTemporarily = useCallback(() => {
    setVisible(true);
    scheduleHide();
  }, [scheduleHide]);

  const updateMetrics = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const trackHeight =
      trackRef.current?.clientHeight || Math.max(0, el.clientHeight - 16);
    const next = computeMetrics(
      el.scrollTop,
      el.clientHeight,
      el.scrollHeight,
      trackHeight
    );
    setMetrics(next);
  }, [containerRef]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    updateMetrics();

    const onScroll = () => {
      updateMetrics();
      revealTemporarily();
    };

    const onTouchOrWheel = () => {
      updateMetrics();
      revealTemporarily();
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('wheel', onTouchOrWheel, { passive: true });
    el.addEventListener('touchstart', onTouchOrWheel, { passive: true });
    el.addEventListener('touchmove', onTouchOrWheel, { passive: true });
    window.addEventListener('resize', updateMetrics, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => updateMetrics());
      ro.observe(el);
      Array.from(el.children).forEach((child) => ro?.observe(child));
    }

    return () => {
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('wheel', onTouchOrWheel);
      el.removeEventListener('touchstart', onTouchOrWheel);
      el.removeEventListener('touchmove', onTouchOrWheel);
      window.removeEventListener('resize', updateMetrics);
      ro?.disconnect();
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [containerRef, contentTrigger, updateMetrics, revealTemporarily]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!dragStateRef.current.active) return;
      const el = containerRef.current;
      if (!el) return;

      const trackHeight =
        trackRef.current?.clientHeight || Math.max(1, el.clientHeight - 16);
      const usableTrack = Math.max(1, trackHeight - TRACK_PADDING_PX * 2);
      const maxThumbTravel = Math.max(1, usableTrack - metrics.thumbHeight);
      const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);

      const dy = e.clientY - dragStateRef.current.startY;
      el.scrollTop = Math.min(
        maxScroll,
        Math.max(
          0,
          dragStateRef.current.startScrollTop + (dy / maxThumbTravel) * maxScroll
        )
      );
    };

    const onPointerUp = () => {
      if (!dragStateRef.current.active) return;
      dragStateRef.current.active = false;
      setIsDragging(false);
      scheduleHide();
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [containerRef, metrics.thumbHeight, scheduleHide]);

  const handleThumbPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    dragStateRef.current = {
      active: true,
      startY: e.clientY,
      startScrollTop: el.scrollTop,
    };
    setIsDragging(true);
    setVisible(true);
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el || !trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const usableTrack = Math.max(1, rect.height - TRACK_PADDING_PX * 2);
    const clickOffset =
      e.clientY - rect.top - TRACK_PADDING_PX - metrics.thumbHeight / 2;
    const maxThumbTravel = Math.max(1, usableTrack - metrics.thumbHeight);
    const ratio = Math.min(1, Math.max(0, clickOffset / maxThumbTravel));
    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);

    el.scrollTo({ top: ratio * maxScroll, behavior: 'smooth' });
    revealTemporarily();
  };

  return (
    <AutoHideThumbTrack
      metrics={metrics}
      visible={visible}
      isDragging={isDragging}
      isHovered={isHovered}
      trackRef={trackRef}
      onTrackMouseEnter={() => {
        setIsHovered(true);
        setVisible(true);
        if (hideTimerRef.current !== null) {
          window.clearTimeout(hideTimerRef.current);
        }
      }}
      onTrackMouseLeave={() => {
        setIsHovered(false);
        scheduleHide();
      }}
      onTrackPointerDown={handleTrackPointerDown}
      onThumbPointerDown={handleThumbPointerDown}
      className="absolute top-1.5 bottom-1.5 right-0.5 w-3.5 z-20"
      ariaLabel="Form scrollbar"
    />
  );
};
