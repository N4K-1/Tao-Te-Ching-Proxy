import type { Component } from "dreamland/core";

export type SchoolPageProps = {};

export const SchoolPage: Component<SchoolPageProps> = function () {
	return (
		<main class="school-page">
			<nav class="school-nav">
				<a class="school-brand" href="#top" aria-label="Northstar Learning home">
					<span class="brand-mark">✦</span>
					<span>northstar<span class="brand-dot">.</span></span>
				</a>
				<div class="nav-links">
					<a href="#path">Your path</a>
					<a href="#community">Community</a>
					<a href="#resources">Resources</a>
				</div>
				<a class="nav-cta" href="#path">Explore learning <span>↗</span></a>
			</nav>

			<section class="school-hero" id="top">
				<div class="hero-copy">
					<div class="eyebrow"><span class="eyebrow-line"></span> A place to grow</div>
					<h1>Learning is a<br /><em>journey,</em> not a race.</h1>
					<p class="hero-lede">School is where questions become ideas, ideas become skills, and every curious mind gets room to find its direction.</p>
					<div class="hero-actions">
						<a class="primary-button" href="#path">Find your next step <span>→</span></a>
						<a class="text-button" href="#community"><span class="play-icon">▶</span> See how we learn</a>
					</div>
					<div class="hero-note"><span class="note-avatars"><span>👩🏽‍🎓</span><span>🧑🏻‍🔬</span><span>👨🏾‍🎨</span></span><span><strong>12,000+</strong> curious learners<br />finding their north star</span></div>
				</div>
				<div class="hero-art" aria-label="Illustration of a student learning" role="img">
					<div class="sun"></div><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div>
					<div class="floating-card card-one"><span class="card-icon green">✎</span><strong>Make it yours</strong><small>Creativity + confidence</small></div>
					<div class="floating-card card-two"><span class="card-icon yellow">✦</span><strong>Keep wondering</strong><small>Questions lead the way</small></div>
					<div class="student"><div class="student-hair"></div><div class="student-face"><span class="eye left"></span><span class="eye right"></span><span class="smile"></span></div><div class="student-body"></div><div class="book book-left"></div><div class="book book-right"></div></div>
					<div class="hero-sticker">DO<br />GOOD<br /><span>✳</span></div>
				</div>
			</section>

			<section class="path-section" id="path">
				<div class="section-intro"><span class="section-kicker">THE NORTHSTAR METHOD</span><h2>Build a life of<br /><em>bright ideas.</em></h2></div>
				<div class="path-grid">
					<article class="path-card"><span class="path-number">01</span><span class="path-icon coral">◌</span><h3>Wonder widely</h3><p>Start with a question. Follow the thread. Let curiosity make the map.</p></article>
					<article class="path-card highlighted"><span class="path-number">02</span><span class="path-icon blue">⌁</span><h3>Learn deeply</h3><p>Connect the dots through projects, people, and ideas that stay with you.</p></article>
					<article class="path-card"><span class="path-number">03</span><span class="path-icon orange">↗</span><h3>Share boldly</h3><p>Take your learning into the world and make something better together.</p></article>
				</div>
			</section>

			<section class="community-section" id="community">
				<div class="community-copy"><span class="section-kicker">LEARNING, TOGETHER</span><h2>There is more than one way to be <em>smart.</em></h2><p>Great schools make space for every kind of mind: the quiet observer, the relentless tinkerer, the storyteller, and the one who asks “why?” one more time.</p><a class="outline-button" href="#resources">Meet the community <span>→</span></a></div>
				<div class="quote-card"><span class="quote-mark">“</span><blockquote>Education is not preparation for life; education is life itself.</blockquote><div class="quote-author"><span class="author-avatar">🌱</span><span><strong>John Dewey</strong><small>Philosopher &amp; educator</small></span></div></div>
			</section>

			<footer class="school-footer" id="resources"><span>northstar<span class="brand-dot">.</span></span><span>Keep asking good questions.</span><span>© 2026 Learning in progress</span></footer>
		</main>
	);
};

