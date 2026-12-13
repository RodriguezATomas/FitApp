import { getMessages } from "@/i18n";
import { Alert } from "@/shared/ui";
import { parseVideoUrl } from "../video-url";

const IFRAME_ALLOW = "encrypted-media; picture-in-picture; fullscreen";
const IFRAME_SANDBOX = "allow-scripts allow-same-origin allow-presentation allow-popups";

interface ExerciseVideoProps {
  exerciseName: string;
  videoUrl: string | null;
  hasUploadedVideo: boolean;
  playbackUrl: string | null;
}

export function ExerciseVideo({
  exerciseName,
  videoUrl,
  hasUploadedVideo,
  playbackUrl,
}: ExerciseVideoProps) {
  const { routines } = getMessages();
  const frameClasses = "aspect-video w-full rounded-lg border border-border bg-black";

  if (hasUploadedVideo) {
    if (!playbackUrl) return <Alert variant="warning">{routines.videoPlaybackUnavailable}</Alert>;
    return (
      <video
        controls
        preload="metadata"
        src={playbackUrl}
        className={frameClasses}
        aria-label={routines.videoEmbedTitle(exerciseName)}
      />
    );
  }

  const video = videoUrl ? parseVideoUrl(videoUrl) : null;
  if (!video) return <p className="text-muted">{routines.videoNone}</p>;
  if (video.kind === "external") {
    return (
      <a
        href={video.url}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="text-primary font-semibold break-all underline"
      >
        {routines.videoExternalLink}
      </a>
    );
  }
  return (
    <iframe
      src={video.embedUrl}
      title={routines.videoEmbedTitle(exerciseName)}
      allow={IFRAME_ALLOW}
      sandbox={IFRAME_SANDBOX}
      referrerPolicy="strict-origin-when-cross-origin"
      loading="lazy"
      className={frameClasses}
    />
  );
}
