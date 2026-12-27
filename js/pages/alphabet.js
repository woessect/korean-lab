// ============ ALPHABET PAGE ROUTER ============
function viewAlphabetPage() {
  Progress.setLastOpenedSection('alphabet');
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);

  if (parts[1] === 'stage') {
    const stageId = Number(parts[2]), page = parts[3] || 'practice';
    if (page === 'result') return alphabetCourseRenderStagePracticeResult(stageId);
    if (page === 'review-result') return alphabetCourseRenderStagePracticeResult(stageId, true);
    if (page === 'review') return alphabetCourseRenderStagePracticePage(stageId, 'review');
    return alphabetCourseRenderStagePracticePage(stageId, 'normal');
  }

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