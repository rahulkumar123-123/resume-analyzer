import { Link } from "react-router-dom";
import { Resume } from "../api/resumes";
import Badge from "./ui/Badge";

export default function ResumeCard({ resume }: { resume: Resume }) {
  return (
    <Link
      to={`/resume/${resume.id}`}
      className="block bg-white rounded-xl border hover:shadow-md transition-shadow overflow-hidden"
    >
      <img
        src={resume.imageUrl}
        alt={`${resume.jobTitle} resume thumbnail`}
        className="w-full h-48 object-cover object-top bg-gray-100"
      />
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-gray-900">{resume.jobTitle}</h3>
            <p className="text-sm text-gray-500">{resume.company}</p>
          </div>
          {resume.analysis ? (
            <Badge score={resume.analysis.overallScore} />
          ) : (
            <span className="text-xs text-gray-400 whitespace-nowrap">Not analyzed</span>
          )}
        </div>
      </div>
    </Link>
  );
}
