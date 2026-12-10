import Link from "next/link";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-bg" />
        <div className="container">
          <div className="hero-grid">
            <div>
              <div className="hero-rule" />
              <h1>The talent is already here. Now it can be found.</h1>
              <p className="hero-lede">
                AthleteLinQ gives grassroots African athletes a profile scouts can
                trust — with highlight clips, and verification from the coaches who
                actually train them.
              </p>
              <div className="hero-actions">
                <Link href="/signup"><button className="btn">Create your profile</button></Link>
                <Link href="/athletes"><button className="btn btn-outline">Browse athletes</button></Link>
              </div>
            </div>

            <div>
              <article className="preview-card">
                <div className="squad-frame">
                  <img src="/g3.jpg" alt="" />
                  <span className="pos-chip">ST</span>
                  <span className="seal" aria-hidden="true">✓</span>
                </div>
                <div className="squad-body">
                  <h3 className="squad-name">Chinedu Okafor</h3>
                  <p className="squad-line">Striker, Football</p>
                  <p className="squad-line muted">Lagos, 17 years</p>
                </div>
              </article>
              <p className="preview-note">How a verified profile appears to scouts</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container ladder">
        <div className="ladder-head">
          <h2>A badge only means something if someone staked their name on it.</h2>
          <p>
            Anyone can claim to be a striker. On AthleteLinQ, trust is earned in
            steps, and every step is visible on the profile.
          </p>
        </div>

        <div className="steps">
          <div className="step">
            <div className="step-level">Level 1</div>
            <h3>Registered</h3>
            <p>
              The athlete creates a profile, sets their sport and position, and
              uploads highlight clips from their phone.
            </p>
          </div>
          <div className="step">
            <div className="step-level">Level 2</div>
            <h3>Verified by a coach</h3>
            <p>
              A coach we have approved vouches for the athlete. Their name and the
              date sit publicly on the profile — reputation on the line.
            </p>
          </div>
          <div className="step">
            <div className="step-level">What it unlocks</div>
            <h3>Found by scouts</h3>
            <p>
              Scouts filter by sport, position, age and state, watch the clips, and
              reach the athlete or their coach directly.
            </p>
          </div>
        </div>
      </section>

      <section className="container strip-section">
        <div className="photo-strip">
          <img src="/g1.jpg" alt="Young players competing on an outdoor basketball court" />
          <img src="/g2.jpg" alt="A football match on a sand pitch in a Nigerian neighbourhood" />
          <img src="/g3.jpg" alt="An athlete training on a grass field" />
        </div>
        <p className="strip-caption">
          Street courts, sand pitches, school fields. Every sport, every state —
          this is where careers start, and where nobody is watching yet.
        </p>
      </section>

      <section className="cta-band">
        <div className="container">
          <h2>Build the profile that gets you seen.</h2>
          <p>
            Free for athletes, coaches and academies. It takes about five minutes
            and one video.
          </p>
          <div className="hero-actions">
            <Link href="/signup"><button className="btn">Create your profile</button></Link>
            <Link href="/athletes"><button className="btn btn-outline">Browse athletes</button></Link>
          </div>
        </div>
      </section>
    </>
  );
}
