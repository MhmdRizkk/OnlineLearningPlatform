import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';
const [progress, setProgress] = useState(null);
const [error, setError] = useState(null);


useEffect(() => {
(async () => {
try {
const res = await apiClient.get(`/progress/course/${courseId}`);
setProgress(res.data);
} catch (e) { setError(e.message || 'Failed to load progress'); }
})();
}, [courseId]);


if (error) return <div className="p-4 text-red-600">{error}</div>;
if (!progress) return <div className="p-4">Loading progress...</div>;


return (
<div className="p-4 max-w-xl">
<h3 className="font-semibold mb-2">Course Progress</h3>
<ProgressBar percent={progress.percentage} />
<div className="mt-3 space-y-2">
<div>Lessons completed: {progress.completedLessons} / {progress.totalLessons}</div>
<div>Quizzes passed: {progress.passedQuizzes} / {progress.totalQuizzes}</div>
</div>
</div>
);
// -------------------- DIALOG SUBMIT EXAMPLE --------------------
export function CreateCourseDialog({ onCreated }) {
const [title, setTitle] = useState('');
const [saving, setSaving] = useState(false);
const [error, setError] = useState(null);


const handleCreate = async () => {
setSaving(true); setError(null);
try {
const res = await apiClient.post('/courses', { title });
if (onCreated) onCreated(res.data);
} catch (e) { setError(e.message || 'Create failed'); }
finally { setSaving(false); }
};


return (
<div className="p-4">
<h4 className="font-semibold">Create Course</h4>
<input value={title} onChange={e => setTitle(e.target.value)} placeholder="Title" className="border p-2 w-full my-2" />
{error && <div className="text-red-600">{error}</div>}
<div className="flex justify-end gap-2">
<button onClick={handleCreate} disabled={saving} className="px-3 py-2 bg-green-600 text-white rounded">{saving ? 'Saving...' : 'Create'}</button>
</div>
</div>
);
}


// -------------------- EXPORT SAMPLE APP SCAFFOLD --------------------
export default function AppScaffold() {
return (
<AuthProvider>
<Router>
<Routes>
<Route path="/" element={<div>Public Home</div>} />
<Route path="/dashboard" element={<RoleGuard allowed={["Student","Instructor","Admin"]}><div>Dashboard</div></RoleGuard>} />
<Route path="/instructor" element={<RoleGuard allowed={["Instructor","Admin"]}><div>Instructor Area</div></RoleGuard>} />
<Route path="/quiz/:id" element={<RoleGuard allowed={["Student"]}><QuizPage /></RoleGuard>} />
</Routes>
</Router>
</AuthProvider>
);
}


function QuizPage() {
// placeholder to show QuizPlayer usage - in your app you will read :id param
const quizId = 'sample-quiz-id';
const [result, setResult] = useState(null);
return (
<div className="p-6">
{!result ? (
<QuizPlayer quizId={quizId} onFinish={(r) => setResult(r)} />
) : (
<div>
<h3 className="text-lg">Result</h3>
<div>Score: {result.score}</div>
<div>Passed: {result.passed ? 'Yes' : 'No'}</div>
</div>
)}
</div>
);
}