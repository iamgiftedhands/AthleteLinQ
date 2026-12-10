"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

const NIGERIAN_STATES = ["Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","FCT Abuja","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara"];
const SPORTS = ["Football","Basketball","Athletics (Track & Field)","Boxing","Wrestling","Tennis","Table Tennis","Volleyball","Handball","Badminton","Para Sports","Other"];

const POSITION_CODE = {
  "Goalkeeper": "GK", "Right Back": "RB", "Left Back": "LB", "Centre Back": "CB",
  "Defensive Midfielder": "CDM", "Central Midfielder": "CM", "Attacking Midfielder": "CAM",
  "Right Winger": "RW", "Left Winger": "LW", "Striker": "ST",
  "Point Guard": "PG", "Shooting Guard": "SG", "Small Forward": "SF",
  "Power Forward": "PF", "Center": "C",
  "Setter": "S", "Outside Hitter": "OH", "Opposite Hitter": "OPP",
  "Middle Blocker": "MB", "Libero": "LIB", "Pivot": "PV",
  "Left Wing": "LW", "Right Wing": "RW",
};

function ageFrom(dob) {
  if (!dob) return null;
  return Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 3600 * 1000));
}

export default function Discover() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sport, setSport] = useState("");
  const [state, setState] = useState("");
  const [minAge, setMinAge] = useState("");
  const [maxAge, setMaxAge] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("athletes")
        .select("profile_id, sport, position, date_of_birth, trust_level, profiles(full_name, state, photo_url)")
        .limit(200);
      setRows((data || []).filter((r) => r.profiles && r.profiles.full_name));
      setLoading(false);
    }
    load();
  }, []);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (sport && r.sport !== sport) return false;
      if (state && r.profiles.state !== state) return false;
      if (verifiedOnly && (r.trust_level || 1) < 2) return false;
      const age = ageFrom(r.date_of_birth);
      if (minAge && (age === null || age < Number(minAge))) return false;
      if (maxAge && (age === null || age > Number(maxAge))) return false;
      return true;
    });
  }, [rows, sport, state, minAge, maxAge, verifiedOnly]);

  return (
    <div className="container">
      <div className="page-head">
        <h1 className="page-title">Discover athletes</h1>
        <p className="sub">
          Grassroots talent across every sport. Filter the list, then watch the clips.
        </p>
      </div>

      <div className="filters">
        <select value={sport} onChange={(e) => setSport(e.target.value)} aria-label="Sport">
          <option value="">All sports</option>
          {SPORTS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={state} onChange={(e) => setState(e.target.value)} aria-label="State">
          <option value="">All states</option>
          {NIGERIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input type="number" min="8" max="60" placeholder="Min age" value={minAge} onChange={(e) => setMinAge(e.target.value)} aria-label="Minimum age" />
        <input type="number" min="8" max="60" placeholder="Max age" value={maxAge} onChange={(e) => setMaxAge(e.target.value)} aria-label="Maximum age" />
        <label className="check">
          <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} />
          Verified only
        </label>
      </div>

      {loading && <div className="empty-state">Loading athletes…</div>}

      {!loading && filtered.length === 0 && (
        <div className="empty-state">
          No athletes match these filters yet. Widen the search, or invite the
          players you know to create a profile.
        </div>
      )}

      <div className="feed-grid">
        {filtered.map((r) => {
          const age = ageFrom(r.date_of_birth);
          const verified = (r.trust_level || 1) >= 2;
          const code = POSITION_CODE[r.position];
          const place = [r.profiles.state, age !== null ? `${age} years` : null].filter(Boolean).join(", ");
          const role = [r.position, r.sport].filter(Boolean).join(", ");
          return (
            <Link key={r.profile_id} href={`/athletes/${r.profile_id}`} className="squad-card">
              <div className="squad-frame">
                {r.profiles.photo_url ? (
                  <img src={r.profiles.photo_url} alt={r.profiles.full_name} />
                ) : (
                  <div className="squad-initial">{r.profiles.full_name.charAt(0).toUpperCase()}</div>
                )}
                {code && <span className="pos-chip">{code}</span>}
                {verified && <span className="seal" title="Verified by a coach">✓</span>}
              </div>
              <div className="squad-body">
                <h3 className="squad-name">{r.profiles.full_name}</h3>
                <p className="squad-line">{role || "Sport not set"}</p>
                {place && <p className="squad-line muted">{place}</p>}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
