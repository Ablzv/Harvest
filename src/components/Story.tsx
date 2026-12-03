import { useParallax, revealDelay } from "../lib/hooks";
import { useSettings } from "../lib/settings";

export default function Story() {
  const { dict } = useSettings();
  const imageRef = useParallax<HTMLImageElement>(0.09);
  const story = dict.story;

  return (
    <section className="section story" id="muammo">
      <div className="container section-head">
        <p className="eyebrow" data-reveal>
          <span className="eyebrow-num">01</span> {story.eyebrow}
        </p>
        <h2 className="h2" data-reveal style={revealDelay(60)}>
          {story.titlePre} <em>{story.titleEm}</em> {story.titlePost}
        </h2>
        <p className="lead" data-reveal style={revealDelay(140)}>
          {story.lead}
        </p>
      </div>

      <div className="container">
        <figure className="story-band" data-reveal style={revealDelay(120)}>
          <div className="story-band-media">
            <img
              ref={imageRef}
              src="/img/field.jpg"
              alt={story.caption}
              loading="lazy"
            />
          </div>
          <figcaption>
            <span className="live-dot" /> {story.caption}
          </figcaption>
        </figure>
      </div>

      <div className="container story-cards">
        <article className="card" data-reveal>
          <h3>{story.card1}</h3>
          <ul className="card-list">
            {story.points1.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </article>

        <article className="card card--glow" data-reveal style={revealDelay(100)}>
          <h3>{story.card2}</h3>
          <ul className="card-list">
            {story.points2.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
