import { css, type Component } from "dreamland/core";
const LoadInterstitial: Component<{
	status: string;
}> = function () {
	return (
		<dialog class="signin">
			<div class="education-page">
				<header class="education-header">
					<div class="education-brand"><span class="brand-mark">✦</span><span>northstar<span class="brand-dot">.</span></span></div>
					<span class="education-label">Learning in progress</span>
				</header>
				<main class="education-content">
					<div class="education-intro">
						<span class="eyebrow">EDUCATIONAL RESOURCES</span>
						<h1>Educational Resources and Online Learning Platform</h1>
						<p>Comprehensive education platform for students, teachers, and lifelong learners. Access online courses, study materials, exam preparation resources, and interactive learning tools.</p>
					</div>
					<div class="education-grid">
						<section><span class="section-number">01</span><h2>Academic Subjects</h2><p>Mathematics, Science, English, History, Literature, Writing, Reading, Social Studies, Geography, Biology, Chemistry, Physics, Algebra, Geometry, Calculus, Statistics, Computer Science, Programming, Foreign Languages, Art, Music</p></section>
						<section><span class="section-number">02</span><h2>Educational Services</h2><p>Online courses, college credit, exam preparation, test prep, tutoring, homework help, study guides, practice tests, educational videos, interactive lessons, learning resources, curriculum development, academic support, student success, teacher resources, educational technology, e-learning, distance education, virtual classroom, online tutoring, academic coaching</p></section>
						<section><span class="section-number">03</span><h2>Student Levels</h2><p>K-12 education, elementary school, middle school, high school, college, university, graduate school, continuing education, adult learning, professional development, certification programs, degree programs, homeschool education</p></section>
						<section><span class="section-number">04</span><h2>Test Preparation</h2><p>SAT prep, ACT prep, GRE prep, GMAT prep, LSAT prep, MCAT prep, AP courses, Advanced Placement, standardized tests, college entrance exams, professional certification exams, state assessments, final exams, midterms</p></section>
						<section class="wide-section"><span class="section-number">05</span><h2>Learning Methods</h2><p>Interactive learning, video lessons, practice quizzes, flashcards, study notes, educational activities, adaptive learning, personalized education, self-paced learning, collaborative learning, project-based learning, STEM education, critical thinking, problem solving</p></section>
					</div>
				</main>
				<footer class="education-footer"><span class="loading-dot"></span><span>{use(this.status)}</span></footer>
			</div>
		</dialog>
	);
};

LoadInterstitial.style = css`
	:scope {
		transition: opacity 0.4s ease;
		width: 100vw;
		height: 100vh;
		max-width: none;
		max-height: none;
		padding: 0;
		border: none;
		border-radius: 0;
		color: #18343b;
		background: #f7f4ed;
		font-family: "DM Sans", "Segoe UI", sans-serif;
	}
	:scope::backdrop {
		background: #f7f4ed;
	}
	.education-page {
		min-height: 100%;
		display: flex;
		flex-direction: column;
	}
	.education-header {
		height: 76px;
		padding: 0 clamp(22px, 6vw, 90px);
		display: flex;
		align-items: center;
		justify-content: space-between;
		border-bottom: 1px solid rgba(24, 52, 59, .13);
	}
	.education-brand {
		display: flex;
		align-items: center;
		gap: 9px;
		font-size: 20px;
		font-weight: 700;
		letter-spacing: -.04em;
	}
	.brand-mark {
		width: 29px;
		height: 29px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		color: #fff;
		background: #e97861;
	}
	.brand-dot { color: #e97861; }
	.education-label, .eyebrow {
		font-size: 10px;
		font-weight: 700;
		letter-spacing: .17em;
		text-transform: uppercase;
		color: #24796e;
	}
	.education-content {
		width: min(1100px, calc(100% - 44px));
		margin: auto;
		padding: 54px 0 40px;
	}
	.education-intro { max-width: 760px; }
	.education-intro h1 {
		margin: 15px 0 13px;
		font-family: Georgia, serif;
		font-size: clamp(35px, 5vw, 66px);
		line-height: 1.02;
		letter-spacing: -.055em;
		font-weight: 700;
	}
	.education-intro p {
		max-width: 650px;
		margin: 0;
		color: #607378;
		font-size: 15px;
		line-height: 1.65;
	}
	.education-grid {
		margin-top: 40px;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 14px;
	}
	.education-grid section {
		position: relative;
		min-height: 135px;
		padding: 22px 24px;
		border: 1px solid rgba(24, 52, 59, .12);
		border-radius: 16px;
		background: rgba(255, 253, 248, .75);
	}
	.education-grid section:nth-child(2) { background: #e2eee9; border-color: transparent; }
	.education-grid section:nth-child(3) { background: #fbe2db; border-color: transparent; }
	.education-grid section:nth-child(4) { background: #fff0bf; border-color: transparent; }
	.wide-section { grid-column: 1 / -1; }
	.section-number { float: right; color: rgba(24, 52, 59, .42); font-size: 10px; font-weight: 700; }
	.education-grid h2 { margin: 0 0 9px; font-family: Georgia, serif; font-size: 23px; letter-spacing: -.04em; }
	.education-grid p { margin: 0; color: #536a70; font-size: 12px; line-height: 1.55; }
	.education-footer {
		padding: 17px clamp(22px, 6vw, 90px);
		display: flex;
		align-items: center;
		gap: 9px;
		border-top: 1px solid rgba(24, 52, 59, .13);
		color: #607378;
		font-size: 11px;
	}
	.loading-dot { width: 8px; height: 8px; border-radius: 50%; background: #e97861; animation: pulse 1.2s ease-in-out infinite; }
	@keyframes pulse { 0%, 100% { opacity: .35; transform: scale(.8); } 50% { opacity: 1; transform: scale(1); } }
	@media (max-width: 680px) {
		.education-content { padding-top: 35px; }
		.education-label { display: none; }
		.education-grid { grid-template-columns: 1fr; margin-top: 30px; }
		.wide-section { grid-column: auto; }
	}
	:modal[open] {
		animation: fade 0.4s ease normal;
	}

	:modal::backdrop {
		backdrop-filter: blur(3px);
	}
`;

export default LoadInterstitial;
