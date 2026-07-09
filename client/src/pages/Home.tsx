import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchResumes } from "../api/resumes";
import { useResumeStore } from "../store/resumeStore";
import ResumeCard from "../components/ResumeCard";
import Button from "../components/ui/Button";

export default function Home() {
  const { resumes, setResumes } = useResumeStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchResumes()
      .then(setResumes)
      .catch(() => setError("Failed to load resumes"))
      .finally(() => setLoading(false));
  }, [setResumes]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-64 bg-gray-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) return <p className="text-red-600">{error}</p>;

  if (resumes.length === 0) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-semibold mb-2">No resumes yet</h2>
        <p className="text-gray-500 mb-6">Upload a resume and job description to get AI-powered feedback.</p>
        <Link to="/upload">
          <Button>Upload your first resume</Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Your Resumes</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {resumes.map((resume) => (
          <ResumeCard key={resume.id} resume={resume} />
        ))}
      </div>
    </div>
  );
}
