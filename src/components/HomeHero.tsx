import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCode,
  faLeaf,
  faUsers,
  faMountain,
  faArrowRight,
} from "@fortawesome/free-solid-svg-icons";

const FEATURES = [
  {
    icon: faCode,
    title: "Build",
    desc: "Turn ideas into reliable, well-crafted software.",
  },
  {
    icon: faLeaf,
    title: "Learn",
    desc: "Stay curious. Keep improving.",
  },
  {
    icon: faUsers,
    title: "Share",
    desc: "Write, document, help others.",
  },
  {
    icon: faMountain,
    title: "Explore",
    desc: "Technology, nature, creative projects, and more.",
  },
];

export default function HomeHero() {
  return (
    <>
      <section className="hero" id="about">
        <div className="hero-photo" aria-hidden="true">
          <img src="/mountains.jpg" alt="" />
        </div>
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">Hi, I'm</span>
            <h1 className="hero-name">John Johnson II</h1>
            <p className="hero-tagline">
              Software Engineer. Builder. Lifelong Learner.
            </p>
            <p className="hero-blurb">
              I'm a software engineer who loves building useful things,
              exploring new technologies, and learning something new every
              day. This is where I share my thoughts, projects, and journey.
            </p>
            <div className="hero-ctas">
              <a className="btn btn-primary" href="/blog">
                Read My Blog{" "}
                <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
              </a>
              <a className="btn btn-outline" href="/experiments">
                View My Work
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="features container" aria-label="About">
        {FEATURES.map((feature) => (
          <div className="feature" key={feature.title}>
            <FontAwesomeIcon
              icon={feature.icon}
              className="feature-icon"
              aria-hidden="true"
            />
            <h3 className="feature-title">{feature.title}</h3>
            <p className="feature-desc">{feature.desc}</p>
          </div>
        ))}
      </section>
    </>
  );
}
