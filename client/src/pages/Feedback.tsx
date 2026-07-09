import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchResume, Resume } from "../api/resumes";
import ScoreGauge from "../components/ScoreGauge";

function TipsList({ title, tips }: { title: string; tips: string[] }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border rounded-lg bg-white">
      <button
        className="w-full flex items-center justify-between px-4 py-3 font-medium text-left"
        onClick={() => setOpen(!open)}
      >
        {title}
        <span className="text-gray-400">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <ul className="px-4 pb-4 list-disc list-inside text-sm text-gray-600 space-y-1">
          {tips.map((tip, i) => (
            <li key={i}>{tip}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Feedback() {
  const { id } = useParams<{ id: string }>();
  const [resume, setResume] = useState<Resume | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    fetchResume(id)
      .then(setResume)
      .catch(() => setError("Failed to load resume"));
  }, [id]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!resume) {
    return <div className="h-96 bg-gray-100 rounded-xl animate-pulse" />;
  }

  const analysis = resume.analysis;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div>
        <img src={resume.imageUrl} alt="Resume" className="rounded-xl border w-full" />
      </div>

      <div>
        <h1 className="text-2xl font-bold">{resume.jobTitle}</h1>
        <p className="text-gray-500 mb-6">{resume.company}</p>

        {!analysis ? (
          <p className="text-gray-500">Analysis in progress or not yet run.</p>
        ) : (
          <>
            <div className="flex flex-wrap gap-6 mb-8">
              <ScoreGauge label="Overall" score={analysis.overallScore} />
              <ScoreGauge label="ATS" score={analysis.atsScore} />
              <ScoreGauge label="Tone" score={analysis.toneScore} />
              <ScoreGauge label="Content" score={analysis.contentScore} />
              <ScoreGauge label="Structure" score={analysis.structureScore} />
              <ScoreGauge label="Skills" score={analysis.skillsScore} />
            </div>

            <div className="flex flex-col gap-3">
              <TipsList title="ATS Tips" tips={analysis.feedbackJson.ats.tips} />
              <TipsList title="Tone & Style" tips={analysis.feedbackJson.tone.tips} />
              <TipsList title="Content" tips={analysis.feedbackJson.content.tips} />
              <TipsList title="Structure" tips={analysis.feedbackJson.structure.tips} />
              <TipsList title="Skills Match" tips={analysis.feedbackJson.skills.tips} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
