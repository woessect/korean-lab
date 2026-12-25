// ============ ALPHABET PAGE ROUTER ============
function viewAlphabetPage() {
  Progress.setLastOpenedSection('alphabet');
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[1] !== 'lesson') return alphabetCourseRenderOverview();
  const lessonId = Number(parts[2]), page = parts[3] || 'theory';
  if (page === 'preview') { alphabetCourseRenderOverview(); return alphabetCourseRenderPreview(lessonId); }
  if (page === 'practice') return alphabetCourseRenderPractice(lessonId);
  if (page === 'expanded') return alphabetCourseRenderPractice(lessonId, 'expanded');
  if (page === 'replay') return alphabetCourseRenderPractice(lessonId, 'replay');
  if (page === 'replay-result') return alphabetCourseRenderReplayResult(lessonId);
  if (page === 'result') return alphabetCourseRenderResult(lessonId);
  alphabetCourseRenderTheory(lessonId);
}