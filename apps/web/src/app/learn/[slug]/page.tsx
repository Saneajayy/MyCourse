'use client';

import React, { useEffect, useRef, useState, useCallback, use } from 'react';
import Link from 'next/link';
import type Hls from 'hls.js';
import { useAuth } from '../../../context/auth-context';
import { apiClient, ApiError } from '../../../lib/api-client';
import { siteConfig } from '../../../config/site';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Settings,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Check,
  RotateCcw,
  Loader2,
  Lock,
  Folder,
  FolderOpen,
  X,
  ArrowLeft,
  RefreshCw,
  MessageSquare,
} from 'lucide-react';
import { LikeButton } from '../../../components/learn/like-button';
import { CommentsPanel } from '../../../components/learn/comments-panel';

interface LessonProgressItem {
  lessonId: string;
  title: string;
  durationSeconds: number;
  thumbnailUrl?: string | null;
  isFreePreview?: boolean;
  isCompleted: boolean;
  completedAt: string | null;
  lastPositionSeconds: number;
  watchedSeconds: number;
}

interface PublicCoursePayload {
  id: string;
  slug: string;
  title: string;
  sections: Array<{
    id: string;
    title: string;
    position: number;
    lessons: Array<{
      id: string;
      title: string;
      durationSeconds: number;
      thumbnailUrl?: string | null;
      isFreePreview?: boolean;
    }>;
  }>;
}

interface PreviewTokenPayload {
  lessonId: string;
  title: string;
  durationSeconds?: number;
  thumbnailUrl?: string | null;
  token?: string;
  expiresAt: number;
  embedUrl: string;
  playbackUrl: string;
}

interface SectionProgressItem {
  sectionId: string;
  title: string;
  lessons: LessonProgressItem[];
}

interface PlaybackData {
  sessionId: string;
  lessonId: string;
  title: string;
  thumbnailUrl?: string | null;
  durationSeconds: number;
  playbackUrl: string;
  embedUrl: string;
  expiresAt: number;
  watermark: {
    text: string;
    userId: string;
  };
  progress: {
    lastPositionSeconds: number;
    watchedSeconds: number;
    isCompleted: boolean;
  };
}

export default function CoursePlayerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  // Dragger vertical offset state (allows moving video up/down on desktop)
  const [videoOffsetY, setVideoOffsetY] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);
  const [showMobileComments, setShowMobileComments] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const isDraggingRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const canvasRef = useRef<HTMLDivElement>(null);
  const videoWrapperRef = useRef<HTMLDivElement>(null);
  const maxDragOffsetYRef = useRef<number>(100);

  // Sync desktop status & reset offset on mobile
  useEffect(() => {
    const handleResize = () => {
      const desktop = window.innerWidth >= 768;
      setIsDesktop(desktop);
      if (!desktop) {
        setVideoOffsetY(0);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleDragStart = useCallback(
    (e: React.MouseEvent) => {
      if (!isDesktop) return;
      e.preventDefault();
      isDraggingRef.current = true;
      setIsDragging(true);
      dragStartYRef.current = e.clientY;
      dragStartOffsetRef.current = videoOffsetY;

      // Compute exact available vertical travel within visible canvas
      if (canvasRef.current && videoWrapperRef.current) {
        const canvasHeight = canvasRef.current.clientHeight;
        const videoHeight = videoWrapperRef.current.clientHeight;
        maxDragOffsetYRef.current = Math.max(0, canvasHeight - videoHeight - 16);
      } else {
        maxDragOffsetYRef.current = 80;
      }

      document.body.style.cursor = 'grabbing';
      document.body.style.userSelect = 'none';

      const onMouseMove = (moveEvent: MouseEvent) => {
        if (!isDraggingRef.current) return;
        const deltaY = moveEvent.clientY - dragStartYRef.current;
        const nextOffset = Math.max(
          0,
          Math.min(maxDragOffsetYRef.current, dragStartOffsetRef.current + deltaY),
        );
        setVideoOffsetY(nextOffset);
      };

      const onMouseUp = () => {
        isDraggingRef.current = false;
        setIsDragging(false);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    },
    [videoOffsetY, isDesktop],
  );

  const handleTouchDragStart = useCallback(
    (e: React.TouchEvent) => {
      if (!isDesktop) return;
      const touch = e.touches[0];
      if (!touch) return;
      isDraggingRef.current = true;
      setIsDragging(true);
      dragStartYRef.current = touch.clientY;
      dragStartOffsetRef.current = videoOffsetY;

      if (canvasRef.current && videoWrapperRef.current) {
        const canvasHeight = canvasRef.current.clientHeight;
        const videoHeight = videoWrapperRef.current.clientHeight;
        maxDragOffsetYRef.current = Math.max(0, canvasHeight - videoHeight - 16);
      } else {
        maxDragOffsetYRef.current = 80;
      }

      const onTouchMove = (moveEvent: TouchEvent) => {
        const moveTouch = moveEvent.touches[0];
        if (!isDraggingRef.current || !moveTouch) return;
        const deltaY = moveTouch.clientY - dragStartYRef.current;
        const nextOffset = Math.max(
          0,
          Math.min(maxDragOffsetYRef.current, dragStartOffsetRef.current + deltaY),
        );
        setVideoOffsetY(nextOffset);
      };

      const onTouchEnd = () => {
        isDraggingRef.current = false;
        setIsDragging(false);
        window.removeEventListener('touchmove', onTouchMove);
        window.removeEventListener('touchend', onTouchEnd);
      };

      window.addEventListener('touchmove', onTouchMove);
      window.addEventListener('touchend', onTouchEnd);
    },
    [videoOffsetY, isDesktop],
  );

  // Curriculum State
  const [sections, setSections] = useState<SectionProgressItem[]>([]);
  const [courseTitle, setCourseTitle] = useState('Hydraulic System Basics');
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const [curriculumLoading, setCurriculumLoading] = useState(true);
  const [curriculumError, setCurriculumError] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  // Video & Stream State
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const heartbeatTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [playbackData, setPlaybackData] = useState<PlaybackData | null>(null);
  const [streamLoading, setStreamLoading] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [isEvicted, setIsEvicted] = useState(false); // Session takeover by another device
  const [useEmbed, setUseEmbed] = useState(false); // Fallback to verified Bunny Embed iframe if CDN HLS has referrer/token restriction
  const [hasStartedWatching, setHasStartedWatching] = useState<boolean>(false);

  // Player Controls State
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [qualityLevels, setQualityLevels] = useState<{ id: number; label: string }[]>([]);
  const [currentQuality, setCurrentQuality] = useState<number>(-1); // -1 = Auto
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [settingsView, setSettingsView] = useState<'main' | 'quality' | 'speed'>('main');
  const [areControlsVisible, setAreControlsVisible] = useState(true);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Double-tap / double-click seeking state and refs
  const [seekFeedback, setSeekFeedback] = useState<{
    direction: 'forward' | 'backward';
    amount: number;
  } | null>(null);
  const clickTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastClickTimeRef = useRef<number>(0);
  const lastClickSideRef = useRef<'left' | 'right' | null>(null);
  const seekFeedbackTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);
      if (seekFeedbackTimeoutRef.current) clearTimeout(seekFeedbackTimeoutRef.current);
    };
  }, []);

  // Quick preview support for testing eviction and error UI (?test_evicted=true, ?test_error=true)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('test_evicted') === 'true') {
        setIsEvicted(true);
      }
      if (params.get('test_error') === 'true') {
        setStreamError(
          'The video playback failed due to a network interruption. Please try again.',
        );
      }
    }
  }, []);

  // 1. Fetch Course Curriculum (enrolled progress if entitled, otherwise public catalog with free preview)
  const fetchCurriculum = useCallback(async () => {
    const applyLoadedSections = (data: SectionProgressItem[], enrolled: boolean) => {
      setSections(data);
      setIsEnrolled(enrolled);
      setCurriculumError(null);

      // Initialize all sections as expanded by default
      setExpandedSections((prev) => {
        if (Object.keys(prev).length > 0) return prev;
        const initial: Record<string, boolean> = {};
        data.forEach((s) => {
          initial[s.sectionId] = true;
        });
        return initial;
      });

      // Pick default lesson only when none is selected yet
      setSelectedLessonId((prev) => {
        if (prev || data.length === 0) return prev;
        let candidateId: string | null = null;
        if (enrolled) {
          for (const sec of data) {
            const uncompleted = sec.lessons.find((l) => !l.isCompleted);
            if (uncompleted) {
              candidateId = uncompleted.lessonId;
              break;
            }
          }
        } else {
          // For guests / non-enrolled users, land directly on the first free preview lesson
          for (const sec of data) {
            const freeLesson = sec.lessons.find((l) => l.isFreePreview);
            if (freeLesson) {
              candidateId = freeLesson.lessonId;
              break;
            }
          }
        }
        if (!candidateId && data[0]?.lessons[0]) {
          candidateId = data[0].lessons[0].lessonId;
        }
        return candidateId;
      });
    };

    try {
      if (isAuthenticated) {
        try {
          const data = await apiClient<SectionProgressItem[]>(`/courses/${slug}/progress`);
          applyLoadedSections(data, true);
          return;
        } catch (err: unknown) {
          // If not enrolled (403) or expired session (401), gracefully fall back to public preview catalog
          if (!(err instanceof ApiError && (err.status === 403 || err.status === 401))) {
            throw err;
          }
        }
      }

      const publicCourse = await apiClient<PublicCoursePayload>(`/courses/${slug}`, {
        skipAuth: true,
      });
      if (publicCourse.title) {
        setCourseTitle(publicCourse.title);
      }
      const mappedSections: SectionProgressItem[] = (publicCourse.sections || []).map((sec) => ({
        sectionId: sec.id,
        title: sec.title,
        lessons: (sec.lessons || []).map((l) => ({
          lessonId: l.id,
          title: l.title,
          durationSeconds: l.durationSeconds,
          thumbnailUrl: l.thumbnailUrl ?? null,
          isFreePreview: Boolean(l.isFreePreview),
          isCompleted: false,
          completedAt: null,
          lastPositionSeconds: 0,
          watchedSeconds: 0,
        })),
      }));
      applyLoadedSections(mappedSections, false);
    } catch (err: unknown) {
      setCurriculumError(err instanceof Error ? err.message : 'Failed to load course lessons');
    } finally {
      setCurriculumLoading(false);
    }
  }, [slug, isAuthenticated]);

  // Ensure the section containing the active lesson is always expanded
  useEffect(() => {
    if (!selectedLessonId || sections.length === 0) return;
    const currentSection = sections.find((s) =>
      s.lessons.some((l) => l.lessonId === selectedLessonId),
    );
    if (currentSection && !expandedSections[currentSection.sectionId]) {
      setExpandedSections((prev) => ({
        ...prev,
        [currentSection.sectionId]: true,
      }));
    }
  }, [selectedLessonId, sections]);

  // Accordion toggle helpers
  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  useEffect(() => {
    if (!authLoading) {
      fetchCurriculum();
    }
  }, [authLoading, fetchCurriculum]);

  // 2. Fetch Playback Token & Start HLS Stream
  const loadLessonStream = useCallback(
    async (lessonId: string) => {
      setStreamLoading(true);
      setStreamError(null);
      setIsEvicted(false);

      try {
        if (isEnrolled) {
          const data = await apiClient<PlaybackData>(`/lessons/${lessonId}/playback`, {
            method: 'POST',
          });
          setPlaybackData(data);
        } else {
          const preview = await apiClient<PreviewTokenPayload>(
            `/courses/${slug}/lessons/${lessonId}/preview-token`,
            { skipAuth: true },
          );
          setPlaybackData({
            sessionId: '',
            lessonId: preview.lessonId,
            title: preview.title,
            thumbnailUrl: preview.thumbnailUrl ?? null,
            durationSeconds: preview.durationSeconds ?? 0,
            playbackUrl: preview.playbackUrl,
            embedUrl: preview.embedUrl,
            expiresAt: preview.expiresAt,
            watermark: {
              text: 'FREE PREVIEW',
              userId: '',
            },
            progress: {
              lastPositionSeconds: 0,
              watchedSeconds: 0,
              isCompleted: false,
            },
          });
        }
      } catch (err: unknown) {
        if (err instanceof ApiError && err.code === 'STREAM_SESSION_TERMINATED') {
          setIsEvicted(true);
        } else {
          setStreamError(err instanceof Error ? err.message : 'Failed to initialize video player');
        }
      } finally {
        setStreamLoading(false);
      }
    },
    [isEnrolled, slug],
  );

  const handleStartWatching = useCallback(() => {
    const activeLesson = sections
      .flatMap((s) => s.lessons)
      .find((l) => l.lessonId === selectedLessonId);
    if (!isEnrolled && !activeLesson?.isFreePreview) {
      return;
    }
    setHasStartedWatching(true);
    if (selectedLessonId) {
      loadLessonStream(selectedLessonId);
    }
  }, [selectedLessonId, loadLessonStream, isEnrolled, sections]);

  const handleSelectLesson = useCallback(
    (newLessonId: string) => {
      if (newLessonId === selectedLessonId) return;

      // 1. Pause video immediately
      if (videoRef.current) {
        videoRef.current.pause();
      }

      // 2. Destroy active HLS instance
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }

      // 3. Reset player & viewing states so the new lesson displays its thumbnail & glassy play button
      setHasStartedWatching(false);
      setIsPlaying(false);
      setPlaybackData(null);
      setCurrentTime(0);
      setDuration(0);
      setStreamError(null);
      setIsEvicted(false);
      setAreControlsVisible(true);
      setShowSettingsMenu(false);

      // 4. Update selected lesson ID
      setSelectedLessonId(newLessonId);
    },
    [selectedLessonId],
  );

  // 4. Initialize Hls.js dynamically on video element
  useEffect(() => {
    if (useEmbed || !playbackData || !videoRef.current) return;

    const video = videoRef.current;
    const url = playbackData.playbackUrl;
    let hlsInstance: Hls | null = null;
    let isCancelled = false;

    async function initPlayer() {
      try {
        const { default: HlsClass } = await import('hls.js');
        if (isCancelled || !videoRef.current) return;

        const isHls = url.includes('.m3u8');

        if (HlsClass.isSupported() && isHls) {
          const hls = new HlsClass({
            enableWorker: true,
            lowLatencyMode: false,
            backBufferLength: 90,
          });

          hlsRef.current = hls;
          hlsInstance = hls;
          hls.loadSource(url);
          hls.attachMedia(video);

          hls.on(HlsClass.Events.MANIFEST_PARSED, (_event, data) => {
            // Extract available quality levels
            const levels = data.levels.map((lvl, index) => ({
              id: index,
              label: `${lvl.height}p`,
            }));
            setQualityLevels(levels);

            // Resume from saved position if > 5 seconds
            const resumePos = playbackData?.progress?.lastPositionSeconds ?? 0;
            if (resumePos > 5 && resumePos < (video.duration || 99999)) {
              video.currentTime = resumePos;
            }

            video.play().catch(() => setIsPlaying(false));
          });

          hls.on(HlsClass.Events.ERROR, (_event, errData) => {
            if (errData.fatal) {
              switch (errData.type) {
                case HlsClass.ErrorTypes.NETWORK_ERROR:
                  console.warn(
                    'Direct HLS network error (403/CORS); falling back to verified Bunny Embed Player',
                  );
                  hls.destroy();
                  hlsRef.current = null;
                  if (playbackData?.embedUrl) {
                    setUseEmbed(true);
                  } else {
                    setStreamError('Network error loading stream. Please check connection.');
                  }
                  break;
                case HlsClass.ErrorTypes.MEDIA_ERROR:
                  hls.recoverMediaError();
                  break;
                default:
                  hls.destroy();
                  hlsRef.current = null;
                  if (playbackData?.embedUrl) {
                    setUseEmbed(true);
                  } else {
                    setStreamError('Media playback error. Please retry.');
                  }
                  break;
              }
            }
          });
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = url;
          const resumePos = playbackData?.progress?.lastPositionSeconds ?? 0;
          if (resumePos > 5) {
            video.currentTime = resumePos;
          }
          video.play().catch(() => setIsPlaying(false));
        } else {
          // Direct fallback for non-HLS or browsers natively supporting the source
          video.src = url;
          video.play().catch(() => setIsPlaying(false));
        }
      } catch (err) {
        console.error('Failed to load HLS playback library', err);
        setStreamError('Failed to initialize playback engine.');
      }
    }

    initPlayer();

    return () => {
      isCancelled = true;
      if (hlsInstance) {
        hlsInstance.destroy();
        hlsRef.current = null;
      }
      if (video) {
        video.src = '';
      }
    };
  }, [playbackData, selectedLessonId, loadLessonStream, useEmbed]);

  // 5. Heartbeat loop (every 20s) - keeps session alive in Redis even when paused (enrolled only)
  useEffect(() => {
    if (!isEnrolled || !playbackData || !playbackData.sessionId || !selectedLessonId) return;

    const interval = setInterval(async () => {
      const video = videoRef.current;
      const curPos = video ? Math.floor(video.currentTime) : Math.floor(currentTime);
      const curDur = Math.floor(video?.duration || duration || playbackData.durationSeconds);
      const isCurrentlyPlaying = video ? !video.paused : isPlaying;

      try {
        await apiClient(`/lessons/${selectedLessonId}/heartbeat`, {
          method: 'POST',
          body: JSON.stringify({
            sessionId: playbackData.sessionId,
            positionSeconds: curPos,
            durationSeconds: curDur,
            watchedSeconds: curPos,
            isPlaying: isCurrentlyPlaying,
            state: isCurrentlyPlaying ? 'playing' : 'paused',
          }),
        });
      } catch (err: unknown) {
        if (err instanceof ApiError && err.code === 'STREAM_SESSION_TERMINATED') {
          setIsEvicted(true);
          if (videoRef.current) {
            videoRef.current.pause();
          }
        }
      }
    }, 20000);

    heartbeatTimerRef.current = interval;

    return () => {
      clearInterval(interval);
      heartbeatTimerRef.current = null;
    };
  }, [isEnrolled, playbackData, selectedLessonId, currentTime, duration, isPlaying]);

  // 5b. Listen for Player.js postMessage events from Bunny Embed iframe
  useEffect(() => {
    if (!useEmbed || !playbackData) return;

    function handlePlayerMessage(event: MessageEvent) {
      if (typeof event.origin === 'string' && !event.origin.includes('mediadelivery.net')) return;
      try {
        const payload = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (!payload) return;

        const eventType = payload.event || payload.method;
        if (eventType === 'timeupdate') {
          const val = payload.value || payload.data;
          if (val?.seconds !== undefined) setCurrentTime(val.seconds);
          if (val?.duration !== undefined) setDuration(val.duration);
        } else if (eventType === 'play') {
          setIsPlaying(true);
        } else if (eventType === 'pause') {
          setIsPlaying(false);
        } else if (eventType === 'ended') {
          setIsPlaying(false);
          if (isEnrolled && selectedLessonId) {
            setSections((prev) =>
              prev.map((sec) => ({
                ...sec,
                lessons: sec.lessons.map((l) =>
                  l.lessonId === selectedLessonId ? { ...l, isCompleted: true } : l,
                ),
              })),
            );
            if (playbackData?.sessionId) {
              apiClient(`/lessons/${selectedLessonId}/heartbeat`, {
                method: 'POST',
                body: JSON.stringify({
                  sessionId: playbackData.sessionId,
                  positionSeconds: Math.floor(duration || playbackData.durationSeconds),
                  durationSeconds: Math.floor(duration || playbackData.durationSeconds),
                  watchedSeconds: Math.floor(duration || playbackData.durationSeconds),
                  isPlaying: false,
                  state: 'completed',
                }),
              }).catch(() => {});
            }
            fetchCurriculum();
          }
        }
      } catch {
        // Ignore non-JSON or unrelated messages
      }
    }

    window.addEventListener('message', handlePlayerMessage);
    return () => {
      window.removeEventListener('message', handlePlayerMessage);
    };
  }, [useEmbed, isEnrolled, playbackData, selectedLessonId, duration, fetchCurriculum]);

  // 6. Player Control Handlers & Auto-hide Timer
  const resetControlsTimeout = useCallback(() => {
    setAreControlsVisible(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        setAreControlsVisible(false);
        setShowSettingsMenu(false);
      }, 3000);
    }
  }, [isPlaying]);

  useEffect(() => {
    resetControlsTimeout();
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isPlaying, resetControlsTimeout]);

  const togglePlay = useCallback(() => {
    if (!hasStartedWatching) {
      handleStartWatching();
      return;
    }
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().catch((err) => {
        console.warn('Video playback play() promise rejected:', err);
      });
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  }, [hasStartedWatching, handleStartWatching]);

  const handleVideoClick = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      // 1. If settings menu is open, dismiss it immediately without delay
      if (showSettingsMenu) {
        setShowSettingsMenu(false);
        resetControlsTimeout();
        return;
      }

      const now = Date.now();
      const timeDiff = now - lastClickTimeRef.current;
      const container = containerRef.current || (e.currentTarget as HTMLElement);
      const rect = container.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const isRightHalf = clickX > rect.width / 2;
      const side: 'left' | 'right' = isRightHalf ? 'right' : 'left';

      // 2. Check for double-click / double-tap (within 350ms on the same side)
      if (timeDiff < 350 && lastClickSideRef.current === side) {
        // Clear pending single-click action
        if (clickTimeoutRef.current) {
          clearTimeout(clickTimeoutRef.current);
          clickTimeoutRef.current = null;
        }
        lastClickTimeRef.current = now;

        // Perform 10-second seek
        const delta = side === 'right' ? 10 : -10;
        if (videoRef.current) {
          const video = videoRef.current;
          const current = video.currentTime;
          const dur = video.duration || 99999;
          const target = Math.max(0, Math.min(dur, current + delta));
          video.currentTime = target;
          setCurrentTime(target);
        }

        // Show animated feedback badge (accumulates if tapped repeatedly)
        setSeekFeedback((prev) => {
          const currentAmount =
            prev && prev.direction === (side === 'right' ? 'forward' : 'backward')
              ? prev.amount + 10
              : 10;
          return {
            direction: side === 'right' ? 'forward' : 'backward',
            amount: currentAmount,
          };
        });

        if (seekFeedbackTimeoutRef.current) {
          clearTimeout(seekFeedbackTimeoutRef.current);
        }
        seekFeedbackTimeoutRef.current = setTimeout(() => {
          setSeekFeedback(null);
          lastClickTimeRef.current = 0;
          lastClickSideRef.current = null;
        }, 700);

        resetControlsTimeout();
        return;
      }

      // 3. First tap: record timestamp & side, wait 260ms to see if a second tap follows
      lastClickTimeRef.current = now;
      lastClickSideRef.current = side;

      if (clickTimeoutRef.current) {
        clearTimeout(clickTimeoutRef.current);
      }

      clickTimeoutRef.current = setTimeout(() => {
        clickTimeoutRef.current = null;
        lastClickTimeRef.current = 0;
        lastClickSideRef.current = null;

        // Single Click Action:
        if (!areControlsVisible) {
          resetControlsTimeout();
          return;
        }

        if (isPlaying) {
          setAreControlsVisible(false);
          if (controlsTimeoutRef.current) {
            clearTimeout(controlsTimeoutRef.current);
          }
          return;
        }

        togglePlay();
      }, 260);
    },
    [showSettingsMenu, areControlsVisible, isPlaying, resetControlsTimeout, togglePlay],
  );

  const toggleMute = useCallback(() => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  }, []);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const pos = parseFloat(e.target.value);
    setCurrentTime(pos);
    if (videoRef.current) {
      videoRef.current.currentTime = pos;
    }
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackRate(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
    setShowSettingsMenu(false);
    resetControlsTimeout();
  };

  const handleQualityChange = (levelId: number) => {
    setCurrentQuality(levelId);
    if (hlsRef.current) {
      hlsRef.current.currentLevel = levelId;
    }
    setShowSettingsMenu(false);
    resetControlsTimeout();
  };

  // Fullscreen Handler: Native fullscreen on mobile (landscape video) & desktop (container), with in-page fallback
  const toggleCustomFullscreen = useCallback(async () => {
    const video = videoRef.current;
    const container = containerRef.current;

    // 1. Check if browser is in native fullscreen mode
    const doc = typeof document !== 'undefined' ? (document as any) : null;
    const isDocFullscreen = Boolean(
      doc &&
      (doc.fullscreenElement ||
        doc.webkitFullscreenElement ||
        doc.mozFullScreenElement ||
        doc.msFullscreenElement),
    );

    // If currently in native fullscreen, exit it
    if (isDocFullscreen && doc) {
      try {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        } else if (doc.mozCancelFullScreen) {
          await doc.mozCancelFullScreen();
        } else if (doc.msExitFullscreen) {
          await doc.msExitFullscreen();
        }
      } catch (err) {
        console.warn('Error exiting native fullscreen:', err);
      }
      setIsFullscreen(false);
      return;
    }

    // If currently in in-page fallback fullscreen, exit it
    if (isFullscreen) {
      setIsFullscreen(false);
      return;
    }

    // 2. Detect mobile device
    const isTouchOrMobile =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 768);

    const isIOS =
      typeof navigator !== 'undefined' &&
      (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

    // 3. On iOS: Use WebKit native video player (triggers landscape hardware playback)
    if (isIOS && video && typeof (video as any).webkitEnterFullscreen === 'function') {
      try {
        (video as any).webkitEnterFullscreen();
        return;
      } catch (err) {
        console.warn('iOS webkitEnterFullscreen failed, falling back:', err);
      }
    }

    // 4. On Android / Mobile: Prefer video element fullscreen to trigger auto-rotation to landscape
    if (isTouchOrMobile && video) {
      try {
        if (video.requestFullscreen) {
          await video.requestFullscreen();
          setIsFullscreen(true);
        } else if ((video as any).webkitRequestFullscreen) {
          await (video as any).webkitRequestFullscreen();
          setIsFullscreen(true);
        } else if (typeof (video as any).webkitEnterFullscreen === 'function') {
          (video as any).webkitEnterFullscreen();
          return;
        }

        // Try locking orientation to landscape
        if (typeof screen !== 'undefined' && screen.orientation && 'lock' in screen.orientation) {
          try {
            await (screen.orientation as any).lock('landscape');
          } catch {
            // Screen orientation lock is optional
          }
        }
        return;
      } catch (err) {
        console.warn('Mobile video requestFullscreen failed, attempting container:', err);
      }
    }

    // 5. Desktop: Use Fullscreen API on containerRef to keep custom controls visible
    const target = container ?? video;
    if (target) {
      try {
        if (target.requestFullscreen) {
          await target.requestFullscreen();
          setIsFullscreen(true);
          return;
        } else if ((target as any).webkitRequestFullscreen) {
          await (target as any).webkitRequestFullscreen();
          setIsFullscreen(true);
          return;
        } else if ((target as any).mozRequestFullScreen) {
          await (target as any).mozRequestFullScreen();
          setIsFullscreen(true);
          return;
        } else if ((target as any).msRequestFullscreen) {
          await (target as any).msRequestFullscreen();
          setIsFullscreen(true);
          return;
        }
      } catch (err) {
        console.warn('Container requestFullscreen failed, falling back to in-page mode:', err);
      }
    }

    // 6. Fallback: In-page fullscreen with close button
    setIsFullscreen((prev) => !prev);
  }, [isFullscreen]);

  // Synchronize fullscreen state with browser / native player events
  useEffect(() => {
    const handleFullscreenChange = () => {
      const doc = typeof document !== 'undefined' ? (document as any) : null;
      const isDocFullscreen = Boolean(
        doc &&
        (doc.fullscreenElement ||
          doc.webkitFullscreenElement ||
          doc.mozFullScreenElement ||
          doc.msFullscreenElement),
      );
      setIsFullscreen(isDocFullscreen);
    };

    const video = videoRef.current;
    const handleWebkitBegin = () => setIsFullscreen(true);
    const handleWebkitEnd = () => setIsFullscreen(false);

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    if (video) {
      video.addEventListener('webkitbeginfullscreen', handleWebkitBegin);
      video.addEventListener('webkitendfullscreen', handleWebkitEnd);
    }

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);

      if (video) {
        video.removeEventListener('webkitbeginfullscreen', handleWebkitBegin);
        video.removeEventListener('webkitendfullscreen', handleWebkitEnd);
      }
    };
  }, []);

  // Prevent background document scroll, reset scroll offset, and eliminate mobile WebKit touch hit-test offset bug
  useEffect(() => {
    // 1. Force the window scroll to top immediately (instant, overriding any smooth scroll)
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    const originalHtmlOverflow = document.documentElement.style.overflow;
    const originalBodyOverflow = document.body.style.overflow;
    const originalBodyPosition = document.body.style.position;
    const originalBodyTop = document.body.style.top;
    const originalBodyLeft = document.body.style.left;
    const originalBodyWidth = document.body.style.width;
    const originalBodyHeight = document.body.style.height;

    // Standard iOS Safari lock: fix body at (0, 0)
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = '0px';
    document.body.style.left = '0px';
    document.body.style.width = '100%';
    document.body.style.height = '100%';

    return () => {
      document.documentElement.style.overflow = originalHtmlOverflow;
      document.body.style.overflow = originalBodyOverflow;
      document.body.style.position = originalBodyPosition;
      document.body.style.top = originalBodyTop;
      document.body.style.left = originalBodyLeft;
      document.body.style.width = originalBodyWidth;
      document.body.style.height = originalBodyHeight;
    };
  }, []);

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts if focus is in an input
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement
      ) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          break;
        case 'arrowleft':
        case 'j':
          e.preventDefault();
          if (videoRef.current) {
            videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 5);
          }
          break;
        case 'arrowright':
        case 'l':
          e.preventDefault();
          if (videoRef.current) {
            videoRef.current.currentTime = Math.min(
              videoRef.current.duration || 99999,
              videoRef.current.currentTime + 5,
            );
          }
          break;
        case 'm':
          e.preventDefault();
          toggleMute();
          break;
        case 'f':
          e.preventDefault();
          toggleCustomFullscreen();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay, toggleMute, toggleCustomFullscreen]);

  const allFlattenedLessons = sections.flatMap((s) => s.lessons);
  const currentLessonIndex = allFlattenedLessons.findIndex((l) => l.lessonId === selectedLessonId);
  const currentLesson = allFlattenedLessons[currentLessonIndex];
  const hasPrevLesson = currentLessonIndex > 0;
  const hasNextLesson =
    currentLessonIndex >= 0 && currentLessonIndex < allFlattenedLessons.length - 1;

  const currentLessonTitle = currentLesson?.title || playbackData?.title || 'Video Lesson';
  const rawThumbnailUrl =
    currentLesson?.thumbnailUrl ||
    playbackData?.thumbnailUrl ||
    (currentLesson?.lessonId
      ? `/api/v1/courses/${slug}/lessons/${currentLesson.lessonId}/thumbnail`
      : null);
  const activeThumbnailUrl = rawThumbnailUrl
    ? rawThumbnailUrl.startsWith('/api/v1/')
      ? `${siteConfig.urls.api}${rawThumbnailUrl}`
      : rawThumbnailUrl
    : null;

  const totalLessons = sections.reduce((acc, s) => acc + s.lessons.length, 0);
  const totalCompletedLessons = sections.reduce(
    (acc, s) => acc + s.lessons.filter((l) => l.isCompleted).length,
    0,
  );

  // Navigate to Previous Lesson
  const handlePrevLesson = useCallback(() => {
    if (currentLessonIndex > 0) {
      const prev = allFlattenedLessons[currentLessonIndex - 1];
      if (prev) {
        handleSelectLesson(prev.lessonId);
      }
    }
  }, [currentLessonIndex, allFlattenedLessons, handleSelectLesson]);

  // Navigate to Next Lesson
  const handleNextLesson = useCallback(() => {
    if (currentLessonIndex >= 0 && currentLessonIndex < allFlattenedLessons.length - 1) {
      const next = allFlattenedLessons[currentLessonIndex + 1];
      if (next) {
        handleSelectLesson(next.lessonId);
      }
    }
  }, [currentLessonIndex, allFlattenedLessons, handleSelectLesson]);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = Math.floor(secs % 60);
    return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
  };

  if (curriculumError) {
    return (
      <div className="fixed inset-0 w-full h-[100dvh] bg-black text-white flex flex-col items-center justify-center p-6 text-center select-none font-satoshi z-50">
        <div className="max-w-md w-full space-y-4">
          <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5 stroke-[2.2]" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Access Restricted
            </h1>
            <p className="text-xs sm:text-sm text-[#c2c4cc] leading-relaxed">
              {curriculumError || 'You do not have an active enrollment for this course.'}
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
            <Link
              href="/#pricing"
              className="w-full sm:w-auto h-10 px-5 bg-white hover:bg-neutral-200 active:bg-neutral-300 text-black font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              <span>Enroll Now &rarr;</span>
            </Link>
            <Link
              href="/dashboard"
              className="w-full sm:w-auto h-10 px-4 rounded-lg border border-white/[0.08] hover:border-white/[0.14] bg-[#1b1c20] hover:bg-[#22242a] text-[#c2c4cc] hover:text-white text-xs font-medium flex items-center justify-center transition-colors"
            >
              Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isPageLoading = authLoading || curriculumLoading;
  const isCurrentLessonLocked =
    !isPageLoading && !isEnrolled && Boolean(currentLesson) && !currentLesson?.isFreePreview;
  const backHref = isAuthenticated ? '/dashboard' : '/';
  const loginHref = `/login?redirect=${encodeURIComponent(`/learn/${slug}`)}`;

  return (
    <div className="fixed inset-0 w-full h-[100dvh] max-h-[100dvh] bg-black text-white p-2.5 sm:p-3 overflow-hidden font-satoshi select-none z-10 flex flex-col md:flex-row gap-2.5 sm:gap-3">
      {/* ============================================================== */}
      {/* 1. LEFT CARD: SYLLABUS                                        */}
      {/* ============================================================== */}
      <aside className="w-full flex-1 min-h-0 md:flex-none md:w-72 lg:w-80 md:h-full md:shrink-0 bg-[#101012] rounded-xl flex flex-col overflow-hidden order-2 md:order-1 relative">
        {/* Mobile Comments: overlays only the syllabus card on mobile so the video stays visible */}
        {showMobileComments && selectedLessonId && (
          <div className="absolute inset-0 z-20 bg-[#101012] rounded-xl flex flex-col md:hidden animate-in fade-in duration-200">
            <CommentsPanel
              lessonId={selectedLessonId}
              lessonTitle={currentLessonTitle}
              isEnrolled={isEnrolled}
              courseSlug={slug}
              onClose={() => setShowMobileComments(false)}
              className="border-0 rounded-xl h-full"
            />
          </div>
        )}

        {/* Brand Logo: Top Left Corner HYDRO BASICS */}
        <div className="px-5 py-3.5 flex items-center justify-between shrink-0">
          <Link
            href={backHref}
            className="font-reddit flex flex-col select-none group"
            title={isAuthenticated ? 'Back to Dashboard' : 'Back to Home'}
          >
            <span className="font-reddit font-extrabold text-[15px] sm:text-[16px] text-white leading-[1.05] tracking-wider uppercase group-hover:text-white/80 transition-colors">
              HYDRO
            </span>
            <span className="font-reddit font-extrabold text-[15px] sm:text-[16px] text-white leading-[1.05] tracking-wider uppercase group-hover:text-white/80 transition-colors">
              BASICS
            </span>
          </Link>
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-wider text-[#c2c4cc]/70 hover:text-white transition-colors"
            title={isAuthenticated ? 'Back to Dashboard' : 'Back to Home'}
          >
            <ArrowLeft className="w-3 h-3" />
            <span>{isAuthenticated ? 'Courses' : 'Home'}</span>
          </Link>
        </div>

        {/* Thin Stroke Separation Line */}
        <div className="border-b border-white/[0.08] w-full shrink-0" />

        {/* Small Name of Course (without separation line below it) */}
        <div className="px-5 pt-3.5 pb-2 flex items-center justify-between shrink-0">
          {isPageLoading ? (
            <>
              <div className="h-3.5 w-32 bg-white/10 rounded animate-pulse" />
              <div className="h-3 w-8 bg-white/10 rounded animate-pulse" />
            </>
          ) : (
            <>
              <span className="text-[12px] font-medium text-[#c2c4cc] truncate">{courseTitle}</span>
              <span className="text-[11px] font-mono text-[#c2c4cc]/50 shrink-0 ml-2">
                {isEnrolled
                  ? `${totalCompletedLessons}/${totalLessons}`
                  : `${totalLessons} lessons`}
              </span>
            </>
          )}
        </div>

        {/* Scrollable Modules & Connected Lessons List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-2 pb-4 space-y-1">
          {isPageLoading ? (
            <div className="space-y-4 px-2 pt-2 animate-pulse">
              {[1, 2, 3].map((m) => (
                <div key={m} className="space-y-2">
                  <div className="flex items-center gap-2.5 px-3 py-2">
                    <div className="w-4 h-4 bg-white/10 rounded shrink-0" />
                    <div className="h-3.5 bg-white/10 rounded w-3/5" />
                  </div>
                  <div className="pl-6 space-y-1.5">
                    <div className="h-9 bg-white/5 rounded-xl border border-white/5" />
                    <div className="h-9 bg-white/5 rounded-xl border border-white/5 opacity-60" />
                    <div className="h-9 bg-white/5 rounded-xl border border-white/5 opacity-40" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            sections.map((section, sIdx) => {
              const isExpanded = expandedSections[section.sectionId] ?? true;
              const completedCount = section.lessons.filter((l) => l.isCompleted).length;
              const isModuleCompleted =
                section.lessons.length > 0 && completedCount === section.lessons.length;

              return (
                <div key={section.sectionId} className="w-full">
                  {/* Module Header Button: directly module name, folder icon, chevron */}
                  <button
                    type="button"
                    onClick={() => toggleSection(section.sectionId)}
                    className="w-full text-left px-3 py-2 text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer select-none hover:bg-white/[0.04] text-[#c2c4cc] hover:text-white flex items-center justify-between gap-2 rounded-md"
                    aria-expanded={isExpanded}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      {isExpanded ? (
                        <FolderOpen className="w-4 h-4 text-white/90 shrink-0" />
                      ) : (
                        <Folder className="w-4 h-4 text-[#c2c4cc] shrink-0" />
                      )}
                      <span className="leading-tight font-medium whitespace-normal break-words">
                        {section.title.replace(/^Module\s*\d+\s*[-:–]?\s*/i, '')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 text-[#c2c4cc]/60">
                      {isModuleCompleted && (
                        <div
                          className="w-4 h-4 rounded-none bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0"
                          title="Module Completed"
                        >
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                      )}
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180 text-white/80' : 'text-[#c2c4cc]/40'
                        }`}
                      />
                    </div>
                  </button>

                  {/* Tree connecting lines bending to each lesson title */}
                  {isExpanded && (
                    <div className="w-full pl-3.5 pr-1 py-1">
                      {(() => {
                        const activeLessonIdx = section.lessons.findIndex(
                          (l) => l.lessonId === selectedLessonId,
                        );

                        return section.lessons.map((lesson, lIdx) => {
                          const isLast = lIdx === section.lessons.length - 1;
                          const isCurrent = lesson.lessonId === selectedLessonId;
                          const isAboveActive = activeLessonIdx !== -1 && lIdx < activeLessonIdx;

                          return (
                            <div key={lesson.lessonId} className="relative flex items-center py-1">
                              {/* Tree branch line: Single continuous non-overlapping stem */}
                              <div className="absolute left-[7px] top-0 bottom-0 w-3.5 pointer-events-none">
                                {/* Top vertical entry + curved L-bend into lesson title */}
                                <div
                                  className={`absolute left-0 ${
                                    lIdx === 0 ? '-top-2 h-[27px]' : 'top-0 h-[19px]'
                                  } w-3.5 border-b border-l rounded-bl-[6px] ${
                                    isCurrent
                                      ? 'border-l-white border-b-white'
                                      : isAboveActive
                                        ? 'border-l-white border-b-white/15'
                                        : 'border-l-white/15 border-b-white/15'
                                  } transition-colors`}
                                />

                                {/* Bottom continuing vertical stem */}
                                {!isLast && (
                                  <div
                                    className={`absolute left-0 top-[19px] bottom-0 w-px ${
                                      isAboveActive ? 'bg-white' : 'bg-white/15'
                                    } transition-colors`}
                                  />
                                )}
                              </div>

                              {/* Lesson Button: Faded grey tab when clicked */}
                              <button
                                type="button"
                                onClick={() => handleSelectLesson(lesson.lessonId)}
                                className={`ml-5 w-full text-left px-3 py-2 flex flex-col justify-center transition-all cursor-pointer select-none rounded-xl group ${
                                  isCurrent
                                    ? 'bg-[#1f2023] text-white shadow-xs'
                                    : 'bg-transparent hover:bg-white/[0.04] text-[#c2c4cc] hover:text-white'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2 w-full">
                                  <span
                                    className={`text-[12px] sm:text-[13px] leading-snug whitespace-normal break-words ${
                                      isCurrent
                                        ? 'font-semibold text-white'
                                        : 'font-normal text-[#c2c4cc] group-hover:text-white'
                                    }`}
                                  >
                                    {lesson.title}
                                  </span>
                                  {isEnrolled && lesson.isCompleted ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 stroke-[2.5] mt-0.5" />
                                  ) : !isEnrolled && lesson.isFreePreview ? (
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-[4px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[9.5px] font-semibold tracking-wider uppercase leading-none shrink-0 mt-0.5">
                                      FREE
                                    </span>
                                  ) : !isEnrolled && !lesson.isFreePreview ? (
                                    <Lock className="w-3 h-3 text-white/35 shrink-0 stroke-[2] mt-1" />
                                  ) : null}
                                </div>
                                {lesson.durationSeconds > 0 && (
                                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#c2c4cc]/50 mt-1">
                                    <Play className="w-2.5 h-2.5 fill-none stroke-[2] text-[#c2c4cc]/50 shrink-0" />
                                    <span>{Math.round(lesson.durationSeconds / 60)} min</span>
                                  </div>
                                )}
                              </button>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  )}

                  {/* Separation line after each module */}
                  {sIdx < sections.length - 1 && (
                    <div className="border-b border-white/[0.08] mt-2.5 mb-1.5 mx-1" />
                  )}
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* ============================================================== */}
      {/* 2. CENTER CARD: VIDEO PLAYER & BOTTOM CONTROLS                 */}
      {/* ============================================================== */}
      <main className="w-full h-auto shrink-0 md:flex-1 md:h-full md:min-w-0 bg-[#101012] rounded-xl flex flex-col overflow-hidden relative order-1 md:order-2">
        {/* Top Header Bar: Clean Lesson Title */}
        <div className="h-12 px-5 border-b border-white/[0.08] flex items-center justify-between shrink-0 bg-[#101012]">
          {isPageLoading ? (
            <div className="h-4 w-44 bg-white/10 rounded animate-pulse" />
          ) : (
            <h1 className="text-sm sm:text-[15px] font-bold text-white truncate">
              {currentLessonTitle}
            </h1>
          )}

          <div className="flex items-center gap-2 shrink-0">
            {!isPageLoading && !isCurrentLessonLocked && playbackData?.embedUrl && (
              <button
                type="button"
                onClick={() => setUseEmbed((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/5 hover:bg-white/10 text-white/80 border border-white/15 text-[11px] font-mono font-medium rounded-md transition-colors cursor-pointer"
                title="Switch between Direct HLS Player and Bunny Embed Player"
              >
                <RefreshCw className="w-3 h-3 text-white/50" />
                <span>{useEmbed ? 'Embed' : 'Direct'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Video Canvas Area with Attached Dragger (Desktop) */}
        <div
          ref={canvasRef}
          className="w-full flex flex-col items-center justify-start p-3 sm:p-3.5 md:p-3 md:sm:p-4 overflow-hidden relative shrink-0 md:flex-1 md:min-h-0"
        >
          {/* Video Player Frame with Vertical Drag Offset & Attached Dragger Handle */}
          <div
            ref={videoWrapperRef}
            style={{ transform: isDesktop ? `translateY(${videoOffsetY}px)` : undefined }}
            className="w-full max-w-5xl md:max-w-6xl xl:max-w-7xl 2xl:max-w-[1500px] md:transition-transform md:duration-75 md:ease-out flex flex-col items-center shrink-0"
          >
            {/* Dragger Tab attached directly to the top edge of the video frame (Desktop only) */}
            {!isFullscreen && (
              <div
                onMouseDown={handleDragStart}
                onTouchStart={handleTouchDragStart}
                onDoubleClick={() => setVideoOffsetY(0)}
                className={`z-20 hidden md:flex w-10 h-3.5 bg-black rounded-t-[6px] items-center justify-center select-none shadow-sm transition-colors ${
                  isDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
                title="Drag up or down to adjust video position (Double-click to reset)"
              >
                <div className="grid grid-cols-3 gap-1 pointer-events-none">
                  <span className="block w-[3px] h-[3px] rounded-full bg-[#d9d9d9]" />
                  <span className="block w-[3px] h-[3px] rounded-full bg-[#d9d9d9]" />
                  <span className="block w-[3px] h-[3px] rounded-full bg-[#d9d9d9]" />
                  <span className="block w-[3px] h-[3px] rounded-full bg-[#d9d9d9]" />
                  <span className="block w-[3px] h-[3px] rounded-full bg-[#d9d9d9]" />
                  <span className="block w-[3px] h-[3px] rounded-full bg-[#d9d9d9]" />
                </div>
              </div>
            )}

            <div
              ref={containerRef}
              onMouseMove={resetControlsTimeout}
              className={`relative bg-black select-none max-w-full transition-all ${
                isFullscreen
                  ? 'fixed inset-0 z-[9999] w-full h-[100dvh] flex flex-col justify-center items-center bg-black rounded-none border-none overflow-hidden'
                  : 'w-full aspect-video max-h-[46vh] sm:max-h-[56vh] md:max-h-[74vh] lg:max-h-[78vh] mx-auto rounded-none shadow-2xl overflow-hidden'
              }`}
            >
              {isPageLoading ? (
                <div className="relative w-full h-full bg-neutral-950 overflow-hidden" />
              ) : isCurrentLessonLocked ? (
                <div className="relative w-full h-full flex items-center justify-center bg-[#09090b] text-white p-5 select-none overflow-hidden">
                  {activeThumbnailUrl && (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        key={activeThumbnailUrl}
                        src={activeThumbnailUrl}
                        alt={currentLessonTitle}
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.opacity = '0';
                        }}
                        className="absolute inset-0 w-full h-full object-cover scale-105 blur-[4px] opacity-85 transition-opacity duration-300"
                      />
                      <div className="absolute inset-0 bg-black/50" />
                    </>
                  )}
                  <div className="relative z-10">
                    {isAuthenticated ? (
                      <Link
                        href="/#pricing"
                        className="h-9 sm:h-10 px-4 sm:px-5 rounded-lg bg-[#1b1c20]/95 hover:bg-[#22242a] active:bg-[#282b32] text-[#e2e4ec] hover:text-white border border-white/[0.12] hover:border-white/[0.20] font-medium text-[13px] sm:text-[13.5px] shadow-lg backdrop-blur-sm transition-colors inline-flex items-center justify-center gap-1.5"
                      >
                        <span>Enroll now</span>
                        <span aria-hidden="true">&rarr;</span>
                      </Link>
                    ) : (
                      <Link
                        href={loginHref}
                        className="h-9 sm:h-10 px-4 sm:px-5 rounded-lg bg-[#1b1c20]/95 hover:bg-[#22242a] active:bg-[#282b32] text-[#e2e4ec] hover:text-white border border-white/[0.12] hover:border-white/[0.20] font-medium text-[13px] sm:text-[13.5px] shadow-lg backdrop-blur-sm transition-colors inline-flex items-center justify-center gap-1.5"
                      >
                        <span>Log in / Sign up</span>
                        <span aria-hidden="true">&rarr;</span>
                      </Link>
                    )}
                  </div>
                </div>
              ) : !hasStartedWatching && !isEvicted && !streamError ? (
                <div
                  className="relative w-full h-full flex items-center justify-center bg-neutral-950 overflow-hidden cursor-pointer group"
                  onClick={handleStartWatching}
                >
                  {/* Lesson Thumbnail Background */}
                  {activeThumbnailUrl ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={activeThumbnailUrl}
                        alt={currentLessonTitle}
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.opacity = '0';
                        }}
                        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300 opacity-90 group-hover:opacity-100"
                      />
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/5 transition-colors duration-300" />
                    </>
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-neutral-900 via-neutral-950 to-black flex items-center justify-center">
                      <div className="noise-texture opacity-30" />
                    </div>
                  )}

                  {/* Centered Minimal Play Button (clean, borderless, low opacity dark circle with crisp outline play icon) */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartWatching();
                    }}
                    aria-label="Start watching video"
                    className="relative z-10 w-13 h-13 sm:w-15 sm:h-15 md:w-16 md:h-16 bg-black/25 hover:bg-black/35 text-white rounded-full flex items-center justify-center cursor-pointer transition-colors duration-200 active:scale-95 group/btn"
                  >
                    <Play className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.2] stroke-white fill-none text-transparent ml-1" />
                  </button>
                </div>
              ) : (
                <>
                  {/* Floating Exit Fullscreen Button (fades out when controls auto-hide) */}
                  {isFullscreen && (
                    <button
                      type="button"
                      onClick={toggleCustomFullscreen}
                      aria-label="Exit fullscreen"
                      className={`absolute top-4 right-4 z-50 p-2.5 bg-black/80 hover:bg-black text-white rounded-full border border-white/30 backdrop-blur-md shadow-2xl flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95 group ${
                        areControlsVisible
                          ? 'opacity-100 pointer-events-auto'
                          : 'opacity-0 pointer-events-none'
                      }`}
                    >
                      <X className="w-5 h-5 text-white group-hover:rotate-90 transition-transform" />
                    </button>
                  )}
                  {/* Loading Overlay (Spinner only) */}
                  {streamLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-xs text-white z-20">
                      <Loader2 className="w-8 h-8 animate-spin text-white" />
                    </div>
                  )}

                  {/* Error Overlay */}
                  {streamError && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/95 backdrop-blur-md text-white p-3 sm:p-6 z-20 text-center select-none font-satoshi">
                      <div className="max-w-md w-full space-y-2 sm:space-y-3 flex flex-col items-center justify-center">
                        <div className="space-y-1 sm:space-y-1.5 flex flex-col items-center justify-center">
                          <h3 className="text-base sm:text-lg md:text-xl font-bold text-white tracking-tight">
                            Playback Error
                          </h3>
                          <p className="text-[11px] sm:text-xs text-[#c2c4cc] leading-normal sm:leading-relaxed max-w-[270px] sm:max-w-[340px] mx-auto text-center">
                            {streamError}
                          </p>
                        </div>

                        <div className="pt-1 sm:pt-2 flex flex-row items-center justify-center gap-2 sm:gap-2.5">
                          <button
                            type="button"
                            onClick={() => selectedLessonId && loadLessonStream(selectedLessonId)}
                            className="h-8 sm:h-9 px-3.5 sm:px-5 bg-white hover:bg-neutral-200 active:bg-neutral-300 text-black font-semibold text-[11px] sm:text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shrink-0"
                          >
                            <RotateCcw className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                            <span className="sm:hidden">Retry</span>
                            <span className="hidden sm:inline">Retry Playback</span>
                          </button>
                          <Link
                            href={backHref}
                            className="h-8 sm:h-9 px-3 sm:px-4 rounded-lg border border-white/[0.08] hover:border-white/[0.14] bg-[#1b1c20] hover:bg-[#22242a] text-[#c2c4cc] hover:text-white text-[11px] sm:text-xs font-medium flex items-center justify-center transition-colors shrink-0"
                          >
                            <span className="sm:hidden">
                              {isAuthenticated ? 'Dashboard' : 'Home'}
                            </span>
                            <span className="hidden sm:inline">
                              {isAuthenticated ? 'Return to Dashboard' : 'Return to Home'}
                            </span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Session Eviction Overlay */}
                  {isEvicted && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/95 backdrop-blur-md text-white p-3 sm:p-6 z-30 text-center select-none font-satoshi">
                      <div className="max-w-md w-full space-y-2 sm:space-y-3 flex flex-col items-center justify-center">
                        <div className="space-y-1 sm:space-y-1.5 flex flex-col items-center justify-center">
                          <h3 className="text-base sm:text-lg md:text-xl font-bold text-white tracking-tight">
                            Session Active on Another Device
                          </h3>
                          <p className="text-[11px] sm:text-xs text-[#c2c4cc] leading-normal sm:leading-relaxed max-w-[250px] sm:max-w-[340px] mx-auto text-center">
                            Your stream was paused because playback was started on another browser
                            or device.
                          </p>
                        </div>

                        <div className="pt-1 sm:pt-2 flex flex-row items-center justify-center gap-2 sm:gap-2.5">
                          <button
                            type="button"
                            onClick={() => selectedLessonId && loadLessonStream(selectedLessonId)}
                            className="h-8 sm:h-9 px-3.5 sm:px-5 bg-white hover:bg-neutral-200 active:bg-neutral-300 text-black font-semibold text-[11px] sm:text-xs rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer shadow-sm shrink-0"
                          >
                            <span className="sm:hidden">Resume Watching</span>
                            <span className="hidden sm:inline">Resume Watching Here &rarr;</span>
                          </button>
                          <Link
                            href={backHref}
                            className="h-8 sm:h-9 px-3 sm:px-4 rounded-lg border border-white/[0.08] hover:border-white/[0.14] bg-[#1b1c20] hover:bg-[#22242a] text-[#c2c4cc] hover:text-white text-[11px] sm:text-xs font-medium flex items-center justify-center transition-colors shrink-0"
                          >
                            <span className="sm:hidden">
                              {isAuthenticated ? 'Dashboard' : 'Home'}
                            </span>
                            <span className="hidden sm:inline">
                              {isAuthenticated ? 'Return to Dashboard' : 'Return to Home'}
                            </span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}

                  {useEmbed && playbackData?.embedUrl ? (
                    /* Verified Bunny Stream Embed Player (High-performance adaptive iframe) */
                    <iframe
                      src={playbackData.embedUrl}
                      title={currentLessonTitle}
                      loading="lazy"
                      className="w-full h-full border-0 absolute inset-0 z-10"
                      allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
                      allowFullScreen
                    />
                  ) : (
                    <>
                      {/* HTML5 Video Element */}
                      <video
                        ref={videoRef}
                        playsInline
                        poster={activeThumbnailUrl || undefined}
                        className="w-full h-full object-contain max-w-full"
                        onPlay={() => setIsPlaying(true)}
                        onPause={() => setIsPlaying(false)}
                        onTimeUpdate={() => {
                          if (videoRef.current) {
                            setCurrentTime(videoRef.current.currentTime);
                            setDuration(videoRef.current.duration || 0);
                          }
                        }}
                        onEnded={() => {
                          setIsPlaying(false);
                          if (isEnrolled && selectedLessonId) {
                            setSections((prev) =>
                              prev.map((sec) => ({
                                ...sec,
                                lessons: sec.lessons.map((l) =>
                                  l.lessonId === selectedLessonId ? { ...l, isCompleted: true } : l,
                                ),
                              })),
                            );
                            if (playbackData?.sessionId) {
                              apiClient(`/lessons/${selectedLessonId}/heartbeat`, {
                                method: 'POST',
                                body: JSON.stringify({
                                  sessionId: playbackData.sessionId,
                                  positionSeconds: Math.floor(
                                    duration || playbackData.durationSeconds,
                                  ),
                                  durationSeconds: Math.floor(
                                    duration || playbackData.durationSeconds,
                                  ),
                                  watchedSeconds: Math.floor(
                                    duration || playbackData.durationSeconds,
                                  ),
                                  isPlaying: false,
                                  state: 'completed',
                                }),
                              }).catch(() => {});
                            }
                            fetchCurriculum();
                          }
                        }}
                        onClick={handleVideoClick}
                        onDoubleClick={(e) => e.preventDefault()}
                      />

                      {/* Double-tap / Double-click 10-second Seek Feedback Overlay (Minimal white text) */}
                      {seekFeedback && (
                        <div
                          className={`absolute top-0 bottom-0 ${
                            seekFeedback.direction === 'backward'
                              ? 'left-6 sm:left-12'
                              : 'right-6 sm:right-12'
                          } flex items-center justify-center pointer-events-none z-30`}
                        >
                          <div className="text-xs sm:text-sm font-mono font-bold text-white tracking-widest drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] select-none animate-in fade-in zoom-in-95 duration-150">
                            {seekFeedback.direction === 'backward'
                              ? `${seekFeedback.amount}s <<<`
                              : `>>> ${seekFeedback.amount}s`}
                          </div>
                        </div>
                      )}

                      {/* Big Center Play Button Overlay (clean, borderless, low opacity dark circle) */}
                      {!isPlaying && !streamLoading && !streamError && !isEvicted && (
                        <button
                          type="button"
                          onClick={togglePlay}
                          aria-label="Play video"
                          className="absolute inset-0 m-auto w-13 h-13 sm:w-15 sm:h-15 md:w-16 md:h-16 bg-black/25 hover:bg-black/35 text-white rounded-full flex items-center justify-center cursor-pointer transition-colors duration-200 active:scale-95 z-10 group"
                        >
                          <Play className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.2] stroke-white fill-none text-transparent ml-1" />
                        </button>
                      )}

                      {/* Settings Menu Backdrop: Clicking outside settings dismisses it without toggling play/pause */}
                      {showSettingsMenu && (
                        <div
                          className="absolute inset-0 z-20 cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowSettingsMenu(false);
                            resetControlsTimeout();
                          }}
                        />
                      )}

                      {/* Custom Video Control Bar (Floating seamlessly over video, auto-hides after 3s during playback) */}
                      <div
                        onClick={(e) => e.stopPropagation()}
                        onMouseEnter={resetControlsTimeout}
                        onTouchStart={resetControlsTimeout}
                        className={`absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 via-black/65 to-transparent px-3 py-2 sm:px-4 sm:py-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex flex-col gap-1.5 sm:gap-2 text-white max-w-full transition-opacity duration-300 z-20 ${
                          areControlsVisible
                            ? 'opacity-100 pointer-events-auto'
                            : 'opacity-0 pointer-events-none'
                        }`}
                      >
                        {/* Scrubbing timeline slider with timestamps at ends */}
                        <div className="flex items-center gap-2 sm:gap-3 w-full">
                          <span className="text-[11px] sm:text-xs font-mono text-white/90 shrink-0 select-none">
                            {formatTime(currentTime)}
                          </span>
                          <div className="relative flex-1 flex items-center h-4 cursor-pointer group/slider py-1">
                            {/* Base grey track */}
                            <div className="w-full h-1 bg-white/25 rounded-full overflow-hidden">
                              {/* Blue filled progress track */}
                              <div
                                className="h-full bg-[#337df6] rounded-full transition-[width] duration-75"
                                style={{
                                  width: `${Math.min(
                                    100,
                                    Math.max(0, duration > 0 ? (currentTime / duration) * 100 : 0),
                                  )}%`,
                                }}
                              />
                            </div>

                            {/* Scrubber Knob: White circle with blue center dot */}
                            <div
                              className="absolute -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#337df6] border-[2.5px] border-white shadow-md pointer-events-none transition-transform group-hover/slider:scale-110"
                              style={{
                                left: `${Math.min(
                                  100,
                                  Math.max(0, duration > 0 ? (currentTime / duration) * 100 : 0),
                                )}%`,
                              }}
                            />

                            {/* Invisible native range input for touch & drag precision */}
                            <input
                              type="range"
                              min={0}
                              max={duration || 100}
                              step={0.1}
                              value={currentTime}
                              onChange={handleSeek}
                              aria-label="Video seek slider"
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                            />
                          </div>
                          <span className="text-[11px] sm:text-xs font-mono text-white/70 shrink-0 select-none">
                            {formatTime(duration)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 w-full">
                          {/* Left: Play/Pause and Audio Controls */}
                          <div className="flex items-center gap-1 sm:gap-1.5">
                            <button
                              type="button"
                              onClick={togglePlay}
                              aria-label={isPlaying ? 'Pause video (Space)' : 'Play video (Space)'}
                              className="w-7 h-7 sm:w-8 sm:h-8 inline-flex items-center justify-center text-white hover:text-white/80 transition-colors cursor-pointer shrink-0"
                            >
                              {isPlaying ? (
                                <Pause className="w-4 h-4 fill-white text-white" />
                              ) : (
                                <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={toggleMute}
                              aria-label={isMuted ? 'Unmute (M)' : 'Mute (M)'}
                              className="w-7 h-7 sm:w-8 sm:h-8 inline-flex items-center justify-center text-white hover:text-white/80 transition-colors cursor-pointer shrink-0"
                            >
                              {isMuted ? (
                                <VolumeX className="w-4 h-4 text-white" />
                              ) : (
                                <Volume2 className="w-4 h-4 text-white" />
                              )}
                            </button>

                            {/* Volume Slider hidden on mobile */}
                            <input
                              type="range"
                              min={0}
                              max={1}
                              step={0.05}
                              value={isMuted ? 0 : volume}
                              onChange={handleVolumeChange}
                              aria-label="Volume slider"
                              className="w-14 sm:w-16 h-1 bg-white/20 accent-white hidden sm:block cursor-pointer"
                            />
                          </div>

                          {/* Right: Settings and Large Screen (Fullscreen) Controls */}
                          <div className="flex items-center gap-1 sm:gap-1.5">
                            {/* Settings Menu Button */}
                            <div className="relative">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSettingsView('main');
                                  setShowSettingsMenu((prev) => !prev);
                                  resetControlsTimeout();
                                }}
                                aria-label="Player settings"
                                className="w-7 h-7 sm:w-8 sm:h-8 inline-flex items-center justify-center text-white hover:text-white/80 transition-colors cursor-pointer shrink-0"
                              >
                                <Settings className="w-4 h-4 text-white" />
                              </button>

                              {showSettingsMenu && (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  className="absolute right-0 bottom-10 sm:bottom-11 w-52 sm:w-56 bg-[#101012]/95 backdrop-blur-xl border border-white/[0.08] p-2 sm:p-2.5 z-30 shadow-2xl rounded-2xl text-xs text-white select-none animate-in fade-in zoom-in-95 duration-150"
                                >
                                  {/* Main Menu: Quality & Speed */}
                                  {settingsView === 'main' && (
                                    <div className="space-y-1 py-0.5">
                                      {qualityLevels.length > 0 && (
                                        <button
                                          type="button"
                                          onClick={() => setSettingsView('quality')}
                                          className="w-full px-3 py-2 rounded-xl text-[13px] hover:bg-white/10 transition-colors flex items-center justify-between cursor-pointer group"
                                        >
                                          <span className="font-medium text-white/90">Quality</span>
                                          <div className="flex items-center gap-1.5 text-white/50 group-hover:text-white">
                                            <span className="text-xs">
                                              {currentQuality === -1
                                                ? 'Auto'
                                                : qualityLevels.find((q) => q.id === currentQuality)
                                                    ?.label || 'Auto'}
                                            </span>
                                            <ChevronRight className="w-3.5 h-3.5" />
                                          </div>
                                        </button>
                                      )}

                                      <button
                                        type="button"
                                        onClick={() => setSettingsView('speed')}
                                        className="w-full px-3 py-2 rounded-xl text-[13px] hover:bg-white/10 transition-colors flex items-center justify-between cursor-pointer group"
                                      >
                                        <span className="font-medium text-white/90">Speed</span>
                                        <div className="flex items-center gap-1.5 text-white/50 group-hover:text-white">
                                          <span className="text-xs">{playbackRate}x</span>
                                          <ChevronRight className="w-3.5 h-3.5" />
                                        </div>
                                      </button>
                                    </div>
                                  )}

                                  {/* Quality Submenu */}
                                  {settingsView === 'quality' && (
                                    <div className="py-0.5">
                                      <button
                                        type="button"
                                        onClick={() => setSettingsView('main')}
                                        className="w-full px-2 py-1.5 mb-2 flex items-center gap-2 text-xs font-semibold text-white/80 hover:text-white border-b border-white/10 cursor-pointer"
                                      >
                                        <ChevronLeft className="w-3.5 h-3.5" />
                                        <span>Quality</span>
                                      </button>

                                      {/* Horizontal Grid matching the Speed tab */}
                                      <div className="grid grid-cols-3 gap-1.5 px-1">
                                        <button
                                          type="button"
                                          onClick={() => handleQualityChange(-1)}
                                          className={`py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center justify-center ${
                                            currentQuality === -1
                                              ? 'bg-[#337df6] text-white shadow-sm font-bold'
                                              : 'bg-white/10 hover:bg-white/20 text-white/90 hover:text-white'
                                          }`}
                                        >
                                          Auto
                                        </button>
                                        {qualityLevels.map((lvl) => (
                                          <button
                                            key={lvl.id}
                                            type="button"
                                            onClick={() => handleQualityChange(lvl.id)}
                                            className={`py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center justify-center ${
                                              currentQuality === lvl.id
                                                ? 'bg-[#337df6] text-white shadow-sm font-bold'
                                                : 'bg-white/10 hover:bg-white/20 text-white/90 hover:text-white'
                                            }`}
                                          >
                                            {lvl.label}
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {/* Speed Submenu */}
                                  {settingsView === 'speed' && (
                                    <div className="py-0.5">
                                      <button
                                        type="button"
                                        onClick={() => setSettingsView('main')}
                                        className="w-full px-2 py-1.5 mb-2 flex items-center gap-2 text-xs font-semibold text-white/80 hover:text-white border-b border-white/10 cursor-pointer"
                                      >
                                        <ChevronLeft className="w-3.5 h-3.5" />
                                        <span>Speed</span>
                                      </button>

                                      {/* Presets Grid: 1x, 1.25x, 1.5x, 1.75x, 2x, 3x */}
                                      <div className="grid grid-cols-3 gap-1.5 px-1">
                                        {[1, 1.25, 1.5, 1.75, 2, 3].map((s) => (
                                          <button
                                            key={s}
                                            type="button"
                                            onClick={() => handleSpeedChange(s)}
                                            className={`py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center justify-center ${
                                              playbackRate === s
                                                ? 'bg-[#337df6] text-white shadow-sm font-bold'
                                                : 'bg-white/10 hover:bg-white/20 text-white/90 hover:text-white'
                                            }`}
                                          >
                                            {s}x
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Fullscreen Button */}
                            <button
                              type="button"
                              onClick={toggleCustomFullscreen}
                              aria-label={
                                isFullscreen ? 'Exit fullscreen (F)' : 'Enter fullscreen (F)'
                              }
                              className="w-7 h-7 sm:w-8 sm:h-8 inline-flex items-center justify-center text-white hover:text-white/80 transition-colors cursor-pointer shrink-0"
                            >
                              {isFullscreen ? (
                                <Minimize className="w-4 h-4 text-white" />
                              ) : (
                                <Maximize className="w-4 h-4 text-white" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Bar below video: Full-width matching top strip */}
        <div className="h-12 px-3 sm:px-5 border-t border-white/[0.08] flex items-center justify-between shrink-0 bg-[#101012] gap-2">
          <div className="flex items-center h-full gap-2 sm:gap-3 text-xs text-white/50 font-mono">
            {isPageLoading ? (
              <div className="h-3 w-10 bg-white/10 rounded animate-pulse" />
            ) : currentLesson?.durationSeconds ? (
              <span className="hidden xs:inline">{formatTime(currentLesson.durationSeconds)}</span>
            ) : null}

            {/* Independent Like/Unlike Button with right vertical separation line touching ends completely */}
            {selectedLessonId && (
              <div className="flex items-center h-full gap-2 sm:gap-3">
                <LikeButton
                  lessonId={selectedLessonId}
                  isAuthenticated={isAuthenticated}
                  redirectPath={`/learn/${slug}`}
                />
                <div className="h-full w-px bg-white/[0.08]" />
              </div>
            )}
          </div>

          <div className="flex items-center h-full gap-1.5 shrink-0">
            {/* Mobile Comment Button: Only on mobile (< md), placed on right side of strip with vertical separation lines on left and right */}
            {selectedLessonId && (
              <div className="flex items-center h-full gap-1.5 md:hidden">
                <div className="h-full w-px bg-white/[0.08] mx-0.5" />
                <button
                  type="button"
                  onClick={() => setShowMobileComments((prev) => !prev)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer outline-none focus:outline-none focus-visible:outline-none ${
                    showMobileComments
                      ? 'bg-[#337df6]/20 text-[#337df6]'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                  title={showMobileComments ? 'View Syllabus' : 'View Comments'}
                  aria-label={showMobileComments ? 'View Syllabus' : 'View Comments'}
                >
                  <MessageSquare className="w-4 h-4 text-[#337df6]" />
                </button>
                <div className="h-full w-px bg-white/[0.08] mx-0.5" />
              </div>
            )}

            <button
              type="button"
              onClick={handlePrevLesson}
              disabled={isPageLoading || !hasPrevLesson}
              className="w-8 h-8 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 disabled:opacity-20 disabled:pointer-events-none transition-colors cursor-pointer outline-none focus:outline-none focus-visible:outline-none"
              title="Previous Lesson"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextLesson}
              disabled={isPageLoading || !hasNextLesson}
              className="w-8 h-8 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 disabled:opacity-20 disabled:pointer-events-none transition-colors cursor-pointer outline-none focus:outline-none focus-visible:outline-none"
              title="Next Lesson"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>

      {/* ============================================================== */}
      {/* 3. RIGHT CARD: COMMENTS & DISCUSSION (DESKTOP - FIXED)         */}
      {/* ============================================================== */}
      <aside className="hidden md:flex md:w-80 lg:w-[350px] xl:w-[380px] md:h-full md:shrink-0 flex-col overflow-hidden order-3">
        {selectedLessonId && !isPageLoading ? (
          <CommentsPanel
            lessonId={selectedLessonId}
            lessonTitle={currentLessonTitle}
            isEnrolled={isEnrolled}
            courseSlug={slug}
          />
        ) : (
          <div className="bg-[#101012] rounded-xl flex flex-col h-full overflow-hidden select-none animate-pulse">
            {/* Header skeleton */}
            <div className="h-12 px-4 border-b border-white/[0.08] flex items-center justify-between shrink-0 bg-[#101012]">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-white/10" />
                <div className="h-4 w-20 bg-white/10 rounded" />
              </div>
            </div>

            {/* Input bar skeleton */}
            <div className="p-3 bg-[#101012] shrink-0 border-b border-white/[0.04]">
              <div className="h-10 rounded-lg bg-[#0c0c0e] border border-white/[0.08]" />
            </div>

            {/* Comments list skeleton */}
            <div className="p-3 sm:p-4 space-y-4 flex-1 overflow-hidden">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-full bg-white/10 shrink-0" />
                    <div className="h-3 w-28 bg-white/10 rounded" />
                    <div className="h-2.5 w-12 bg-white/5 rounded ml-auto" />
                  </div>
                  <div className="pl-8 space-y-1.5">
                    <div className="h-3 bg-white/5 rounded w-4/5" />
                    <div className="h-3 bg-white/5 rounded w-3/5" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
