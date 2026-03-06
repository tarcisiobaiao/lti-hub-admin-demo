import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { ImmersiveSplitPlayer } from "@/components/player/ImmersiveSplitPlayer";
import { enrollmentDetail } from "@/data/studentMockData";

export default function LtiPlayer() {
  const { lessonId } = useParams();
  const [currentLessonId, setCurrentLessonId] = useState(
    lessonId || enrollmentDetail.lessons[0].id
  );

  const handleLessonChange = useCallback((id: string) => {
    setCurrentLessonId(id);
  }, []);

  // Tracking: session start + heartbeat
  useEffect(() => {
    console.log("[Track] session_start", { lessonId: currentLessonId });
    const interval = setInterval(() => {
      console.log("[Track] heartbeat", { lessonId: currentLessonId, ts: Date.now() });
    }, 30000);
    return () => clearInterval(interval);
  }, [currentLessonId]);

  return (
    <ImmersiveSplitPlayer
      lessons={enrollmentDetail.lessons}
      currentLessonId={currentLessonId}
      onLessonChange={handleLessonChange}
      disciplineName={enrollmentDetail.disciplineName}
      moduleName={enrollmentDetail.moduleName}
      variant="theater"
    />
  );
}
